const Rol = require('../models/Rol');
const { body, validationResult } = require('express-validator');

class RolController {
    static validacionesCrear = [
        body('nombre').isLength({ min: 2, max: 50 }).withMessage('El nombre debe tener entre 2 y 50 caracteres'),
        body('descripcion').optional().isLength({ max: 200 }).withMessage('La descripción no puede exceder 200 caracteres')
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

            const { nombre, descripcion } = req.body;

            const rolId = await Rol.crear({ nombre, descripcion });

            res.status(201).json({
                mensaje: 'Rol creado exitosamente',
                rol_id: rolId
            });
        } catch (error) {
            console.error('Error creando rol:', error);
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ 
                    error: 'El nombre del rol ya existe' 
                });
            }
            res.status(500).json({ 
                error: 'Error en el servidor' 
            });
        }
    }

    static async obtenerTodos(req, res) {
        try {
            const roles = await Rol.obtenerTodos();
            res.json(roles);
        } catch (error) {
            console.error('Error obteniendo roles:', error);
            res.status(500).json({ 
                error: 'Error en el servidor' 
            });
        }
    }

    static async obtenerPorId(req, res) {
        try {
            const { id } = req.params;
            const rol = await Rol.obtenerPorId(id);

            if (!rol) {
                return res.status(404).json({ 
                    error: 'Rol no encontrado' 
                });
            }

            // Obtener usuarios asignados a este rol
            const usuarios = await Rol.obtenerUsuariosPorRol(id);
            
            res.json({
                ...rol,
                usuarios_asignados: usuarios
            });
        } catch (error) {
            console.error('Error obteniendo rol:', error);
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
            const { nombre, descripcion } = req.body;

            const actualizado = await Rol.actualizar(id, { nombre, descripcion });

            if (!actualizado) {
                return res.status(404).json({ 
                    error: 'Rol no encontrado' 
                });
            }

            res.json({
                mensaje: 'Rol actualizado exitosamente'
            });
        } catch (error) {
            console.error('Error actualizando rol:', error);
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ 
                    error: 'El nombre del rol ya existe' 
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

            try {
                const eliminado = await Rol.eliminar(id);
                
                if (!eliminado) {
                    return res.status(404).json({ 
                        error: 'Rol no encontrado' 
                    });
                }

                res.json({
                    mensaje: 'Rol eliminado exitosamente'
                });
            } catch (error) {
                if (error.message.includes('usuarios asignados')) {
                    return res.status(400).json({ 
                        error: error.message 
                    });
                }
                throw error;
            }
        } catch (error) {
            console.error('Error eliminando rol:', error);
            res.status(500).json({ 
                error: 'Error en el servidor' 
            });
        }
    }
}

module.exports = RolController;
