-- =====================================================
-- Soporte swag - Base de datos
-- Sistema de Inventario y Tickets
-- =====================================================

DROP DATABASE IF EXISTS inventario_tickets;
CREATE DATABASE inventario_tickets CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE inventario_tickets;

-- -----------------------------------------------------
-- Tabla: roles
-- -----------------------------------------------------
CREATE TABLE roles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB;

INSERT INTO roles (id, nombre) VALUES
  (1, 'ADMINISTRADOR'),
  (2, 'TECNICO'),
  (3, 'CLIENTE');

-- -----------------------------------------------------
-- Tabla: usuarios
-- -----------------------------------------------------
CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  usuario VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(120) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  rol_id INT NOT NULL,
  creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_usuarios_rol FOREIGN KEY (rol_id) REFERENCES roles(id)
) ENGINE=InnoDB;

-- -----------------------------------------------------
-- Tabla: activos
-- -----------------------------------------------------
CREATE TABLE activos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  tipo VARCHAR(80) NOT NULL,
  marca VARCHAR(80),
  modelo VARCHAR(80),
  estado VARCHAR(40) NOT NULL DEFAULT 'Disponible',
  creado_en DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- -----------------------------------------------------
-- Tabla: tickets
-- -----------------------------------------------------
CREATE TABLE tickets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(150) NOT NULL,
  descripcion TEXT,
  prioridad ENUM('Baja','Media','Alta') NOT NULL DEFAULT 'Media',
  estado ENUM('Aprobado','En proceso','Cancelado','Abierto') NOT NULL DEFAULT 'Abierto',
  cliente_id INT NOT NULL,
  tecnico_id INT NULL,
  activo_id INT NULL,
  creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_tickets_cliente FOREIGN KEY (cliente_id) REFERENCES usuarios(id),
  CONSTRAINT fk_tickets_tecnico FOREIGN KEY (tecnico_id) REFERENCES usuarios(id),
  CONSTRAINT fk_tickets_activo  FOREIGN KEY (activo_id)  REFERENCES activos(id)
) ENGINE=InnoDB;

-- -----------------------------------------------------
-- Datos de prueba
-- Password de TODOS los usuarios de prueba: 123456
-- (hash bcrypt generado en el seed)
-- -----------------------------------------------------
INSERT INTO usuarios (nombre, usuario, email, password, rol_id) VALUES
  ('Administrador',   'admin',   'admin@soporte.swag',   '$2a$10$5WQ9qe2n8uXq.ZkIvazJ8.TBy6o2Kix5DZRxPLpBSrvxemHkvtSRq', 1),
  ('Tecnico Soporte', 'tecnico', 'tecnico@soporte.swag', '$2a$10$5WQ9qe2n8uXq.ZkIvazJ8.TBy6o2Kix5DZRxPLpBSrvxemHkvtSRq', 2),
  ('Cliente Demo',    'cliente', 'cliente@soporte.swag', '$2a$10$5WQ9qe2n8uXq.ZkIvazJ8.TBy6o2Kix5DZRxPLpBSrvxemHkvtSRq', 3);

INSERT INTO activos (nombre, tipo, marca, modelo, estado) VALUES
  ('Laptop 01', 'Laptop',   'Dell',    'Latitude 5420', 'Disponible'),
  ('PC Recepcion', 'Desktop','HP',     'EliteDesk 800', 'Asignado'),
  ('Impresora Piso 2','Impresora','Epson','L3250',     'Mantenimiento');

INSERT INTO tickets (titulo, descripcion, prioridad, estado, cliente_id, tecnico_id, activo_id) VALUES
  ('No enciende la laptop','La laptop no enciende al pulsar el boton','Alta','En proceso',3,2,1),
  ('Impresora atascada','Papel atascado en bandeja superior','Media','Aprobado',3,2,3),
  ('Solicitud equipo nuevo','Requiero un equipo para nuevo empleado','Baja','Abierto',3,NULL,NULL);
