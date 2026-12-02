/**
 * @file src/routes/users.js
 * @description Rotas para usuários e autenticação
 */

import express from 'express';
import {
    listUsers,
    getUser,
    createUser,
    updateUser,
    deleteUser,
    login,
    createNewUser
} from '../controllers/userController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/login', login);
router.post('/create', authenticateToken, createNewUser);  // Apenas master autenticado
router.get('/', listUsers);
router.get('/:id', getUser);
router.post('/', createUser);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

export default router;
