import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { RegisterRequest } from '../../types';

export const Register: React.FC = () => {
  const { state, register, clearError } = useAuth();
  const [formData, setFormData] = useState<RegisterRequest>({
    email: '',
    password: '',
    nombre_completo: '',
    tienda_id: 1
  });

  useEffect(() => {
    clearError();
  }, [clearError]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await register(formData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="login-page">
      <div className="auth-panel">
        <div className="auth-brand">
          <h2>TechStore</h2>
          <p>Crear cuenta</p>
        </div>

        <div className="card login-card" style={{ width: '100%', maxWidth: 440 }}>
          <form className="auth-form" style={{ maxWidth: 'none' }} onSubmit={handleSubmit}>
            {state.error && <div className="alert-error">{state.error}</div>}

            <div>
              <label htmlFor="nombre_completo">Nombre completo</label>
              <input
                id="nombre_completo"
                name="nombre_completo"
                type="text"
                required
                className="input"
                value={formData.nombre_completo}
                onChange={handleChange}
                placeholder="Tu nombre"
              />
            </div>

            <div>
              <label htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="input"
                value={formData.email}
                onChange={handleChange}
                placeholder="tu@email.com"
              />
            </div>

            <div>
              <label htmlFor="password">Contraseña</label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                className="input"
                value={formData.password}
                onChange={handleChange}
                placeholder="Mín. 8 caracteres, mayúscula, número, especial"
              />
            </div>

            <div>
              <label htmlFor="tienda_id">Tienda asignada</label>
              <select
                id="tienda_id"
                name="tienda_id"
                required
                className="input"
                value={formData.tienda_id}
                onChange={handleChange}
              >
                <option value={1}>Tienda Central — Lima</option>
                <option value={2}>Tienda Norte — Trujillo</option>
                <option value={3}>Tienda Sur — Arequipa</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary btn-block" disabled={state.loading}>
              {state.loading ? 'Registrando…' : 'Crear cuenta'}
            </button>
          </form>

          <div className="auth-footer">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="link-auth">
              Inicia sesión
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
