# TechStore - Sistema de Gestión de Inventario

Sistema completo de gestión de inventario para TechStore con autenticación multi-factor, control de acceso basado en roles (RBAC) y control de acceso basado en atributos (ABAC).

## 🚀 Características

### 🔐 Autenticación y Seguridad
- **Registro de usuarios** con validaciones de contraseña segura
- **Login con JWT** y manejo de intentos fallidos
- **Autenticación Multi-Factor (MFA)**:
  - TOTP (Google Authenticator)
  - Código por email
- **Bloqueo automático** después de 5 intentos fallidos

### 👥 Gestión de Roles (RBAC)
- **Administrador**: Acceso completo al sistema
- **Gerente**: Gestiona productos de su tienda
- **Empleado**: Consulta y actualiza stock
- **Auditor**: Solo lectura de todos los datos

### 📦 Gestión de Productos (ABAC)
- **Control granular** por atributos:
  - Tienda asignada
  - Tipo de producto (premium/no premium)
  - Rol del usuario
- **Permisos específicos** por rol y acción

### 📊 Reportes y Auditoría
- **Reportes de inventario** por categoría
- **Alertas de stock bajo**
- **Logs de auditoría** de todas las acciones

## 🛠️ Stack Tecnológico

- **Backend**: Node.js + Express
- **Base de datos**: MySQL
- **Autenticación**: JWT + bcrypt
- **MFA**: speakeasy (TOTP) + nodemailer (email)
- **Validaciones**: express-validator
- **Seguridad**: helmet + rate limiting

## 📋 Requisitos Previos

1. **Node.js** (v14 o superior)
2. **MySQL** (v8 o superior)
3. **Configurar email** para MFA (opcional)

## 🚀 Instalación

1. **Clonar el repositorio**:
```bash
git clone <repository-url>
cd TechStore
```

2. **Instalar dependencias**:
```bash
npm install
```

3. **Configurar variables de entorno**:
```bash
cp .env.example .env
# Editar .env con tu configuración
```

4. **Configurar base de datos**:
```bash
# Crear base de datos y tablas
mysql -u root -p < database/setup.sql
```

5. **Iniciar servidor**:
```bash
npm start
```

## 🔧 Configuración

### Variables de Entorno (.env)

```env
# Base de datos
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=techstore_db

# JWT
JWT_SECRET=super_secreto_techstore_2024
JWT_EXPIRES_IN=24h

# MFA
MFA_ISSUER=TechStore

# Email (para MFA por email)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=tu_email@gmail.com
EMAIL_PASS=tu_app_password

# Servidor
PORT=3000
NODE_ENV=development
```

## 📚 API Endpoints

### 🔐 Autenticación
- `POST /api/auth/register` - Registrar usuario
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/verify-mfa` - Verificar código MFA
- `POST /api/auth/request-mfa-code` - Solicitar código por email
- `POST /api/auth/setup-mfa` - Configurar MFA

### 👥 Usuarios
- `GET /api/usuarios` - Listar usuarios
- `POST /api/usuarios` - Crear usuario (Admin)
- `GET /api/usuarios/:id` - Obtener usuario
- `PUT /api/usuarios/:id` - Actualizar usuario
- `POST /api/usuarios/:id/asignar-rol` - Asignar rol (Admin)
- `DELETE /api/usuarios/:id` - Desactivar usuario (Admin)

### 🏢 Roles
- `GET /api/roles` - Listar roles
- `POST /api/roles` - Crear rol (Admin)
- `GET /api/roles/:id` - Obtener rol
- `PUT /api/roles/:id` - Actualizar rol (Admin)
- `DELETE /api/roles/:id` - Eliminar rol (Admin)

### 📦 Productos
- `GET /api/productos` - Listar productos
- `POST /api/productos` - Crear producto
- `GET /api/productos/:id` - Obtener producto
- `PUT /api/productos/:id` - Actualizar producto
- `DELETE /api/productos/:id` - Eliminar producto
- `GET /api/productos/reports/inventory` - Reportes de inventario

## 🧪 Casos de Prueba

### Escenario 1: Login con MFA
```bash
# Usuario: gerente@techstore.com
# Contraseña: (configurada en setup)
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"gerente@techstore.com","password":"TuPassword123!"}'
```

### Escenario 2: RBAC - Intento no autorizado
```bash
# Empleado intenta crear rol
curl -X POST http://localhost:3000/api/roles \
  -H "Authorization: Bearer TOKEN_EMPLEADO" \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Rol Invalido","descripcion":"Test"}'
```

### Escenario 3: ABAC - Gerente modifica producto
```bash
# Gerente actualiza precio de producto de su tienda
curl -X PUT http://localhost:3000/api/productos/1 \
  -H "Authorization: Bearer TOKEN_GERENTE" \
  -H "Content-Type: application/json" \
  -d '{"precio":999.99}'
```

### Escenario 4: ABAC - Empleado intenta eliminar
```bash
# Empleado intenta eliminar producto
curl -X DELETE http://localhost:3000/api/productos/1 \
  -H "Authorization: Bearer TOKEN_EMPLEADO"
```

## 🔒 Políticas de Acceso

### Roles y Permisos

| Rol | SELECT | INSERT | UPDATE | DELETE |
|-----|--------|--------|--------|--------|
| Administrador | ✅ Todo | ✅ Todo | ✅ Todo | ✅ Todo |
| Gerente | ✅ Su tienda | ✅ Su tienda | ✅ Su tienda | ✅ No premium |
| Empleado | ✅ Su tienda | ✅ No premium | ✅ Solo stock | ❌ |
| Auditor | ✅ Todo | ❌ | ❌ | ❌ |

### Reglas ABAC

- **Tienda**: Usuarios solo ven/modifican productos de su tienda
- **Premium**: Empleados no pueden crear/eliminar productos premium
- **Categoría**: Gerentes no pueden modificar la categoría
- **Stock**: Empleados solo pueden actualizar el campo stock

## 📝 Logs de Auditoría

El sistema registra todas las acciones en la tabla `auditoria_logs`:
- Usuario que realizó la acción
- Tipo de acción (CREATE, UPDATE, DELETE, etc.)
- Recurso afectado
- IP address
- Timestamp

## 🚨 Seguridad Implementada

1. **Rate Limiting**: Protección contra ataques de fuerza bruta
2. **Helmet**: Headers de seguridad HTTP
3. **Password Hashing**: bcrypt para almacenamiento seguro
4. **JWT Tokens**: Tokens con expiración configurable
5. **Input Validation**: Validación exhaustiva de datos
6. **CORS**: Configuración segura de orígenes

## 🔄 Flujo de Autenticación

1. **Registro**: Usuario se registra con email y contraseña segura
2. **Login**: Verificación de credenciales
3. **MFA**: Si está habilitado, solicita código secundario
4. **JWT**: Se genera token de acceso
5. **Autorización**: Cada request verifica el token y permisos

## 📈 Monitoreo

### Health Check
```bash
curl http://localhost:3000/api/health
```

### Logs
- Logs de aplicación en consola
- Logs de auditoría en base de datos
- Logs de errores detallados

## 🤝 Contribuir

1. Fork del proyecto
2. Feature branch
3. Commit de cambios
4. Push al branch
5. Pull request

## 📄 Licencia

MIT License - Ver archivo LICENSE

## 🆘 Soporte

Para reportar issues o solicitar ayuda:
- Crear issue en GitHub
- Email: support@techstore.com

---

**TechStore** © 2024 - Sistema de Gestión de Inventario Seguro
