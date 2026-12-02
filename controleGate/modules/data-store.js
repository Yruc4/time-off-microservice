/**
 * @file data-store.js
 * @description Gerenciamento centralizado do armazenamento de dados (localStorage)
 * Mantém o estado da aplicação com drivers, trailers, clientes, movimentações e cobranças
 */

const STORAGE_KEY = 'gateflow-choice-v1';

/**
 * Inicializa o banco de dados local ou carrega dados existentes
 * @type {Object}
 */
let db;

try {
    db = JSON.parse(localStorage.getItem(STORAGE_KEY));
} catch (e) {
    // Dados corrompidos, inicializa novo banco
}

// Estrutura padrão do banco de dados
db = db || {
    drivers: [],      // Array de motoristas
    trailers: [],     // Array de carretas
    clients: [],      // Array de clientes
    moves: [],        // Array de movimentações (entradas/saídas)
    charges: [],      // Array de cobranças
    users: [],        // Array de usuários
    notice: 'Ambiente de teste — dados locais',  // Aviso operacional
    userId: null,     // ID do usuário logado
    userRole: null    // Papel do usuário logado (master, operacional, patio)
};

/**
 * Persiste o banco de dados no localStorage
 * @returns {boolean} true se salvo com sucesso, false se houver erro (armazenamento cheio)
 */
function saveDatabase() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
        return true;
    } catch (e) {
        alert('Armazenamento cheio. Exporte os dados e reduza as fotos.');
        return false;
    }
}

// Alias para compatibilidade com código existente
const save = saveDatabase;

/**
 * Calcula o estoque atual (contêineres em terminais)
 * Retorna movimentações de entrada sem saída correspondente
 * @returns {Array} Array de objetos de movimentação
 */
function getStock() {
    return db.moves.filter(m => 
        m.action === 'Entrada' && 
        !db.moves.some(n => n.action === 'Saída' && n.entry === m.id)
    );
}

// Alias para compatibilidade com código existente
const stock = getStock;

/**
 * Gera um ID único baseado em timestamp + random
 * @returns {string} ID único
 */
function generateUID() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// Alias para compatibilidade com código existente
const uid = generateUID;

/**
 * Retorna a data/hora atual formatada em padrão pt-BR
 * @returns {string} Data e hora formatada
 */
function getCurrentDateTime() {
    return new Date().toLocaleString('pt-BR');
}

// Alias para compatibilidade com código existente
const now = getCurrentDateTime;
