const Usuario = require('../models/Usuario');
const { body, validationResult } = require('express-validator');

class UsuarioController {
    static validacionesCrear = [
        body('email').isEmail().normalizeEmail().withMessage('Email inválido'),
        body('password').isLength({ min: 8 }).matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/).withMessage('La contraseña debe tener al menos 8 caracteres, una mayúscula, un número y un carácter especial'),
        body('nombre_completo').isLength({ min: 3 }).withMessage('El nombre completo debe tener al menos 3 caracteres'),
        body('tienda_id').isInt({ min: 1 }).withMessage('ID de tienda inválido')
    ];

    static validacionesActualizar = [
        body('nombre_completo').optional().isLength({ min: 3 }).withMessage('El nombre completo debe tener al menos 3 caracteres'),
        body('tienda_id').optional().isInt({ min: 1 }).withMessage('ID de tienda inválido'),
        body('activo').optional().isBoolean().withMessage('activo debe ser un booleano')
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

            const { email, password, nombre_completo, tienda_id } = req.body;

            // Verificar si el email ya existe
            const usuarioExistente = await Usuario.buscarPorEmail(email);
            if (usuarioExistente) {
                return res.status(400).json({ 
                    error: 'El email ya está registrado' 
                });
            }

            // Crear usuario
            const usuarioId = await Usuario.crear({
                email,
                password,
                nombre_completo,
                tienda_id
            });

            // Asignar rol de Empleado por defecto
            await Usuario.asignarRol(usuarioId, 3, req.usuario.id);

            res.status(201).json({
                mensaje: 'Usuario creado exitosamente',
                usuario_id: usuarioId
            });
        } catch (error) {
            console.error('Error creando usuario:', error);
            res.status(500).json({ 
                error: 'Error en el servidor' 
            });
        }
    }

    static async obtenerTodos(req, res) {
        try {
            const pool = require('../config/database');
            
            let query = `
                SELECT u.id, u.email, u.nombre_completo, u.tienda_id, u.activo, u.fecha_creacion,
                       t.nombre as tienda_nombre,
                       GROUP_CONCAT(r.nombre) as roles
                FROM usuarios u
                LEFT JOIN tiendas t ON u.tienda_id = t.id
                LEFT JOIN usuario_roles ur ON u.id = ur.usuario_id
                LEFT JOIN roles r ON ur.rol_id = r.id
                WHERE 1=1
            `;
            
            let params = [];
            
            // Admin y Auditor: todos los usuarios. Resto con tienda asignada: solo su tienda.
            const veTodosUsuarios =
                req.usuario.roles.includes('Administrador') ||
                req.usuario.roles.includes('Auditor');
            if (!veTodosUsuarios && req.usuario.tienda_id != null) {
                query += ' AND u.tienda_id = ?';
                params.push(req.usuario.tienda_id);
            }
            
            query += ' GROUP BY u.id ORDER BY u.fecha_creacion DESC';
            
            const [rows] = await pool.execute(query, params);
            
            // Formatear roles como array
            const usuarios = rows.map(row => ({
                ...row,
                roles: row.roles ? row.roles.split(',') : []
            }));
            
            res.json(usuarios);
        } catch (error) {
            console.error('Error obteniendo usuarios:', error);
            res.status(500).json({ 
                error: 'Error en el servidor' 
            });
        }
    }

    static async obtenerPorId(req, res) {
        try {
            const { id } = req.params;
            const usuario = await Usuario.buscarPorId(id);

            if (!usuario) {
                return res.status(404).json({ 
                    error: 'Usuario no encontrado' 
                });
            }

            // Admin y Auditor pueden ver cualquier usuario; resto solo misma tienda (si tiene tienda).
            const puedeVerCualquierUsuario =
                req.usuario.roles.includes('Administrador') ||
                req.usuario.roles.includes('Auditor');
            if (!puedeVerCualquierUsuario && req.usuario.tienda_id != null) {
                if (usuario.tienda_id !== req.usuario.tienda_id) {
                    return res.status(403).json({
                        error: 'No tienes permisos para ver usuarios de otras tiendas'
                    });
                }
            }

            res.json(usuario);
        } catch (error) {
            console.error('Error obteniendo usuario:', error);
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
            const { nombre_completo, tienda_id, activo } = req.body;

            // Verificar si el usuario existe y permisos
            const usuario = await Usuario.buscarPorId(id);
            if (!usuario) {
                return res.status(404).json({ 
                    error: 'Usuario no encontrado' 
                });
            }

            // Verificar permisos
            if (!req.usuario.roles.includes('Administrador')) {
                if (usuario.tienda_id !== req.usuario.tienda_id) {
                    return res.status(403).json({ 
                        error: 'No tienes permisos para modificar usuarios de otras tiendas' 
                    });
                }
            }

            const pool = require('../config/database');
            const updates = [];
            const params = [];

            if (nombre_completo !== undefined) {
                updates.push('nombre_completo = ?');
                params.push(nombre_completo);
            }

            if (tienda_id !== undefined && req.usuario.roles.includes('Administrador')) {
                updates.push('tienda_id = ?');
                params.push(tienda_id);
            }

            if (activo !== undefined && req.usuario.roles.includes('Administrador')) {
                updates.push('activo = ?');
                params.push(activo);
            }

            if (updates.length === 0) {
                return res.status(400).json({ 
                    error: 'No hay campos para actualizar' 
                });
            }

            params.push(id);
            const query = `UPDATE usuarios SET ${updates.join(', ')} WHERE id = ?`;
            
            const [result] = await pool.execute(query, params);

            if (result.affectedRows === 0) {
                return res.status(404).json({ 
                    error: 'Usuario no encontrado' 
                });
            }

            res.json({
                mensaje: 'Usuario actualizado exitosamente'
            });
        } catch (error) {
            console.error('Error actualizando usuario:', error);
            res.status(500).json({ 
                error: 'Error en el servidor' 
            });
        }
    }

    static async asignarRol(req, res) {
        try {
            const { id } = req.params;
            const { rol_id } = req.body;

            // Verificar si el usuario existe
            const usuario = await Usuario.buscarPorId(id);
            if (!usuario) {
                return res.status(404).json({ 
                    error: 'Usuario no encontrado' 
                });
            }

            // Verificar permisos
            if (!req.usuario.roles.includes('Administrador')) {
                return res.status(403).json({ 
                    error: 'Solo los administradores pueden asignar roles' 
                });
            }

            // Asignar rol
            await Usuario.asignarRol(id, rol_id, req.usuario.id);

            res.json({
                mensaje: 'Rol asignado exitosamente'
            });
        } catch (error) {
            console.error('Error asignando rol:', error);
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ 
                    error: 'El usuario ya tiene asignado este rol' 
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

            // No se puede eliminar a sí mismo
            if (parseInt(id) === req.usuario.id) {
                return res.status(400).json({ 
                    error: 'No puedes eliminar tu propio usuario' 
                });
            }

            // Verificar si el usuario existe
            const usuario = await Usuario.buscarPorId(id);
            if (!usuario) {
                return res.status(404).json({ 
                    error: 'Usuario no encontrado' 
                });
            }

            // Solo administradores pueden eliminar usuarios
            if (!req.usuario.roles.includes('Administrador')) {
                return res.status(403).json({ 
                    error: 'Solo los administradores pueden eliminar usuarios' 
                });
            }

            // Desactivar usuario en lugar de eliminar
            const pool = require('../config/database');
            const [result] = await pool.execute(
                'UPDATE usuarios SET activo = FALSE WHERE id = ?',
                [id]
            );

            if (result.affectedRows === 0) {
                return res.status(404).json({ 
                    error: 'Usuario no encontrado' 
                });
            }

            res.json({
                mensaje: 'Usuario desactivado exitosamente'
            });
        } catch (error) {
            console.error('Error eliminando usuario:', error);
            res.status(500).json({ 
                error: 'Error en el servidor' 
            });
        }
    }

    static async obtenerAuditoria(req, res) {
        try {
            if (!req.usuario.roles.includes('Administrador')) {
                return res.status(403).json({
                    error: 'Solo Administrador puede visualizar acciones de todos los perfiles'
                });
            }

            const pool = require('../config/database');
            const [rows] = await pool.execute(
                `SELECT a.id, a.accion, a.recurso, a.recurso_id, a.ip_address, a.fecha_creacion,
                        u.email as usuario_email, u.nombre_completo
                 FROM auditoria_logs a
                 LEFT JOIN usuarios u ON a.usuario_id = u.id
                 ORDER BY a.fecha_creacion DESC
                 LIMIT 200`
            );

            res.json(rows);
        } catch (error) {
            console.error('Error obteniendo auditoría:', error);
            res.status(500).json({
                error: 'Error en el servidor'
            });
        }
    }
}

module.exports = UsuarioController;
