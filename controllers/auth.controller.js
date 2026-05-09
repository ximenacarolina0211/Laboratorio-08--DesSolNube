const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');
const MFAUtils = require('../utils/mfa.utils');
const { body, validationResult } = require('express-validator');

class AuthController {
    static mfaIntentos = new Map();
    static validacionesRegistro = [
        body('email').isEmail().normalizeEmail().withMessage('Email inválido'),
        body('password').isLength({ min: 8 }).matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/).withMessage('La contraseña debe tener al menos 8 caracteres, una mayúscula, un número y un carácter especial'),
        body('nombre_completo').isLength({ min: 3 }).withMessage('El nombre completo debe tener al menos 3 caracteres'),
        body('tienda_id').isInt({ min: 1 }).withMessage('ID de tienda inválido')
    ];

    static validacionesLogin = [
        body('email').isEmail().normalizeEmail().withMessage('Email inválido'),
        body('password').notEmpty().withMessage('La contraseña es requerida')
    ];

    static async registrar(req, res) {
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
                tienda_id,
                mfa_habilitado: false
            });

            // Asignar rol de Empleado por defecto
            await Usuario.asignarRol(usuarioId, 3, 1); // 3 = Empleado, 1 = Admin

            res.status(201).json({
                mensaje: 'Usuario registrado exitosamente',
                usuario_id: usuarioId
            });
        } catch (error) {
            console.error('Error en registro:', error);
            res.status(500).json({ 
                error: 'Error en el servidor' 
            });
        }
    }

    static async login(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ 
                    error: 'Datos inválidos', 
                    detalles: errors.array() 
                });
            }

            const { email, password } = req.body;

            // Verificar si el usuario está bloqueado
            const estaBloqueado = await Usuario.estaBloqueado(email);
            if (estaBloqueado) {
                return res.status(423).json({ 
                    error: 'Usuario bloqueado temporalmente. Intenta más tarde.' 
                });
            }

            // Buscar usuario
            const usuario = await Usuario.buscarPorEmail(email);
            if (!usuario) {
                await Usuario.actualizarIntentosFallidos(email);
                return res.status(401).json({ 
                    error: 'Credenciales inválidas' 
                });
            }

            // Verificar contraseña
            const passwordValido = await Usuario.verificarPassword(password, usuario.password);
            if (!passwordValido) {
                const bloqueado = await Usuario.actualizarIntentosFallidos(email);
                if (bloqueado) {
                    return res.status(423).json({ 
                        error: 'Usuario bloqueado temporalmente por múltiples intentos fallidos.' 
                    });
                }
                return res.status(401).json({ 
                    error: 'Credenciales inválidas' 
                });
            }

            // Resetear intentos fallidos
            await Usuario.resetearIntentos(email);

            // Si el usuario tiene MFA habilitado, solicitar código
            if (usuario.mfa_habilitado) {
                AuthController.mfaIntentos.set(usuario.id, 0);
                const tempToken = jwt.sign(
                    { id: usuario.id, mfa_pending: true },
                    process.env.JWT_SECRET,
                    { expiresIn: '5m' }
                );

                return res.json({
                    mensaje: 'Se requiere verificación MFA',
                    requiere_mfa: true,
                    temp_token: tempToken,
                    mfa_tipo: usuario.mfa_secret ? 'TOTP' : 'EMAIL'
                });
            }

            // Generar token JWT completo
            const token = jwt.sign(
                { id: usuario.id },
                process.env.JWT_SECRET,
                { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
            );

            res.json({
                mensaje: 'Login exitoso',
                token,
                usuario: {
                    id: usuario.id,
                    email: usuario.email,
                    nombre_completo: usuario.nombre_completo,
                    roles: await Usuario.obtenerRoles(usuario.id)
                }
            });
        } catch (error) {
            console.error('Error en login:', error);
            res.status(500).json({ 
                error: 'Error en el servidor' 
            });
        }
    }

    static async verificarMFA(req, res) {
        try {
            const { temp_token, mfa_code, mfa_tipo } = req.body;

            // Verificar token temporal
            const decoded = jwt.verify(temp_token, process.env.JWT_SECRET);
            if (!decoded.mfa_pending) {
                return res.status(400).json({ 
                    error: 'Token inválido' 
                });
            }

            const usuario = await Usuario.buscarPorId(decoded.id);
            if (!usuario) {
                return res.status(401).json({ 
                    error: 'Usuario no encontrado' 
                });
            }

            const intentosPrevios = AuthController.mfaIntentos.get(usuario.id) || 0;
            if (intentosPrevios >= 3) {
                return res.status(423).json({
                    error: 'Demasiados intentos MFA. Inicia sesión nuevamente.'
                });
            }

            let verificacionExitosa = false;

            if (mfa_tipo === 'TOTP' && usuario.mfa_secret) {
                verificacionExitosa = MFAUtils.verificarTOTP(mfa_code, usuario.mfa_secret);
            } else if (mfa_tipo === 'EMAIL') {
                verificacionExitosa = await MFAUtils.verificarCodigoEmail(usuario.id, mfa_code);
            }

            if (!verificacionExitosa) {
                const nuevosIntentos = intentosPrevios + 1;
                AuthController.mfaIntentos.set(usuario.id, nuevosIntentos);
                return res.status(401).json({ 
                    error: nuevosIntentos >= 3
                        ? 'Máximo de intentos MFA alcanzado. Inicia sesión nuevamente.'
                        : `Código MFA inválido. Intentos restantes: ${3 - nuevosIntentos}`
                });
            }

            AuthController.mfaIntentos.delete(usuario.id);

            // Generar token JWT completo
            const token = jwt.sign(
                { id: usuario.id },
                process.env.JWT_SECRET,
                { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
            );

            res.json({
                mensaje: 'Verificación MFA exitosa',
                token,
                usuario: {
                    id: usuario.id,
                    email: usuario.email,
                    nombre_completo: usuario.nombre_completo,
                    roles: await Usuario.obtenerRoles(usuario.id)
                }
            });
        } catch (error) {
            console.error('Error en verificación MFA:', error);
            if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
                return res.status(401).json({ 
                    error: 'Token temporal inválido o expirado' 
                });
            }
            res.status(500).json({ 
                error: 'Error en el servidor' 
            });
        }
    }

    static async solicitarMFACode(req, res) {
        try {
            const { temp_token } = req.body;

            const decoded = jwt.verify(temp_token, process.env.JWT_SECRET);
            if (!decoded.mfa_pending) {
                return res.status(400).json({ 
                    error: 'Token inválido' 
                });
            }

            const usuario = await Usuario.buscarPorId(decoded.id);
            if (!usuario) {
                return res.status(401).json({ 
                    error: 'Usuario no encontrado' 
                });
            }

            // Generar y enviar código por email
            const codigo = await MFAUtils.generarCodigoEmail(usuario.id);
            const emailEnviado = await MFAUtils.enviarEmailCodigo(usuario.email, codigo);

            if (!emailEnviado) {
                return res.status(500).json({ 
                    error: 'Error enviando código de verificación' 
                });
            }

            res.json({
                mensaje: 'Código de verificación enviado al email'
            });
        } catch (error) {
            console.error('Error solicitando código MFA:', error);
            res.status(500).json({ 
                error: 'Error en el servidor' 
            });
        }
    }

    static async configurarMFA(req, res) {
        try {
            const usuario = req.usuario;
            const { tipo } = req.body; // 'TOTP' o 'EMAIL'

            if (tipo === 'TOTP') {
                // Generar secret para TOTP
                const secret = MFAUtils.generarSecret();
                const qrCode = MFAUtils.generarQRCode(secret);

                await Usuario.actualizarMFA(usuario.id, secret.base32, true);

                res.json({
                    mensaje: 'MFA TOTP configurado',
                    secret: secret.base32,
                    qr_code: qrCode
                });
            } else if (tipo === 'EMAIL') {
                await Usuario.actualizarMFA(usuario.id, null, true);

                res.json({
                    mensaje: 'MFA por email configurado'
                });
            } else {
                res.status(400).json({
                    error: 'Tipo de MFA inválido'
                });
            }
        } catch (error) {
            console.error('Error configurando MFA:', error);
            res.status(500).json({ 
                error: 'Error en el servidor' 
            });
        }
    }

    static async me(req, res) {
        try {
            const usuario = req.usuario;
            res.json({
                id: usuario.id,
                email: usuario.email,
                nombre_completo: usuario.nombre_completo,
                tienda_id: usuario.tienda_id,
                tienda_nombre: usuario.tienda_nombre,
                roles: usuario.roles || []
            });
        } catch (error) {
            console.error('Error obteniendo perfil:', error);
            res.status(500).json({
                error: 'Error en el servidor'
            });
        }
    }
}

module.exports = AuthController;
