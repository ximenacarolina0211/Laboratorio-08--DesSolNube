const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

async function setupSQLiteDatabase() {
    try {
        console.log('🔧 Configurando base de datos SQLite TechStore...');
        
        const dbPath = path.join(__dirname, '..', 'techstore.db');
        const db = new sqlite3.Database(dbPath);
        
        // Leer y ejecutar script de setup
        const setupSQL = fs.readFileSync(path.join(__dirname, '../database/setup-sqlite.sql'), 'utf8');
        
        // Separar y ejecutar cada statement
        const statements = setupSQL.split(';').filter(stmt => stmt.trim());
        
        for (const statement of statements) {
            if (statement.trim()) {
                await new Promise((resolve, reject) => {
                    db.run(statement, (err) => {
                        if (err) reject(err);
                        else resolve();
                    });
                });
            }
        }
        
        console.log('✅ Base de datos creada exitosamente');
        
        // Leer y ejecutar script de seed
        const seedSQL = fs.readFileSync(path.join(__dirname, '../database/seed-sqlite.sql'), 'utf8');
        const seedStatements = seedSQL.split(';').filter(stmt => stmt.trim());
        
        for (const statement of seedStatements) {
            if (statement.trim()) {
                await new Promise((resolve, reject) => {
                    db.run(statement, (err) => {
                        if (err) reject(err);
                        else resolve();
                    });
                });
            }
        }
        
        console.log('✅ Datos de prueba insertados exitosamente');
        
        db.close();
        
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
    setupSQLiteDatabase();
}

module.exports = setupSQLiteDatabase;
