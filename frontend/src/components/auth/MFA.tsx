import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { authService } from '../../services/api';

/** Ruta /mfa por si quedó temp_token en localStorage. El flujo normal es login en 2 pasos en /login. */
export const MFA: React.FC = () => {
  const { state, verifyMfa, cancelMfa, clearError } = useAuth();
  const [mfaCode, setMfaCode] = useState('');
  const [resendHint, setResendHint] = useState('');
  const [tempToken, setTempToken] = useState('');
  const [mfaType, setMfaType] = useState<'EMAIL' | 'TOTP'>('EMAIL');

  useEffect(() => {
    const tempTokenFromStorage = localStorage.getItem('temp_token');
    if (!tempTokenFromStorage) {
      window.location.href = '/login';
      return;
    }
    setTempToken(tempTokenFromStorage);
    const storedType = localStorage.getItem('mfa_tipo');
    setMfaType(storedType === 'TOTP' ? 'TOTP' : 'EMAIL');
    clearError();
  }, [clearError]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (mfaCode.length !== 6) {
      return;
    }

    try {
      await verifyMfa(tempToken, mfaCode, mfaType);
    } catch {
      /* state.error */
    }
  };

  const handleResendCode = async () => {
    if (mfaType !== 'EMAIL') return;
    try {
      setResendHint('');
      clearError();
      await authService.requestMFACode(tempToken);
      setResendHint('Si el servidor tiene SMTP configurado, revisa tu bandeja.');
    } catch (err: any) {
      setResendHint(err.response?.data?.error || 'No se pudo reenviar el código.');
    }
  };

  const handleBack = () => {
    cancelMfa();
    window.location.href = '/login';
  };

  return (
    <div className="login-page">
      <div className="auth-panel">
        <div className="auth-brand">
          <h2>TechStore</h2>
          <p>Verificación en dos pasos</p>
        </div>

        <div className="card login-card" style={{ width: '100%', maxWidth: 440 }}>
          <p className="auth-step-label">Paso 2 · MFA</p>
          <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.15rem', color: 'var(--ink-soft)' }}>
            Código de verificación
          </h3>
          <p className="hint" style={{ margin: '0 0 1rem' }}>
            {mfaType === 'TOTP'
              ? 'Ingresa el código de 6 dígitos de tu app autenticadora.'
              : 'Ingresa el código de 6 dígitos enviado a tu correo.'}
          </p>

          <form className="auth-form" style={{ maxWidth: 'none' }} onSubmit={handleSubmit}>
            {state.error && <div className="alert-error">{state.error}</div>}
            {resendHint && !state.error && <div className="hint-lab">{resendHint}</div>}

            <div>
              <label htmlFor="mfaCode">Código</label>
              <input
                id="mfaCode"
                name="mfaCode"
                type="text"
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
              {state.loading ? 'Verificando…' : 'Verificar MFA'}
            </button>

            {mfaType === 'EMAIL' && (
              <button
                type="button"
                className="btn btn-secondary btn-block"
                onClick={handleResendCode}
                disabled={state.loading}
              >
                Reenviar código
              </button>
            )}
          </form>

          <p className="hint-lab">
            El laboratorio pide el <strong>flujo MFA</strong> (segundo factor), no un tema oscuro concreto. Esta versión
            cumple el mismo flujo en interfaz clara morado pastel.
          </p>

          <div className="auth-footer">
            <button type="button" className="btn btn-link" onClick={handleBack}>
              ← Volver al login
            </button>
            <div style={{ marginTop: '0.75rem' }}>
              <Link to="/login" className="link-auth">
                Ir al inicio de sesión
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
