-- Datos de prueba para TechStore SQLite

-- Insertar usuarios de prueba con contraseñas hasheadas
-- Contraseña: Test123! para todos los usuarios de prueba
INSERT OR IGNORE INTO usuarios (id, email, password, nombre_completo, tienda_id, mfa_habilitado) VALUES 
(2, 'gerente_lima@techstore.com', '$2b$10$Dqksn7uxLpvzC4BzBwbbjOFVFbA4RT4QqeQuwcX4V.L3wIZ7Fnj0a', 'Gerente Tienda Lima', 1, 0),
(3, 'empleado_lima@techstore.com', '$2b$10$Dqksn7uxLpvzC4BzBwbbjOFVFbA4RT4QqeQuwcX4V.L3wIZ7Fnj0a', 'Empleado Tienda Lima', 1, 0),
(4, 'gerente_trujillo@techstore.com', '$2b$10$Dqksn7uxLpvzC4BzBwbbjOFVFbA4RT4QqeQuwcX4V.L3wIZ7Fnj0a', 'Gerente Tienda Trujillo', 2, 0),
(5, 'empleado_trujillo@techstore.com', '$2b$10$Dqksn7uxLpvzC4BzBwbbjOFVFbA4RT4QqeQuwcX4V.L3wIZ7Fnj0a', 'Empleado Tienda Trujillo', 2, 0),
(6, 'auditor@techstore.com', '$2b$10$Dqksn7uxLpvzC4BzBwbbjOFVFbA4RT4QqeQuwcX4V.L3wIZ7Fnj0a', 'Auditor Sistema', NULL, 0);

-- Asignar roles a los usuarios
INSERT OR IGNORE INTO usuario_roles (usuario_id, rol_id, asignado_por) VALUES 
(2, 2, 1), -- gerente_lima -> Gerente
(3, 3, 1), -- empleado_lima -> Empleado
(4, 2, 1), -- gerente_trujillo -> Gerente
(5, 3, 1), -- empleado_trujillo -> Empleado
(6, 4, 1); -- auditor -> Auditor

-- Insertar productos de prueba
INSERT OR IGNORE INTO productos (id, nombre, descripcion, precio, stock, categoria, tienda_id, es_premium, creado_por) VALUES 
-- Tienda Lima
(1, 'Laptop HP Pro', 'Laptop de alta gama para profesionales', 1200.00, 15, 'Laptops', 1, 1, 2),
(2, 'Mouse Logitech MX', 'Mouse inalámbrico ergonómico', 89.99, 50, 'Accesorios', 1, 0, 3),
(3, 'Monitor Dell 27"', 'Monitor 4K IPS', 450.00, 8, 'Monitores', 1, 1, 2),
(4, 'Teclado Mecánico', 'Teclado RGB mecánico', 120.00, 25, 'Accesorios', 1, 0, 3),
(5, 'Webcam HD', 'Webcam 1080p con micrófono', 65.00, 30, 'Accesorios', 1, 0, 3),

-- Tienda Trujillo
(6, 'Laptop Lenovo ThinkPad', 'Laptop empresarial robusta', 980.00, 12, 'Laptops', 2, 1, 4),
(7, 'Mouse básico USB', 'Mouse básico con cable', 15.99, 100, 'Accesorios', 2, 0, 5),
(8, 'Monitor LG 24"', 'Monitor Full HD', 280.00, 20, 'Monitores', 2, 0, 4),
(9, 'Impresora HP', 'Impresora multifunción', 350.00, 6, 'Impresoras', 2, 0, 5),
(10, 'Disco Duro 1TB', 'Disco duro externo USB', 75.00, 40, 'Almacenamiento', 2, 0, 5),

-- Tienda Arequipa
(11, 'Tablet iPad', 'Tablet de última generación', 650.00, 18, 'Tablets', 3, 1, 1),
(12, 'Audífonos Bluetooth', 'Audífonos inalámbricos', 45.00, 60, 'Audio', 3, 0, 1),
(13, 'Smartphone Android', 'Teléfono inteligente', 420.00, 22, 'Celulares', 3, 1, 1),
(14, 'Cargador USB-C', 'Cargador rápido USB-C', 25.00, 80, 'Accesorios', 3, 0, 1),
(15, 'Batería Portátil', 'Power bank 10000mAh', 35.00, 45, 'Accesorios', 3, 0, 1);

-- Insertar logs de auditoría de ejemplo
INSERT OR IGNORE INTO auditoria_logs (usuario_id, accion, recurso, recurso_id, detalles, ip_address) VALUES 
(1, 'CREATE', 'usuarios', 2, '{"email":"gerente_lima@techstore.com","rol":"Gerente"}', '127.0.0.1'),
(1, 'CREATE', 'productos', 1, '{"nombre":"Laptop HP Pro","precio":1200.00}', '127.0.0.1'),
(2, 'UPDATE', 'productos', 1, '{"stock":15,"precio":1200.00}', '192.168.1.100'),
(3, 'UPDATE', 'productos', 2, '{"stock":50}', '192.168.1.101'),
(6, 'SELECT', 'productos', NULL, '{"accion":"consulta_reporte"}', '192.168.1.200');
