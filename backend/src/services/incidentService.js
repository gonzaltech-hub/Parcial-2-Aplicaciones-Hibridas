import Incident from '../models/Incident.js';
import Comment from '../models/Comment.js';

class IncidentService {
  createError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
  }

  async createIncident(incidentData, userId) {
    const { title, description, location, priority } = incidentData;
    const incident = await Incident.create({
      title,
      description,
      location,
      priority,
      createdBy: userId
    });

    return await incident.populate('createdBy', 'name email apartment');
  }

  async getAllIncidents(filters = {}, userRole, userId) {
    let query = {};

    if (userRole === 'Inquilino') {
      query.createdBy = userId;
    }

    // Filtros opcionales
    if (filters.status) query.status = filters.status;
    if (filters.priority) query.priority = filters.priority;

    const incidents = await Incident.find(query)
      .populate('createdBy', 'name email apartment')
      .populate('updatedBy', 'name email')
      .sort({ createdAt: -1 });

    return incidents;
  }

  async getIncidentById(incidentId, userRole, userId) {
    const incident = await Incident.findById(incidentId)
      .populate('createdBy', 'name email apartment')
      .populate('updatedBy', 'name email');

    if (!incident) {
      throw this.createError('Reclamo no encontrado', 404);
    }

    // Verificación de seguridad: Inquilino solo ve lo suyo
    if (userRole === 'Inquilino' && incident.createdBy._id.toString() !== userId.toString()) {
      throw this.createError('No tienes permiso para ver este reclamo', 403);
    }

    return incident;
  }

  async updateIncident(incidentId, updateData, userRole, userId) {
    const incident = await Incident.findById(incidentId);

    if (!incident) {
      throw this.createError('Reclamo no encontrado', 404);
    }

    // Verificación de permisos
    if (userRole === 'Inquilino' && incident.createdBy.toString() !== userId.toString()) {
      throw this.createError('No tienes permiso para editar este reclamo', 403);
    }

    // Lógica de actualización según rol evitando asignación masiva
    if (userRole === 'Inquilino') {
      const { title, description, location, priority } = updateData;
      if (title !== undefined) incident.title = title;
      if (description !== undefined) incident.description = description;
      if (location !== undefined) incident.location = location;
      if (priority !== undefined) incident.priority = priority;
    } else {
      const { title, description, location, priority, status, adminNotes } = updateData;
      if (title !== undefined) incident.title = title;
      if (description !== undefined) incident.description = description;
      if (location !== undefined) incident.location = location;
      if (priority !== undefined) incident.priority = priority;
      if (status !== undefined) incident.status = status;
      if (adminNotes !== undefined) incident.adminNotes = adminNotes;
      incident.updatedBy = userId;
    }

    await incident.save();
    return await Incident.findById(incidentId)
      .populate('createdBy', 'name email apartment')
      .populate('updatedBy', 'name email');
  }

  async deleteIncident(incidentId, userRole, userId) {
    const incident = await Incident.findById(incidentId);

    if (!incident) {
      throw this.createError('Reclamo no encontrado', 404);
    }

    // Solo el creador o admin pueden eliminar
    if (userRole === 'Inquilino' && incident.createdBy.toString() !== userId.toString()) {
      throw this.createError('No tienes permiso para eliminar este reclamo', 403);
    }

    // Eliminamos primero los comentarios asociados para evitar registros huérfanos
    await Comment.deleteMany({ incident: incidentId });
    await incident.deleteOne();
    return { message: 'Reclamo eliminado correctamente' };
  }

  async getIncidentStats() {
    // Agrupamos por estado
    const stats = await Incident.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Agrupamos por prioridad
    const priorityStats = await Incident.aggregate([
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);

    return {
      byStatus: stats,
      byPriority: priorityStats,
      total: await Incident.countDocuments()
    };
  }
}

export default new IncidentService();