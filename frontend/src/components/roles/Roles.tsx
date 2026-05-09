import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { roleService } from '../../services/api';
import { Role } from '../../types';

export const Roles: React.FC = () => {
  const { state } = useAuth();
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: ''
  });

  const responsabilidades: Record<string, string[]> = {
    Administrador: [
      'Gestiona usuarios y roles (CRUD completo).',
      'Acceso total a productos y reportes.',
      'Puede operar sobre cualquier tienda.'
    ],
    Gerente: [
      'Gestiona productos de su tienda.',
      'Puede ver reportes de su ubicación.',
      'No puede eliminar productos premium.'
    ],
    Empleado: [
      'Consulta productos de su tienda.',
      'Actualiza stock en tiempo real.',
      'No puede modificar precios ni eliminar.'
    ],
    Auditor: [
      'Solo lectura de datos.',
      'Genera y consulta reportes.',
      'Sin permisos de modificación.'
    ]
  };

  useEffect(() => {
    loadRoles();
  }, []);

  const loadRoles = async () => {
    try {
      const rolesData = await roleService.getAll();
      setRoles(rolesData);
    } catch (error) {
      console.error('Error loading roles:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingRole(null);
    setFormData({
      nombre: '',
      descripcion: ''
    });
    setShowModal(true);
  };

  const handleEdit = (role: Role) => {
    setEditingRole(role);
    setFormData({
      nombre: role.nombre,
      descripcion: role.descripcion
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este rol?')) {
      try {
        await roleService.delete(id);
        loadRoles();
      } catch (error) {
        console.error('Error deleting role:', error);
        alert('Error al eliminar el rol');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingRole) {
        await roleService.update(editingRole.id, formData);
      } else {
        await roleService.create(formData);
      }
      
      setShowModal(false);
      loadRoles();
    } catch (error: any) {
      console.error('Error saving role:', error);
      alert(error.response?.data?.error || 'Error al guardar el rol');
    }
  };

  const canManageRoles = () => {
    return state.user?.roles.includes('Administrador');
  };

  if (loading) {
    return (
      <div className="card">Cargando roles…</div>
    );
  }

  return (
    <div className="content-grid">
      <div className="card">
        <div className="section-head">
          <div>
            <p className="brand-kicker">RBAC</p>
            <h1>Roles y responsabilidades</h1>
            <p className="subtitle">
              Esto define qué pantallas ves y qué acciones puedes hacer.
            </p>
          </div>

          {canManageRoles() && (
            <button onClick={handleCreate} className="btn btn-primary">
              Nuevo rol
            </button>
          )}
        </div>

        <div className="role-grid">
          {['Administrador', 'Gerente', 'Empleado', 'Auditor'].map((rol) => (
            <div key={rol} className="card role-card">
              <span className="badge">{rol}</span>
              <h3>{rol}</h3>
              <ul>
                {(responsabilidades[rol] || []).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {canManageRoles() && (
        <div className="card">
          <div className="section-head">
            <h3>Administración de roles (CRUD)</h3>
            <p className="hint">Solo visible para Administrador.</p>
          </div>

          <div className="simple-table">
            {roles.map((role) => (
              <div key={role.id} className="table-row">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem', alignItems: 'center' }}>
                  <div>
                    <strong>{role.nombre}</strong>
                    <p className="muted" style={{ margin: 0 }}>
                      {role.descripcion || 'Sin descripción'}
                    </p>
                    <small className="muted">
                      Creado: {new Date(role.fecha_creacion).toLocaleDateString()}
                    </small>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button onClick={() => handleEdit(role)} className="btn btn-ghost">
                      Editar
                    </button>
                    <button onClick={() => handleDelete(role.id)} className="btn btn-outline">
                      Eliminar
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="login-page" style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'rgba(79,67,112,0.25)' }}>
          <div className="card login-card" style={{ width: 'min(520px, 96vw)' }}>
            <div className="section-head">
              <h3>{editingRole ? 'Editar rol' : 'Nuevo rol'}</h3>
              <button onClick={() => setShowModal(false)} className="btn btn-ghost">
                Cerrar
              </button>
            </div>
            <form className="content-grid" onSubmit={handleSubmit}>
              <div>
                <label>Nombre del rol</label>
                <input
                  type="text"
                  required
                  className="input"
                  value={formData.nombre}
                  onChange={(e) => setFormData({...formData, nombre: e.target.value})}
                  placeholder="Ej: Administrador"
                />
              </div>

              <div>
                <label>Descripción</label>
                <textarea
                  rows={3}
                  className="input"
                  value={formData.descripcion}
                  onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
                  placeholder="Describe los permisos de este rol"
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn btn-secondary"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                >
                  {editingRole ? 'Actualizar' : 'Crear'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
