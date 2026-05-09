const pool = require('../config/database');

async function debugLogin() {
    try {
        console.log('🔍 Depurando login...');
        
        // 1. Verificar si el usuario existe
        console.log('\n1. Buscando usuario admin@techstore.com...');
        const [rows] = await pool.execute(
            'SELECT * FROM usuarios WHERE email = ?',
            ['admin@techstore.com']
        );
        
        if (rows.length > 0) {
            console.log('✅ Usuario encontrado:', rows[0]);
            console.log('Password hash:', rows[0].password);
            console.log('Activo:', rows[0].activo);
        } else {
            console.log('❌ Usuario no encontrado');
            return;
        }
        
        // 2. Verificar roles del usuario
        console.log('\n2. Verificando roles...');
        const [roleRows] = await pool.execute(
            'SELECT r.* FROM roles r JOIN usuario_roles ur ON r.id = ur.rol_id WHERE ur.usuario_id = ?',
            [rows[0].id]
        );
        console.log('Roles:', roleRows);
        
        // 3. Probar verificación de contraseña
        console.log('\n3. Probando verificación de contraseña...');
        const bcrypt = require('bcrypt');
        const isValid = await bcrypt.compare('Test123!', rows[0].password);
        console.log('¿Contraseña válida?:', isValid);
        
        // 4. Verificar la consulta completa del login
        console.log('\n4. Probando consulta completa de login...');
        const [loginRows] = await pool.execute(
            'SELECT u.*, t.nombre as tienda_nombre FROM usuarios u LEFT JOIN tiendas t ON u.tienda_id = t.id WHERE u.email = ? AND u.activo = 1',
            ['admin@techstore.com']
        );
        console.log('Resultado login:', loginRows[0]);
        
    } catch (error) {
        console.error('❌ Error en depuración:', error);
    }
}

debugLogin();
