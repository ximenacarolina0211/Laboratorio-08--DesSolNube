const PolicyEngine = require('../utils/policy-engine');

const rbacMiddleware = (rolesPermitidos) => {
    return async (req, res, next) => {
        try {
            const usuario = req.usuario;
            
            if (!usuario || !usuario.roles) {
                return res.status(403).json({
                    error: 'Acceso denegado. No se encontraron roles de usuario.'
                });
            }

            // Verificar si el usuario tiene alguno de los roles permitidos
            const tieneRolPermitido = rolesPermitidos.some(rol => 
                usuario.roles.includes(rol)
            );

            if (!tieneRolPermitido) {
                return res.status(403).json({
                    error: `Acceso denegado. Se requiere uno de estos roles: ${rolesPermitidos.join(', ')}`,
                    rolesUsuario: usuario.roles
                });
            }

            // Log de la acción
            await PolicyEngine.logAccion(
                usuario, 
                'ACCESS_CHECK', 
                req.route.path, 
                null, 
                { roles_requeridos: rolesPermitidos },
                req.ip
            );

            next();
        } catch (error) {
            console.error('Error en middleware RBAC:', error);
            return res.status(500).json({
                error: 'Error en verificación de permisos.'
            });
        }
    };
};

// Middleware para verificar rol específico
const verificarRol = (rolRequerido) => {
    return async (req, res, next) => {
        try {
            const usuario = req.usuario;
            
            if (!usuario.roles.includes(rolRequerido)) {
                return res.status(403).json({
                    error: `Acceso denegado. Se requiere rol: ${rolRequerido}`,
                    rolUsuario: usuario.roles
                });
            }

            next();
        } catch (error) {
            console.error('Error en verificación de rol:', error);
            return res.status(500).json({
                error: 'Error en verificación de rol.'
            });
        }
    };
};

module.exports = { rbacMiddleware, verificarRol };
