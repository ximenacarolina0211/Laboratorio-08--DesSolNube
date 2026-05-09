import axios from 'axios';
import { LoginRequest, RegisterRequest, AuthResponse, User, Product, Role, ReportData } from '../types';

const rawBase = process.env.REACT_APP_API_URL || 'http://localhost:3000';
const API_BASE_URL = rawBase.replace(/\/$/, '').endsWith('/api')
  ? rawBase.replace(/\/$/, '')
  : `${rawBase.replace(/\/$/, '')}/api`;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para añadir token de autenticación
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor para manejar errores
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = String(error.config?.url || '');
    const isPublicAuth =
      url.includes('/auth/login') ||
      url.includes('/auth/register') ||
      url.includes('/auth/verify-mfa') ||
      url.includes('/auth/request-mfa-code');
    if (error.response?.status === 401 && !isPublicAuth) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authService = {
  login: async (credentials: LoginRequest): Promise<AuthResponse> => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  register: async (userData: RegisterRequest): Promise<any> => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  verifyMFA: async (tempToken: string, mfaCode: string, mfaType: string): Promise<AuthResponse> => {
    const response = await api.post('/auth/verify-mfa', {
      temp_token: tempToken,
      mfa_code: mfaCode,
      mfa_tipo: mfaType
    });
    return response.data;
  },

  requestMFACode: async (tempToken: string): Promise<any> => {
    const response = await api.post('/auth/request-mfa-code', {
      temp_token: tempToken
    });
    return response.data;
  },

  getCurrentUser: async (): Promise<User> => {
    const response = await api.get('/auth/me');
    return response.data;
  }
};

export const userService = {
  getAll: async (): Promise<User[]> => {
    const response = await api.get('/usuarios');
    return response.data;
  },

  getById: async (id: number): Promise<User> => {
    const response = await api.get(`/usuarios/${id}`);
    return response.data;
  },

  create: async (userData: any): Promise<any> => {
    const response = await api.post('/usuarios', userData);
    return response.data;
  },

  update: async (id: number, userData: any): Promise<any> => {
    const response = await api.put(`/usuarios/${id}`, userData);
    return response.data;
  },

  assignRole: async (userId: number, roleId: number): Promise<any> => {
    const response = await api.post(`/usuarios/${userId}/asignar-rol`, { rol_id: roleId });
    return response.data;
  },

  delete: async (id: number): Promise<any> => {
    const response = await api.delete(`/usuarios/${id}`);
    return response.data;
  }
};

export const productService = {
  getAll: async (): Promise<Product[]> => {
    const response = await api.get('/productos');
    return response.data;
  },

  getById: async (id: number): Promise<Product> => {
    const response = await api.get(`/productos/${id}`);
    return response.data;
  },

  create: async (productData: any): Promise<any> => {
    const response = await api.post('/productos', productData);
    return response.data;
  },

  update: async (id: number, productData: any): Promise<any> => {
    const response = await api.put(`/productos/${id}`, productData);
    return response.data;
  },

  delete: async (id: number): Promise<any> => {
    const response = await api.delete(`/productos/${id}`);
    return response.data;
  },

  getReports: async (): Promise<ReportData> => {
    const response = await api.get('/productos/reports/inventory');
    return response.data;
  }
};

export const roleService = {
  getAll: async (): Promise<Role[]> => {
    const response = await api.get('/roles');
    return response.data;
  },

  getById: async (id: number): Promise<Role> => {
    const response = await api.get(`/roles/${id}`);
    return response.data;
  },

  create: async (roleData: any): Promise<any> => {
    const response = await api.post('/roles', roleData);
    return response.data;
  },

  update: async (id: number, roleData: any): Promise<any> => {
    const response = await api.put(`/roles/${id}`, roleData);
    return response.data;
  },

  delete: async (id: number): Promise<any> => {
    const response = await api.delete(`/roles/${id}`);
    return response.data;
  }
};
