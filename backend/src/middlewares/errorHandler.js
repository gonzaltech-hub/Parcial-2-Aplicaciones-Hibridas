// Middleware global para el manejo de errores
// Captura cualquier error lanzado con next(error) en los controladores
export const errorHandler = (err, req, res, next) => {
  // Priorizamos el statusCode del error si fue asignado; si quedó en 200, forzamos 500
  let statusCode = err.statusCode || (res.statusCode === 200 ? 500 : res.statusCode);
  let message = err.message;

  // ID con formato inválido en MongoDB
  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'El identificador proporcionado no es válido';
  }

  // Errores de validación de Mongoose
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors).map((val) => val.message).join('. ');
  }

  // Error de clave duplicada en MongoDB
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0];
    message = field
      ? `Ya existe un registro con ese ${field}`
      : 'Ya existe un registro con datos duplicados';
  }
  
  res.status(statusCode).json({
    message,
    // Solo mostramos la pila de llamadas si estamos en desarrollo.
    // En producción lo ocultamos.
    stack: process.env.NODE_ENV === 'production' ? null : err.stack
  });
};