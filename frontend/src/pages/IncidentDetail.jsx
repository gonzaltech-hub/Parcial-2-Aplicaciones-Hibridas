import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import incidentService from '../services/incidentService';
import AdminStatusForm from '../components/AdminStatusForm';
import CommentSection from '../components/CommentSection';
import './IncidentDetail.css';

const IncidentDetail = () => {
  const [incident, setIncident] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingIncident, setEditingIncident] = useState(false);
  const [savingIncident, setSavingIncident] = useState(false);
  const [editError, setEditError] = useState('');
  const [editSuccess, setEditSuccess] = useState('');
  const [incidentForm, setIncidentForm] = useState({
    title: '',
    description: '',
    location: '',
    priority: 'Media'
  });

  const { id } = useParams();
  const { isAdmin, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchIncidentData();
  }, [id]);

  const fetchIncidentData = async () => {
    try {
      // Cargamos Reclamo y Comentarios en paralelo
      const [incidentData, commentsData] = await Promise.all([
        incidentService.getIncidentById(id),
        incidentService.getComments(id)
      ]);

      setIncident(incidentData);
      setComments(commentsData);
      setIncidentForm({
        title: incidentData.title || '',
        description: incidentData.description || '',
        location: incidentData.location || '',
        priority: incidentData.priority || 'Media'
      });
    } catch (error) {
      console.error('Error al cargar datos:', error);
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleIncidentFormChange = (e) => {
    setIncidentForm({
      ...incidentForm,
      [e.target.name]: e.target.value
    });
  };

  const handleTenantUpdate = async (e) => {
    e.preventDefault();
    setEditError('');
    setEditSuccess('');

    const payload = {
      title: incidentForm.title.trim(),
      description: incidentForm.description.trim(),
      location: incidentForm.location.trim(),
      priority: incidentForm.priority
    };

    if (payload.title.length < 3) {
      setEditError('El título debe tener al menos 3 caracteres.');
      return;
    }

    if (payload.description.length < 10) {
      setEditError('La descripción debe tener al menos 10 caracteres.');
      return;
    }

    if (!payload.location) {
      setEditError('La ubicación es obligatoria.');
      return;
    }

    try {
      setSavingIncident(true);
      const updated = await incidentService.updateIncident(id, payload);
      setIncident(updated);
      setEditingIncident(false);
      setEditSuccess('Reclamo actualizado correctamente.');
    } catch (err) {
      setEditError(err.response?.data?.message || 'No se pudo actualizar el reclamo.');
    } finally {
      setSavingIncident(false);
    }
  };

  const handleAdminUpdate = async (updatePayload) => {
    const updated = await incidentService.updateIncident(id, updatePayload);
    setIncident(updated);
  };

  const handleAddComment = async (text) => {
    await incidentService.addComment(id, text);
    const updatedComments = await incidentService.getComments(id);
    setComments(updatedComments);
  };

  const handleUpdateComment = async (commentId, text) => {
    await incidentService.updateComment(id, commentId, text);
    const updatedComments = await incidentService.getComments(id);
    setComments(updatedComments);
  };

  const handleDeleteComment = async (commentId) => {
    await incidentService.deleteComment(id, commentId);
    const updatedComments = await incidentService.getComments(id);
    setComments(updatedComments);
  };

  if (loading) {
    return <div className="loading">Cargando detalles...</div>;
  }

  if (!incident) {
    return <div className="loading">Reclamo no encontrado</div>;
  }

  const isTenantOwner = !isAdmin() && incident.createdBy?._id === user?.id;

  const formatDate = (date) => {
    return new Date(date).toLocaleString('es-AR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="incident-detail-page">
      <div className="container">
        <button onClick={() => navigate('/dashboard')} className="back-btn">
          ← Volver al Panel
        </button>

        <div className="incident-detail card">
          <div className="incident-detail-header">
            <div>
              <h1>{incident.title}</h1>
              <div className="badges">
                <span className={`badge badge-${incident.priority}`}>
                  {incident.priority}
                </span>
                <span className={`badge badge-${incident.status.replace(' ', '_')}`}>
                  {incident.status}
                </span>
              </div>
            </div>

            {isTenantOwner && !editingIncident && (
              <button
                type="button"
                onClick={() => {
                  setEditError('');
                  setEditSuccess('');
                  setEditingIncident(true);
                }}
                className="btn btn-secondary btn-sm"
              >
                Editar Reclamo
              </button>
            )}
          </div>

          {editError && <div className="alert alert-error">{editError}</div>}
          {editSuccess && <div className="alert alert-success">{editSuccess}</div>}

          <div className="incident-detail-content">
            {editingIncident && isTenantOwner ? (
              <div className="detail-section">
                <h3>Editar Datos del Reclamo</h3>
                <form onSubmit={handleTenantUpdate}>
                  <div className="form-group">
                    <label>Título *</label>
                    <input
                      type="text"
                      name="title"
                      value={incidentForm.title}
                      onChange={handleIncidentFormChange}
                      required
                      minLength={3}
                      maxLength={100}
                    />
                  </div>

                  <div className="form-group">
                    <label>Descripción *</label>
                    <textarea
                      name="description"
                      value={incidentForm.description}
                      onChange={handleIncidentFormChange}
                      required
                      minLength={10}
                      maxLength={500}
                      rows="4"
                    />
                  </div>

                  <div className="form-group">
                    <label>Ubicación *</label>
                    <input
                      type="text"
                      name="location"
                      value={incidentForm.location}
                      onChange={handleIncidentFormChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Prioridad</label>
                    <select
                      name="priority"
                      value={incidentForm.priority}
                      onChange={handleIncidentFormChange}
                    >
                      <option value="Baja">Baja</option>
                      <option value="Media">Media</option>
                      <option value="Alta">Alta</option>
                    </select>
                  </div>

                  <div className="form-actions">
                    <button
                      type="button"
                      onClick={() => {
                        setIncidentForm({
                          title: incident.title || '',
                          description: incident.description || '',
                          location: incident.location || '',
                          priority: incident.priority || 'Media'
                        });
                        setEditError('');
                        setEditingIncident(false);
                      }}
                      className="btn btn-secondary"
                      disabled={savingIncident}
                    >
                      Cancelar
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={savingIncident}>
                      {savingIncident ? 'Guardando...' : 'Guardar Cambios'}
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <>
                <div className="detail-section">
                  <h3>Descripción</h3>
                  <p>{incident.description}</p>
                </div>

                <div className="detail-section">
                  <h3>Información</h3>
                  <div className="info-grid">
                    <div className="info-item">
                      <span className="info-label">Ubicación:</span>
                      <span className="info-value">{incident.location}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">Reportado por:</span>
                      <span className="info-value">
                        {incident.createdBy
                          ? `${incident.createdBy.name} (Depto ${incident.createdBy.apartment})`
                          : 'Usuario eliminado'}
                      </span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">Creado:</span>
                      <span className="info-value">{formatDate(incident.createdAt)}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">Última actualización:</span>
                      <span className="info-value">{formatDate(incident.updatedAt)}</span>
                    </div>
                  </div>
                </div>
              </>
            )}

            {isAdmin() && (
              <AdminStatusForm incident={incident} onUpdate={handleAdminUpdate} />
            )}

            {!isAdmin() && incident.adminNotes && (
              <div className="detail-section">
                <h3>Notas del Administrador</h3>
                <div className="tenant-admin-notes">
                  <p>{incident.adminNotes}</p>
                </div>
              </div>
            )}

            <CommentSection
              comments={comments}
              currentUser={user}
              formatDate={formatDate}
              onAddComment={handleAddComment}
              onUpdateComment={handleUpdateComment}
              onDeleteComment={handleDeleteComment}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default IncidentDetail;