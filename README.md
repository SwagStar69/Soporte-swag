# Soporte swag — Sistema de Inventario y Tickets

Proyecto académico construido con **HTML5 + CSS3 + JavaScript Vanilla** en el frontend
y **Node.js + Express + MySQL2** en el backend. Diseño basado fielmente en el mockup adjunto.

## Stack
- Frontend: HTML, CSS, JavaScript (sin frameworks, sin Tailwind)
- Backend: Node.js + Express
- Base de datos: MySQL (compatible con MySQL Workbench)
- Sesiones: `express-session` (cookie)
- Hash de contraseñas: `bcryptjs`

## Estructura del proyecto
```
soporte-swag/
├── server.js
├── package.json
├── .env.example
├── script.sql
├── config/
│   └── db.js
├── middleware/
│   └── auth.js
├── routes/
│   ├── auth.js
│   ├── tickets.js
│   ├── activos.js
│   ├── usuarios.js
│   └── reportes.js
└── public/
    ├── css/styles.css
    ├── js/api.js
    ├── login.html
    ├── register.html
    ├── forgot-password.html
    ├── dashboard.html
    ├── tickets.html
    ├── activos.html
    ├── reportes.html
    └── perfil.html
```

## Instalación paso a paso

### 1. Requisitos
- Node.js 18 o superior
- MySQL Server + MySQL Workbench (puerto 3306)

### 2. Crear la base de datos
Abre **MySQL Workbench**, abre el archivo `script.sql` y ejecútalo completo (rayo).
Crea la base `inventario_tickets` con sus tablas y datos de prueba.

### 3. Configurar variables de entorno
Copia el archivo `.env.example` como `.env` y ajusta tus credenciales:
```bash
cp .env.example .env
```
Contenido típico:
```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=tu_password_mysql
DB_NAME=inventario_tickets
SESSION_SECRET=cualquier_cadena_larga
PORT=3000
```

### 4. Instalar dependencias y arrancar
```bash
npm install
npm start
```
Abre [http://localhost:3000](http://localhost:3000)

## Usuarios de prueba
Todos tienen contraseña: **`123456`**

| Rol            | Usuario   | Email                  |
|----------------|-----------|------------------------|
| ADMINISTRADOR  | `admin`   | admin@soporte.swag     |
| TECNICO        | `tecnico` | tecnico@soporte.swag   |
| CLIENTE        | `cliente` | cliente@soporte.swag   |

## Roles (RBAC)

### ADMINISTRADOR
- Ver / crear / editar / eliminar **tickets**
- Crear / editar / eliminar **activos**
- Crear **usuarios** (endpoint `/api/usuarios`)
- Ver **reportes** generales

### TECNICO
- Ver tickets **asignados** a él
- Cambiar **estado** de sus tickets
- Ver **activos**
- No puede crear usuarios ni ver reportes generales

### CLIENTE
- Crear **tickets**
- Ver **únicamente sus** tickets
- No gestiona usuarios ni activos
- No ve tickets de otros

## Páginas
- `/login.html` — Inicio de sesión
- `/register.html` — Registro (crea cuentas con rol CLIENTE)
- `/forgot-password.html` — Restablecer contraseña
- `/dashboard.html` — KPIs + gráfico + últimos tickets
- `/tickets.html` — Lista de tickets
- `/crear-ticket.html` — Formulario para crear ticket
- `/ticket-detalle.html?id=N` — Detalle de un ticket con cambio de estado y comentarios
- `/activos.html` — Lista de activos (ADMIN/TÉCNICO)
- `/crear-activo.html` — Crear/Editar activo (ADMIN) — usa `?id=N` para edición
- `/usuarios.html` — Gestión de usuarios (sólo ADMIN)
- `/reportes.html` — Reportes (sólo ADMIN)
- `/perfil.html` — Perfil del usuario logueado

## API REST (resumen)

| Método | Endpoint                  | Acceso                    |
|--------|---------------------------|---------------------------|
| POST   | /api/auth/login           | Público                   |
| POST   | /api/auth/register        | Público (crea CLIENTE)    |
| POST   | /api/auth/forgot          | Público                   |
| POST   | /api/auth/logout          | Autenticado               |
| GET    | /api/auth/me              | Autenticado               |
| GET    | /api/tickets              | Filtrado por rol          |
| POST   | /api/tickets              | ADMIN / CLIENTE           |
| PUT    | /api/tickets/:id          | ADMIN / TECNICO(estado)   |
| DELETE | /api/tickets/:id          | ADMIN                     |
| GET    | /api/activos              | ADMIN / TECNICO           |
| POST   | /api/activos              | ADMIN                     |
| PUT    | /api/activos/:id          | ADMIN                     |
| DELETE | /api/activos/:id          | ADMIN                     |
| GET    | /api/usuarios             | ADMIN / TECNICO           |
| POST   | /api/usuarios             | ADMIN                     |
| DELETE | /api/usuarios/:id         | ADMIN                     |
| GET    | /api/reportes             | ADMIN                     |
| GET    | /api/reportes/dashboard   | Autenticado               |

## Notas
- Todo funciona **localmente**. No se usan APIs externas, Docker, Firebase, ni frameworks frontend.
- La conexión MySQL usa `mysql2` con pool de conexiones (ver `config/db.js`).
- El diseño respeta el mockup (paleta blanco/azul, KPIs de colores, navegación superior con Dashboard / Gestión De Activos / Tickets / Reportes, botón verde "Agregar", formularios de dos columnas).
