import Navbar from '../components/Navbar';
import lyraIcon from '../assets/icons/lyraIcon.png';
import addIcon from '../assets/icons/add.svg';
import closeIcon from '../assets/icons/close.svg';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { createSupplier, getSuppliersByBusiness } from '../api/users';
import '../styles/Suppliers.css';

function Suppliers() {
  const [businessSuppliers, setBusinessSuppliers] = useState([]);
  const [isLoadingSuppliers, setIsLoadingSuppliers] = useState(true);
  const [suppliersError, setSuppliersError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [activeBusinessId, setActiveBusinessId] = useState('');

  const [showAddModal, setShowAddModal] = useState(false);
  const [newSupplierForm, setNewSupplierForm] = useState({ name: '', phone: '', email: '', address: '' });
  const [isSubmittingSupplier, setIsSubmittingSupplier] = useState(false);
  const [supplierSubmitError, setSupplierSubmitError] = useState('');
  const [supplierSubmitSuccess, setSupplierSubmitSuccess] = useState('');

  const resolveBusinessId = useCallback((businessIdParam = null) => {
    if (businessIdParam) return String(businessIdParam);
    const id = localStorage.getItem('activeBusinessId');
    if (id) return String(id);
    try {
      const obj = JSON.parse(localStorage.getItem('activeBusiness') || 'null');
      return obj && (obj.business_id || obj.id || obj._id) ? String(obj.business_id || obj.id || obj._id) : '';
    } catch (e) {
      return '';
    }
  }, []);

  const fetchSuppliersForBusiness = useCallback(async (businessIdParam = null) => {
    const businessId = resolveBusinessId(businessIdParam);
    setActiveBusinessId(businessId || '');

    if (!businessId) {
      setBusinessSuppliers([]);
      setSuppliersError('No hay negocio activo seleccionado.');
      setIsLoadingSuppliers(false);
      return;
    }

    setIsLoadingSuppliers(true);
    setSuppliersError('');

    try {
      const raw = await getSuppliersByBusiness(businessId);
      console.debug('[Suppliers] raw suppliers response:', raw);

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
        supplier_id: getNested(s, ['supplier_id', 'id', '_id']),
        name: getNested(s, ['name', 'nombre', 'company', 'provider_name', 'vendor_name', 'supplier_name']),
        phone: getNested(s, ['phone', 'telefono', 'phone_number', 'contact.phone', 'contact.phone_number', 'contact_info.phone', 'attributes.phone']),
        email: getNested(s, ['email', 'mail', 'contact_email', 'contact.email', 'contact_info.email', 'attributes.email']),
        address: getNested(s, ['address', 'direccion', 'location', 'contact.address', 'contact_info.address', 'attributes.address']),
        createdAt: getNested(s, ['created_at', 'createdAt', 'created', 'created_on', 'date_added', 'meta.created_at', 'attributes.created_at']) || '',
      }));

      setBusinessSuppliers(mapped);
      setSuppliersError('');
    } catch (err) {
      console.error('Error fetching suppliers for business', err);
      setBusinessSuppliers([]);
      setSuppliersError('No se pudieron cargar los proveedores.');
    } finally {
      setIsLoadingSuppliers(false);
    }
  }, [resolveBusinessId]);

  useEffect(() => {
    let mounted = true;

    fetchSuppliersForBusiness();

    function onActiveBusiness(e) {
      if (!mounted) return;
      const id = e && e.detail ? e.detail : null;
      fetchSuppliersForBusiness(id);
    }

    window.addEventListener('activeBusinessChanged', onActiveBusiness);
    return () => { mounted = false; window.removeEventListener('activeBusinessChanged', onActiveBusiness); };
  }, [fetchSuppliersForBusiness]);

  const computedMetrics = useMemo(() => {
    const total = businessSuppliers.length;
    const withContact = businessSuppliers.filter((s) => (s.phone || '').trim() || (s.email || '').trim()).length;
    const withAddress = businessSuppliers.filter((s) => (s.address || '').trim()).length;
    return [
      { label: 'Total de proveedores', value: String(total), detail: `${total} ligados al negocio` },
      { label: 'Con contacto', value: String(withContact), detail: `${withContact} tienen telefono o correo` },
      { label: 'Con direccion', value: String(withAddress), detail: `${withAddress} con ubicacion registrada` },
    ];
  }, [businessSuppliers]);

  const highlightedSuppliers = useMemo(() => businessSuppliers.slice(0, 3), [businessSuppliers]);

  const openAddModal = () => {
    setSupplierSubmitError('');
    setSupplierSubmitSuccess('');
    setShowAddModal(true);
  };

  const closeAddModal = () => {
    setShowAddModal(false);
    setNewSupplierForm({ name: '', phone: '', email: '', address: '' });
    setSupplierSubmitError('');
    setSupplierSubmitSuccess('');
    setIsSubmittingSupplier(false);
  };

  const submitNewSupplier = async (e) => {
    e.preventDefault();
    const { name, phone, email, address } = newSupplierForm;
    if (!name || name.trim() === '') {
      setSupplierSubmitError('El nombre del proveedor es obligatorio.');
      return;
    }

    const businessId = resolveBusinessId(activeBusinessId);
    if (!businessId) {
      setSupplierSubmitError('No hay negocio activo para crear proveedores.');
      return;
    }

    setIsSubmittingSupplier(true);
    setSupplierSubmitError('');
    setSupplierSubmitSuccess('');

    try {
      await createSupplier({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        address: address.trim(),
      });
      setSupplierSubmitSuccess('Proveedor agregado correctamente.');
      await fetchSuppliersForBusiness(businessId);
      setTimeout(() => {
        closeAddModal();
      }, 550);
    } catch (err) {
      const backendMessage = err?.response?.data?.message;
      setSupplierSubmitError(backendMessage || 'No se pudo agregar el proveedor.');
    } finally {
      setIsSubmittingSupplier(false);
    }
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

        <section className="suppliers-grid">
          <section className="suppliers-toolbar">
            <input
              type="search"
              placeholder="Buscar proveedor"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
            <select value={locationFilter} onChange={e => setLocationFilter(e.target.value)} aria-label="Filtro por ubicacion">
              <option value="" disabled hidden>Ubicacion</option>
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

          <article className="suppliers-panel">
            <div className="suppliers-panel-head">
              <h2>Directorio de proveedores</h2>
            </div>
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
                      {isLoadingSuppliers ? (
                        <tr><td colSpan="4">Cargando proveedores...</td></tr>
                      ) : suppliersError ? (
                        <tr><td colSpan="4">{suppliersError}</td></tr>
                      ) : filtered.length === 0 ? (
                        <tr><td colSpan="4">No hay proveedores para el negocio seleccionado.</td></tr>
                      ) : (
                        filtered.map((supplier, idx) => (
                          <tr key={`${supplier.supplier_id || supplier.email || supplier.name}-${idx}`}>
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
                    <input placeholder="Telefono" value={newSupplierForm.phone} onChange={e => setNewSupplierForm({...newSupplierForm, phone: e.target.value})} />
                    <input placeholder="Correo" type="email" value={newSupplierForm.email} onChange={e => setNewSupplierForm({...newSupplierForm, email: e.target.value})} />
                    <input placeholder="Direccion" value={newSupplierForm.address} onChange={e => setNewSupplierForm({...newSupplierForm, address: e.target.value})} />
                    {supplierSubmitError && <small className="supplier-submit-error">{supplierSubmitError}</small>}
                    {supplierSubmitSuccess && <small className="supplier-submit-success">{supplierSubmitSuccess}</small>}
                    <div className="modal-actions">
                      <button type="button" className="btn-cancel" onClick={closeAddModal} disabled={isSubmittingSupplier}>Cancelar</button>
                      <button type="submit" className="btn-submit" disabled={isSubmittingSupplier}>
                        {isSubmittingSupplier ? 'Guardando...' : 'Agregar Proveedor'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </article>

          <aside className="suppliers-sidepanel">
            <div className="suppliers-side-card">
              <h3>Proveedores destacados</h3>
              <ul>
                {highlightedSuppliers.length > 0 ? highlightedSuppliers.map((supplier, idx) => (
                  <li key={`${supplier.supplier_id || supplier.email || supplier.name}-${idx}`}>
                    <strong>{supplier.name}</strong>
                    <span>{supplier.phone || 'Sin telefono'}</span>
                    <small>{supplier.email || supplier.address || 'Sin detalle adicional'}</small>
                  </li>
                )) : (
                  <li>
                    <strong>Sin proveedores</strong>
                    <small>No hay datos disponibles para mostrar.</small>
                  </li>
                )}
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
