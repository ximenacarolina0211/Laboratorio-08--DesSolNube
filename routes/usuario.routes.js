const express = require('express');
const UsuarioController = require('../controllers/usuario.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const { rbacMiddleware } = require('../middlewares/rbac.middleware');
const { usuarioABAC } = require('../middlewares/abac.middleware');

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authMiddleware);

// Crear usuario - Solo administradores
router.post('/', 
    rbacMiddleware(['Administrador']),
    usuarioABAC('INSERT'),
    UsuarioController.validacionesCrear,
    UsuarioController.crear
);

// Obtener todos los usuarios
router.get('/', 
    usuarioABAC('SELECT'),
    UsuarioController.obtenerTodos
);

// Auditoria global - solo admin
router.get('/auditoria',
    rbacMiddleware(['Administrador']),
    UsuarioController.obtenerAuditoria
);

// Obtener usuario por ID
router.get('/:id', 
    usuarioABAC('SELECT'),
    UsuarioController.obtenerPorId
);

// Actualizar usuario
router.put('/:id', 
    usuarioABAC('UPDATE'),
    UsuarioController.validacionesActualizar,
    UsuarioController.actualizar
);

// Asignar rol a usuario - Solo administradores
router.post('/:id/asignar-rol', 
    rbacMiddleware(['Administrador']),
    UsuarioController.asignarRol
);

// Eliminar (desactivar) usuario - Solo administradores
router.delete('/:id', 
    rbacMiddleware(['Administrador']),
    usuarioABAC('DELETE'),
    UsuarioController.eliminar
);

module.exports = router;
