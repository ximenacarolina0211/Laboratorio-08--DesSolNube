const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Crear base de datos SQLite
const dbPath = path.join(__dirname, '..', 'techstore.db');
const db = new sqlite3.Database(dbPath);

// Habilitar foreign keys
db.run('PRAGMA foreign_keys = ON');

// Promisify para usar async/await
const dbAsync = {
    execute: (sql, params = []) => {
        return new Promise((resolve, reject) => {
            // Determinar el tipo de consulta
            const trimmedSql = sql.trim().toLowerCase();
            
            if (trimmedSql.startsWith('insert') || trimmedSql.startsWith('update') || trimmedSql.startsWith('delete')) {
                // Para INSERT, UPDATE, DELETE, usar run para obtener affectedRows
                db.run(sql, params, function(err) {
                    if (err) {
                        reject(err);
                    } else {
                        resolve([{ affectedRows: this.changes || 1, insertId: this.lastID || null }]);
                    }
                });
            } else {
                // Para SELECT, usar all para obtener filas
                db.all(sql, params, (err, rows) => {
                    if (err) {
                        reject(err);
                    } else {
                        resolve([rows]);
                    }
                });
            }
        });
    }
};

module.exports = dbAsync;
