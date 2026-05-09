import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { userService } from '../../services/api';
import { User } from '../../types';

export const Users: React.FC = () => {
  const { state } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    nombre_completo: '',
    email: '',
    tienda_id: 1,
    activo: true
  });

  const canManageUsers = () => state.user?.roles.includes('Administrador');
  const canViewUsers = () =>
    state.user?.roles.includes('Administrador') || state.user?.roles.includes('Auditor');

  useEffect(() => {
    if (canViewUsers()) {
      loadUsers();
    } else {
      setLoading(false);
    }
  }, []);

  const loadUsers = async () => {
    try {
      const usersData = await userService.getAll();
      setUsers(usersData);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingUser(null);
    setFormData({
      nombre_completo: '',
      email: '',
      tienda_id: 1,
      activo: true
    });
    setShowModal(true);
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setFormData({
      nombre_completo: user.nombre_completo,
      email: user.email,
      tienda_id: user.tienda_id || 1,
      activo: user.activo
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingUser) {
        await userService.update(editingUser.id, formData);
      } else {
        await userService.create(formData);
      }

      setShowModal(false);
      loadUsers();
    } catch (error: any) {
      console.error('Error saving user:', error);
      alert(error.response?.data?.error || 'Error al guardar el usuario');
    }
  };

  if (!canViewUsers()) {
    return (
      <div className="card">
        <h1>Usuarios</h1>
        <p className="subtitle">No tienes permiso para ver este módulo.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="card">
        <div className="spinner-wrap" style={{ minHeight: 160 }}>
          <div className="spinner" />
          <span>Cargando usuarios…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="content-grid">
      <div className="card">
        <div className="section-head">
          <div>
            <p className="brand-kicker">Usuarios</p>
            <h1>Directorio</h1>
            <p className="subtitle">
              {canManageUsers()
                ? 'Administra cuentas y tiendas asignadas.'
                : 'Vista de solo lectura: todos los usuarios del sistema (perfil Auditor).'}
            </p>
          </div>
          {canManageUsers() && (
            <button onClick={handleCreate} className="btn btn-primary">
              Nuevo usuario
            </button>
          )}
        </div>
      </div>

      <div className="card">
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Email</th>
                <th>Tienda</th>
                <th>Roles</th>
                <th>Estado</th>
                {canManageUsers() && <th>Acciones</th>}
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>
                    <strong>{user.nombre_completo}</strong>
                  </td>
                  <td>{user.email}</td>
                  <td className="muted">{user.tienda_nombre || 'Sin tienda'}</td>
                  <td>
                    {user.roles.map((role) => (
                      <span key={role} className="badge badge-inline">
                        {role}
                      </span>
                    ))}
                  </td>
                  <td>
                    <span className="badge">{user.activo ? 'Activo' : 'Inactivo'}</span>
                  </td>
                  {canManageUsers() && (
                    <td>
                      <button type="button" onClick={() => handleEdit(user)} className="btn btn-ghost">
                        Editar
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {users.length === 0 && <p className="empty-state">No hay usuarios para mostrar.</p>}
      </div>

      {showModal && canManageUsers() && (
        <div className="login-page" style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'rgba(79,67,112,0.25)' }}>
          <div className="card login-card" style={{ width: 'min(520px, 96vw)', maxHeight: '90vh', overflow: 'auto' }}>
            <div className="section-head">
              <h3>{editingUser ? 'Editar usuario' : 'Nuevo usuario'}</h3>
              <button type="button" onClick={() => setShowModal(false)} className="btn btn-ghost">
                Cerrar
              </button>
            </div>
            <form className="content-grid" onSubmit={handleSubmit}>
              <div>
                <label>Nombre completo</label>
                <input
                  type="text"
                  required
                  className="input"
                  value={formData.nombre_completo}
                  onChange={(e) => setFormData({ ...formData, nombre_completo: e.target.value })}
                />
              </div>

              <div>
                <label>Email</label>
                <input
                  type="email"
                  required
                  className="input"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>

              <div>
                <label>Tienda</label>
                <select
                  className="input"
                  value={formData.tienda_id}
                  onChange={(e) => setFormData({ ...formData, tienda_id: parseInt(e.target.value, 10) })}
                >
                  <option value={1}>Tienda Central — Lima</option>
                  <option value={2}>Tienda Norte — Trujillo</option>
                  <option value={3}>Tienda Sur — Arequipa</option>
                </select>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input
                  type="checkbox"
                  id="activo"
                  checked={formData.activo}
                  onChange={(e) => setFormData({ ...formData, activo: e.target.checked })}
                />
                <label htmlFor="activo">Usuario activo</label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingUser ? 'Actualizar' : 'Crear'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
