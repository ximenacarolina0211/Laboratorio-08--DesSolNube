import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Login } from './components/auth/Login';
import { Register } from './components/auth/Register';
import { MFA } from './components/auth/MFA';
import { Dashboard } from './components/dashboard/Dashboard';
import { Products } from './components/products/Products';
import { Users } from './components/users/Users';
import { Roles } from './components/roles/Roles';
import { Reports } from './components/reports/Reports';
import { Layout } from './components/layout/Layout';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LoadingSpinner } from './components/ui/LoadingSpinner';

function AppRoutes() {
  const { state } = useAuth();

  if (state.loading) {
    return <LoadingSpinner />;
  }

  return (
    <Router>
      <Routes>
        {/* Rutas públicas */}
        <Route 
          path="/login" 
          element={!state.user ? <Login /> : <Navigate to="/dashboard" />} 
        />
        <Route 
          path="/register" 
          element={!state.user ? <Register /> : <Navigate to="/dashboard" />} 
        />
        <Route 
          path="/mfa" 
          element={!state.user ? <MFA /> : <Navigate to="/dashboard" />} 
        />
        
        {/* Rutas protegidas */}
        <Route 
          path="/dashboard" 
          element={state.user ? <Layout><Dashboard /></Layout> : <Navigate to="/login" />} 
        />
        <Route 
          path="/products" 
          element={state.user ? <Layout><Products /></Layout> : <Navigate to="/login" />} 
        />
        <Route 
          path="/users" 
          element={state.user ? <Layout><Users /></Layout> : <Navigate to="/login" />} 
        />
        <Route 
          path="/roles" 
          element={state.user ? <Layout><Roles /></Layout> : <Navigate to="/login" />} 
        />
        <Route 
          path="/reports" 
          element={state.user ? <Layout><Reports /></Layout> : <Navigate to="/login" />} 
        />
        
        {/* Ruta por defecto */}
        <Route path="/" element={<Navigate to={state.user ? "/dashboard" : "/login"} />} />
        <Route path="*" element={<Navigate to={state.user ? "/dashboard" : "/login"} />} />
      </Routes>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <div className="App">
        <AppRoutes />
      </div>
    </AuthProvider>
  );
}

export default App;
