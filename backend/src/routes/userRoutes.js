import express from 'express';
import {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
} from '../controllers/userController.js';
import { protect, admin } from '../middlewares/authMiddleware.js';
import {
  mongoIdParamValidation,
  createUserValidation,
  updateUserValidation,
  validateRequest
} from '../middlewares/validators.js';

const router = express.Router();

// Todas las rutas de usuarios requieren JWT y rol Administrador
router.use(protect);
router.use(admin);

router.get('/', getAllUsers);
router.get('/:id', mongoIdParamValidation('id'), validateRequest, getUserById);
router.post('/', createUserValidation, validateRequest, createUser);
router.put('/:id', mongoIdParamValidation('id'), updateUserValidation, validateRequest, updateUser);
router.delete('/:id', mongoIdParamValidation('id'), validateRequest, deleteUser);

export default router;
