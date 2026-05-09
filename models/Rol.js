const pool = require('../config/database');

class Rol {
    static async crear(rolData) {
        const { nombre, descripcion } = rolData;
        const [result] = await pool.execute(
            'INSERT INTO roles (nombre, descripcion) VALUES (?, ?)',
            [nombre, descripcion]
        );
        return result.insertId;
    }

    static async obtenerTodos() {
        const [rows] = await pool.execute(
            'SELECT * FROM roles ORDER BY nombre'
        );
        return rows;
    }

    static async obtenerPorId(id) {
        const [rows] = await pool.execute(
            'SELECT * FROM roles WHERE id = ?',
            [id]
        );
        return rows[0] || null;
    }

    static async actualizar(id, rolData) {
        const { nombre, descripcion } = rolData;
        const [result] = await pool.execute(
            'UPDATE roles SET nombre = ?, descripcion = ? WHERE id = ?',
            [nombre, descripcion, id]
        );
        return result.affectedRows > 0;
    }

    static async eliminar(id) {
        // Verificar si hay usuarios asignados
        const [asignaciones] = await pool.execute(
            'SELECT COUNT(*) as count FROM usuario_roles WHERE rol_id = ?',
            [id]
        );
        
        if (asignaciones[0].count > 0) {
            throw new Error('No se puede eliminar el rol porque tiene usuarios asignados');
        }
        
        const [result] = await pool.execute(
            'DELETE FROM roles WHERE id = ?',
            [id]
        );
        return result.affectedRows > 0;
    }

    static async obtenerUsuariosPorRol(rolId) {
        const [rows] = await pool.execute(
            `SELECT u.* FROM usuarios u
             JOIN usuario_roles ur ON u.id = ur.usuario_id
             WHERE ur.rol_id = ? AND u.activo = TRUE`,
            [rolId]
        );
        return rows;
    }
}

module.exports = Rol;
