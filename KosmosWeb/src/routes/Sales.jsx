import Navbar from '../components/Navbar';
import { useState, useMemo, useEffect } from 'react';
import { getSales } from '../api/sales';
import { getMyBusinesses } from '../api/users';
import lyraIcon from '../assets/icons/lyraIcon.png';
import addIcon from '../assets/icons/add.svg';
import '../styles/Sales.css';

// --- Static/demo data (used in side panel)
const topProducts = [
  { product: 'Sensor XR-12', units: '48 unidades hoy' },
  { product: 'Cable Flux', units: '44 unidades hoy' },
  { product: 'Control Helix', units: '31 unidades hoy' },
];

// --- Helper utilities
const formatCurrency = (value) => {
  if (typeof value === 'number') return `$${value.toLocaleString('es-ES')}`;
  if (!value) return '$0.00';
  return String(value);
};

const getRange = (period, selectedDate, todayIso) => {
  const now = new Date();
  const start = new Date();
  if (period === 'hoy') return { start_date: todayIso, end_date: todayIso };
  if (period === 'ayer') { const y = new Date(); y.setDate(now.getDate() - 1); const iso = y.toISOString().slice(0,10); return { start_date: iso, end_date: iso }; }
  if (period === 'semana') { start.setDate(now.getDate() - 7); return { start_date: start.toISOString().slice(0,10), end_date: todayIso }; }
  if (period === 'mes') { start.setDate(now.getDate() - 30); return { start_date: start.toISOString().slice(0,10), end_date: todayIso }; }
  if (period === '3meses') { start.setDate(now.getDate() - 90); return { start_date: start.toISOString().slice(0,10), end_date: todayIso }; }
  if (period === '6meses') { start.setDate(now.getDate() - 180); return { start_date: start.toISOString().slice(0,10), end_date: todayIso }; }
  // fallback: last 7 days
  start.setDate(now.getDate() - 7); return { start_date: start.toISOString().slice(0,10), end_date: todayIso };
};

const findFirstArray = (obj) => {
  if (!obj || typeof obj !== 'object') return null;
  if (Array.isArray(obj)) return obj;
  for (const k of Object.keys(obj)) {
    try {
      const v = obj[k];
      if (Array.isArray(v)) return v;
      if (v && typeof v === 'object') {
        const found = findFirstArray(v);
        if (found) return found;
      }
    } catch (e) { continue; }
  }
  return null;
};

const mapSale = (s) => {
  const id = s.id || s._id || s.sale_id || s.saleId || s.transaction_id || s.txn || '';
  const totalRaw = s.total || s.amount || s.total_amount || s.value || 0;
  const totalStr = typeof totalRaw === 'number' ? `$${totalRaw.toLocaleString('es-ES')}` : String(totalRaw || '');
  const iso = s.isoDate || s.date_iso || s.date || s.created_at || s.createdAt || s.created || '';
  const isoDate = (typeof iso === 'string' && iso.length >= 10) ? iso.slice(0,10) : '';
  const dateDisplay = s.date_display || s.date_formatted || (isoDate ? new Date(isoDate+'T00:00:00').toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }) : '');
  const status = s.status || s.state || s.payment_status || '';
  const employee = (s.employee && (s.employee.name || s.employee.full_name)) || s.user_name || s.seller || (s.user && (s.user.name || s.user.email)) || '';
  const quantity = Number(s.quantity || s.quantity_sold || s.units || 0) || (Array.isArray(s.items) ? s.items.reduce((a,i)=>a + (Number(i.quantity||i.qty||0) || 0), 0) : 0);
  return { id, total: totalStr, date: dateDisplay, isoDate, status, employee, quantity };
};

