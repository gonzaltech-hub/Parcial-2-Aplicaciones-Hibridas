import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import incidentService from '../services/incidentService';
import IncidentList from '../components/IncidentList';
import './Dashboard.css';

const Dashboard = () => {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  // Estado para los filtros
  const [filter, setFilter] = useState({ status: '', priority: '' });
  
  const { user, isAdmin } = useAuth();

  // Cada vez que cambia un filtro, volvemos a pedir los datos al backend
  useEffect(() => {
    fetchIncidents();
  }, [filter]);

  const fetchIncidents = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await incidentService.getAllIncidents(filter);
      setIncidents(data);
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudieron cargar los reclamos.');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilter({
      ...filter,
      [e.target.name]: e.target.value
    });
  };

  const handleDeleteIncident = async (incidentId) => {
    try {
      setError('');
      await incidentService.deleteIncident(incidentId);
      await fetchIncidents();
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo eliminar el reclamo.');
    }
  };

  return (
    <div className="dashboard">
      <div className="container">
        <div className="dashboard-header">
          <div>
            <h1>¡Hola, {user?.name}!</h1>
            <p className="subtitle">
              {isAdmin() ? 'Panel de Administración del Consorcio' : 'Tus reportes y estado del edificio'}
            </p>
          </div>
          <Link to="/incidents/new" className="btn btn-primary">
            Reportar Nuevo Reclamo
          </Link>
        </div>

        <div className="dashboard-filters card">
          <h3>Filtros de Búsqueda</h3>
          <div className="filters-grid">
            <div className="form-group">
              <label>Estado</label>
              <select name="status" value={filter.status} onChange={handleFilterChange}>
                <option value="">Todos los estados</option>
                <option value="Reportado">Reportado</option>
                <option value="En Progreso">En Progreso</option>
                <option value="Resuelto">Resuelto</option>
              </select>
            </div>

            <div className="form-group">
              <label>Prioridad</label>
              <select name="priority" value={filter.priority} onChange={handleFilterChange}>
                <option value="">Todas las prioridades</option>
                <option value="Baja">Baja</option>
                <option value="Media">Media</option>
                <option value="Alta">Alta</option>
              </select>
            </div>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="dashboard-content">
          {loading ? (
            <div className="loading">Cargando reclamos...</div>
          ) : (
            <IncidentList 
              incidents={incidents} 
              onDeleteIncident={handleDeleteIncident}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;