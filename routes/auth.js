const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

const ROLES = { 1: 'ADMINISTRADOR', 2: 'TECNICO', 3: 'CLIENTE' };

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { usuario, password } = req.body;
    if (!usuario || !password) return res.status(400).json({ error: 'Datos requeridos' });

    const [rows] = await db.query(
      'SELECT u.*, r.nombre AS rol FROM usuarios u JOIN roles r ON r.id = u.rol_id WHERE u.usuario = ? OR u.email = ? LIMIT 1',
      [usuario, usuario]
    );
    if (rows.length === 0) return res.status(401).json({ error: 'Credenciales inválidas' });

    const u = rows[0];
    const ok = await bcrypt.compare(password, u.password);
    if (!ok) return res.status(401).json({ error: 'Credenciales inválidas' });

    req.session.user = { id: u.id, nombre: u.nombre, usuario: u.usuario, email: u.email, rol: u.rol };
    res.json({ ok: true, user: req.session.user });
  } catch (e) {
    console.error(e); res.status(500).json({ error: 'Error servidor' });
  }
});

// POST /api/auth/register   (registra siempre como CLIENTE)
router.post('/register', async (req, res) => {
  try {
    const { nombre, usuario, email, password } = req.body;
    if (!nombre || !usuario || !email || !password)
      return res.status(400).json({ error: 'Todos los campos son obligatorios' });

    const hash = await bcrypt.hash(password, 10);
    await db.query(
      'INSERT INTO usuarios (nombre, usuario, email, password, rol_id) VALUES (?,?,?,?,3)',
      [nombre, usuario, email, hash]
    );
    res.json({ ok: true });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY')
      return res.status(409).json({ error: 'Usuario o email ya registrado' });
    console.error(e); res.status(500).json({ error: 'Error servidor' });
  }
});

// POST /api/auth/forgot  (demo: solo cambia la contraseña si el email existe)
router.post('/forgot', async (req, res) => {
  try {
    const { email, nuevaPassword } = req.body;
    if (!email || !nuevaPassword) return res.status(400).json({ error: 'Datos requeridos' });
    const hash = await bcrypt.hash(nuevaPassword, 10);
    const [r] = await db.query('UPDATE usuarios SET password=? WHERE email=?', [hash, email]);
    if (r.affectedRows === 0) return res.status(404).json({ error: 'Email no encontrado' });
    res.json({ ok: true });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Error servidor' }); }
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

router.post('/cambiar-password', requireAuth, async (req, res) => {
  try {
    const { actual, nueva } = req.body;
    if (!actual || !nueva)
      return res.status(400).json({ error: 'Contraseña actual y nueva son obligatorias' });
    if (nueva.length < 4)
      return res.status(400).json({ error: 'La nueva contraseña debe tener al menos 4 caracteres' });

    const [rows] = await db.query('SELECT password FROM usuarios WHERE id=? LIMIT 1', [req.session.user.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Usuario no encontrado' });

    const ok = await bcrypt.compare(actual, rows[0].password);
    if (!ok) return res.status(401).json({ error: 'Contraseña actual incorrecta' });

    const hash = await bcrypt.hash(nueva, 10);
    await db.query('UPDATE usuarios SET password=? WHERE id=?', [hash, req.session.user.id]);
    res.json({ ok: true });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Error servidor' }); }
});

router.get('/me', (req, res) => {
  if (!req.session.user) return res.status(401).json({ error: 'No autenticado' });
  res.json(req.session.user);
});

module.exports = router;
