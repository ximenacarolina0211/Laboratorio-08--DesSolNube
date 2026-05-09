const mysql = require('mysql2/promise');
require('dotenv').config();
const fs = require('fs');
const path = require('path');

async function setupDatabase() {
    try {
        console.log('🔧 Configurando base de datos TechStore...');
        
        // Conectar a MySQL sin especificar base de datos
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || ''
        });

        // Leer y ejecutar script de setup
        const setupSQL = fs.readFileSync(path.join(__dirname, '../database/setup.sql'), 'utf8');
        
        // Separar y ejecutar cada statement
        const statements = setupSQL.split(';').filter(stmt => stmt.trim());
        
        for (const statement of statements) {
            if (statement.trim()) {
                await connection.execute(statement);
            }
        }
        
        console.log('✅ Base de datos creada exitosamente');
        
        // Leer y ejecutar script de seed
        const seedSQL = fs.readFileSync(path.join(__dirname, '../database/seed.sql'), 'utf8');
        const seedStatements = seedSQL.split(';').filter(stmt => stmt.trim());
        
        for (const statement of seedStatements) {
            if (statement.trim()) {
                await connection.execute(statement);
            }
        }
        
        console.log('✅ Datos de prueba insertados exitosamente');
        
        await connection.end();
        
        console.log('\n🎉 Setup completado!');
        console.log('\n📋 Usuarios de prueba creados:');
        console.log('👑 Admin: admin@techstore.com (password: Test123!)');
        console.log('🏢 Gerente Lima: gerente_lima@techstore.com (password: Test123!)');
        console.log('👤 Empleado Lima: empleado_lima@techstore.com (password: Test123!)');
        console.log('🏢 Gerente Trujillo: gerente_trujillo@techstore.com (password: Test123!)');
        console.log('👤 Empleado Trujillo: empleado_trujillo@techstore.com (password: Test123!)');
        console.log('🔍 Auditor: auditor@techstore.com (password: Test123!)');
        console.log('\n🚀 Inicia el servidor con: npm start');
        
    } catch (error) {
        console.error('❌ Error en el setup:', error.message);
        process.exit(1);
    }
}

if (require.main === module) {
    setupDatabase();
}

module.exports = setupDatabase;
