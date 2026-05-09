const PolicyEngine = require('../utils/policy-engine');
const Producto = require('../models/Producto');

const abacMiddleware = (accion, recurso) => {
    return async (req, res, next) => {
        try {
            const usuario = req.usuario;
            const recursoId = req.params.id;
            
            // Para productos, necesitamos obtener el producto para evaluar atributos
            if (recurso === 'productos') {
                // Para SELECT (listado), no hay producto específico: permitimos y el filtro real lo hace el modelo (por tienda)
                // Para SELECT/UPDATE/DELETE sobre un producto específico, cargamos el producto para evaluar atributos (tienda, premium)
                // Para INSERT, evaluamos con el body del request
                const atributos = {};

                if (accion === 'SELECT' && !recursoId) {
                    // Permitir acceso al listado; para roles por tienda, usamos la tienda del usuario como atributo
                    atributos.tienda_id = usuario.tienda_id;
                    const resultado = PolicyEngine.evaluarPermiso(usuario, accion, 'productos', atributos);
                    if (!resultado.permitido) {
                        return res.status(403).json({
                            error: 'Acceso denegado',
                            motivo: resultado.motivo || 'No tienes permisos para esta acción',
                            rol: resultado.rol
                        });
                    }

                    await PolicyEngine.logAccion(
                        usuario,
                        accion,
                        recurso,
                        null,
                        { atributos, resultado },
                        req.ip
                    );

                    return next();
                }

                if (accion === 'INSERT') {
                    atributos.tienda_id = req.body?.tienda_id;
                    atributos.es_premium = req.body?.es_premium || false;
                    const resultado = PolicyEngine.evaluarPermiso(usuario, accion, 'productos', atributos);
                    if (!resultado.permitido) {
                        return res.status(403).json({
                            error: 'Acceso denegado',
                            motivo: resultado.motivo || 'No tienes permisos para esta acción',
                            rol: resultado.rol
                        });
                    }

                    await PolicyEngine.logAccion(
                        usuario,
                        accion,
                        recurso,
                        null,
                        { atributos, resultado },
                        req.ip
                    );

                    return next();
                }

                // UPDATE/DELETE/SELECT por id: obtener producto real para evaluar atributos
                const producto = await Producto.obtenerPorId(recursoId, { roles: ['Administrador'] });
                if (!producto) {
                    return res.status(404).json({
                        error: 'Producto no encontrado'
                    });
                }

                atributos.tienda_id = producto.tienda_id;
                atributos.es_premium = producto.es_premium;

                if (accion === 'UPDATE') {
                    // Detectar cambio de categoría por el payload, no por el valor actual de la DB
                    atributos.categoria_change = Object.prototype.hasOwnProperty.call(req.body || {}, 'categoria');
                    // Empleado: solo stock (permitimos stock + nada más)
                    const keys = Object.keys(req.body || {});
                    atributos.solo_stock = keys.length === 1 && keys[0] === 'stock';
                }

                const resultado = PolicyEngine.evaluarPermiso(usuario, accion, 'productos', atributos);
                
                if (!resultado.permitido) {
                    return res.status(403).json({
                        error: 'Acceso denegado',
                        motivo: resultado.motivo || 'No tienes permisos para esta acción',
                        rol: resultado.rol
                    });
                }
                
                // Log de la acción
                await PolicyEngine.logAccion(
                    usuario,
                    accion,
                    recurso,
                    recursoId,
                    { atributos, resultado },
                    req.ip
                );
            } else {
                // Para otros recursos (roles, usuarios)
                const resultado = PolicyEngine.evaluarPermiso(usuario, accion, recurso);
                
                if (!resultado.permitido) {
                    return res.status(403).json({
                        error: 'Acceso denegado',
                        motivo: resultado.motivo || 'No tienes permisos para esta acción',
                        rol: resultado.rol
                    });
                }
                
                // Log de la acción
                await PolicyEngine.logAccion(
                    usuario,
                    accion,
                    recurso,
                    recursoId,
                    { resultado: resultado },
                    req.ip
                );
            }
            
            next();
        } catch (error) {
            console.error('Error en middleware ABAC:', error);
            return res.status(500).json({
                error: 'Error en verificación de políticas de acceso.'
            });
        }
    };
};

// Middleware específico para productos
const productoABAC = (accion) => {
    return abacMiddleware(accion, 'productos');
};

// Middleware específico para roles
const rolABAC = (accion) => {
    return abacMiddleware(accion, 'roles');
};

// Middleware específico para usuarios
const usuarioABAC = (accion) => {
    return abacMiddleware(accion, 'usuarios');
};

module.exports = { 
    abacMiddleware, 
    productoABAC, 
    rolABAC, 
    usuarioABAC 
};
