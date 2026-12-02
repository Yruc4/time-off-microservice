/**
 * @file src/controllers/userController.js
 * @description Controlador para gerenciar usuários
 */

import { v4 as uuidv4 } from 'uuid';
import { runQuery, getOne, getAll } from '../config/database.js';
import { ApiError } from '../middleware/errorHandler.js';
import crypto from 'crypto';

function hashPassword(password) {
    return crypto.createHash('sha256').update(password).digest('hex');
}

export async function listUsers(req, res, next) {
    try {
        const { page = 1, limit = 10 } = req.query;
        const offset = (page - 1) * limit;

        const total = await getOne('SELECT COUNT(*) as count FROM users');
        const users = await getAll(
            'SELECT id, username, role, created_at, updated_at FROM users LIMIT ? OFFSET ?',
            [limit, offset]
        );

        res.json({
            success: true,
            data: users,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total: total.count,
                pages: Math.ceil(total.count / limit)
            }
        });
    } catch (err) {
        next(err);
    }
}

export async function getUser(req, res, next) {
    try {
        const { id } = req.params;
        const user = await getOne('SELECT id, username, role, created_at, updated_at FROM users WHERE id = ?', [id]);

        if (!user) {
            throw new ApiError('Usuário não encontrado', 404);
        }

        res.json({ success: true, data: user });
    } catch (err) {
        next(err);
    }
}

export async function createUser(req, res, next) {
    try {
        const { username, password, role = 'user' } = req.body;

        if (!username || !password) {
            throw new ApiError('Usuário e senha são obrigatórios', 400);
        }

        const existing = await getOne('SELECT id FROM users WHERE username = ?', [username]);
        if (existing) {
            throw new ApiError('Usuário já existe', 400);
        }

        const id = uuidv4();
        const hashedPassword = hashPassword(password);

        await runQuery(
            `INSERT INTO users (id, username, password, role) VALUES (?, ?, ?, ?)`,
            [id, username, hashedPassword, role]
        );

        const user = await getOne('SELECT id, username, role, created_at FROM users WHERE id = ?', [id]);

        res.status(201).json({
            success: true,
            message: 'Usuário criado com sucesso',
            data: user
        });
    } catch (err) {
        next(err);
    }
}

export async function updateUser(req, res, next) {
    try {
        const { id } = req.params;
        const { password, role } = req.body;

        const user = await getOne('SELECT * FROM users WHERE id = ?', [id]);
        if (!user) {
            throw new ApiError('Usuário não encontrado', 404);
        }

        const hashedPassword = password ? hashPassword(password) : user.password;

        await runQuery(
            `UPDATE users SET password = ?, role = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
            [hashedPassword, role || user.role, id]
        );

        const updated = await getOne('SELECT id, username, role, updated_at FROM users WHERE id = ?', [id]);

        res.json({
            success: true,
            message: 'Usuário atualizado com sucesso',
            data: updated
        });
    } catch (err) {
        next(err);
    }
}

export async function deleteUser(req, res, next) {
    try {
        const { id } = req.params;

        const user = await getOne('SELECT * FROM users WHERE id = ?', [id]);
        if (!user) {
            throw new ApiError('Usuário não encontrado', 404);
        }

        await runQuery('DELETE FROM users WHERE id = ?', [id]);

        res.json({
            success: true,
            message: 'Usuário deletado com sucesso'
        });
    } catch (err) {
        next(err);
    }
}

export async function login(req, res, next) {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            throw new ApiError('Usuário e senha são obrigatórios', 400);
        }

        const user = await getOne('SELECT * FROM users WHERE username = ?', [username]);
        if (!user || user.password !== hashPassword(password)) {
            throw new ApiError('Usuário ou senha inválidos', 401);
        }

        // Simples token (em produção usar JWT)
        const token = Buffer.from(`${user.id}:${Date.now()}`).toString('base64');

        res.json({
            success: true,
            message: 'Login realizado com sucesso',
            data: {
                id: user.id,
                username: user.username,
                role: user.role,
                token
            }
        });
    } catch (err) {
        next(err);
    }
}

/**
 * Cria novo usuário (apenas master pode fazer isso)
 */
export async function createNewUser(req, res, next) {
    try {
        const { username, password, role } = req.body;
        const masterId = req.user?.id; // Validar que é master

        // Verificar se o usuário autenticado é master
        if (!masterId) {
            throw new ApiError('Não autenticado', 401);
        }

        const master = await getOne('SELECT role FROM users WHERE id = ?', [masterId]);
        if (!master || master.role !== 'master') {
            throw new ApiError('Apenas master pode criar usuários', 403);
        }

        if (!username || !password || !role) {
            throw new ApiError('Username, password e role são obrigatórios', 400);
        }

        // Validar role
        const validRoles = ['master', 'operacional', 'patio'];
        if (!validRoles.includes(role)) {
            throw new ApiError('Role inválida. Válidas: master, operacional, patio', 400);
        }

        const existing = await getOne('SELECT id FROM users WHERE username = ?', [username]);
        if (existing) {
            throw new ApiError('Usuário já existe', 400);
        }

        const id = uuidv4();
        const hashedPassword = hashPassword(password);

        await runQuery(
            `INSERT INTO users (id, username, password, role, created_by) VALUES (?, ?, ?, ?, ?)`,
            [id, username, hashedPassword, role, masterId]
        );

        const newUser = await getOne(
            'SELECT id, username, role, created_at FROM users WHERE id = ?',
            [id]
        );

        res.status(201).json({
            success: true,
            message: 'Usuário criado com sucesso',
            data: newUser
        });
    } catch (err) {
        next(err);
    }
}
