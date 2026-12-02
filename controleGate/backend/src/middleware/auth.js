/**
 * @file src/middleware/auth.js
 * @description Middleware de autenticação por token
 */

import { getOne } from '../config/database.js';
import { ApiError } from './errorHandler.js';

export async function authenticateToken(req, res, next) {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];

        if (!token) {
            throw new ApiError('Token não fornecido', 401);
        }

        // Decodifica token (formato: userId:timestamp em base64)
        const decoded = Buffer.from(token, 'base64').toString('utf-8');
        const [userId] = decoded.split(':');

        if (!userId) {
            throw new ApiError('Token inválido', 401);
        }

        // Verifica se usuário existe
        const user = await getOne('SELECT id, username, role FROM users WHERE id = ?', [userId]);
        if (!user) {
            throw new ApiError('Usuário não encontrado', 401);
        }

        req.user = user;
        next();
    } catch (err) {
        if (err.message.includes('Token')) {
            return res.status(401).json({ success: false, message: err.message });
        }
        next(err);
    }
}
