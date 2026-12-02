/**
 * @file src/config/database.js
 * @description Configuração e inicialização do banco de dados SQLite
 */

import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, '../../data/gateflow.db');

// Habilita modo detalhado do SQLite
sqlite3.verbose();

let db = null;

/**
 * Inicializa conexão com o banco de dados
 * @returns {Promise<sqlite3.Database>}
 */
export async function initDatabase() {
    return new Promise((resolve, reject) => {
        db = new sqlite3.Database(DB_PATH, (err) => {
            if (err) {
                console.error('Erro ao conectar ao banco:', err);
                reject(err);
            } else {
                console.log('✓ Conectado ao SQLite:', DB_PATH);
                createTables()
                    .then(() => resolve(db))
                    .catch(reject);
            }
        });
    });
}

/**
 * Cria tabelas do sistema se não existirem
 */
async function createTables() {
    const queries = [
        // Usuários com roles de acesso
        `CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT DEFAULT 'operacional',
            created_by TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(created_by) REFERENCES users(id)
        )`,

        // Motoristas
        `CREATE TABLE IF NOT EXISTS drivers (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            cpf TEXT UNIQUE NOT NULL,
            cnh TEXT,
            phone TEXT,
            truck TEXT,
            trailer TEXT,
            photo TEXT,
            blocked INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`,

        // Carretas
        `CREATE TABLE IF NOT EXISTS trailers (
            id TEXT PRIMARY KEY,
            plate TEXT UNIQUE NOT NULL,
            type TEXT,
            status TEXT DEFAULT 'Disponível',
            location TEXT,
            notes TEXT,
            cost REAL DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`,

        // Clientes
        `CREATE TABLE IF NOT EXISTS clients (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            cnpj TEXT UNIQUE,
            contact TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`,

        // Movimentações
        `CREATE TABLE IF NOT EXISTS movements (
            id TEXT PRIMARY KEY,
            action TEXT NOT NULL,
            date DATETIME NOT NULL,
            container TEXT NOT NULL,
            type TEXT,
            condition TEXT,
            client_id TEXT,
            driver_id TEXT,
            truck TEXT,
            trailer TEXT,
            seal TEXT,
            region TEXT,
            city TEXT,
            notes TEXT,
            photo TEXT,
            seal_photo TEXT,
            entry_id TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (client_id) REFERENCES clients(id),
            FOREIGN KEY (driver_id) REFERENCES drivers(id),
            FOREIGN KEY (entry_id) REFERENCES movements(id)
        )`,

        // Cobranças
        `CREATE TABLE IF NOT EXISTS charges (
            id TEXT PRIMARY KEY,
            client_id TEXT NOT NULL,
            movement_id TEXT,
            type TEXT NOT NULL,
            amount REAL NOT NULL,
            status TEXT DEFAULT 'Pendente',
            due_date DATETIME,
            paid_at DATETIME,
            payment_method TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (client_id) REFERENCES clients(id),
            FOREIGN KEY (movement_id) REFERENCES movements(id)
        )`,

        // Configurações
        `CREATE TABLE IF NOT EXISTS settings (
            key TEXT PRIMARY KEY,
            value TEXT,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`,

        // Logs de auditoria
        `CREATE TABLE IF NOT EXISTS audit_logs (
            id TEXT PRIMARY KEY,
            user_id TEXT,
            action TEXT NOT NULL,
            entity_type TEXT NOT NULL,
            entity_id TEXT,
            changes TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )`
    ];

    for (const query of queries) {
        await runQuery(query);
    }

    // Inicializa usuário master se não existir
    await initializeMasterUser();

    console.log('✓ Tabelas verificadas/criadas');
}

/**
 * Inicializa usuário master na primeira execução
 */
async function initializeMasterUser() {
    try {
        const crypto = await import('crypto');
        const masterUser = await getOne('SELECT * FROM users WHERE role = ?', ['master']);
        
        if (!masterUser) {
            const hash = crypto.createHash('sha256').update('master123').digest('hex');
            const id = crypto.randomUUID();
            
            await runQuery(
                'INSERT INTO users (id, username, password, role) VALUES (?, ?, ?, ?)',
                [id, 'master', hash, 'master']
            );
            
            console.log('✓ Usuário master criado (master/master123)');
        }
    } catch (error) {
        console.error('Erro ao inicializar master:', error);
    }
}

/**
 * Executa uma query no banco de dados
 * @param {string} sql - Query SQL
 * @param {Array} params - Parâmetros da query
 * @returns {Promise<any>}
 */
export function runQuery(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function(err) {
            if (err) {
                console.error('Erro SQL:', err, sql);
                reject(err);
            } else {
                resolve({ id: this.lastID, changes: this.changes });
            }
        });
    });
}

/**
 * Executa uma query e retorna uma linha
 * @param {string} sql - Query SQL
 * @param {Array} params - Parâmetros
 * @returns {Promise<Object>}
 */
export function getOne(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });
}

/**
 * Executa uma query e retorna múltiplas linhas
 * @param {string} sql - Query SQL
 * @param {Array} params - Parâmetros
 * @returns {Promise<Array>}
 */
export function getAll(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) reject(err);
            else resolve(rows || []);
        });
    });
}

/**
 * Fecha a conexão com o banco de dados
 */
export function closeDatabase() {
    return new Promise((resolve, reject) => {
        if (db) {
            db.close((err) => {
                if (err) reject(err);
                else resolve();
            });
        } else {
            resolve();
        }
    });
}

export default { initDatabase, runQuery, getOne, getAll, closeDatabase };
