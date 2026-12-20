import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    closeMenu();
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="container navbar-content">
        <Link
          to={user ? '/dashboard' : '/'}
          className="navbar-brand"
          onClick={closeMenu}
        >
          <img src="/fixit-icon.png" alt="FixIt" className="navbar-logo" />
          <span>FixIt</span>
        </Link>

        <button
          type="button"
          className={`navbar-toggle ${menuOpen ? 'is-open' : ''}`}
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={menuOpen}
        >
          <span className="hamburger-line" />
          <span className="hamburger-line" />
          <span className="hamburger-line" />
        </button>

        <div className={`navbar-collapse ${menuOpen ? 'is-open' : ''}`}>
          {user ? (
            <div className="navbar-menu">
              <NavLink
                to="/dashboard"
                className="navbar-link"
                onClick={closeMenu}
              >
                Panel Principal
              </NavLink>
              <NavLink
                to="/incidents/new"
                className="navbar-link"
                onClick={closeMenu}
              >
                Nuevo Reclamo
              </NavLink>
              {user?.role === 'Administrador' && (
                <>
                  <NavLink
                    to="/admin"
                    end
                    className="navbar-link"
                    onClick={closeMenu}
                  >
                    BackOffice
                  </NavLink>
                  <NavLink
                    to="/admin/users"
                    className="navbar-link"
                    onClick={closeMenu}
                  >
                    Usuarios
                  </NavLink>
                </>
              )}
              <div className="navbar-user">
                <div className="navbar-user-info">
                  <span className="user-name">{user.name}</span>
                  <span className={`user-role badge badge-${user.role}`}>
                    {user.role}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="btn btn-secondary btn-sm"
                >
                  Cerrar sesión
                </button>
              </div>
            </div>
          ) : (
            <div className="navbar-auth-links">
              <NavLink to="/" end className="navbar-link" onClick={closeMenu}>
                Inicio
              </NavLink>
              <NavLink to="/about" className="navbar-link" onClick={closeMenu}>
                ¿Qué es FixIt?
              </NavLink>
              <div className="navbar-auth-actions">
                <Link
                  to="/login"
                  className="btn btn-secondary btn-sm"
                  onClick={closeMenu}
                >
                  Iniciar Sesión
                </Link>
                <Link
                  to="/register"
                  className="btn btn-primary btn-sm"
                  onClick={closeMenu}
                >
                  Registrarse
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
