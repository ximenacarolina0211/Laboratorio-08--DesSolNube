const express = require('express');
const ProductoController = require('../controllers/producto.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const { productoABAC } = require('../middlewares/abac.middleware');

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authMiddleware);

// Crear producto
router.post('/', 
    productoABAC('INSERT'),
    ProductoController.validacionesCrear,
    ProductoController.crear
);

// Obtener todos los productos
router.get('/', 
    productoABAC('SELECT'),
    ProductoController.obtenerTodos
);

// Reportes (solo gerentes y administradores)
router.get('/reports/inventory', 
    productoABAC('SELECT'),
    ProductoController.obtenerReportes
);

// Obtener producto por ID
router.get('/:id', 
    productoABAC('SELECT'),
    ProductoController.obtenerPorId
);

// Actualizar producto
router.put('/:id', 
    productoABAC('UPDATE'),
    ProductoController.validacionesActualizar,
    ProductoController.actualizar
);

// Eliminar producto
router.delete('/:id', 
    productoABAC('DELETE'),
    ProductoController.eliminar
);

module.exports = router;
