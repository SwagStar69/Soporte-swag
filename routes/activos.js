const express = require('express');
const db = require('../config/db');
const { requireAuth, requireRole } = require('../middleware/auth');
const router = express.Router();

// Listar (todos los usuarios autenticados pueden ver, excepto CLIENTE)
router.get('/', requireAuth, async (req, res) => {
  try {
    if (req.session.user.rol === 'CLIENTE') return res.status(403).json({ error: 'No autorizado' });
    const [rows] = await db.query('SELECT * FROM activos ORDER BY id DESC');
    res.json(rows);
  } catch (e) { console.error(e); res.status(500).json({ error: 'Error servidor' }); }
});

router.post('/', requireAuth, requireRole('ADMINISTRADOR'), async (req, res) => {
  try {
    const { nombre, tipo, marca, modelo, estado } = req.body;
    const [r] = await db.query(
      'INSERT INTO activos (nombre, tipo, marca, modelo, estado) VALUES (?,?,?,?,?)',
      [nombre, tipo, marca || '', modelo || '', estado || 'Disponible']
    );
    res.json({ ok: true, id: r.insertId });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Error servidor' }); }
});

router.put('/:id', requireAuth, requireRole('ADMINISTRADOR'), async (req, res) => {
  try {
    const { nombre, tipo, marca, modelo, estado } = req.body;
    await db.query(
      'UPDATE activos SET nombre=?, tipo=?, marca=?, modelo=?, estado=? WHERE id=?',
      [nombre, tipo, marca, modelo, estado, req.params.id]
    );
    res.json({ ok: true });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Error servidor' }); }
});

router.delete('/:id', requireAuth, requireRole('ADMINISTRADOR'), async (req, res) => {
  try {
    await db.query('DELETE FROM activos WHERE id=?', [req.params.id]);
    res.json({ ok: true });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Error servidor' }); }
});

module.exports = router;
