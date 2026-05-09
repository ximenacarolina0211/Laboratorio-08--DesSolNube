import React from 'react';

export const LoadingSpinner: React.FC = () => {
  return (
    <div className="spinner-wrap">
      <div className="spinner" />
      <p style={{ margin: 0, color: 'var(--ink-light)' }}>Cargando…</p>
    </div>
  );
};
