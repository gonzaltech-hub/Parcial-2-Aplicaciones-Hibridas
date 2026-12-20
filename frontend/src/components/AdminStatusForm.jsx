import { useState, useEffect } from 'react';

const AdminStatusForm = ({ incident, onUpdate }) => {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    status: incident.status || 'Reportado',
    adminNotes: incident.adminNotes || ''
  });

  useEffect(() => {
    setFormData({
      status: incident.status || 'Reportado',
      adminNotes: incident.adminNotes || ''
    });
  }, [incident]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      setSaving(true);
      await onUpdate({
        status: formData.status,
        adminNotes: formData.adminNotes.trim()
      });
      setEditing(false);
      setSuccess('Estado y notas actualizados correctamente.');
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo actualizar el reclamo.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      status: incident.status || 'Reportado',
      adminNotes: incident.adminNotes || ''
    });
    setError('');
    setEditing(false);
  };

  return (
    <div className="detail-section admin-section">
      <h3>Acciones del Administrador</h3>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {!editing ? (
        <div>
          {incident.adminNotes && (
            <div className="admin-notes-display">
              <strong>Notas actuales:</strong>
              <p>{incident.adminNotes}</p>
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              setSuccess('');
              setError('');
              setEditing(true);
            }}
            className="btn btn-primary"
          >
            Editar Estado y Notas
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="admin-form">
          <div className="form-group">
            <label>Nuevo Estado</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="Reportado">Reportado</option>
              <option value="En Progreso">En Progreso</option>
              <option value="Resuelto">Resuelto</option>
            </select>
          </div>

          <div className="form-group">
            <label>Notas del Administrador</label>
            <textarea
              name="adminNotes"
              value={formData.adminNotes}
              onChange={handleChange}
              placeholder="Agregá notas sobre el progreso..."
              rows="4"
              maxLength={300}
            />
            <span className="char-counter">{formData.adminNotes.length}/300</span>
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={handleCancel}
              className="btn btn-secondary"
              disabled={saving}
            >
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default AdminStatusForm;
