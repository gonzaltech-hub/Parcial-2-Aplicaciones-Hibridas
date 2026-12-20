import { body, param, validationResult } from 'express-validator';

// Middleware para verificar si hubo errores en las validaciones anteriores
export const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorList = errors.array();
    // Devolvemos tanto un mensaje legible como el detalle por campo
    return res.status(400).json({
      message: errorList.map((err) => err.msg).join('. '),
      errors: errorList
    });
  }
  next();
};

// Validación de parámetros ObjectId en la URL
export const mongoIdParamValidation = (paramName = 'id') => [
  param(paramName)
    .isMongoId().withMessage('El identificador proporcionado no es válido')
];

// Validaciones para Registro
export const registerValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('El nombre es obligatorio')
    .isLength({ min: 2, max: 50 }).withMessage('El nombre debe tener entre 2 y 50 caracteres'),
  body('email')
    .trim()
    .notEmpty().withMessage('El correo electrónico es obligatorio')
    .isEmail().withMessage('Por favor ingrese un correo válido'),
  body('password')
    .notEmpty().withMessage('La contraseña es obligatoria')
    .isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
  body('apartment')
    .trim()
    .notEmpty().withMessage('El número de departamento es obligatorio')
];

// Validaciones para Login
export const loginValidation = [
  body('email')
    .trim()
    .notEmpty().withMessage('El correo electrónico es obligatorio')
    .isEmail().withMessage('Por favor ingrese un correo válido'),
  body('password')
    .notEmpty().withMessage('La contraseña es obligatoria')
];

// Validaciones para Crear/Editar Reclamo
export const incidentValidation = [
  body('title')
    .trim()
    .notEmpty().withMessage('El título es obligatorio')
    .isLength({ min: 3, max: 100 }).withMessage('El título debe tener entre 3 y 100 caracteres'),
  body('description')
    .trim()
    .notEmpty().withMessage('La descripción es obligatoria')
    .isLength({ min: 10, max: 500 }).withMessage('La descripción debe tener entre 10 y 500 caracteres'),
  body('location')
    .trim()
    .notEmpty().withMessage('La ubicación es obligatoria'),
  body('priority')
    .optional()
    .isIn(['Baja', 'Media', 'Alta']).withMessage('La prioridad debe ser Baja, Media o Alta')
];

// Validaciones para Actualizar Reclamo
export const updateIncidentValidation = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 100 }).withMessage('El título debe tener entre 3 y 100 caracteres'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 500 }).withMessage('La descripción debe tener entre 10 y 500 caracteres'),
  body('location')
    .optional()
    .trim()
    .notEmpty().withMessage('La ubicación no puede estar vacía'),
  body('priority')
    .optional()
    .isIn(['Baja', 'Media', 'Alta']).withMessage('La prioridad debe ser Baja, Media o Alta'),
  body('status')
    .optional()
    .isIn(['Reportado', 'En Progreso', 'Resuelto']).withMessage('El estado debe ser Reportado, En Progreso o Resuelto'),
  body('adminNotes')
    .optional()
    .trim()
    .isLength({ max: 300 }).withMessage('Las notas del administrador no pueden exceder los 300 caracteres')
];

// Validaciones para Comentarios (Crear y Editar)
export const commentValidation = [
  body('text')
    .trim()
    .notEmpty().withMessage('El contenido del comentario es obligatorio')
    .isLength({ max: 500 }).withMessage('El comentario no puede exceder los 500 caracteres')
];

// Validaciones para Crear Usuario (Admin)
export const createUserValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('El nombre es obligatorio')
    .isLength({ min: 2, max: 50 }).withMessage('El nombre debe tener entre 2 y 50 caracteres'),
  body('email')
    .trim()
    .notEmpty().withMessage('El correo electrónico es obligatorio')
    .isEmail().withMessage('Por favor ingrese un correo válido'),
  body('password')
    .notEmpty().withMessage('La contraseña es obligatoria')
    .isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
  body('apartment')
    .trim()
    .notEmpty().withMessage('El número de departamento es obligatorio'),
  body('role')
    .optional()
    .isIn(['Inquilino', 'Administrador']).withMessage('El rol debe ser Inquilino o Administrador')
];

// Validaciones para Actualizar Usuario (Admin)
export const updateUserValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 }).withMessage('El nombre debe tener entre 2 y 50 caracteres'),
  body('email')
    .optional()
    .trim()
    .isEmail().withMessage('Por favor ingrese un correo válido'),
  body('password')
    .optional({ values: 'falsy' })
    .isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
  body('apartment')
    .optional()
    .trim()
    .notEmpty().withMessage('El número de departamento no puede estar vacío'),
  body('role')
    .optional()
    .isIn(['Inquilino', 'Administrador']).withMessage('El rol debe ser Inquilino o Administrador')
];