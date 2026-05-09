import { User } from '../types';

export function normalizeUser(raw: any): User {
  const roles = Array.isArray(raw?.roles)
    ? raw.roles.map((r: any) => (typeof r === 'string' ? r : r?.nombre)).filter(Boolean)
    : [];
  return {
    id: raw.id,
    email: raw.email,
    nombre_completo: raw.nombre_completo,
    tienda_id: raw.tienda_id,
    tienda_nombre: raw.tienda_nombre,
    roles,
    mfa_habilitado: Boolean(raw.mfa_habilitado),
    activo: raw.activo !== false && raw.activo !== 0,
  };
}
