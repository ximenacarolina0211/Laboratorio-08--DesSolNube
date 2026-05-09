# 🚀 Quick Start - TechStore

## ⚡ Inicio Rápido

### 1. Configurar Base de Datos
```bash
# Configurar variables de entorno en .env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=techstore_db
```

### 2. Instalar Dependencias
```bash
npm install
```

### 3. Configurar Base de Datos
```bash
npm run setup
```

### 4. Iniciar Servidor
```bash
npm start
```

### 5. Probar la API
```bash
# Health check
curl http://localhost:3000/api/health

# Login como admin
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@techstore.com","password":"Test123!"}'
```

## 👤 Usuarios de Prueba

| Rol | Email | Contraseña | Tienda |
|-----|-------|------------|-------|
| Admin | admin@techstore.com | Test123! | Todas |
| Gerente Lima | gerente_lima@techstore.com | Test123! | Lima |
| Empleado Lima | empleado_lima@techstore.com | Test123! | Lima |
| Gerente Trujillo | gerente_trujillo@techstore.com | Test123! | Trujillo |
| Empleado Trujillo | empleado_trujillo@techstore.com | Test123! | Trujillo |
| Auditor | auditor@techstore.com | Test123! | Todas |

## 🧪 Ejecutar Casos de Prueba
```bash
npm run test-scenarios
```

## 📡 Endpoints Principales

### 🔐 Autenticación
- `POST /api/auth/register` - Registrar usuario
- `POST /api/auth/login` - Login
- `POST /api/auth/verify-mfa` - Verificar MFA

### 📦 Productos
- `GET /api/productos` - Listar productos
- `POST /api/productos` - Crear producto
- `PUT /api/productos/:id` - Actualizar producto
- `DELETE /api/productos/:id` - Eliminar producto

### 👥 Usuarios
- `GET /api/usuarios` - Listar usuarios
- `POST /api/usuarios` - Crear usuario (Admin)
- `PUT /api/usuarios/:id` - Actualizar usuario

### 🏢 Roles
- `GET /api/roles` - Listar roles
- `POST /api/roles` - Crear rol (Admin)

## 🔥 Características Demo

### ✅ Autenticación Multi-Factor
- TOTP con Google Authenticator
- Códigos por email

### ✅ Control de Acceso RBAC
- 4 roles con permisos diferenciados
- Middleware de verificación de roles

### ✅ Control de Acceso ABAC
- Acceso por tienda asignada
- Restricciones por tipo de producto
- Permisos granulares por campo

### ✅ Seguridad
- Rate limiting
- Password hashing
- JWT tokens
- Auditoría completa

## 📱 Ejemplos de Uso

### Gerente de Tienda
```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"gerente_lima@techstore.com","password":"Test123!"}'

# Ver productos de su tienda
curl -X GET http://localhost:3000/api/productos \
  -H "Authorization: Bearer TOKEN"

# Actualizar precio (permitido)
curl -X PUT http://localhost:3000/api/productos/1 \
  -H "Authorization: Bearer TOKEN" \
  -d '{"precio":999.99}'
```

### Empleado
```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"empleado_lima@techstore.com","password":"Test123!"}'

# Actualizar stock (permitido)
curl -X PUT http://localhost:3000/api/productos/1 \
  -H "Authorization: Bearer TOKEN" \
  -d '{"stock":20}'

# Intentar eliminar (denegado)
curl -X DELETE http://localhost:3000/api/productos/1 \
  -H "Authorization: Bearer TOKEN"
```

## 🎯 Escenarios de Seguridad

1. **Login con MFA**: Usuario con MFA habilitado requiere código secundario
2. **Bloqueo por intentos**: 5 intentos fallidos bloquean 30 minutos
3. **RBAC**: Roles determinan acceso a endpoints
4. **ABAC**: Atributos determinan acceso a datos específicos
5. **Auditoría**: Todas las acciones quedan registradas

## 📊 Reportes
```bash
# Reportes de inventario (Gerentes y Admin)
curl -X GET http://localhost:3000/api/productos/reports/inventory \
  -H "Authorization: Bearer TOKEN"
```

## 🔧 Desarrollo
```bash
# Modo desarrollo con auto-reload
npm run dev

# Logs de auditoría
mysql -u root -p -e "SELECT * FROM techstore_db.auditoria_logs ORDER BY fecha_creacion DESC LIMIT 10;"
```

---

**¡Listo para usar! 🎉**
