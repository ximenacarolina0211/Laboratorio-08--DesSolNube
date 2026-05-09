const express = require('express');
const AuthController = require('../controllers/auth.controller');
const authMiddleware = require('../middlewares/auth.middleware');

const router = express.Router();

// Registro y login (públicos)
router.post('/register', 
    AuthController.validacionesRegistro,
    AuthController.registrar
);

router.post('/login', 
    AuthController.validacionesLogin,
    AuthController.login
);

// Perfil actual (requiere autenticación)
router.get('/me',
    authMiddleware,
    AuthController.me
);

// MFA
router.post('/verify-mfa', AuthController.verificarMFA);
router.post('/request-mfa-code', AuthController.solicitarMFACode);

// Configurar MFA (requiere autenticación)
router.post('/setup-mfa', 
    authMiddleware, 
    AuthController.configurarMFA
);

module.exports = router;
