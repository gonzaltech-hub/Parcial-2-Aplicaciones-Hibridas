import express from 'express';
import {
  createIncident,
  getIncidents,
  getIncidentById,
  updateIncident,
  deleteIncident,
  getStats
} from '../controllers/incidentController.js';
import {
  addComment,
  getCommentsByIncident,
  updateComment,
  deleteComment
} from '../controllers/commentController.js';
import { protect, admin } from '../middlewares/authMiddleware.js';
import {
  incidentValidation,
  updateIncidentValidation,
  commentValidation,
  mongoIdParamValidation,
  validateRequest
} from '../middlewares/validators.js';

const router = express.Router();

// Todas las rutas de reclamos y comentarios requieren autenticación JWT
router.use(protect);

// Estadísticas (va antes de /:id para evitar conflictos de ruteo)
router.get('/stats', admin, getStats);

// Reclamos
router.post('/', incidentValidation, validateRequest, createIncident);
router.get('/', getIncidents);
router.get('/:id', mongoIdParamValidation('id'), validateRequest, getIncidentById);
router.put('/:id', mongoIdParamValidation('id'), updateIncidentValidation, validateRequest, updateIncident);
router.delete('/:id', mongoIdParamValidation('id'), validateRequest, deleteIncident);

// Comentarios dentro de un reclamo
router.post('/:id/comments', mongoIdParamValidation('id'), commentValidation, validateRequest, addComment);
router.get('/:id/comments', mongoIdParamValidation('id'), validateRequest, getCommentsByIncident);
router.put(
  '/:id/comments/:commentId',
  mongoIdParamValidation('id'),
  mongoIdParamValidation('commentId'),
  commentValidation,
  validateRequest,
  updateComment
);
router.delete(
  '/:id/comments/:commentId',
  mongoIdParamValidation('id'),
  mongoIdParamValidation('commentId'),
  validateRequest,
  deleteComment
);

export default router;
