import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Home.css';

const Home = () => {
  const { user, isAdmin } = useAuth();

  return (
    <div className="home-page">
      <div className="container">
        <section className="home-hero card">
          <span className="home-label">Gestión de Mantenimiento de Consorcios</span>
          <h1>Reportá y seguí los reclamos de tu edificio en un solo lugar</h1>
          <p>
            FixIt conecta a los inquilinos con la administración del consorcio para registrar
            problemas de mantenimiento, coordinar reparaciones y mantener un historial claro de cada incidente.
          </p>

          <div className="home-actions">
            {user ? (
              <>
                <Link to="/dashboard" className="btn btn-primary">
                  Ir al Panel Principal
                </Link>
                {isAdmin() && (
                  <Link to="/admin" className="btn btn-secondary">
                    Ir al BackOffice
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-primary">
                  Iniciar Sesión
                </Link>
                <Link to="/register" className="btn btn-secondary">
                  Crear Cuenta
                </Link>
              </>
            )}
          </div>
        </section>

        <section className="home-section">
          <div className="home-section-header">
            <h2 className="home-section-title">¿Cómo funciona FixIt?</h2>
          </div>
          <div className="home-roles-grid">
            <div className="card home-role-card">
              <div className="home-role-header">
                <h3>Para Inquilinos</h3>
              </div>
              <ul>
                <li>Cargá reclamos indicando ubicación, descripción y nivel de prioridad.</li>
                <li>Editá tus propios reportes y consultá el estado actualizado en tiempo real.</li>
                <li>Intercambiá comentarios directos con la administración sobre cada avance.</li>
              </ul>
            </div>

            <div className="card home-role-card">
              <div className="home-role-header">
                <h3>Para Administradores</h3>
              </div>
              <ul>
                <li>Visualizá todos los incidentes del consorcio con filtros por estado y prioridad.</li>
                <li>Actualizá el progreso de las reparaciones y dejá notas técnicas para los vecinos.</li>
                <li>Accedé a métricas generales y administrá las cuentas de usuarios desde el BackOffice.</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="home-section">
          <div className="home-section-header">
            <h2 className="home-section-title">Estados de un reclamo</h2>
          </div>
          <div className="home-steps-grid">
            <div className="card home-step-card">
              <div className="home-step-top">
                <span className="home-step-index">01</span>
                <span className="badge badge-Reportado">Reportado</span>
              </div>
              <h4>Registro del incidente</h4>
              <p>El inquilino informa la falla y el reclamo queda registrado para su revisión.</p>
            </div>
            <div className="card home-step-card">
              <div className="home-step-top">
                <span className="home-step-index">02</span>
                <span className="badge badge-En_Progreso">En Progreso</span>
              </div>
              <h4>Gestión y reparación</h4>
              <p>La administración coordina el arreglo, actualiza el estado y comunica novedades.</p>
            </div>
            <div className="card home-step-card">
              <div className="home-step-top">
                <span className="home-step-index">03</span>
                <span className="badge badge-Resuelto">Resuelto</span>
              </div>
              <h4>Problema resuelto</h4>
              <p>El incidente queda cerrado con el historial de notas y comentarios.</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Home;
