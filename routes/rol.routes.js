const express = require('express');
const RolController = require('../controllers/rol.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const { rbacMiddleware } = require('../middlewares/rbac.middleware');
const { rolABAC } = require('../middlewares/abac.middleware');

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authMiddleware);

// Crear rol - Solo administradores
router.post('/', 
    rbacMiddleware(['Administrador']),
    rolABAC('INSERT'),
    RolController.validacionesCrear,
    RolController.crear
);

// Obtener todos los roles - Todos los usuarios autenticados
router.get('/', 
    rolABAC('SELECT'),
    RolController.obtenerTodos
);

// Obtener rol por ID - Todos los usuarios autenticados
router.get('/:id', 
    rolABAC('SELECT'),
    RolController.obtenerPorId
);

// Actualizar rol - Solo administradores
router.put('/:id', 
    rbacMiddleware(['Administrador']),
    rolABAC('UPDATE'),
    RolController.validacionesCrear,
    RolController.actualizar
);

// Eliminar rol - Solo administradores
router.delete('/:id', 
    rbacMiddleware(['Administrador']),
    rolABAC('DELETE'),
    RolController.eliminar
);

module.exports = router;
