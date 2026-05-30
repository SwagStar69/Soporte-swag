const express = require('express');
const db = require('../config/db');
const { requireAuth, requireRole } = require('../middleware/auth');
const router = express.Router();

// Reportes (solo ADMIN)
router.get('/', requireAuth, requireRole('ADMINISTRADOR'), async (req, res) => {
  try {
    const [estadoRows] = await db.query(
      `SELECT estado, COUNT(*) AS total FROM tickets GROUP BY estado`
    );
    const [prioridadRows] = await db.query(
      `SELECT prioridad, COUNT(*) AS total FROM tickets GROUP BY prioridad`
    );
    const [totalActivos]  = await db.query('SELECT COUNT(*) AS total FROM activos');
    const [totalUsuarios] = await db.query('SELECT COUNT(*) AS total FROM usuarios');
    res.json({
      porEstado: estadoRows,
      porPrioridad: prioridadRows,
      totalActivos: totalActivos[0].total,
      totalUsuarios: totalUsuarios[0].total
    });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Error servidor' }); }
});

// Stats para dashboard (todos los autenticados ven los suyos)
router.get('/dashboard', requireAuth, async (req, res) => {
  try {
    const u = req.session.user;
    let where = '', params = [];
    if (u.rol === 'CLIENTE')      { where = 'WHERE cliente_id=?'; params=[u.id]; }
    else if (u.rol === 'TECNICO') { where = 'WHERE tecnico_id=?'; params=[u.id]; }

    const [totales]    = await db.query(`SELECT COUNT(*) AS total FROM tickets ${where}`, params);
    const [pendientes] = await db.query(`SELECT COUNT(*) AS total FROM tickets ${where ? where+' AND' : 'WHERE'} estado='Abierto'`, params);
    const [aprobados]  = await db.query(`SELECT COUNT(*) AS total FROM tickets ${where ? where+' AND' : 'WHERE'} estado='Aprobado'`, params);
    const [proceso]    = await db.query(`SELECT COUNT(*) AS total FROM tickets ${where ? where+' AND' : 'WHERE'} estado='En proceso'`, params);
    const [cancelados] = await db.query(`SELECT COUNT(*) AS total FROM tickets ${where ? where+' AND' : 'WHERE'} estado='Cancelado'`, params);

    let ultimosSql = `SELECT t.id, t.titulo, t.estado, t.creado_en, c.nombre AS cliente_nombre
                      FROM tickets t LEFT JOIN usuarios c ON c.id=t.cliente_id`;
    if (where) ultimosSql += ' ' + where;
    ultimosSql += ' ORDER BY t.creado_en DESC LIMIT 5';
    const [ultimos] = await db.query(ultimosSql, params);

    res.json({
      total: totales[0].total,
      pendientes: pendientes[0].total,
      aprobados: aprobados[0].total,
      enProceso: proceso[0].total,
      cancelados: cancelados[0].total,
      ultimos
    });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Error servidor' }); }
});

module.exports = router;
