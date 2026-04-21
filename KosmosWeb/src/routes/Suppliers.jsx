import Navbar from '../components/Navbar';
import lyraIcon from '../assets/icons/lyraIcon.png';
import addIcon from '../assets/icons/add.svg';
import closeIcon from '../assets/icons/close.svg';
import { useEffect, useState } from 'react';
import { getSuppliersByBusiness } from '../api/users';
import '../styles/Suppliers.css';

const supplierMetrics = [
  { label: 'Total de proveedores', value: '142', detail: 'Incluye 9 nuevos este trimestre' },
  { label: 'Proveedores activos', value: '126', detail: '88% del total en operacion' },
  { label: 'Nuevos este mes', value: '11', detail: '4 onboarding completados hoy' },
  { label: 'Con productos criticos', value: '7', detail: 'Requieren reposicion inmediata' },
];

const suppliers = [
  { name: 'Nova Distribuciones', phone: '+505 8890 1212', email: 'contacto@novadis.com', address: 'Managua, Nicaragua', status: 'activo' },
  { name: 'Aurum Components', phone: '+505 7990 4200', email: 'ventas@aurumcomp.com', address: 'Leon, Nicaragua', status: 'activo' },
  { name: 'Verde Supply Co.', phone: '+505 8722 1200', email: 'soporte@verdesupply.com', address: 'Granada, Nicaragua', status: 'activo' },
  { name: 'Delta Logistics', phone: '+505 9455 3200', email: 'logistica@deltalgt.com', address: 'Masaya, Nicaragua', status: 'revision' },
  { name: 'Icarus Parts', phone: '+505 6112 9988', email: 'operaciones@icarusparts.com', address: 'Esteli, Nicaragua', status: 'inactivo' },
];

const frequentSuppliers = [
  { name: 'Nova Distribuciones', purchases: '14 compras / mes', lastOrder: 'Pedido: 19 Abr 2026' },
  { name: 'Aurum Components', purchases: '11 compras / mes', lastOrder: 'Pedido: 17 Abr 2026' },
  { name: 'Verde Supply Co.', purchases: '9 compras / mes', lastOrder: 'Pedido: 15 Abr 2026' },
];

