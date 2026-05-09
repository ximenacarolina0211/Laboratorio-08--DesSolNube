import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { productService } from '../../services/api';
import { Product } from '../../types';

export const Products: React.FC = () => {
  const { state } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    precio: '',
    stock: '',
    categoria: '',
    tienda_id: 1,
    es_premium: false
  });

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const productsData = await productService.getAll();
      setProducts(productsData);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingProduct(null);
    setFormData({
      nombre: '',
      descripcion: '',
      precio: '',
      stock: '',
      categoria: '',
      tienda_id: state.user?.tienda_id || 1,
      es_premium: false
    });
    setShowModal(true);
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      nombre: product.nombre,
      descripcion: product.descripcion || '',
      precio: product.precio.toString(),
      stock: product.stock.toString(),
      categoria: product.categoria || '',
      tienda_id: product.tienda_id,
      es_premium: product.es_premium
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este producto?')) {
      try {
        await productService.delete(id);
        loadProducts();
      } catch (error) {
        console.error('Error deleting product:', error);
        alert('Error al eliminar el producto');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const productData = {
        ...formData,
        precio: parseFloat(formData.precio),
        stock: parseInt(formData.stock)
      };

      if (editingProduct) {
        await productService.update(editingProduct.id, productData);
      } else {
        await productService.create(productData);
      }
      
      setShowModal(false);
      loadProducts();
    } catch (error: any) {
      console.error('Error saving product:', error);
      alert(error.response?.data?.error || 'Error al guardar el producto');
    }
  };

  const canEdit = (product: Product) => {
    if (state.user?.roles.includes('Administrador')) return true;
    if (state.user?.roles.includes('Gerente')) return product.tienda_id === state.user.tienda_id;
    if (state.user?.roles.includes('Empleado')) return product.tienda_id === state.user.tienda_id;
    return false;
  };

  const canDelete = (product: Product) => {
    if (state.user?.roles.includes('Administrador')) return true;
    if (state.user?.roles.includes('Gerente')) return !product.es_premium && product.tienda_id === state.user.tienda_id;
    return false;
  };

  const canCreate = () => {
    return state.user?.roles.includes('Administrador') || 
           state.user?.roles.includes('Gerente') || 
           state.user?.roles.includes('Empleado');
  };

  const isGerente = state.user?.roles.includes('Gerente');
  const isEmpleado = state.user?.roles.includes('Empleado');
  const isAuditor = state.user?.roles.includes('Auditor');

  if (loading) {
    return (
      <div className="card">Cargando productos…</div>
    );
  }

  return (
    <div className="content-grid">
      <div className="card">
        <div className="section-head">
          <div>
            <p className="brand-kicker">ABAC</p>
            <h1>Productos</h1>
            <p className="subtitle">Inventario con permisos por rol, tienda y tipo de producto.</p>
          </div>

          {canCreate() && !isAuditor ? (
            <button onClick={handleCreate} className="btn btn-primary">
              Nuevo producto
            </button>
          ) : (
            <span className="badge">Solo lectura</span>
          )}
        </div>

        <div className="callout">
          <strong>¿Qué es ABAC aquí?</strong>
          <p className="muted" style={{ margin: '0.35rem 0 0' }}>
            Tus permisos dependen de atributos: <b>tu tienda</b>, si el producto es <b>premium</b> y (en update) <b>qué campo</b> intentas cambiar.
          </p>
          <p className="muted" style={{ margin: '0.35rem 0 0' }}>
            Tu rol: <b>{state.user?.roles.join(', ')}</b> · Tienda: <b>{state.user?.tienda_nombre || state.user?.tienda_id}</b>
          </p>
        </div>
      </div>

      {/* Products Table */}
      <div className="card">
        <div className="products-list">
          {products.map((product) => (
            <div key={product.id} className="product-item">
              <div>
                <h4>
                  {product.nombre}{' '}
                  {product.es_premium && <span className="badge">Premium</span>}
                </h4>
                <small>
                  {product.categoria || 'Sin categoría'} · {product.tienda_nombre}
                </small>
              </div>

              <div style={{ textAlign: 'right' }}>
                <strong>${product.precio.toFixed(2)}</strong>
                <p>Stock: {product.stock}</p>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.4rem', marginTop: '0.35rem' }}>
                  {!isAuditor && canEdit(product) && (
                    <button onClick={() => handleEdit(product)} className="btn btn-ghost">
                      Editar
                    </button>
                  )}
                  {!isAuditor && canDelete(product) && (
                    <button onClick={() => handleDelete(product.id)} className="btn btn-outline">
                      Eliminar
                    </button>
                  )}
                  {(isAuditor || (!canEdit(product) && !canDelete(product))) && (
                    <span className="hint">Solo lectura</span>
                  )}
                </div>
              </div>
            </div>
          ))}

          {products.length === 0 && (
            <p className="empty-state">No hay productos para mostrar.</p>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="login-page" style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'rgba(79,67,112,0.25)' }}>
          <div className="card login-card" style={{ width: 'min(640px, 96vw)' }}>
            <div className="section-head">
              <h3>{editingProduct ? 'Editar producto' : 'Nuevo producto'}</h3>
              <button onClick={() => setShowModal(false)} className="btn btn-ghost">
                Cerrar
              </button>
            </div>
            <form className="content-grid" onSubmit={handleSubmit}>
              <div>
                <label>Nombre</label>
                <input
                  type="text"
                  required
                  className="input"
                  value={formData.nombre}
                  onChange={(e) => setFormData({...formData, nombre: e.target.value})}
                />
              </div>

              <div>
                <label>Descripción</label>
                <textarea
                  rows={3}
                  className="input"
                  value={formData.descripcion}
                  onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
                />
              </div>

              {/* Precio: Solo Admin puede editar */}
              {!isEmpleado && (
                <div>
                  <label>Precio</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    className="input"
                    value={formData.precio}
                    onChange={(e) => setFormData({...formData, precio: e.target.value})}
                  />
                </div>
              )}

              {/* Stock: Admin, Gerente, Empleado pueden editar */}
              <div>
                <label>Stock</label>
                <input
                  type="number"
                  required
                  className="input"
                  value={formData.stock}
                  onChange={(e) => setFormData({...formData, stock: e.target.value})}
                />
              </div>

              {/* Categoría: Solo Admin puede editar */}
              {(!isGerente && !isEmpleado) && (
                <div>
                  <label>Categoría</label>
                  <input
                    type="text"
                    className="input"
                    value={formData.categoria}
                    onChange={(e) => setFormData({...formData, categoria: e.target.value})}
                  />
                </div>
              )}

              {/* Tienda: Fija para Gerente y Empleado */}
              {(isGerente || isEmpleado) && (
                <div>
                  <label>Tienda</label>
                  <div className="callout">
                    {state.user?.tienda_nombre || 'Tienda asignada'}
                  </div>
                </div>
              )}

              {/* Producto Premium: Solo Admin puede crear/editar */}
              {(!isGerente && !isEmpleado) && (
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="es_premium"
                    className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                    checked={formData.es_premium}
                    onChange={(e) => setFormData({...formData, es_premium: e.target.checked})}
                  />
                  <label htmlFor="es_premium" className="ml-2 block text-sm text-gray-700">
                    Producto Premium
                  </label>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', marginTop: '0.5rem' }}>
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
                  {editingProduct ? 'Actualizar' : 'Crear'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
