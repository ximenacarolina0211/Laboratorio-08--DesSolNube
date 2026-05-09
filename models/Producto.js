const pool = require('../config/database');

class Producto {
    static async crear(productoData) {
        const { nombre, descripcion, precio, stock, categoria, tienda_id, es_premium, creado_por } = productoData;
        const [result] = await pool.execute(
            'INSERT INTO productos (nombre, descripcion, precio, stock, categoria, tienda_id, es_premium, creado_por) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [nombre, descripcion, precio, stock, categoria, tienda_id, es_premium, creado_por]
        );
        return result.insertId;
    }

    static async obtenerTodos(usuario) {
        let query = `
            SELECT p.*, t.nombre as tienda_nombre, u.nombre_completo as creador_nombre
            FROM productos p
            JOIN tiendas t ON p.tienda_id = t.id
            JOIN usuarios u ON p.creado_por = u.id
        `;
        
        const params = [];
        
        // ABAC: Filtrar por tienda según rol
        if (usuario.roles.includes('Gerente') || usuario.roles.includes('Empleado')) {
            query += ' WHERE p.tienda_id = ?';
            params.push(usuario.tienda_id);
        }
        
        query += ' ORDER BY p.fecha_creacion DESC';
        
        const [rows] = await pool.execute(query, params);
        return rows;
    }

    static async obtenerPorId(id, usuario) {
        let query = `
            SELECT p.*, t.nombre as tienda_nombre, u.nombre_completo as creador_nombre
            FROM productos p
            JOIN tiendas t ON p.tienda_id = t.id
            JOIN usuarios u ON p.creado_por = u.id
            WHERE p.id = ?
        `;
        
        const params = [id];
        
        // ABAC: Verificar acceso por tienda
        if (usuario.roles.includes('Gerente') || usuario.roles.includes('Empleado')) {
            query += ' AND p.tienda_id = ?';
            params.push(usuario.tienda_id);
        }
        
        const [rows] = await pool.execute(query, params);
        return rows[0] || null;
    }

    static async actualizar(id, productoData, usuario) {
        const { nombre, descripcion, precio, stock, categoria, es_premium } = productoData;
        
        // Verificar permisos y construir query dinámicamente según rol
        let setClause = [];
        let params = [];
        
        if (usuario.roles.includes('Administrador')) {
            // Admin puede actualizar todo
            if (nombre !== undefined) { setClause.push('nombre = ?'); params.push(nombre); }
            if (descripcion !== undefined) { setClause.push('descripcion = ?'); params.push(descripcion); }
            if (precio !== undefined) { setClause.push('precio = ?'); params.push(precio); }
            if (stock !== undefined) { setClause.push('stock = ?'); params.push(stock); }
            if (categoria !== undefined) { setClause.push('categoria = ?'); params.push(categoria); }
            if (es_premium !== undefined) { setClause.push('es_premium = ?'); params.push(es_premium); }
        } else if (usuario.roles.includes('Gerente')) {
            // Gerente puede actualizar todo excepto categoría
            if (nombre !== undefined) { setClause.push('nombre = ?'); params.push(nombre); }
            if (descripcion !== undefined) { setClause.push('descripcion = ?'); params.push(descripcion); }
            if (precio !== undefined) { setClause.push('precio = ?'); params.push(precio); }
            if (stock !== undefined) { setClause.push('stock = ?'); params.push(stock); }
            if (es_premium !== undefined) { setClause.push('es_premium = ?'); params.push(es_premium); }
        } else if (usuario.roles.includes('Empleado')) {
            // Empleado solo puede actualizar stock
            if (stock !== undefined) { setClause.push('stock = ?'); params.push(stock); }
        }
        
        if (setClause.length === 0) {
            throw new Error('No tienes permisos para actualizar los campos solicitados');
        }
        
        setClause.push('fecha_actualizacion = CURRENT_TIMESTAMP');
        params.push(id);
        
        // Verificar que el producto pertenezca a la tienda del usuario (excepto admin)
        let whereClause = 'WHERE id = ?';
        if (!usuario.roles.includes('Administrador')) {
            whereClause += ' AND tienda_id = ?';
            params.push(usuario.tienda_id);
        }
        
        const query = `UPDATE productos SET ${setClause.join(', ')} ${whereClause}`;
        const [result] = await pool.execute(query, params);
        
        return result.affectedRows > 0;
    }

    static async eliminar(id, usuario) {
        // ABAC: Verificar permisos de eliminación
        let query = 'DELETE FROM productos WHERE id = ?';
        let params = [id];
        
        if (usuario.roles.includes('Administrador')) {
            // Admin puede eliminar cualquier producto
        } else if (usuario.roles.includes('Gerente')) {
            // Gerente solo puede eliminar productos no premium de su tienda
            query += ' AND tienda_id = ? AND es_premium = FALSE';
            params.push(usuario.tienda_id);
        } else {
            // Empleado y Auditor no pueden eliminar
            throw new Error('No tienes permisos para eliminar productos');
        }
        
        const [result] = await pool.execute(query, params);
        return result.affectedRows > 0;
    }

    static async verificarAcceso(usuario, accion, productoId = null) {
        if (usuario.roles.includes('Administrador')) {
            return { permitido: true };
        }
        
        if (usuario.roles.includes('Auditor') && accion !== 'SELECT') {
            return { permitido: false, motivo: 'Auditores solo tienen permisos de lectura' };
        }
        
        if (productoId) {
            const producto = await this.obtenerPorId(productoId, { roles: ['Administrador'] });
            if (!producto) {
                return { permitido: false, motivo: 'Producto no encontrado' };
            }
            
            // Verificar que el producto pertenezca a la tienda del usuario
            if (usuario.roles.includes('Gerente') || usuario.roles.includes('Empleado')) {
                if (producto.tienda_id !== usuario.tienda_id) {
                    return { permitido: false, motivo: 'No tienes acceso a productos de otras tiendas' };
                }
            }
            
            // Reglas específicas por rol y acción
            if (accion === 'DELETE' && usuario.roles.includes('Gerente') && producto.es_premium) {
                return { permitido: false, motivo: 'Gerentes no pueden eliminar productos premium' };
            }
            
            if (accion === 'INSERT' && usuario.roles.includes('Empleado') && productoData?.es_premium) {
                return { permitido: false, motivo: 'Empleados no pueden crear productos premium' };
            }
        }
        
        return { permitido: true };
    }
}

module.exports = Producto;