function Sales() {
  const [period, setPeriod] = useState('semana');
  const [selectedDate, setSelectedDate] = useState('');

  const todayIso = new Date().toISOString().slice(0, 10);

  const [salesRowsState, setSalesRowsState] = useState([]);
  const [lastFetchParams, setLastFetchParams] = useState(null);
  const [rawResponse, setRawResponse] = useState(null);
  const [missingBusiness, setMissingBusiness] = useState(false);
  // filteredRows reflects server-provided sales (we request by date range)
  const filteredRows = salesRowsState;

  useEffect(() => {
    let mounted = true;

    const fetchSales = async () => {
      try {
        const range = period === 'fecha' && selectedDate ? { start_date: selectedDate, end_date: selectedDate } : getRange(period, selectedDate, todayIso);
        const params = { ...range };
        // ensure we have an active business id; if not, try to fetch user's businesses
        let activeBusinessId = localStorage.getItem('activeBusinessId') || (() => {
          try { const b = JSON.parse(localStorage.getItem('activeBusiness') || 'null'); return b && (b.business_id || b.id || b._id) ? String(b.business_id || b.id || b._id) : null; } catch(e){ return null; }
        })();
        if (!activeBusinessId) {
          try {
            const businesses = await getMyBusinesses();
            if (Array.isArray(businesses) && businesses.length > 0) {
              const first = businesses[0];
              const id = first.business_id || first.id || first._id || first.businessId || null;
              if (id) {
                localStorage.setItem('activeBusinessId', String(id));
                try { localStorage.setItem('activeBusiness', JSON.stringify(first)); } catch(e){}
                console.debug('[Sales] set activeBusinessId from getMyBusinesses:', id);
                activeBusinessId = String(id);
                setMissingBusiness(false);
              }
            }
          } catch (e) {
            console.debug('[Sales] error fetching businesses to set activeBusinessId', e);
          }
        }
        if (!activeBusinessId) {
          console.debug('[Sales] no activeBusinessId available, skipping sales fetch');
          setMissingBusiness(true);
          setSalesRowsState([]);
          setRawResponse(null);
          return;
        }
        // attach active business id so backend can scope the query
        params.business_id = activeBusinessId;
        console.debug('[Sales] fetching sales with params:', params);
        // Log X-Business-ID that Axios interceptor will attach
        console.debug('[Sales] computed X-Business-ID:', params.business_id || null);
        setLastFetchParams(params);
        const raw = await getSales(params);
        console.debug('[Sales] raw response from getSales:', raw);
        setRawResponse(raw);
        if (!mounted) return;

        let arr = [];
        if (Array.isArray(raw)) arr = raw;
        else if (raw && typeof raw === 'object') {
          arr = raw.data || raw.sales || raw.items || raw.results || Object.values(raw).find(v => Array.isArray(v)) || [];
          if ((!arr || arr.length === 0) && raw) {
            const nested = findFirstArray(raw);
            if (nested) arr = nested;
          }
        }

        const mapped = (arr || []).map(mapSale);
        console.debug('[Sales] mapped sales count:', mapped.length, mapped.slice(0,3));
        setSalesRowsState(mapped);
      } catch (err) {
        // improved error logging for network issues
        console.error('Error fetching sales', err?.message || err);
        try { console.debug('Axios error object:', err && (err.toJSON ? err.toJSON() : err)); } catch (e) {}
        setSalesRowsState([]);
      }
    };

    fetchSales();
    return () => { mounted = false; };
  }, [period, selectedDate, todayIso]);

  const computedMetrics = useMemo(() => {
    const ventas = filteredRows.length;
    const ingresosRaw = filteredRows.reduce((acc, r) => {
      const num = Number(String(r.total || '').replace(/[^0-9.-]+/g, '')) || 0;
      return acc + num;
    }, 0);
    const ingresos = `$${ingresosRaw.toLocaleString('es-ES')}`;
    const productos = filteredRows.reduce((acc, r) => acc + (Number(r.quantity) || 0), 0);

    return [
      { label: 'Ventas', value: String(ventas), detail: 'En el periodo seleccionado' },
      { label: 'Ingresos Generados', value: ingresos, detail: 'Total para el periodo' },
      { label: 'Productos Vendidos', value: String(productos), detail: 'Unidades vendidas en periodo' },
    ];
  }, [filteredRows]);

  return (
    <main className="sales-page">
      <Navbar />
      <section className="sales-content">

        <header className="sales-header">
          <h1>Ventas</h1>
          <p>Seguimiento de resultados comerciales e ingresos</p>
        </header>

        {/* toolbar moved into sales-grid so its width matches the left column */}

        <section className="sales-grid">
          <section className="sales-toolbar">
            <input type="search" placeholder="Buscar venta" />

            <select
              className="sales-period-select"
              value={period}
              onChange={(e) => { setPeriod(e.target.value); if (e.target.value !== 'fecha') setSelectedDate(''); }}
              aria-label="Filtro por periodo"
            >
              <option value="hoy">Hoy</option>
              <option value="ayer">Ayer</option>
              <option value="semana">Esta Semana</option>
              <option value="mes">Este Mes</option>
              <option value="3meses">Ultimos 3 Meses</option>
              <option value="6meses">Ultimos 6 Meses</option>
            </select>

            <div className="sales-date-inline">
              <input
                type="date"
                className="sales-inline-date"
                value={selectedDate}
                onChange={(e) => { setSelectedDate(e.target.value); setPeriod('fecha'); }}
                aria-label="Seleccione fecha"
              />
            </div>

            <button type="button" className="sales-primary-btn">
              <img src={addIcon} alt="add" className="sales-add-icon" />
              <span>Registrar Venta</span>
            </button>
          </section>
          <section className="sales-metrics">
            {computedMetrics.map((metric) => (
              <article key={metric.label} className="sales-metric-card">
                <span>{metric.label}</span>
                <strong>{metric.value}</strong>
                <small>{metric.detail}</small>
              </article>
            ))}
          </section>
          
          <article className="sales-panel">
            <div className="sales-panel-head">
              <h2>Historial de ventas</h2>
              <span>{filteredRows.length} movimientos</span>
            </div>
            {/* Debug output: show a sample of fetched sales to help diagnose rendering issues */}
            <div className="sales-debug">
              {filteredRows.length === 0 ? (
                <div className="sales-empty">No hay ventas para el periodo seleccionado. Ultimos params: {lastFetchParams ? JSON.stringify(lastFetchParams) : '-'}</div>
              ) : (
                <div>
                  <div className="sales-debug-title">Muestra de ventas (primeros 3):</div>
                  <pre className="sales-debug-pre">{JSON.stringify(filteredRows.slice(0,3), null, 2)}</pre>
                </div>
              )}
            </div>
            <div className="sales-table-wrap">
              <table className="sales-table">
                <colgroup>
                  <col className="sales-col-id" />
                  <col className="sales-col-total" />
                  <col className="sales-col-date" />
                  <col className="sales-col-status" />
                  <col className="sales-col-employee" />
                </colgroup>
                <thead>
                  <tr>
                    <th className="sales-cell-id">ID</th>
                    <th className="sales-cell-total">Total</th>
                    <th className="sales-cell-date">Fecha</th>
                    <th className="sales-cell-status">Estado</th>
                    <th className="sales-cell-employee">Empleado</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.map((item, idx) => (
                    <tr key={item.id || item.isoDate || idx}>
                      <td className="sales-cell-id">{item.id}</td>
                      <td className="sales-cell-total">{item.total}</td>
                      <td className="sales-cell-date">{item.date}</td>
                      <td className="sales-cell-status">{item.status}</td>
                      <td className="sales-cell-employee">{item.employee}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <aside className="sales-sidepanel">
            <div className="sales-side-card">
              <h3>Productos mas vendidos</h3>
              <ul>
                {topProducts.map((item) => (
                  <li key={item.product}>
                    <strong>{item.product}</strong>
                    <small>{item.units}</small>
                  </li>
                ))}
              </ul>
            </div>

            <div className="sales-side-card sales-reco">
              <div className="sales-reco-head">
                <img src={lyraIcon} alt="Lyra" />
                <span>Lyra - Recomendaciones</span>
              </div>
              <p>Refuerza promociones en Sensor XR-12 y Cable Flux para aumentar margen durante el cierre semanal.</p>
              <button type="button">Ver recomendaciones</button>
            </div>
          </aside>
        </section>
      </section>
    </main>
  );
}

export default Sales;
