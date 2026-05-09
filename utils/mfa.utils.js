const speakeasy = require('speakeasy');
const nodemailer = require('nodemailer');
const pool = require('../config/database');

class MFAUtils {
    static generarSecret() {
        return speakeasy.generateSecret({
            name: 'TechStore',
            issuer: 'TechStore',
            length: 32
        });
    }

    static generarQRCode(secret) {
        return speakeasy.otpauthURL({
            secret: secret.base32,
            label: 'TechStore',
            issuer: 'TechStore'
        });
    }

    static verificarTOTP(token, secret) {
        return speakeasy.totp.verify({
            secret: secret,
            encoding: 'base32',
            token: token,
            window: 2 // Permite 1 ventana antes y después (30s cada una)
        });
    }

    static async generarCodigoEmail(usuarioId) {
        // Generar código de 6 dígitos
        const codigo = Math.floor(100000 + Math.random() * 900000).toString();
        const expiracion = new Date(Date.now() + 5 * 60 * 1000); // 5 minutos

        // Invalidar códigos previos no usados para evitar múltiples activos
        await pool.execute(
            'UPDATE mfa_codes SET utilizado = TRUE WHERE usuario_id = ? AND tipo = ? AND utilizado = FALSE',
            [usuarioId, 'EMAIL']
        );
        
        // Guardar en base de datos
        await pool.execute(
            'INSERT INTO mfa_codes (usuario_id, codigo, tipo, expiracion) VALUES (?, ?, ?, ?)',
            [usuarioId, codigo, 'EMAIL', expiracion]
        );
        
        return codigo;
    }

    static async verificarCodigoEmail(usuarioId, codigo) {
        const ahora = new Date();

        // Tomar el último código válido para el usuario
        const [rows] = await pool.execute(
            `SELECT * FROM mfa_codes
             WHERE usuario_id = ? AND tipo = ? AND utilizado = FALSE
             ORDER BY id DESC LIMIT 1`,
            [usuarioId, 'EMAIL']
        );

        if (rows.length === 0) {
            return false;
        }

        const codigoActivo = rows[0];
        const expiro = new Date(codigoActivo.expiracion) <= ahora;

        if (expiro) {
            await pool.execute('UPDATE mfa_codes SET utilizado = TRUE WHERE id = ?', [codigoActivo.id]);
            return false;
        }

        if (codigoActivo.codigo !== codigo) {
            return false;
        }

        await pool.execute(
            'UPDATE mfa_codes SET utilizado = TRUE WHERE id = ?',
            [codigoActivo.id]
        );
        return true;
    }

    static async enviarEmailCodigo(email, codigo) {
        const transporter = nodemailer.createTransport({
            host: process.env.EMAIL_HOST,
            port: process.env.EMAIL_PORT,
            secure: false,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'Código de Verificación TechStore',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #333;">TechStore - Verificación en Dos Pasos</h2>
                    <p>Tu código de verificación es:</p>
                    <div style="background: #f0f0f0; padding: 20px; text-align: center; margin: 20px 0;">
                        <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #007bff;">${codigo}</span>
                    </div>
                    <p>Este código expirará en 5 minutos.</p>
                    <p style="color: #666; font-size: 14px;">Si no solicitaste este código, por favor ignora este email.</p>
                </div>
            `
        };

        try {
            await transporter.sendMail(mailOptions);
            return true;
        } catch (error) {
            console.error('Error enviando email:', error);
            return false;
        }
    }

    static async limpiarCodigosExpirados() {
        await pool.execute('DELETE FROM mfa_codes WHERE utilizado = TRUE');
    }
}

module.exports = MFAUtils;
