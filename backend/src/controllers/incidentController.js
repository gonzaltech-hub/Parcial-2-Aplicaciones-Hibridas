import incidentService from '../services/incidentService.js';

export const createIncident = async (req, res, next) => {
  try {
    const incident = await incidentService.createIncident(req.body, req.user._id);
    res.status(201).json(incident);
  } catch (error) {
    next(error);
  }
};

export const getIncidents = async (req, res, next) => {
  try {
    const { status, priority } = req.query;
    const filters = {};

    if (status) filters.status = status;
    if (priority) filters.priority = priority;

    const incidents = await incidentService.getAllIncidents(
      filters,
      req.user.role,
      req.user._id
    );

    res.json(incidents);
  } catch (error) {
    next(error);
  }
};

export const getIncidentById = async (req, res, next) => {
  try {
    const incident = await incidentService.getIncidentById(
      req.params.id,
      req.user.role,
      req.user._id
    );
    res.json(incident);
  } catch (error) {
    next(error);
  }
};

export const updateIncident = async (req, res, next) => {
  try {
    const incident = await incidentService.updateIncident(
      req.params.id,
      req.body,
      req.user.role,
      req.user._id
    );
    res.json(incident);
  } catch (error) {
    next(error);
  }
};

export const deleteIncident = async (req, res, next) => {
  try {
    const result = await incidentService.deleteIncident(
      req.params.id,
      req.user.role,
      req.user._id
    );
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const getStats = async (req, res, next) => {
  try {
    const stats = await incidentService.getIncidentStats();
    res.json(stats);
  } catch (error) {
    next(error);
  }
};
