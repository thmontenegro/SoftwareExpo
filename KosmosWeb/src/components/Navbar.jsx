import { Link, useLocation } from 'react-router-dom';
import ayuda from '../assets/icons/ayuda.svg';
import ayudaFill from '../assets/icons/ayudaFill.svg';
import configuracion from '../assets/icons/configuracion.svg';
import configuracionFill from '../assets/icons/configuracionFill.svg';
import inicio from '../assets/icons/inicio.svg';
import inicioFill from '../assets/icons/inicioFill.svg';
import inventario from '../assets/icons/inventario.svg';
import inventarioFill from '../assets/icons/inventarioFill.svg';
import perfil from '../assets/icons/perfil.svg';
import perfilFill from '../assets/icons/perfilFill.svg';
import proveedores from '../assets/icons/proveedores.svg';
import proveedoresFill from '../assets/icons/proveedoresFill.svg';
import ventas from '../assets/icons/ventas.svg';
import ventasFill from '../assets/icons/ventasFill.svg';
import kosmosLogo from '../assets/icons/kosmoslogograd.svg';
import lyraIcon from '../assets/icons/lyraIcon.svg';
import LyraChat from './LyraChat';
import '../styles/Navbar.css';
import { useState, useEffect } from 'react';

const topItems = [
  { key: 'inicio', icon: inicio, iconFill: inicioFill, path: '/dashboard/inicio' },
  { key: 'inventario', icon: inventario, iconFill: inventarioFill, path: '/dashboard/inventario' },
  { key: 'proveedores', icon: proveedores, iconFill: proveedoresFill, path: '/dashboard/proveedores' },
  { key: 'ventas', icon: ventas, iconFill: ventasFill, path: '/dashboard/ventas' },
  { key: 'perfil', icon: perfil, iconFill: perfilFill, path: '/dashboard/perfil' },
];

const bottomItems = [
  {
    key: 'configuracion',
    icon: configuracion,
    iconFill: configuracionFill,
    path: '/dashboard/configuracion',
  },
  { key: 'ayuda', icon: ayuda, iconFill: ayudaFill, path: '/dashboard/ayuda' },
];

const formatLabel = (value) => value.charAt(0).toUpperCase() + value.slice(1);

function Navbar() {
  const { pathname } = useLocation();
  const [lyraOpen, setLyraOpen] = useState(false);
  useEffect(() => {
    const onOpen = () => setLyraOpen(true);
    window.addEventListener('openLyra', onOpen);
    return () => window.removeEventListener('openLyra', onOpen);
  }, []);
  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <div className="navbar-top">
          <div className="navbar-logo">
            <img src={kosmosLogo} alt="Kosmos Logo" />
          </div>
          <ul className="navbar-list">
            {topItems.map((item) => {
              const isActive = pathname === item.path;
              return (
                <li key={item.key} className="navbar-item">
                  <Link to={item.path} aria-label={item.key} className={isActive ? 'active' : ''}>
                    <img src={isActive ? item.iconFill : item.icon} alt={item.key} width="46" height="46" />
                    <span className="navbar-label">{formatLabel(item.key)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="navbar-divider"></div>
        <ul className="navbar-list">
          {bottomItems.map((item) => {
            const isActive = pathname === item.path;
            return (
              <li key={item.key} className="navbar-item">
                <Link to={item.path} aria-label={item.key} className={isActive ? 'active' : ''}>
                  <img src={isActive ? item.iconFill : item.icon} alt={item.key} width="46" height="46" />
                  <span className="navbar-label">{formatLabel(item.key)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      <button className="global-lyra-btn" title="Lyra" onClick={() => setLyraOpen(true)}>
        <img src={lyraIcon} alt="Lyra" />
        <span className="global-lyra-label">Lyra</span>
      </button>
      <LyraChat open={lyraOpen} onClose={() => setLyraOpen(false)} />
    </nav>
  );
}

export default Navbar;
