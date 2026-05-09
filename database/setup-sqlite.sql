-- Base de datos TechStore para SQLite

-- Tabla de Tiendas
CREATE TABLE IF NOT EXISTS tiendas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    ubicacion TEXT,
    activo INTEGER DEFAULT 1,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de Roles
CREATE TABLE IF NOT EXISTS roles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL UNIQUE,
    descripcion TEXT,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de Usuarios
CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    nombre_completo TEXT NOT NULL,
    tienda_id INTEGER,
    mfa_habilitado INTEGER DEFAULT 0,
    mfa_secret TEXT,
    activo INTEGER DEFAULT 1,
    intentos_fallidos INTEGER DEFAULT 0,
    bloqueado_hasta DATETIME,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tienda_id) REFERENCES tiendas(id)
);

-- Tabla de Usuario_Roles (muchos a muchos)
CREATE TABLE IF NOT EXISTS usuario_roles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER NOT NULL,
    rol_id INTEGER NOT NULL,
    asignado_por INTEGER,
    fecha_asignacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (rol_id) REFERENCES roles(id) ON DELETE CASCADE,
    FOREIGN KEY (asignado_por) REFERENCES usuarios(id),
    UNIQUE (usuario_id, rol_id)
);

-- Tabla de Productos
CREATE TABLE IF NOT EXISTS productos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    descripcion TEXT,
    precio REAL NOT NULL,
    stock INTEGER NOT NULL DEFAULT 0,
    categoria TEXT,
    tienda_id INTEGER NOT NULL,
    es_premium INTEGER DEFAULT 0,
    creado_por INTEGER NOT NULL,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tienda_id) REFERENCES tiendas(id),
    FOREIGN KEY (creado_por) REFERENCES usuarios(id)
);

-- Tabla de Logs de Auditoría
CREATE TABLE IF NOT EXISTS auditoria_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER,
    accion TEXT NOT NULL,
    recurso TEXT NOT NULL,
    recurso_id INTEGER,
    detalles TEXT,
    ip_address TEXT,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

-- Tabla de Códigos MFA
CREATE TABLE IF NOT EXISTS mfa_codes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER NOT NULL,
    codigo TEXT NOT NULL,
    tipo TEXT NOT NULL, -- 'TOTP' o 'EMAIL'
    expiracion DATETIME NOT NULL,
    intentos INTEGER DEFAULT 0,
    utilizado INTEGER DEFAULT 0,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Insertar datos iniciales
INSERT OR IGNORE INTO tiendas (id, nombre, ubicacion) VALUES 
(1, 'Tienda Central', 'Lima'),
(2, 'Tienda Norte', 'Trujillo'),
(3, 'Tienda Sur', 'Arequipa');

INSERT OR IGNORE INTO roles (id, nombre, descripcion) VALUES 
(1, 'Administrador', 'Acceso completo al sistema'),
(2, 'Gerente', 'Gestiona productos de su tienda'),
(3, 'Empleado', 'Consulta y actualiza stock'),
(4, 'Auditor', 'Solo lectura de todos los datos');

-- Crear usuario administrador inicial
INSERT OR IGNORE INTO usuarios (id, email, password, nombre_completo, tienda_id, mfa_habilitado) VALUES 
(1, 'admin@techstore.com', '$2b$10$Dqksn7uxLpvzC4BzBwbbjOFVFbA4RT4QqeQuwcX4V.L3wIZ7Fnj0a', 'Administrador Sistema', 1, 0);

-- Asignar rol de administrador
INSERT OR IGNORE INTO usuario_roles (usuario_id, rol_id, asignado_por) VALUES 
(1, 1, 1);
