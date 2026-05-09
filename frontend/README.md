# TechStore Frontend

Frontend React con TypeScript para el sistema de gestión de inventario TechStore.

## 🎨 Diseño

Interfaz con tonos pasteles morados:
- **Paleta principal**: Tonos pasteles morados (#faf5ff al #581c87)
- **Colores complementarios**: Rosas pasteles y grises suaves
- **Estilo**: Moderno, limpio y profesional pero no excesivamente formal

## 🚀 Características

### 🔐 Autenticación
- Login y registro con validaciones
- Gestión de sesiones con JWT
- Soporte para MFA (preparado)
- Protección de rutas

### 📊 Dashboard
- Estadísticas del inventario
- Gráficos interactivos
- Alertas de stock bajo
- Vista rápida de productos recientes

### 📦 Gestión de Productos
- CRUD completo de productos
- Filtros por tienda y categoría
- Indicadores visuales de stock
- Controles por rol (RBAC + ABAC)

### 👥 Gestión de Usuarios
- CRUD de usuarios (solo admin)
- Asignación de roles
- Estado de usuarios
- Información detallada

### 🏢 Gestión de Roles
- CRUD de roles (solo admin)
- Descripción de permisos
- Asignación a usuarios

### 📈 Reportes
- Gráficos de barras y torta
- Análisis por categorías
- Alertas de inventario
- Exportación de datos

## 🛠️ Tecnologías

- **React 18** con TypeScript
- **React Router** para navegación
- **Axios** para API calls
- **Recharts** para visualizaciones
- **Lucide React** para iconos
- **CSS Variables** para theming

## 🎯 Roles y Permisos

### Administrador
- ✅ Acceso completo a todas las funcionalidades
- ✅ Gestión de usuarios y roles
- ✅ CRUD completo de productos
- ✅ Reportes avanzados

### Gerente
- ✅ Gestión de productos de su tienda
- ✅ Reportes de su tienda
- ✅ Actualización de precios y stock
- ❌ No puede gestionar usuarios
- ❌ No puede eliminar productos premium

### Empleado
- ✅ Consulta de productos de su tienda
- ✅ Actualización de stock
- ❌ No puede modificar precios
- ❌ No puede eliminar productos

### Auditor
- ✅ Solo lectura de todos los datos
- ✅ Reportes completos
- ❌ No puede modificar nada

## 🚀 Iniciar el Frontend

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm start

# Construir para producción
npm run build
```

## 📱 Estructura de Componentes

```
src/
├── components/
│   ├── auth/           # Login y registro
│   ├── dashboard/       # Dashboard principal
│   ├── layout/          # Layout principal
│   ├── products/        # Gestión de productos
│   ├── reports/         # Reportes y gráficos
│   ├── roles/           # Gestión de roles
│   ├── users/           # Gestión de usuarios
│   └── ui/              # Componentes UI reutilizables
├── contexts/            # Contextos de React
├── services/            # Servicios API
├── types/              # Tipos TypeScript
└── utils/              # Utilidades varias
```

## 🎨 Paleta de Colores

### Morados Pasteles
- `--purple-50`: #faf5ff (fondo principal)
- `--purple-100`: #f3e8ff (cards y fondos claros)
- `--purple-200`: #e9d5ff (hover states)
- `--purple-300`: #d8b4fe (bordes)
- `--purple-400`: #c084fc (acentos)
- `--purple-500`: #a855f7 (botones primarios)
- `--purple-600`: #9333ea (links y acentos)
- `--purple-700`: #7c3aed (hover oscuro)
- `--purple-800`: #6b21a8 (textos importantes)
- `--purple-900`: #581c87 (textos principales)

### Colores Complementarios
- `--pink-400`: #f472b6 (productos premium)
- `--green-100`: #10b981 (estados positivos)
- `--yellow-100`: #f59e0b (alertas)
- `--red-100`: #ef4444 (errores)

## 🔧 Configuración

El frontend está configurado para conectar con el backend en `http://localhost:3000/api` mediante proxy.

## 📱 Responsive Design

- **Mobile-first**: Diseño optimizado para móviles
- **Tablet**: Adaptación para tablets
- **Desktop**: Experiencia completa en escritorio
- **Breakpoints**: 768px (tablet), 1024px (desktop)

## 🎯 Features de UX

- **Loading states**: Indicadores de carga
- **Error handling**: Mensajes claros de error
- **Empty states**: Estados vacíos informativos
- **Hover effects**: Retroalimentación visual
- **Transitions**: Animaciones suaves
- **Accessibility**: Soporte para lectores de pantalla

## 🔄 Flujo de Usuario

1. **Login** → Dashboard
2. **Dashboard** → Navegación por módulos
3. **Productos** → CRUD según permisos
4. **Usuarios** → Solo administradores
5. **Reportes** → Visualizaciones interactivas

## 🛡️ Seguridad Implementada

- **Token management**: Almacenamiento seguro de JWT
- **Route protection**: Middleware de autenticación
- **Role-based access**: Control por permisos
- **Input validation**: Validación en frontend y backend
- **XSS protection**: Sanitización de datos

## 📊 Componentes de Gráficos

- **BarChart**: Valor por categoría
- **PieChart**: Distribución de productos
- **Responsive charts**: Adaptación al tamaño
- **Interactive tooltips**: Información detallada
- **Custom colors**: Paleta morada consistente
