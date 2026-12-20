import { useNavigate } from 'react-router-dom';
import './About.css';

const About = () => {
  const navigate = useNavigate();

  return (
    <div className="about-page">
      <div className="container">
        <button onClick={() => navigate('/login')} className="back-btn">
          ← Volver a Iniciar Sesión
        </button>
        <div className="about-card">
          <h1>Acerca de FixIt</h1>
          <p>
            FixIt es una plataforma web para organizar los reclamos de mantenimiento en edificios.
            Los inquilinos pueden avisar sobre problemas como ascensores averiados, fallas de iluminación
            o pérdidas de agua, y la administración puede seguir todos los reportes, cambiar su estado
            y dejar notas sobre cada reparación.
          </p>
          <h3>Funciones principales</h3>
          <ul>
            <li>Cuentas con roles diferenciados para Inquilinos y Administradores.</li>
            <li>Carga y edición de reclamos con ubicación y prioridad.</li>
            <li>Seguimiento de estado (Reportado, En Progreso, Resuelto) y notas técnicas.</li>
            <li>Comentarios en cada reclamo para mantener la comunicación entre vecinos y administración.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default About;
