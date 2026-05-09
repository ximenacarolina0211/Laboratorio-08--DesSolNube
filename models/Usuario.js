const pool = require('../config/database');
const bcrypt = require('bcrypt');

class Usuario {
    static async crear(userData) {
        const { email, password, nombre_completo, tienda_id, mfa_habilitado = false } = userData;
        
        // Hash de la contraseña
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const [result] = await pool.execute(
            'INSERT INTO usuarios (email, password, nombre_completo, tienda_id, mfa_habilitado) VALUES (?, ?, ?, ?, ?)',
            [email, hashedPassword, nombre_completo, tienda_id, mfa_habilitado]
        );
        
        return result.insertId;
    }

    static async buscarPorEmail(email) {
        const [rows] = await pool.execute(
            'SELECT u.*, t.nombre as tienda_nombre FROM usuarios u LEFT JOIN tiendas t ON u.tienda_id = t.id WHERE u.email = ? AND u.activo = 1',
            [email]
        );
        return rows[0] || null;
    }

    static async buscarPorId(id) {
        const [rows] = await pool.execute(
            `SELECT u.*, t.nombre as tienda_nombre, 
                    GROUP_CONCAT(r.nombre) as roles
             FROM usuarios u 
             LEFT JOIN tiendas t ON u.tienda_id = t.id
             LEFT JOIN usuario_roles ur ON u.id = ur.usuario_id
             LEFT JOIN roles r ON ur.rol_id = r.id
             WHERE u.id = ? AND u.activo = 1
             GROUP BY u.id`,
            [id]
        );
        
        if (rows[0]) {
            rows[0].roles = rows[0].roles ? rows[0].roles.split(',') : [];
        }
        return rows[0] || null;
    }

    static async verificarPassword(password, hashedPassword) {
        return await bcrypt.compare(password, hashedPassword);
    }

    static async actualizarIntentosFallidos(email) {
        await pool.execute(
            'UPDATE usuarios SET intentos_fallidos = intentos_fallidos + 1 WHERE email = ?',
            [email]
        );
        
        // Verificar si debe bloquear
        const [usuario] = await pool.execute(
            'SELECT intentos_fallidos FROM usuarios WHERE email = ?',
            [email]
        );
        
        if (usuario[0] && usuario[0].intentos_fallidos >= 5) {
            const bloqueoHasta = new Date(Date.now() + 30 * 60 * 1000); // 30 minutos
            await pool.execute(
                'UPDATE usuarios SET bloqueado_hasta = ?, intentos_fallidos = 0 WHERE email = ?',
                [bloqueoHasta, email]
            );
            return true; // Usuario bloqueado
        }
        return false;
    }

    static async resetearIntentos(email) {
        await pool.execute(
            'UPDATE usuarios SET intentos_fallidos = 0, bloqueado_hasta = NULL WHERE email = ?',
            [email]
        );
    }

    static async estaBloqueado(email) {
        try {
            const [rows] = await pool.execute(
                'SELECT bloqueado_hasta FROM usuarios WHERE email = ?',
                [email]
            );
            
            if (rows[0] && rows[0].bloqueado_hasta) {
                return new Date() < new Date(rows[0].bloqueado_hasta);
            }
            return false;
        } catch (error) {
            console.error('Error verificando bloqueo:', error);
            return false; // Si hay error, asumimos que no está bloqueado
        }
    }

    static async asignarRol(usuarioId, rolId, asignadoPor) {
        await pool.execute(
            'INSERT INTO usuario_roles (usuario_id, rol_id, asignado_por) VALUES (?, ?, ?)',
            [usuarioId, rolId, asignadoPor]
        );
    }

    static async obtenerRoles(usuarioId) {
        const [rows] = await pool.execute(
            'SELECT r.* FROM roles r JOIN usuario_roles ur ON r.id = ur.rol_id WHERE ur.usuario_id = ?',
            [usuarioId]
        );
        return rows;
    }

    static async tieneRol(usuarioId, nombreRol) {
        const [rows] = await pool.execute(
            `SELECT 1 FROM roles r 
             JOIN usuario_roles ur ON r.id = ur.rol_id 
             WHERE ur.usuario_id = ? AND r.nombre = ?`,
            [usuarioId, nombreRol]
        );
        return rows.length > 0;
    }

    static async actualizarMFA(usuarioId, mfaSecret, habilitado) {
        await pool.execute(
            'UPDATE usuarios SET mfa_secret = ?, mfa_habilitado = ? WHERE id = ?',
            [mfaSecret, habilitado, usuarioId]
        );
    }
}

module.exports = Usuario;
