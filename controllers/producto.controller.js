const Producto = require('../models/Producto');
const { body, validationResult } = require('express-validator');

class ProductoController {
    static validacionesCrear = [
        body('nombre').isLength({ min: 3, max: 200 }).withMessage('El nombre debe tener entre 3 y 200 caracteres'),
        body('precio').isFloat({ min: 0 }).withMessage('El precio debe ser un número positivo'),
        body('stock').isInt({ min: 0 }).withMessage('El stock debe ser un número entero no negativo'),
        body('tienda_id').isInt({ min: 1 }).withMessage('ID de tienda inválido'),
        body('categoria').optional().isLength({ max: 100 }).withMessage('La categoría no puede exceder 100 caracteres'),
        body('es_premium').optional().isBoolean().withMessage('es_premium debe ser un booleano')
    ];

    static validacionesActualizar = [
        body('nombre').optional().isLength({ min: 3, max: 200 }).withMessage('El nombre debe tener entre 3 y 200 caracteres'),
        body('precio').optional().isFloat({ min: 0 }).withMessage('El precio debe ser un número positivo'),
        body('stock').optional().isInt({ min: 0 }).withMessage('El stock debe ser un número entero no negativo'),
        body('categoria').optional().isLength({ max: 100 }).withMessage('La categoría no puede exceder 100 caracteres'),
        body('es_premium').optional().isBoolean().withMessage('es_premium debe ser un booleano')
    ];

    static async crear(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ 
                    error: 'Datos inválidos', 
                    detalles: errors.array() 
                });
            }

            const { nombre, descripcion, precio, stock, categoria, tienda_id, es_premium } = req.body;
            const creado_por = req.usuario.id;

            const productoId = await Producto.crear({
                nombre,
                descripcion,
                precio,
                stock,
                categoria,
                tienda_id,
                es_premium: es_premium || false,
                creado_por
            });

            res.status(201).json({
                mensaje: 'Producto creado exitosamente',
                producto_id: productoId
            });
        } catch (error) {
            console.error('Error creando producto:', error);
            res.status(500).json({ 
                error: 'Error en el servidor' 
            });
        }
    }

    static async obtenerTodos(req, res) {
        try {
            const productos = await Producto.obtenerTodos(req.usuario);
            res.json(productos);
        } catch (error) {
            console.error('Error obteniendo productos:', error);
            res.status(500).json({ 
                error: 'Error en el servidor' 
            });
        }
    }

    static async obtenerPorId(req, res) {
        try {
            const { id } = req.params;
            const producto = await Producto.obtenerPorId(id, req.usuario);

            if (!producto) {
                return res.status(404).json({ 
                    error: 'Producto no encontrado o sin acceso' 
                });
            }

            res.json(producto);
        } catch (error) {
            console.error('Error obteniendo producto:', error);
            res.status(500).json({ 
                error: 'Error en el servidor' 
            });
        }
    }

    static async actualizar(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ 
                    error: 'Datos inválidos', 
                    detalles: errors.array() 
                });
            }

            const { id } = req.params;
            const productoData = req.body;

            const actualizado = await Producto.actualizar(id, productoData, req.usuario);

            if (!actualizado) {
                return res.status(404).json({ 
                    error: 'Producto no encontrado, sin acceso o sin permisos para actualizar los campos solicitados' 
                });
            }

            res.json({
                mensaje: 'Producto actualizado exitosamente'
            });
        } catch (error) {
            console.error('Error actualizando producto:', error);
            if (error.message.includes('permisos')) {
                return res.status(403).json({ 
                    error: error.message 
                });
            }
            res.status(500).json({ 
                error: 'Error en el servidor' 
            });
        }
    }

    static async eliminar(req, res) {
        try {
            const { id } = req.params;

            const eliminado = await Producto.eliminar(id, req.usuario);

            if (!eliminado) {
                return res.status(404).json({ 
                    error: 'Producto no encontrado, sin acceso o sin permisos para eliminar' 
                });
            }

            res.json({
                mensaje: 'Producto eliminado exitosamente'
            });
        } catch (error) {
            console.error('Error eliminando producto:', error);
            if (error.message.includes('permisos')) {
                return res.status(403).json({ 
                    error: error.message 
                });
            }
            res.status(500).json({ 
                error: 'Error en el servidor' 
            });
        }
    }

    static async obtenerReportes(req, res) {
        try {
            const pool = require('../config/database');
            
            let query = `
                SELECT 
                    p.categoria,
                    COUNT(*) as total_productos,
                    SUM(p.stock) as total_stock,
                    AVG(p.precio) as precio_promedio,
                    SUM(p.precio * p.stock) as valor_total
                FROM productos p
            `;
            
            let params = [];
            
            // Admin y Auditor: todas las tiendas. Gerente (y otros con tienda): solo la suya.
            const veTodoInventario =
                req.usuario.roles.includes('Administrador') ||
                req.usuario.roles.includes('Auditor');
            if (!veTodoInventario && req.usuario.tienda_id != null) {
                query += ' WHERE p.tienda_id = ?';
                params.push(req.usuario.tienda_id);
            }
            
            query += ' GROUP BY p.categoria ORDER BY valor_total DESC';
            
            const [rows] = await pool.execute(query, params);
            
            // Reporte de productos bajos en stock
            let stockQuery = `
                SELECT p.*, t.nombre as tienda_nombre
                FROM productos p
                JOIN tiendas t ON p.tienda_id = t.id
                WHERE p.stock < 10
            `;
            
            let stockParams = [];
            
            if (!veTodoInventario && req.usuario.tienda_id != null) {
                stockQuery += ' AND p.tienda_id = ?';
                stockParams.push(req.usuario.tienda_id);
            }
            
            stockQuery += ' ORDER BY p.stock ASC';
            
            const [stockRows] = await pool.execute(stockQuery, stockParams);
            
            res.json({
                reporte_categorias: rows,
                productos_bajo_stock: stockRows
            });
        } catch (error) {
            console.error('Error generando reportes:', error);
            res.status(500).json({ 
                error: 'Error en el servidor' 
            });
        }
    }
}

module.exports = ProductoController;
