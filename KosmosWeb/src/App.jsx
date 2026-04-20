
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import './styles/main.css';
import { Welcome, Login, Register, Home, Inventory, Profile, Sales, Suppliers, Settings, Help, Recuperar } from './routes';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Welcome />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard/inicio" element={<Home />} />
      <Route path="/dashboard/inventario" element={<Inventory />} />
      <Route path="/dashboard/perfil" element={<Profile />} />
      <Route path="/dashboard/ventas" element={<Sales />} />
      <Route path="/dashboard/proveedores" element={<Suppliers />} />
      <Route path="/dashboard/configuracion" element={<Settings />} />
      <Route path="/dashboard/ayuda" element={<Help />} />
      <Route path="/recuperar" element={<Recuperar />} />
    </Routes>
  );
}

export default App;
