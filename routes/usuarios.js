const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { requireAuth, requireRole } = require('../middleware/auth');
const router = express.Router();

// Listar usuarios (admin) - tecnicos para asignacion
router.get('/', requireAuth, async (req, res) => {
  try {
    const u = req.session.user;
    if (u.rol === 'CLIENTE') return res.status(403).json({ error: 'No autorizado' });
    const [rows] = await db.query(
      'SELECT u.id, u.nombre, u.usuario, u.email, u.rol_id, r.nombre AS rol FROM usuarios u JOIN roles r ON r.id=u.rol_id ORDER BY u.id'
    );
    res.json(rows.map(row => ({ ...row, rol_id: Number(row.rol_id) })));
  } catch (e) { console.error(e); res.status(500).json({ error: 'Error servidor' }); }
});

// Crear usuario (solo ADMIN)
router.post('/', requireAuth, requireRole('ADMINISTRADOR'), async (req, res) => {
  try {
    const { nombre, usuario, email, password, rol_id } = req.body;
    const hash = await bcrypt.hash(password || '123456', 10);
    const [r] = await db.query(
      'INSERT INTO usuarios (nombre, usuario, email, password, rol_id) VALUES (?,?,?,?,?)',
      [nombre, usuario, email, hash, rol_id]
    );
    res.json({ ok: true, id: r.insertId });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Usuario o email duplicado' });
    console.error(e); res.status(500).json({ error: 'Error servidor' });
  }
});

router.put('/:id', requireAuth, requireRole('ADMINISTRADOR'), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { rol_id } = req.body;
    const rolesValidos = [1, 2, 3];
    if (!rolesValidos.includes(Number(rol_id)))
      return res.status(400).json({ error: 'Rol no válido' });
    if (id === req.session.user.id)
      return res.status(400).json({ error: 'No puedes cambiar tu propio rol' });

    const [r] = await db.query('UPDATE usuarios SET rol_id=? WHERE id=?', [rol_id, id]);
    if (r.affectedRows === 0) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json({ ok: true });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Error servidor' }); }
});

router.delete('/:id', requireAuth, requireRole('ADMINISTRADOR'), async (req, res) => {
  try {
    await db.query('DELETE FROM usuarios WHERE id=?', [req.params.id]);
    res.json({ ok: true });
  } catch (e) { console.error(e); res.status(500).json({ error: 'No se puede eliminar (referencias)' }); }
});

module.exports = router;
