import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { authService } from '../../services/api';
import { LoginRequest } from '../../types';

export const Login: React.FC = () => {
  const { state, login, verifyMfa, cancelMfa, clearError } = useAuth();
  const [formData, setFormData] = useState<LoginRequest>({
    email: '',
    password: ''
  });
  const [mfaCode, setMfaCode] = useState('');

  useEffect(() => {
    clearError();
  }, [clearError]);

  const mfaTipo = state.mfaPending?.mfaTipo ?? 'EMAIL';
  const tempToken = state.mfaPending?.tempToken ?? '';

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMfaCode('');
    await login(formData);
  };

  const handleMfaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mfaCode.length !== 6 || !tempToken) return;
    try {
      await verifyMfa(tempToken, mfaCode, mfaTipo);
    } catch {
      /* el mensaje queda en state.error */
    }
  };

  const handleResend = async () => {
    if (mfaTipo !== 'EMAIL' || !tempToken) return;
    try {
      clearError();
      await authService.requestMFACode(tempToken);
    } catch {
      /* error en contexto vía interceptor o siguiente submit */
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
          <p>Sistema de gestión de inventario</p>
        </div>

        <div className="card login-card" style={{ width: '100%', maxWidth: 440 }}>
          {!state.mfaPending ? (
            <>
              <p className="auth-step-label">Paso 1 · Acceso</p>
              <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.15rem', color: 'var(--ink-soft)' }}>
                Iniciar sesión
              </h3>
              <p className="hint" style={{ margin: '0 0 1rem' }}>
                Si tu cuenta tiene MFA activo, en el siguiente paso te pediremos el código (como en el laboratorio).
              </p>

              <form className="auth-form" style={{ maxWidth: 'none' }} onSubmit={handleLoginSubmit}>
                {state.error && <div className="alert-error">{state.error}</div>}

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
                    autoComplete="current-password"
                    required
                    className="input"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                  />
                </div>

                <button type="submit" className="btn btn-primary btn-block" disabled={state.loading}>
                  {state.loading ? 'Verificando…' : 'Iniciar sesión'}
                </button>
              </form>
            </>
          ) : (
            <>
              <p className="auth-step-label">Paso 2 · Verificación MFA</p>
              <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.15rem', color: 'var(--ink-soft)' }}>
                Código de seguridad
              </h3>
              <p className="hint" style={{ margin: '0 0 1rem' }}>
                {mfaTipo === 'TOTP'
                  ? 'Abre tu app (Google Authenticator u otra) e ingresa el código de 6 dígitos.'
                  : 'Revisa tu correo: te enviamos un código de 6 dígitos (válido unos minutos).'}
              </p>

              <form className="auth-form" style={{ maxWidth: 'none' }} onSubmit={handleMfaSubmit}>
                {state.error && <div className="alert-error">{state.error}</div>}

                <div>
                  <label htmlFor="mfaCode">Código MFA</label>
                  <input
                    id="mfaCode"
                    name="mfaCode"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    className="input mfa-code-field"
                    value={mfaCode}
                    onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="000000"
                    autoComplete="one-time-code"
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-block"
                  disabled={state.loading || mfaCode.length !== 6}
                >
                  {state.loading ? 'Validando…' : 'Verificar MFA'}
                </button>

                {mfaTipo === 'EMAIL' && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-block"
                    onClick={handleResend}
                    disabled={state.loading}
                  >
                    Reenviar código por email
                  </button>
                )}

                <button
                  type="button"
                  className="btn btn-link btn-block"
                  onClick={() => {
                    cancelMfa();
                    setMfaCode('');
                    clearError();
                  }}
                >
                  ← Volver al inicio de sesión
                </button>
              </form>

              <p className="hint-lab">
                <strong>Nota (desarrollo):</strong> si no configuraste SMTP en el servidor, el envío por email puede fallar.
                En ese caso usa MFA por TOTP o revisa los logs del backend; el flujo MFA es el que pide el caso de estudio,
                no el tema oscuro de la demo: puedes presentarlo así en morado pastel.
              </p>
            </>
          )}

          {!state.mfaPending && (
            <div className="auth-footer">
              ¿No tienes cuenta?{' '}
              <Link to="/register" className="link-auth">
                Regístrate aquí
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