function Suppliers() {
  const [businessSuppliers, setBusinessSuppliers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('');

  useEffect(() => {
    let mounted = true;

    async function fetchSuppliersForBusiness(businessIdParam) {
      const businessId = businessIdParam || (() => {
        const id = localStorage.getItem('activeBusinessId');
        if (id) return id;
        try {
          const obj = JSON.parse(localStorage.getItem('activeBusiness') || 'null');
          return obj && (obj.business_id || obj.id || obj._id) ? String(obj.business_id || obj.id || obj._id) : null;
        } catch (e) { return null; }
      })();

      if (!businessId) {
        if (mounted) setBusinessSuppliers([]);
        return;
      }

      try {
        const raw = await getSuppliersByBusiness(businessId);
        console.debug('[Suppliers] raw suppliers response:', raw);

        // normalize expected shapes to an array of suppliers
        let suppliersArr = [];
        if (Array.isArray(raw)) suppliersArr = raw;
        else if (raw && typeof raw === 'object') {
          suppliersArr = raw.data || raw.suppliers || raw.items || raw.results || raw.lista || [];
          if (!Array.isArray(suppliersArr)) {
            const arr = Object.values(raw).find(v => Array.isArray(v));
            suppliersArr = arr || [];
          }
        }

        const getNested = (obj, paths) => {
          for (const p of paths) {
            const parts = p.split('.');
            let cur = obj;
            for (const part of parts) {
              if (cur == null) break;
              cur = cur[part];
            }
            if (cur != null && cur !== '') return cur;
          }
          return '';
        };

        const mapped = suppliersArr.map(s => ({
          name: getNested(s, ['name', 'nombre', 'company', 'provider_name', 'vendor_name', 'supplier_name']),
          phone: getNested(s, ['phone', 'telefono', 'phone_number', 'contact.phone', 'contact.phone_number', 'contact_info.phone', 'attributes.phone']),
          email: getNested(s, ['email', 'mail', 'contact_email', 'contact.email', 'contact_info.email', 'attributes.email']),
          address: getNested(s, ['address', 'direccion', 'location', 'contact.address', 'contact_info.address', 'attributes.address']),
          createdAt: getNested(s, ['created_at', 'createdAt', 'created', 'created_on', 'date_added', 'meta.created_at', 'attributes.created_at']) || '',
        }));

        if (mounted) setBusinessSuppliers(mapped);
      } catch (err) {
        console.error('Error fetching suppliers for business', err);
        if (mounted) setBusinessSuppliers([]);
      }
    }

    fetchSuppliersForBusiness();

    function onActiveBusiness(e) {
      const id = e && e.detail ? e.detail : null;
      fetchSuppliersForBusiness(id);
    }

    window.addEventListener('activeBusinessChanged', onActiveBusiness);
    return () => { mounted = false; window.removeEventListener('activeBusinessChanged', onActiveBusiness); };
  }, []);

  // compute 'Nuevos este mes' (últimos 30 días) and show metrics without 'Proveedores activos'
  const now = Date.now();
  const THIRTY_DAYS = 1000 * 60 * 60 * 24 * 30;
  const newThisMonth = businessSuppliers.reduce((acc, s) => {
    if (!s.createdAt) return acc;
    const t = Date.parse(s.createdAt);
    if (!Number.isNaN(t) && (now - t) <= THIRTY_DAYS) return acc + 1;
    return acc;
  }, 0);

  const computedMetrics = [
    { label: 'Total de proveedores', value: String(businessSuppliers.length), detail: `${businessSuppliers.length} ligados al negocio` },
    { label: 'Con productos criticos', value: supplierMetrics[3].value, detail: supplierMetrics[3].detail },
  ];

  const [showAddModal, setShowAddModal] = useState(false);
  const [newSupplierForm, setNewSupplierForm] = useState({ name: '', phone: '', email: '', address: '' });

  const openAddModal = () => setShowAddModal(true);
  const closeAddModal = () => { setShowAddModal(false); setNewSupplierForm({ name: '', phone: '', email: '', address: '' }); };

  const submitNewSupplier = (e) => {
    e.preventDefault();
    const { name, phone, email, address } = newSupplierForm;
    if (!name || name.trim() === '') return;
    const supplier = { name: name.trim(), phone: phone.trim(), email: email.trim(), address: address.trim(), createdAt: new Date().toISOString() };
    setBusinessSuppliers(prev => [supplier, ...prev]);
    closeAddModal();
  };

  return (
    <main className="suppliers-page">
      <Navbar />
      <section className="suppliers-content">
        <header className="suppliers-topbar">
          <div className="suppliers-topbar-actions">
            <button type="button" className="suppliers-lyra-chip">
              <img src={lyraIcon} alt="Lyra" />
              <span>Lyra</span>
            </button>
          </div>
        </header>

        <header className="suppliers-header">
          <div>
            <h1>Proveedores</h1>
            <p>Gestion de aliados comerciales y abastecimiento</p>
          </div>
        </header>

        <section className="suppliers-toolbar">
          <input
            type="search"
            placeholder="Buscar proveedor"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
          <select value={locationFilter} onChange={e => setLocationFilter(e.target.value)} aria-label="Filtro por ubicacion">
            <option value="">Todo</option>
            <option value="managua">Managua</option>
            <option value="leon">Leon</option>
            <option value="granada">Granada</option>
            <option value="masaya">Masaya</option>
            <option value="esteli">Esteli</option>
            <option value="chinandega">Chinandega</option>
            <option value="matagalpa">Matagalpa</option>
            <option value="jinotepe">Jinotepe</option>
          </select>
          <button type="button" className="suppliers-primary-btn" onClick={openAddModal}>
            <img src={addIcon} alt="add" className="suppliers-add-icon" />
            <span>Agregar Proveedor</span>
          </button>
        </section>

        <section className="suppliers-metrics">
          {computedMetrics.map((metric) => (
            <article key={metric.label} className="suppliers-metric-card">
              <span>{metric.label}</span>
              <strong>{metric.value}</strong>
              <small>{metric.detail}</small>
            </article>
          ))}
        </section>

        <section className="suppliers-grid">
          <article className="suppliers-panel">
            <div className="suppliers-panel-head">
              <h2>Directorio de proveedores</h2>
            </div>
            {/* aplicar filtros de búsqueda y localidad */}
            {(() => {
              const q = (searchQuery || '').trim().toLowerCase();
              const loc = (locationFilter || '').trim().toLowerCase();
              const filtered = businessSuppliers.filter(s => {
                const name = (s.name || '').toLowerCase();
                const phone = (s.phone || '').toLowerCase();
                const email = (s.email || '').toLowerCase();
                const address = (s.address || '').toLowerCase();
                if (loc) {
                  if (!address.includes(loc)) return false;
                }
                if (!q) return true;
                return name.includes(q) || phone.includes(q) || email.includes(q) || address.includes(q);
              });
              // render table using filtered
              return (
                <div className="suppliers-table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Proveedor</th>
                        <th>Telefono</th>
                        <th>Correo</th>
                        <th>Direccion</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.length === 0 ? (
                        <tr><td colSpan="4">No hay proveedores para el negocio seleccionado.</td></tr>
                      ) : (
                        filtered.map((supplier, idx) => (
                          <tr key={`${supplier.email || supplier.name}-${idx}`}>
                            <td>{supplier.name}</td>
                            <td>{supplier.phone}</td>
                            <td>{supplier.email}</td>
                            <td>{supplier.address}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              );
            })()}
            {showAddModal && (
              <div className="supplier-modal-overlay" onMouseDown={closeAddModal}>
                <div className="supplier-modal" onMouseDown={e => e.stopPropagation()}>
                  <button className="modal-close" onClick={closeAddModal} aria-label="Cerrar">
                    <img src={closeIcon} alt="close" width="18" height="18" />
                  </button>
                  <h3>Agregar nuevo proveedor</h3>
                  <form onSubmit={submitNewSupplier}>
                    <input placeholder="Nombre" value={newSupplierForm.name} onChange={e => setNewSupplierForm({...newSupplierForm, name: e.target.value})} required />
                    <input placeholder="Teléfono" value={newSupplierForm.phone} onChange={e => setNewSupplierForm({...newSupplierForm, phone: e.target.value})} />
                    <input placeholder="Correo" type="email" value={newSupplierForm.email} onChange={e => setNewSupplierForm({...newSupplierForm, email: e.target.value})} />
                    <input placeholder="Dirección" value={newSupplierForm.address} onChange={e => setNewSupplierForm({...newSupplierForm, address: e.target.value})} />
                    <div className="modal-actions">
                      <button type="button" className="btn-cancel" onClick={closeAddModal}>Cancelar</button>
                      <button type="submit" className="btn-submit">Agregar Proveedor</button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </article>

          <aside className="suppliers-sidepanel">
            <div className="suppliers-side-card">
              <h3>Proveedores frecuentes</h3>
              <ul>
                {frequentSuppliers.map((supplier) => (
                  <li key={supplier.name}>
                    <strong>{supplier.name}</strong>
                    <span>{supplier.purchases}</span>
                    <small>{supplier.lastOrder}</small>
                  </li>
                ))}
              </ul>
            </div>

            <div className="suppliers-side-card suppliers-reco">
              <div className="suppliers-reco-head">
                <img src={lyraIcon} alt="Lyra" />
                <span>Lyra - Recomendaciones</span>
              </div>
              <p>Consolida compras con Nova y Verde Supply para reducir costos logisticos y mejorar tiempos de entrega.</p>
              <button type="button">Ver recomendaciones</button>
            </div>
          </aside>
        </section>
      </section>
    </main>
  );
}

export default Suppliers;


