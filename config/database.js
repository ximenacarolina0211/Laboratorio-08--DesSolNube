require('dotenv').config();

// Usar SQLite si no hay configuración MySQL
if (!process.env.DB_HOST || process.env.DB_HOST === 'localhost' && !process.env.DB_PASSWORD) {
    console.log('📦 Usando SQLite (base de datos local)');
    module.exports = require('./database-sqlite');
} else {
    console.log('🗄️ Usando MySQL');
    const mysql = require('mysql2/promise');
    
    const pool = mysql.createPool({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'techstore_db',
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0
    });
    
    module.exports = pool;
}
