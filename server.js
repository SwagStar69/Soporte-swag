const express = require('express');
const session = require('express-session');
const path = require('path');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: process.env.SESSION_SECRET || 'soporte_swag_dev',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, maxAge: 1000 * 60 * 60 * 8 } // 8h
}));

// Rutas API
app.use('/api/auth',     require('./routes/auth'));
app.use('/api/tickets',  require('./routes/tickets'));
app.use('/api/activos',  require('./routes/activos'));
app.use('/api/usuarios', require('./routes/usuarios'));
app.use('/api/reportes', require('./routes/reportes'));

// Estaticos
app.use(express.static(path.join(__dirname, 'public')));

// Root -> login
app.get('/', (req, res) => res.redirect('/login.html'));

const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, () => {
  console.log(`\n  Soporte swag corriendo en http://localhost:${PORT}\n`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n  Error: el puerto ${PORT} ya está en uso.`);
    console.error('  Ejecuta de nuevo: npm start');
    console.error('  (libera el puerto automáticamente)\n');
    process.exit(1);
  }
  throw err;
});
