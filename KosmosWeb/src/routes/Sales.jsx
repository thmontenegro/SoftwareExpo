import Navbar from '../components/Navbar';
import { useState, useMemo, useEffect } from 'react';
import { getSales, getSalesSummary, getSaleById } from '../api/sales';
import { getMyBusinesses, getProductsByBusiness } from '../api/users';
import lyraIcon from '../assets/icons/lyraIcon.png';
import addIcon from '../assets/icons/add.svg';
import '../styles/Sales.css';

// --- Helper utilities
const formatCurrency = (value) => {
  const n = (typeof value === 'number') ? value : (value ? Number(String(value).replace(/[^0-9.-]+/g, '')) : NaN);
  if (!isFinite(n)) return 'C$0.00';
  return 'C$' + new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
};

// parse currency-like strings into a number, tolerant of both "1,234.56" and "1.234,56"
const parseCurrencyToNumber = (input) => {
  if (typeof input === 'number') return input;
  if (!input) return 0;
  const str = String(input).trim();
  const hasDot = str.indexOf('.') !== -1;
  const hasComma = str.indexOf(',') !== -1;
  let cleaned = str.replace(/[^0-9.,-]/g, '');
  if (hasDot && hasComma) {
    if (str.lastIndexOf(',') > str.lastIndexOf('.')) {
      // european style: 1.234,56 -> 1234.56
      cleaned = cleaned.replace(/\./g, '').replace(/,/g, '.');
    } else {
      // us style with thousand separators: 1,234.56 -> 1234.56
      cleaned = cleaned.replace(/,/g, '');
    }
  } else {
    cleaned = cleaned.replace(/,/g, '');
  }
  const n = Number(cleaned);
  return isFinite(n) ? n : 0;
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
  const totalStr = formatCurrency(totalRaw);
  // prefer backend's sale_date field
  const iso = s.sale_date || s.isoDate || s.date_iso || s.date || s.created_at || s.createdAt || s.created || '';
  const isoDate = (typeof iso === 'string' && iso.length >= 10) ? iso.slice(0,10) : '';
  let dateDisplay = '';
  try {
    if (s.sale_date) dateDisplay = new Date(s.sale_date).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });
    else if (s.date_display) dateDisplay = s.date_display;
    else if (isoDate) dateDisplay = new Date(isoDate + 'T00:00:00').toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch (e) { dateDisplay = '' }
  const status = s.status || s.state || s.payment_status || '';
  const employee = (s.employee && (s.employee.name || s.employee.full_name || s.employee.employee_name))
    || s.employee_name
    || s.user_name
    || s.seller
    || (s.user && (s.user.name || s.user.full_name || s.user.email))
    || '';
  const quantity = Number(s.quantity || s.quantity_sold || s.units || 0) || (Array.isArray(s.items) ? s.items.reduce((a,i)=>a + (Number(i.quantity||i.qty||0) || 0), 0) : 0);
  return { id, total: totalStr, date: dateDisplay, isoDate, status, employee, quantity };
};

