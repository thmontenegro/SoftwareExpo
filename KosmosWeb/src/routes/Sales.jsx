import Navbar from '../components/Navbar';
import { useState, useMemo, useEffect, useCallback } from 'react';
import { createSale, getSaleById, getSales } from '../api/sales';
import { getMyBusinesses, getProductsByBusiness } from '../api/users';
import lyraIcon from '../assets/icons/lyraIcon.svg';
import addIcon from '../assets/icons/add.svg';
import closeIcon from '../assets/icons/close.svg';
import '../styles/Sales.css';

const formatCurrency = (value) => {
  const n = (typeof value === 'number') ? value : (value ? Number(String(value).replace(/[^0-9.-]+/g, '')) : NaN);
  if (!isFinite(n)) return 'C$0.00';
  return 'C$' + new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
};

const parseCurrencyToNumber = (input) => {
  if (typeof input === 'number') return input;
  if (!input) return 0;
  const str = String(input).trim();
  const hasDot = str.indexOf('.') !== -1;
  const hasComma = str.indexOf(',') !== -1;
  let cleaned = str.replace(/[^0-9.,-]/g, '');
  if (hasDot && hasComma) {
    if (str.lastIndexOf(',') > str.lastIndexOf('.')) {
      cleaned = cleaned.replace(/\./g, '').replace(/,/g, '.');
    } else {
      cleaned = cleaned.replace(/,/g, '');
    }
  } else {
    cleaned = cleaned.replace(/,/g, '');
  }
  const n = Number(cleaned);
  return isFinite(n) ? n : 0;
};

const toLocalISO = (date) => {
  const d = date instanceof Date ? date : new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const getRange = (period, selectedDate, todayIso) => {
  const now = new Date();
  const start = new Date();
  if (period === 'hoy') return { start_date: todayIso, end_date: todayIso };
  if (period === 'ayer') { const y = new Date(); y.setDate(now.getDate() - 1); const iso = toLocalISO(y); return { start_date: iso, end_date: iso }; }
  if (period === 'semana') { start.setDate(now.getDate() - 7); return { start_date: toLocalISO(start), end_date: todayIso }; }
  if (period === 'mes') { start.setDate(now.getDate() - 30); return { start_date: toLocalISO(start), end_date: todayIso }; }
  if (period === '3meses') { start.setDate(now.getDate() - 90); return { start_date: toLocalISO(start), end_date: todayIso }; }
  if (period === '6meses') { start.setDate(now.getDate() - 180); return { start_date: toLocalISO(start), end_date: todayIso }; }
  start.setDate(now.getDate() - 7);
  return { start_date: toLocalISO(start), end_date: todayIso };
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
  const iso = s.sale_date || s.isoDate || s.date_iso || s.date || s.created_at || s.createdAt || s.created || '';
  const isoDate = (typeof iso === 'string' && iso.length >= 10) ? iso.slice(0, 10) : '';
  let dateDisplay = '';
  try {
    if (s.sale_date) dateDisplay = new Date(s.sale_date).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });
    else if (s.date_display) dateDisplay = s.date_display;
    else if (isoDate) dateDisplay = new Date(`${isoDate}T00:00:00`).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch (e) {
    dateDisplay = '';
  }
  const status = s.status || s.state || s.payment_status || '';
  const employee = (s.employee && (s.employee.name || s.employee.full_name || s.employee.employee_name))
    || s.employee_name
    || s.user_name
    || s.seller
    || (s.user && (s.user.name || s.user.full_name || s.user.email))
    || 'No asignado';
  const quantity = Number(s.quantity || s.quantity_sold || s.units || 0)
    || (Array.isArray(s.items) ? s.items.reduce((a, i) => a + (Number(i.quantity || i.qty || 0) || 0), 0) : 0);
  return { id, total: totalStr, date: dateDisplay, isoDate, status, employee, quantity };
};

