export interface User {
  id: number;
  email: string;
  nombre_completo: string;
  tienda_id?: number;
  tienda_nombre?: string;
  roles: string[];
  mfa_habilitado: boolean;
  activo: boolean;
}

export interface Role {
  id: number;
  nombre: string;
  descripcion: string;
  fecha_creacion: string;
}

export interface Product {
  id: number;
  nombre: string;
  descripcion?: string;
  precio: number;
  stock: number;
  categoria?: string;
  tienda_id: number;
  tienda_nombre: string;
  es_premium: boolean;
  creado_por: number;
  creador_nombre: string;
  fecha_creacion: string;
  fecha_actualizacion: string;
}

export interface Tienda {
  id: number;
  nombre: string;
  ubicacion?: string;
  activo: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  nombre_completo: string;
  tienda_id: number;
}

export interface AuthResponse {
  mensaje: string;
  token?: string;
  usuario?: User;
  requiere_mfa?: boolean;
  temp_token?: string;
  mfa_tipo?: string;
}

export interface ApiResponse<T = any> {
  mensaje?: string;
  data?: T;
  error?: string;
  detalles?: any[];
}

export interface ReportData {
  reporte_categorias: Array<{
    categoria: string;
    total_productos: number;
    total_stock: number;
    precio_promedio: number;
    valor_total: number;
  }>;
  productos_bajo_stock: Product[];
}
