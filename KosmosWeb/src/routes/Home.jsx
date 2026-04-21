import Navbar from '../components/Navbar';
import { useEffect, useState } from 'react';
import { getProfile, getMyBusinesses } from '../api/users';
import '../styles/Home.css';

function Home() {
  const [userName, setUserName] = useState('');
  const [businesses, setBusinesses] = useState([]);
  const [selectedBusiness, setSelectedBusiness] = useState(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await getProfile();
        let user = response;
        if ('success' in response || 'message' in response) {
          user = Object.values(response).find(
            v => v && typeof v === 'object' && ('email' in v || 'name' in v || 'nombre' in v)
          ) || response;
        }
        setUserName(user.name || user.nombre || user.last_name || user.apellido || user.email || '');
      } catch {}
      try {
        const raw = await getMyBusinesses();

        // Normalizar diferentes formatos de respuesta posibles
        let allBusinesses = [];
        if (Array.isArray(raw)) {
          allBusinesses = raw;
        } else if (raw && typeof raw === 'object') {
          // common locations: raw.data, raw.businesses, raw.items, raw.lista, raw.results
          const candidates = [raw.data, raw.businesses, raw.items, raw.lista, raw.results];
          const found = candidates.find(c => Array.isArray(c) && c.length > 0);
          if (found) {
            allBusinesses = found;
          } else {
            // buscar cualquier propiedad que sea array de objetos
            const arr = Object.values(raw).find(v => Array.isArray(v) && v.length > 0 && typeof v[0] === 'object');
            if (arr) allBusinesses = arr;
          }
        }

        // Filtrar negocios activos robustamente
        const activos = Array.isArray(allBusinesses)
          ? allBusinesses.filter(b => {
              const status = String(b.status || b.estado || '').toLowerCase();
              if (status === 'activo' || status === 'active') return true;
              if (typeof b.active === 'boolean' && b.active) return true;
              if (typeof b.activo === 'boolean' && b.activo) return true;
              if (!b.status && !b.estado && b.active !== false && b.activo !== false && b.inactive !== true) return true;
              return false;
            })
          : [];

        setBusinesses(activos);
        const initial = activos[0] || null;
        setSelectedBusiness(initial);
        if (initial) {
          const id = String(initial.business_id || initial.id || initial._id || '');
          try {
            localStorage.setItem('activeBusinessId', id);
            localStorage.setItem('activeBusiness', JSON.stringify(initial));
            window.dispatchEvent(new CustomEvent('activeBusinessChanged', { detail: id }));
          } catch (e) {}
        }
      } catch (err) {
        console.log('[Home] error fetching businesses', err);
      }
    }
    fetchData();
  }, []);

  return (
    <main className="home-bg">
      <Navbar />
      <div className="home-floating-panel">
        <div className="home-floating-row">
          <label htmlFor="business-select" className="home-floating-label">Selecciona tu Negocio:</label>
          <select
            id="business-select"
            className="home-floating-select"
            value={selectedBusiness ? String(selectedBusiness.business_id || selectedBusiness.id || selectedBusiness._id || '') : ''}
            onChange={e => {
              const biz = businesses.find(b =>
                String(b.business_id || b.id || b._id || '') === e.target.value
              );
              setSelectedBusiness(biz || null);
              if (biz) {
                const id = String(biz.business_id || biz.id || biz._id || '');
                try {
                  localStorage.setItem('activeBusinessId', id);
                  localStorage.setItem('activeBusiness', JSON.stringify(biz));
                  window.dispatchEvent(new CustomEvent('activeBusinessChanged', { detail: id }));
                } catch (err) {}
              } else {
                try { localStorage.removeItem('activeBusinessId'); localStorage.removeItem('activeBusiness'); } catch (err) {}
              }
            }}
          >
            {businesses.length === 0 && <option value="">No tienes negocios</option>}
            {businesses.map(b => {
              const id = String(b.business_id || b.id || b._id || '');
              const name = b.business_name || b.name || b.nombre || 'Negocio';
              return <option key={id} value={id}>{name}</option>;
            })}
          </select>
        </div>
        <h1 className="home-floating-greeting">¡Hola, {userName}!</h1>
        <div className="home-floating-status">
          {selectedBusiness ? (
            <>Este es el estado de <b>{selectedBusiness.business_name || selectedBusiness.name || selectedBusiness.nombre || 'tu negocio'}</b> el día de hoy</>
          ) : (
            <>Selecciona un negocio para ver su información</>
          )}
        </div>
      </div>
      {/* 2x2 stats grid */}
      <section className="home-stat-grid">
        <div className="stat-card">
          <span className="stat-title">Ingresos</span>
          <span className="stat-value">—</span>
        </div>
        <div className="stat-card">
          <span className="stat-title">Ventas</span>
          <span className="stat-value">—</span>
        </div>
        <div className="stat-card">
          <span className="stat-title">Productos Activos</span>
          <span className="stat-value">—</span>
        </div>
        <div className="stat-card">
          <span className="stat-title">Productos Críticos</span>
          <span className="stat-value">—</span>
        </div>
      </section>
    </main>
  );
}

export default Home;
