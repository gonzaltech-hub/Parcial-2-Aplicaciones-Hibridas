import Comment from '../models/Comment.js';
import Incident from '../models/Incident.js';

class CommentService {
  createError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
  }

  // Verifica que el reclamo exista y que un inquilino solo acceda a los propios
  async verifyIncidentAccess(incidentId, userRole, userId) {
    const incident = await Incident.findById(incidentId);

    if (!incident) {
      throw this.createError('Reclamo no encontrado', 404);
    }

    if (userRole === 'Inquilino' && incident.createdBy.toString() !== userId.toString()) {
      throw this.createError('No tienes permiso para acceder a los comentarios de este reclamo', 403);
    }

    return incident;
  }

  async getCommentsByIncident(incidentId, userRole, userId) {
    await this.verifyIncidentAccess(incidentId, userRole, userId);

    return await Comment.find({ incident: incidentId })
      .populate('author', 'name email role')
      .sort({ createdAt: -1 });
  }

  async addComment(incidentId, text, userRole, userId) {
    await this.verifyIncidentAccess(incidentId, userRole, userId);

    const comment = await Comment.create({
      text,
      incident: incidentId,
      author: userId
    });

    await comment.populate('author', 'name email role');
    return comment;
  }

  async updateComment(incidentId, commentId, text, userRole, userId) {
    await this.verifyIncidentAccess(incidentId, userRole, userId);

    const comment = await Comment.findOne({ _id: commentId, incident: incidentId });

    if (!comment) {
      throw this.createError('Comentario no encontrado', 404);
    }

    if (userRole !== 'Administrador' && comment.author.toString() !== userId.toString()) {
      throw this.createError('No tienes permiso para editar este comentario', 403);
    }

    comment.text = text;
    await comment.save();
    await comment.populate('author', 'name email role');

    return comment;
  }

  async deleteComment(incidentId, commentId, userRole, userId) {
    await this.verifyIncidentAccess(incidentId, userRole, userId);

    const comment = await Comment.findOne({ _id: commentId, incident: incidentId });

    if (!comment) {
      throw this.createError('Comentario no encontrado', 404);
    }

    if (userRole !== 'Administrador' && comment.author.toString() !== userId.toString()) {
      throw this.createError('No tienes permiso para eliminar este comentario', 403);
    }

    await comment.deleteOne();
    return { message: 'Comentario eliminado correctamente' };
  }
}

export default new CommentService();
