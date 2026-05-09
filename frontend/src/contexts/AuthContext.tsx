import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { User, LoginRequest, RegisterRequest } from '../types';
import { authService } from '../services/api';
import { normalizeUser } from '../utils/normalizeUser';

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  mfaPending: { tempToken: string; mfaTipo: 'EMAIL' | 'TOTP' } | null;
}

interface AuthContextType {
  state: AuthState;
  login: (credentials: LoginRequest) => Promise<void>;
  verifyMfa: (tempToken: string, mfaCode: string, mfaTipo: 'EMAIL' | 'TOTP') => Promise<void>;
  cancelMfa: () => void;
  register: (userData: RegisterRequest) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

type AuthAction =
  | { type: 'LOGIN_START' }
  | { type: 'LOGIN_SUCCESS'; payload: { user: User; token: string } }
  | { type: 'LOGIN_FAILURE'; payload: string }
  | { type: 'LOGOUT' }
  | { type: 'REGISTER_START' }
  | { type: 'REGISTER_SUCCESS' }
  | { type: 'REGISTER_FAILURE'; payload: string }
  | { type: 'CLEAR_ERROR' }
  | { type: 'MFA_PENDING'; payload: { tempToken: string; mfaTipo: 'EMAIL' | 'TOTP' } }
  | { type: 'MFA_CLEAR' };

const authReducer = (state: AuthState, action: AuthAction): AuthState => {
  switch (action.type) {
    case 'LOGIN_START':
    case 'REGISTER_START':
      return { ...state, loading: true, error: null };
    
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        loading: false,
        error: null,
        mfaPending: null
      };
    
    case 'LOGIN_FAILURE':
    case 'REGISTER_FAILURE':
      return {
        ...state,
        user: null,
        token: null,
        loading: false,
        error: action.payload
      };
    
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        token: null,
        loading: false,
        error: null
      };
    
    case 'CLEAR_ERROR':
      return { ...state, error: null };

    case 'MFA_PENDING':
      return {
        ...state,
        loading: false,
        error: null,
        mfaPending: action.payload
      };

    case 'MFA_CLEAR':
      return { ...state, mfaPending: null };

    default:
      return state;
  }
};

const initialState: AuthState = {
  user: null,
  token: localStorage.getItem('token'),
  loading: false,
  error: null,
  mfaPending: null
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    const temp = localStorage.getItem('temp_token');
    const tipoRaw = localStorage.getItem('mfa_tipo');

    if (token && userStr) {
      try {
        const user = normalizeUser(JSON.parse(userStr));
        dispatch({ type: 'LOGIN_SUCCESS', payload: { user, token } });
      } catch {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    } else if (temp) {
      dispatch({
        type: 'MFA_PENDING',
        payload: { tempToken: temp, mfaTipo: tipoRaw === 'TOTP' ? 'TOTP' : 'EMAIL' }
      });
    }
  }, []);

  const login = async (credentials: LoginRequest) => {
    dispatch({ type: 'LOGIN_START' });
    
    try {
      const response = await authService.login(credentials);
      
      if (response.requiere_mfa && response.temp_token) {
        const mfaTipo = response.mfa_tipo === 'TOTP' ? 'TOTP' : 'EMAIL';
        localStorage.setItem('temp_token', response.temp_token);
        localStorage.setItem('mfa_tipo', mfaTipo);
        dispatch({
          type: 'MFA_PENDING',
          payload: { tempToken: response.temp_token, mfaTipo }
        });
        return;
      }

      if (!response.token || !response.usuario) {
        dispatch({ type: 'LOGIN_FAILURE', payload: 'Respuesta de login inválida' });
        return;
      }

      const user = normalizeUser(response.usuario);
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(user));

      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: { user, token: response.token }
      });
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || 'Error en el login';
      dispatch({ type: 'LOGIN_FAILURE', payload: errorMessage });
    }
  };

  const verifyMfa = async (tempToken: string, mfaCode: string, mfaTipo: 'EMAIL' | 'TOTP') => {
    dispatch({ type: 'LOGIN_START' });
    try {
      const response = await authService.verifyMFA(tempToken, mfaCode, mfaTipo);
      if (!response.token || !response.usuario) {
        const msg = 'No se pudo completar la verificación';
        dispatch({ type: 'LOGIN_FAILURE', payload: msg });
        throw new Error(msg);
      }
      const user = normalizeUser(response.usuario);
      localStorage.removeItem('temp_token');
      localStorage.removeItem('mfa_tipo');
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(user));
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: { user, token: response.token }
      });
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.message || 'Error al verificar el código';
      dispatch({ type: 'LOGIN_FAILURE', payload: errorMessage });
      throw new Error(errorMessage);
    }
  };

  const cancelMfa = () => {
    localStorage.removeItem('temp_token');
    localStorage.removeItem('mfa_tipo');
    dispatch({ type: 'MFA_CLEAR' });
  };

  const register = async (userData: RegisterRequest) => {
    dispatch({ type: 'REGISTER_START' });
    
    try {
      await authService.register(userData);
      dispatch({ type: 'REGISTER_SUCCESS' });
      // Redirigir a login después de registro exitoso
      window.location.href = '/login';
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || 'Error en el registro';
      dispatch({ type: 'REGISTER_FAILURE', payload: errorMessage });
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('temp_token');
    dispatch({ type: 'LOGOUT' });
    window.location.href = '/login';
  };

  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  return (
    <AuthContext.Provider
      value={{
        state,
        login,
        verifyMfa,
        cancelMfa,
        register,
        logout,
        clearError
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
