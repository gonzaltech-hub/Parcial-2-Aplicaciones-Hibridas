import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import About from './pages/About';
import Dashboard from './pages/Dashboard';
import NewIncident from './pages/NewIncident';
import IncidentDetail from './pages/IncidentDetail';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';

// Evita volver a login o registro cuando ya existe una sesión activa
const PublicOnlyRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading">Cargando...</div>;
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function App() {
  return (
    // El AuthProvider envuelve toda la app para compartir el estado del usuario
    <AuthProvider>
      <BrowserRouter>
        <div className="app">
          {/* El Navbar se muestra siempre, sin importar en qué ruta estemos */}
          <Navbar />
          
          <Routes>
            {/* Rutas Públicas (FrontOffice) */}
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route
              path="/login"
              element={
                <PublicOnlyRoute>
                  <Login />
                </PublicOnlyRoute>
              }
            />
            <Route
              path="/register"
              element={
                <PublicOnlyRoute>
                  <Register />
                </PublicOnlyRoute>
              }
            />
            
            {/* Rutas Privadas (Requieren estar logueado) */}
            <Route
              path="/dashboard"
              element={
                <PrivateRoute>
                  <Dashboard />
                </PrivateRoute>
              }
            />
            
            <Route
              path="/incidents/new"
              element={
                <PrivateRoute>
                  <NewIncident />
                </PrivateRoute>
              }
            />
            
            <Route
              path="/incidents/:id"
              element={
                <PrivateRoute>
                  <IncidentDetail />
                </PrivateRoute>
              }
            />

            {/* Rutas de BackOffice (Exclusivas para Administradores) */}
            <Route
              path="/admin"
              element={
                <PrivateRoute adminOnly={true}>
                  <AdminDashboard />
                </PrivateRoute>
              }
            />

            <Route
              path="/admin/users"
              element={
                <PrivateRoute adminOnly={true}>
                  <AdminUsers />
                </PrivateRoute>
              }
            />
            
            {/* Cualquier ruta desconocida vuelve a la portada pública */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;