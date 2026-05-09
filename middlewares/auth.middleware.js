const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

const authMiddleware = async (req, res, next) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({ 
                error: 'Acceso denegado. Se requiere token de autenticación.' 
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const usuario = await Usuario.buscarPorId(decoded.id);
        
        if (!usuario) {
            return res.status(401).json({ 
                error: 'Token inválido. Usuario no encontrado.' 
            });
        }

        req.usuario = usuario;
        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ 
                error: 'Token inválido.' 
            });
        } else if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ 
                error: 'Token expirado. Por favor inicia sesión nuevamente.' 
            });
        } else {
            console.error('Error en middleware de autenticación:', error);
            return res.status(500).json({ 
                error: 'Error en el servidor de autenticación.' 
            });
        }
    }
};

module.exports = authMiddleware;
