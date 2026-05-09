const bcrypt = require('bcrypt');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

async function fixPasswords() {
    try {
        console.log('🔧 Corrigiendo hashes de contraseñas...');
        
        const dbPath = path.join(__dirname, '..', 'techstore.db');
        const db = new sqlite3.Database(dbPath);
        
        // Generar hash correcto para "Test123!"
        const password = 'Test123!';
        const hashedPassword = await bcrypt.hash(password, 10);
        console.log('Hash generado:', hashedPassword);
        
        // Actualizar todos los usuarios con el hash correcto
        const users = [
            { email: 'admin@techstore.com', name: 'Administrador Sistema' },
            { email: 'gerente_lima@techstore.com', name: 'Gerente Tienda Lima' },
            { email: 'empleado_lima@techstore.com', name: 'Empleado Tienda Lima' },
            { email: 'gerente_trujillo@techstore.com', name: 'Gerente Tienda Trujillo' },
            { email: 'empleado_trujillo@techstore.com', name: 'Empleado Tienda Trujillo' },
            { email: 'auditor@techstore.com', name: 'Auditor Sistema' }
        ];
        
        for (const user of users) {
            await new Promise((resolve, reject) => {
                db.run(
                    'UPDATE usuarios SET password = ? WHERE email = ?',
                    [hashedPassword, user.email],
                    (err) => {
                        if (err) reject(err);
                        else resolve();
                    }
                );
            });
            console.log(`✅ Contraseña actualizada para: ${user.email}`);
        }
        
        db.close();
        console.log('\n🎉 Contraseñas corregidas exitosamente!');
        console.log('🔑 Todos los usuarios ahora usan: Test123!');
        
    } catch (error) {
        console.error('❌ Error corrigiendo contraseñas:', error.message);
        process.exit(1);
    }
}

if (require.main === module) {
    fixPasswords();
}

module.exports = fixPasswords;