function Sales() {
  const [period, setPeriod] = useState('semana');
  const [selectedDate, setSelectedDate] = useState('');

  const todayIso = new Date().toISOString().slice(0, 10);

  const [searchEmployee, setSearchEmployee] = useState('');
  const [salesRowsState, setSalesRowsState] = useState([]);
  const [lastFetchParams, setLastFetchParams] = useState(null);
  const [rawResponse, setRawResponse] = useState(null);
  const [missingBusiness, setMissingBusiness] = useState(false);
  const [summaryState, setSummaryState] = useState(null);
  const [errorState, setErrorState] = useState(null);
  const [topProductsState, setTopProductsState] = useState([]);
  // filteredRows reflects server-provided sales (we request by date range)
  const filteredRows = useMemo(() => {
    if (!searchEmployee || !searchEmployee.trim()) return salesRowsState;
    const q = searchEmployee.trim().toLowerCase();
    return salesRowsState.filter((r) => (String(r.employee || '').toLowerCase().includes(q)));
  }, [salesRowsState, searchEmployee]);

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

        // Build real top products by quantity sold (descending)
        try {
          const productsRaw = await getProductsByBusiness(activeBusinessId);
          const productsArray = Array.isArray(productsRaw) ? productsRaw : [];
          const productNameById = productsArray.reduce((acc, p) => {
            const pid = p.product_id || p.id || p._id;
            if (pid) acc[String(pid)] = p.name || p.product_name || `Producto ${pid}`;
            return acc;
          }, {});

          const saleDetailsResults = await Promise.allSettled(
            (arr || []).map((sale) => {
              const sid = sale.sale_id || sale.id || sale._id || sale.saleId;
              if (!sid) return Promise.resolve(null);
              return getSaleById(sid);
            })
          );

          const qtyByProduct = {};
          saleDetailsResults.forEach((result) => {
            if (result.status !== 'fulfilled' || !result.value) return;
            const saleDetail = result.value;
            const items = Array.isArray(saleDetail.items) ? saleDetail.items : [];
            items.forEach((item) => {
              const productId = item.product_id || item.id || item._id;
              const qty = Number(item.quantity || item.qty || 0);
              if (!productId || !qty) return;
              const key = String(productId);
              qtyByProduct[key] = (qtyByProduct[key] || 0) + qty;
            });
          });

          const top = Object.entries(qtyByProduct)
            .map(([productId, quantity]) => ({
              product: productNameById[productId] || `Producto ${productId}`,
              quantity,
            }))
            .sort((a, b) => b.quantity - a.quantity)
            .slice(0, 5)
            .map((item) => ({
              product: item.product,
              units: `${item.quantity} unidades vendidas`,
            }));

          setTopProductsState(top);
        } catch (topErr) {
          console.debug('[Sales] top products computation failed', topErr);
          setTopProductsState([]);
        }

        // fetch aggregated summary for metrics (if available)
        try {
          const summary = await getSalesSummary({ start_date: params.start_date, end_date: params.end_date });
          console.debug('[Sales] sales summary:', summary);
          if (summary && summary.total_revenue !== undefined) {
            // attach summary values to metrics by setting a small state object
            setSummaryState(summary);
          }
        } catch (e) {
          console.debug('[Sales] summary fetch failed', e);
        }
      } catch (err) {
        // improved error logging for network issues
        console.error('Error fetching sales', err?.message || err);
        try { console.debug('Axios error object:', err && (err.toJSON ? err.toJSON() : err)); } catch (e) {}
        // surface HTTP status if available
        const status = err && err.response && err.response.status;
        const detail = err && err.response && (err.response.data?.message || err.response.data) || err.message;
        setErrorState(status ? `Error al obtener ventas (${status}): ${detail}` : `Error al obtener ventas: ${err.message || err}`);
        setSalesRowsState([]);
        setTopProductsState([]);
      }
    };

    fetchSales();
    return () => { mounted = false; };
  }, [period, selectedDate, todayIso]);

  const computedMetrics = useMemo(() => {
    const ventas = filteredRows.length;
    const ingresosRaw = filteredRows.reduce((acc, r) => {
      const num = parseCurrencyToNumber(r.total || 0) || 0;
      return acc + num;
    }, 0);
    const ingresos = formatCurrency(ingresosRaw);
    const productos = filteredRows.reduce((acc, r) => acc + (Number(r.quantity) || 0), 0);

    // Prefer server-provided summary when available
    if (summaryState) {
      return [
        { label: 'Ventas', value: String(summaryState.total_sales || ventas), detail: 'En el periodo seleccionado' },
        { label: 'Ingresos Generados', value: formatCurrency(summaryState.total_revenue), detail: 'Total para el periodo' },
        { label: 'Canceladas', value: String(summaryState.total_cancelled || 0), detail: 'Ventas canceladas' },
      ];
    }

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
            <input
              type="search"
              placeholder="Buscar empleado"
              value={searchEmployee}
              onChange={(e) => setSearchEmployee(e.target.value)}
              aria-label="Buscar empleado"
            />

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
            {/* sales debug removed */}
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
                {topProductsState.map((item) => (
                  <li key={item.product}>
                    <strong>{item.product}</strong>
                    <small>{item.units}</small>
                  </li>
                ))}
                {topProductsState.length === 0 && (
                  <li>
                    <strong>Sin datos de ventas</strong>
                    <small>No hay suficientes ventas para calcular productos destacados.</small>
                  </li>
                )}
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