function Sales() {
  const [period, setPeriod] = useState('semana');
  const [selectedDate, setSelectedDate] = useState('');
  const todayIso = toLocalISO(new Date());

  const [searchEmployee, setSearchEmployee] = useState('');
  const [salesRowsState, setSalesRowsState] = useState([]);
  const [topProductsState, setTopProductsState] = useState([]);
  const [productsOptions, setProductsOptions] = useState([]);
  const [activeBusinessId, setActiveBusinessId] = useState('');

  const [isLoadingSales, setIsLoadingSales] = useState(true);
  const [errorState, setErrorState] = useState('');

  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [saleForm, setSaleForm] = useState({ product_id: '', quantity: '1', unit_price: '' });
  const [isSubmittingSale, setIsSubmittingSale] = useState(false);
  const [saleSubmitError, setSaleSubmitError] = useState('');
  const [saleSubmitSuccess, setSaleSubmitSuccess] = useState('');
  const [activeRange, setActiveRange] = useState(() => getRange('semana', '', toLocalISO(new Date())));

  const filteredRows = useMemo(() => {
    if (!searchEmployee || !searchEmployee.trim()) return salesRowsState;
    const q = searchEmployee.trim().toLowerCase();
    return salesRowsState.filter((r) => (String(r.employee || '').toLowerCase().includes(q)));
  }, [salesRowsState, searchEmployee]);

  const resolveBusinessId = useCallback(async () => {
    let businessId = localStorage.getItem('activeBusinessId') || (() => {
      try {
        const b = JSON.parse(localStorage.getItem('activeBusiness') || 'null');
        return b && (b.business_id || b.id || b._id) ? String(b.business_id || b.id || b._id) : null;
      } catch (e) {
        return null;
      }
    })();

    if (!businessId) {
      const businesses = await getMyBusinesses();
      if (Array.isArray(businesses) && businesses.length > 0) {
        const first = businesses[0];
        const id = first.business_id || first.id || first._id || first.businessId || null;
        if (id) {
          businessId = String(id);
          localStorage.setItem('activeBusinessId', businessId);
          try { localStorage.setItem('activeBusiness', JSON.stringify(first)); } catch (e) {}
        }
      }
    }

    return businessId || '';
  }, []);

  const fetchSalesData = useCallback(async () => {
    setIsLoadingSales(true);
    setErrorState('');

    try {
      const range = period === 'fecha' && selectedDate
        ? { start_date: selectedDate, end_date: selectedDate }
        : getRange(period, selectedDate, todayIso);
      setActiveRange(range);

      const businessId = await resolveBusinessId();
      setActiveBusinessId(businessId);

      if (!businessId) {
        setSalesRowsState([]);
        setTopProductsState([]);
        setProductsOptions([]);
        setErrorState('No hay negocio activo seleccionado.');
        setIsLoadingSales(false);
        return;
      }

      const params = { ...range, business_id: businessId };
      const raw = await getSales(params);

      let arr = [];
      if (Array.isArray(raw)) arr = raw;
      else if (raw && typeof raw === 'object') {
        arr = raw.data || raw.sales || raw.items || raw.results || Object.values(raw).find(v => Array.isArray(v)) || [];
        if ((!arr || arr.length === 0) && raw) {
          const nested = findFirstArray(raw);
          if (nested) arr = nested;
        }
      }

      setSalesRowsState((arr || []).map(mapSale));

      let productsArray = [];
      try {
        const productsRaw = await getProductsByBusiness(businessId);
        productsArray = Array.isArray(productsRaw) ? productsRaw : [];
      } catch (e) {
        productsArray = [];
      }

      const normalizedProducts = productsArray.map((p) => ({
        product_id: String(p.product_id || p.id || p._id || ''),
        name: p.name || p.product_name || 'Producto',
        unit_price: Number(p.sale_price || p.price || p.unit_price || 0),
      })).filter((p) => p.product_id);

      setProductsOptions(normalizedProducts);

      try {
        const productNameById = normalizedProducts.reduce((acc, p) => {
          acc[p.product_id] = p.name;
          return acc;
        }, {});

        const saleDetailsResults = await Promise.allSettled(
          (arr || []).map((sale) => {
            const sid = sale.sale_id || sale.id || sale._id || sale.saleId;
            if (!sid) return Promise.resolve(null);
            return getSaleById(sid);
          }),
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
        setTopProductsState([]);
      }
    } catch (err) {
      const status = err && err.response && err.response.status;
      const detail = err && err.response && (err.response.data?.message || err.response.data) || err.message;
      setErrorState(status ? `Error al obtener ventas (${status}): ${detail}` : `Error al obtener ventas: ${err.message || err}`);
      setSalesRowsState([]);
      setTopProductsState([]);
    } finally {
      setIsLoadingSales(false);
    }
  }, [period, selectedDate, todayIso, resolveBusinessId]);

  const rowsByDateRange = useMemo(() => {
    const start = activeRange?.start_date || '';
    const end = activeRange?.end_date || '';
    if (!start || !end) return salesRowsState;
    return salesRowsState.filter((row) => {
      const d = String(row.isoDate || '').slice(0, 10);
      if (!d) return false;
      return d >= start && d <= end;
    });
  }, [salesRowsState, activeRange]);

  useEffect(() => {
    fetchSalesData();
  }, [fetchSalesData]);

  const computedMetrics = useMemo(() => {
    const ventas = rowsByDateRange.length;
    const ingresosRaw = rowsByDateRange.reduce((acc, r) => acc + (parseCurrencyToNumber(r.total || 0) || 0), 0);
    const ingresos = formatCurrency(ingresosRaw);
    const productos = rowsByDateRange.reduce((acc, r) => acc + (Number(r.quantity) || 0), 0);
    const canceladas = rowsByDateRange.filter((r) => String(r.status || '').toLowerCase().includes('cancel')).length;

    return [
      { label: 'Ventas', value: String(ventas), detail: 'En el periodo seleccionado' },
      { label: 'Ingresos Generados', value: ingresos, detail: 'Total para el periodo' },
      { label: 'Canceladas', value: String(canceladas), detail: 'Ventas canceladas en periodo' },
      { label: 'Productos Vendidos', value: String(productos), detail: 'Unidades vendidas en periodo' },
    ];
  }, [rowsByDateRange]);

  const openRegisterModal = () => {
    setSaleSubmitError('');
    setSaleSubmitSuccess('');

    const defaultProduct = productsOptions[0];
    if (defaultProduct) {
      setSaleForm({
        product_id: defaultProduct.product_id,
        quantity: '1',
        unit_price: defaultProduct.unit_price > 0 ? String(defaultProduct.unit_price) : '',
      });
    } else {
      setSaleForm({ product_id: '', quantity: '1', unit_price: '' });
    }

    setShowRegisterModal(true);
  };

  const closeRegisterModal = () => {
    setShowRegisterModal(false);
    setSaleSubmitError('');
    setSaleSubmitSuccess('');
    setIsSubmittingSale(false);
  };

  const onProductChange = (productId) => {
    const selected = productsOptions.find((p) => p.product_id === productId);
    setSaleForm((prev) => ({
      ...prev,
      product_id: productId,
      unit_price: selected && selected.unit_price > 0 ? String(selected.unit_price) : prev.unit_price,
    }));
  };

  const submitSale = async (event) => {
    event.preventDefault();

    if (!saleForm.product_id) {
      setSaleSubmitError('Selecciona un producto para registrar la venta.');
      return;
    }

    const quantity = Number(saleForm.quantity);
    const unitPrice = Number(saleForm.unit_price);

    if (!Number.isFinite(quantity) || quantity <= 0) {
      setSaleSubmitError('La cantidad debe ser mayor que cero.');
      return;
    }

    if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
      setSaleSubmitError('El precio unitario debe ser mayor que cero.');
      return;
    }

    if (!activeBusinessId) {
      setSaleSubmitError('No hay negocio activo para registrar la venta.');
      return;
    }

    setIsSubmittingSale(true);
    setSaleSubmitError('');
    setSaleSubmitSuccess('');

    try {
      await createSale(
        {
          items: [
            {
              product_id: saleForm.product_id,
              quantity,
              unit_price: unitPrice,
            },
          ],
        },
        { business_id: activeBusinessId },
      );

      setSaleSubmitSuccess('Venta registrada correctamente.');
      await fetchSalesData();
      setTimeout(() => {
        closeRegisterModal();
      }, 600);
    } catch (err) {
      const backendMessage = err?.response?.data?.message;
      setSaleSubmitError(backendMessage || 'No se pudo registrar la venta.');
    } finally {
      setIsSubmittingSale(false);
    }
  };

  return (
    <main className="sales-page">
      <Navbar />
      <section className="sales-content">
        <header className="sales-header">
          <h1>Ventas</h1>
          <p>Seguimiento de resultados comerciales e ingresos</p>
        </header>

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

            <button type="button" className="sales-primary-btn" onClick={openRegisterModal}>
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
                  {isLoadingSales ? (
                    <tr><td colSpan="5" className="sales-table-state">Cargando ventas...</td></tr>
                  ) : errorState ? (
                    <tr><td colSpan="5" className="sales-table-state sales-table-state-error">{errorState}</td></tr>
                  ) : filteredRows.length === 0 ? (
                    <tr><td colSpan="5" className="sales-table-state">No hay ventas para el periodo seleccionado.</td></tr>
                  ) : (
                    filteredRows.map((item, idx) => (
                      <tr key={item.id || item.isoDate || idx}>
                        <td className="sales-cell-id">{item.id}</td>
                        <td className="sales-cell-total">{item.total}</td>
                        <td className="sales-cell-date">{item.date}</td>
                        <td className="sales-cell-status">{item.status}</td>
                        <td className="sales-cell-employee">{item.employee}</td>
                      </tr>
                    ))
                  )}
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
              <button type="button">Consultar a Lyra</button>
            </div>
          </aside>
        </section>

        {showRegisterModal && (
          <div className="sales-modal-overlay" onMouseDown={closeRegisterModal}>
            <div className="sales-modal" onMouseDown={(e) => e.stopPropagation()}>
              <button className="sales-modal-close" onClick={closeRegisterModal} aria-label="Cerrar">
                <img src={closeIcon} alt="close" width="18" height="18" />
              </button>
              <h3>Registrar venta</h3>
              <form onSubmit={submitSale}>
                <select
                  value={saleForm.product_id}
                  onChange={(e) => onProductChange(e.target.value)}
                  required
                  disabled={isSubmittingSale || productsOptions.length === 0}
                >
                  <option value="">Selecciona un producto</option>
                  {productsOptions.map((product) => (
                    <option key={product.product_id} value={product.product_id}>{product.name}</option>
                  ))}
                </select>
                <input
                  type="number"
                  min="1"
                  step="1"
                  placeholder="Cantidad"
                  value={saleForm.quantity}
                  onChange={(e) => setSaleForm((prev) => ({ ...prev, quantity: e.target.value }))}
                  required
                  disabled={isSubmittingSale}
                />
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="Precio unitario"
                  value={saleForm.unit_price}
                  onChange={(e) => setSaleForm((prev) => ({ ...prev, unit_price: e.target.value }))}
                  required
                  disabled={isSubmittingSale}
                />
                {saleSubmitError && <small className="sales-submit-error">{saleSubmitError}</small>}
                {saleSubmitSuccess && <small className="sales-submit-success">{saleSubmitSuccess}</small>}
                <div className="sales-modal-actions">
                  <button type="button" className="sales-btn-cancel" onClick={closeRegisterModal} disabled={isSubmittingSale}>Cancelar</button>
                  <button type="submit" className="sales-btn-submit" disabled={isSubmittingSale || productsOptions.length === 0}>
                    {isSubmittingSale ? 'Guardando...' : 'Guardar venta'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

export default Sales;
