import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import incidentService from '../services/incidentService';
import './Admin.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setError('');
        const data = await incidentService.getStats();
        setStats(data);
      } catch (err) {
        setError(err.response?.data?.message || 'No se pudieron cargar las estadísticas del consorcio.');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const getCount = (items = [], key) => {
    const found = items.find((item) => item._id === key);
    return found ? found.count : 0;
  };

  const total = stats?.total || 0;
  const reportedCount = getCount(stats?.byStatus, 'Reportado');
  const inProgressCount = getCount(stats?.byStatus, 'En Progreso');
  const resolvedCount = getCount(stats?.byStatus, 'Resuelto');

  const priorities = ['Alta', 'Media', 'Baja'];

  return (
    <div className="admin-page">
      <div className="container">
        <div className="admin-header">
          <div>
            <h1>BackOffice de Administración</h1>
            <p className="subtitle">Resumen general de reclamos y gestión del consorcio</p>
          </div>
          <div className="admin-header-actions">
            <Link to="/admin/users" className="btn btn-primary">
              Gestionar Usuarios
            </Link>
            <Link to="/dashboard" className="btn btn-secondary">
              Ver Reclamos
            </Link>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <div className="loading">Cargando estadísticas...</div>
        ) : (
          <>
            <div className="stats-grid">
              <div className="card stat-card">
                <span className="stat-label">Total de Reclamos</span>
                <span className="stat-value">{total}</span>
              </div>
              <div className="card stat-card">
                <span className="stat-label">Reportados</span>
                <span className="stat-value">{reportedCount}</span>
              </div>
              <div className="card stat-card">
                <span className="stat-label">En Progreso</span>
                <span className="stat-value">{inProgressCount}</span>
              </div>
              <div className="card stat-card">
                <span className="stat-label">Resueltos</span>
                <span className="stat-value">{resolvedCount}</span>
              </div>
            </div>

            <div className="admin-panels-grid">
              <div className="card admin-panel">
                <h3>Distribución por Prioridad</h3>
                <div className="priority-list">
                  {priorities.map((priority) => {
                    const count = getCount(stats?.byPriority, priority);
                    const percentage = total > 0 ? Math.round((count / total) * 100) : 0;

                    return (
                      <div key={priority}>
                        <div className="priority-row-top">
                          <span className={`badge badge-${priority}`}>{priority}</span>
                          <span>
                            {count} {count === 1 ? 'reclamo' : 'reclamos'} ({percentage}%)
                          </span>
                        </div>
                        <div className="priority-bar-track">
                          <div
                            className={`priority-bar-fill priority-bar-${priority}`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="card admin-panel">
                <h3>Accesos Rápidos</h3>
                <div className="quick-links-list">
                  <div className="quick-link-card">
                    <div>
                      <h4>Administración de Usuarios</h4>
                      <p>Creá cuentas de inquilinos o administradores, editá roles y gestioná accesos.</p>
                    </div>
                    <Link to="/admin/users" className="btn btn-primary btn-sm">
                      Abrir
                    </Link>
                  </div>

                  <div className="quick-link-card">
                    <div>
                      <h4>Listado de Reclamos</h4>
                      <p>Filtrá incidentes por estado y prioridad, actualizá notas y respondé comentarios.</p>
                    </div>
                    <Link to="/dashboard" className="btn btn-secondary btn-sm">
                      Abrir
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
