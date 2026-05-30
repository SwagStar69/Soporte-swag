const express = require('express');
const db = require('../config/db');
const { requireAuth, requireRole } = require('../middleware/auth');
const router = express.Router();

// Listar tickets (filtrado por rol)
router.get('/', requireAuth, async (req, res) => {
  try {
    const u = req.session.user;
    let sql = `SELECT t.*, c.nombre AS cliente_nombre, te.nombre AS tecnico_nombre, a.nombre AS activo_nombre
               FROM tickets t
               LEFT JOIN usuarios c ON c.id = t.cliente_id
               LEFT JOIN usuarios te ON te.id = t.tecnico_id
               LEFT JOIN activos a ON a.id = t.activo_id`;
    const params = [];
    if (u.rol === 'CLIENTE')      { sql += ' WHERE t.cliente_id = ?'; params.push(u.id); }
    else if (u.rol === 'TECNICO') { sql += ' WHERE t.tecnico_id = ?'; params.push(u.id); }
    sql += ' ORDER BY t.creado_en DESC';
    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (e) { console.error(e); res.status(500).json({ error: 'Error servidor' }); }
});

// Detalle
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT t.*, c.nombre AS cliente_nombre, te.nombre AS tecnico_nombre, a.nombre AS activo_nombre
       FROM tickets t
       LEFT JOIN usuarios c ON c.id=t.cliente_id
       LEFT JOIN usuarios te ON te.id=t.tecnico_id
       LEFT JOIN activos a ON a.id=t.activo_id
       WHERE t.id=?`, [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'No existe' });
    const t = rows[0];
    const u = req.session.user;
    if (u.rol === 'CLIENTE' && t.cliente_id !== u.id) return res.status(403).json({ error: 'No autorizado' });
    if (u.rol === 'TECNICO' && t.tecnico_id !== u.id) return res.status(403).json({ error: 'No autorizado' });
    res.json(t);
  } catch (e) { console.error(e); res.status(500).json({ error: 'Error servidor' }); }
});

// Crear ticket (ADMIN o CLIENTE)
router.post('/', requireAuth, requireRole('ADMINISTRADOR','CLIENTE'), async (req, res) => {
  try {
    const { titulo, descripcion, prioridad, activo_id, tecnico_id } = req.body;
    const cliente_id = req.session.user.rol === 'CLIENTE' ? req.session.user.id : (req.body.cliente_id || req.session.user.id);
    const [r] = await db.query(
      'INSERT INTO tickets (titulo, descripcion, prioridad, estado, cliente_id, tecnico_id, activo_id) VALUES (?,?,?,?,?,?,?)',
      [titulo, descripcion || '', prioridad || 'Media', 'Abierto', cliente_id, tecnico_id || null, activo_id || null]
    );
    res.json({ ok: true, id: r.insertId });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Error servidor' }); }
});

// Editar (ADMIN o TECNICO -solo estado-)
router.put('/:id', requireAuth, async (req, res) => {
  try {
    const u = req.session.user;
    const id = req.params.id;
    if (u.rol === 'TECNICO') {
      const { estado } = req.body;
      const [own] = await db.query('SELECT tecnico_id FROM tickets WHERE id=?', [id]);
      if (!own.length || own[0].tecnico_id !== u.id) return res.status(403).json({ error: 'No autorizado' });
      await db.query('UPDATE tickets SET estado=? WHERE id=?', [estado, id]);
      return res.json({ ok: true });
    }
    if (u.rol !== 'ADMINISTRADOR') return res.status(403).json({ error: 'No autorizado' });
    const { titulo, descripcion, prioridad, estado, tecnico_id, activo_id } = req.body;
    await db.query(
      'UPDATE tickets SET titulo=?, descripcion=?, prioridad=?, estado=?, tecnico_id=?, activo_id=? WHERE id=?',
      [titulo, descripcion, prioridad, estado, tecnico_id || null, activo_id || null, id]
    );
    res.json({ ok: true });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Error servidor' }); }
});

// Eliminar (solo ADMIN)
router.delete('/:id', requireAuth, requireRole('ADMINISTRADOR'), async (req, res) => {
  try {
    await db.query('DELETE FROM tickets WHERE id=?', [req.params.id]);
    res.json({ ok: true });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Error servidor' }); }
});

module.exports = router;
