
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import './styles/main.css';
import { Welcome, Login, Register, Home, Inventory, Profile, Sales, Suppliers, Settings, Help, Recuperar } from './routes';
import { Navigate } from 'react-router-dom';
// Componente para proteger rutas privadas
function PrivateRoute({ children }) {
  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/" replace />;
  }
  return children;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Welcome />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard/inicio" element={<PrivateRoute><Home /></PrivateRoute>} />
      <Route path="/dashboard/inventario" element={<PrivateRoute><Inventory /></PrivateRoute>} />
      <Route path="/dashboard/perfil" element={<PrivateRoute><Profile /></PrivateRoute>} />
      <Route path="/dashboard/ventas" element={<PrivateRoute><Sales /></PrivateRoute>} />
      <Route path="/dashboard/proveedores" element={<PrivateRoute><Suppliers /></PrivateRoute>} />
      <Route path="/dashboard/configuracion" element={<PrivateRoute><Settings /></PrivateRoute>} />
      <Route path="/dashboard/ayuda" element={<PrivateRoute><Help /></PrivateRoute>} />
      <Route path="/recuperar" element={<Recuperar />} />
    </Routes>
  );
}

export default App;
