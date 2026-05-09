import React, { useState, useEffect } from 'react';
import { Package, CircleDollarSign, AlertTriangle, Sparkles } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { productService } from '../../services/api';
import { Product } from '../../types';

export const Dashboard: React.FC = () => {
  const { state } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalValue: 0,
    lowStock: 0,
    premiumProducts: 0
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const productsData = await productService.getAll();
      setProducts(productsData);

      const totalProducts = productsData.length;
      const totalValue = productsData.reduce((sum, p) => sum + p.precio * p.stock, 0);
      const lowStock = productsData.filter((p) => p.stock < 10).length;
      const premiumProducts = productsData.filter((p) => p.es_premium).length;

      setStats({
        totalProducts,
        totalValue,
        lowStock,
        premiumProducts
      });
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="card">
        <div className="spinner-wrap" style={{ minHeight: 200 }}>
          <div className="spinner" />
          <span>Cargando…</span>
        </div>
      </div>
    );
  }

  const iconSize = 20;

  return (
    <div className="content-grid">
      <div className="card">
        <p className="brand-kicker">Resumen</p>
        <h1>Dashboard</h1>
        <p className="subtitle">
          Bienvenido, {state.user?.nombre_completo}. Aquí está el resumen de tu inventario.
        </p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--lavender-200)', color: 'var(--lavender-600)' }}>
            <Package size={iconSize} strokeWidth={2} aria-hidden />
          </div>
          <div className="stat-body">
            <p className="label">Total productos</p>
            <p className="value">{stats.totalProducts}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#d1fae5', color: '#047857' }}>
            <CircleDollarSign size={iconSize} strokeWidth={2} aria-hidden />
          </div>
          <div className="stat-body">
            <p className="label">Valor total</p>
            <p className="value">${stats.totalValue.toFixed(2)}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fef3c7', color: '#b45309' }}>
            <AlertTriangle size={iconSize} strokeWidth={2} aria-hidden />
          </div>
          <div className="stat-body">
            <p className="label">Stock bajo</p>
            <p className="value value--warn">{stats.lowStock}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fce7f3', color: '#a21caf' }}>
            <Sparkles size={iconSize} strokeWidth={2} aria-hidden />
          </div>
          <div className="stat-body">
            <p className="label">Premium</p>
            <p className="value value--pink">{stats.premiumProducts}</p>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="section-head">
          <h3>Productos recientes</h3>
        </div>
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Producto</th>
                <th>Categoría</th>
                <th>Stock</th>
                <th>Precio</th>
                <th>Tienda</th>
              </tr>
            </thead>
            <tbody>
              {products.slice(0, 5).map((product) => (
                <tr key={product.id}>
                  <td>
                    <strong>{product.nombre}</strong>
                    {product.es_premium && (
                      <span className="badge badge-inline">Premium</span>
                    )}
                  </td>
                  <td>{product.categoria || '—'}</td>
                  <td style={{ color: product.stock < 10 ? '#b45309' : undefined }}>{product.stock}</td>
                  <td>${product.precio.toFixed(2)}</td>
                  <td className="muted">{product.tienda_nombre}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
