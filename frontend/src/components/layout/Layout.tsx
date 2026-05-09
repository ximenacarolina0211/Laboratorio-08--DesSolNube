import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { state, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  const roleLabel = state.user?.roles?.join(', ') || 'Sin rol';

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="card">
          <p className="brand-kicker">TechStore</p>
          <h1 style={{ fontSize: '1.4rem' }}>Inventario seguro</h1>
          <p className="subtitle">
            {state.user?.nombre_completo}
            <br />
            <span className="badge">{roleLabel}</span>
          </p>
          <div className="hero-actions">
            <button onClick={handleLogout} className="btn btn-secondary">
              Cerrar sesión
            </button>
          </div>
        </div>

        <div className="card">
          <div className="menu">
            <NavLink
              to="/dashboard"
              className={({ isActive }) => `menu-btn ${isActive ? 'active' : ''}`}
            >
              Dashboard
            </NavLink>

            <NavLink
              to="/products"
              className={({ isActive }) => `menu-btn ${isActive ? 'active' : ''}`}
            >
              Productos
            </NavLink>

            {(state.user?.roles.includes('Administrador') ||
              state.user?.roles.includes('Auditor')) && (
              <>
                <NavLink
                  to="/users"
                  className={({ isActive }) => `menu-btn ${isActive ? 'active' : ''}`}
                >
                  Usuarios
                </NavLink>
                <NavLink
                  to="/roles"
                  className={({ isActive }) => `menu-btn ${isActive ? 'active' : ''}`}
                >
                  Roles
                </NavLink>
              </>
            )}

            {(state.user?.roles.includes('Administrador') ||
              state.user?.roles.includes('Gerente') ||
              state.user?.roles.includes('Auditor')) && (
              <NavLink
                to="/reports"
                className={({ isActive }) => `menu-btn ${isActive ? 'active' : ''}`}
              >
                Reportes
              </NavLink>
            )}
          </div>
        </div>
      </aside>

      <main className="content-grid">
        {children}
        <div className="status-text muted">
          © 2024 TechStore — Sistema de Gestión de Inventario
        </div>
      </main>
    </div>
  );
};
