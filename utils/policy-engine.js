class PolicyEngine {
    static evaluarPermiso(usuario, accion, recurso, atributos = {}) {
        const { roles, tienda_id } = usuario;
        
        // Políticas por rol
        const politicas = {
            'Administrador': {
                'productos': {
                    'SELECT': true,
                    'INSERT': true,
                    'UPDATE': true,
                    'DELETE': true
                },
                'roles': {
                    'SELECT': true,
                    'INSERT': true,
                    'UPDATE': true,
                    'DELETE': true
                },
                'usuarios': {
                    'SELECT': true,
                    'INSERT': true,
                    'UPDATE': true,
                    'DELETE': true
                }
            },
            'Gerente': {
                'productos': {
                    'SELECT': () => atributos.tienda_id === tienda_id,
                    'INSERT': () => atributos.tienda_id === tienda_id,
                    'UPDATE': () => atributos.tienda_id === tienda_id && !atributos.categoria_change,
                    'DELETE': () => atributos.tienda_id === tienda_id && !atributos.es_premium
                },
                'roles': {
                    'SELECT': true,
                    'INSERT': false,
                    'UPDATE': false,
                    'DELETE': false
                },
                'usuarios': {
                    'SELECT': true,
                    'INSERT': false,
                    'UPDATE': false,
                    'DELETE': false
                }
            },
            'Empleado': {
                'productos': {
                    'SELECT': () => atributos.tienda_id === tienda_id,
                    'INSERT': () => atributos.tienda_id === tienda_id && !atributos.es_premium,
                    'UPDATE': () => atributos.tienda_id === tienda_id && atributos.solo_stock,
                    'DELETE': false
                },
                'roles': {
                    'SELECT': true,
                    'INSERT': false,
                    'UPDATE': false,
                    'DELETE': false
                },
                'usuarios': {
                    'SELECT': true,
                    'INSERT': false,
                    'UPDATE': false,
                    'DELETE': false
                }
            },
            'Auditor': {
                'productos': {
                    'SELECT': true,
                    'INSERT': false,
                    'UPDATE': false,
                    'DELETE': false
                },
                'roles': {
                    'SELECT': true,
                    'INSERT': false,
                    'UPDATE': false,
                    'DELETE': false
                },
                'usuarios': {
                    'SELECT': true,
                    'INSERT': false,
                    'UPDATE': false,
                    'DELETE': false
                }
            }
        };

        // Evaluar permiso para cada rol del usuario
        for (const rol of roles) {
            const rolPoliticas = politicas[rol];
            if (!rolPoliticas) continue;
            
            const recursoPoliticas = rolPoliticas[recurso];
            if (!recursoPoliticas) continue;
            
            const permiso = recursoPoliticas[accion];
            if (permiso === undefined) continue;
            
            // Si es booleano, retornar directamente
            if (typeof permiso === 'boolean') {
                return { permitido: permiso, rol };
            }
            
            // Si es función, evaluar con atributos
            if (typeof permiso === 'function') {
                try {
                    const resultado = permiso();
                    return { permitido: resultado, rol };
                } catch (error) {
                    return { permitido: false, motivo: `Error evaluando política: ${error.message}` };
                }
            }
        }
        
        return { permitido: false, motivo: 'No se encontraron políticas para esta acción' };
    }

    static async evaluarPermisoProducto(usuario, accion, producto = null) {
        const atributos = {};
        
        if (producto) {
            atributos.tienda_id = producto.tienda_id;
            atributos.es_premium = producto.es_premium;
        }
        
        // Para INSERT, tomar atributos del producto a crear
        if (accion === 'INSERT' && producto) {
            atributos.es_premium = producto.es_premium || false;
        }
        
        // Para UPDATE, verificar si se cambia la categoría
        if (accion === 'UPDATE' && producto) {
            atributos.categoria_change = producto.categoria !== undefined;
            atributos.solo_stock = Object.keys(producto).length === 1 && 'stock' in producto;
        }
        
        return this.evaluarPermiso(usuario, accion, 'productos', atributos);
    }

    static async logAccion(usuario, accion, recurso, recursoId, detalles, ipAddress) {
        const pool = require('../config/database');
        
        await pool.execute(
            'INSERT INTO auditoria_logs (usuario_id, accion, recurso, recurso_id, detalles, ip_address) VALUES (?, ?, ?, ?, ?, ?)',
            [usuario.id, accion, recurso, recursoId, JSON.stringify(detalles), ipAddress]
        );
    }
}

module.exports = PolicyEngine;
