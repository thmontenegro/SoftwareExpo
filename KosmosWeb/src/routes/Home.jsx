import { useCallback, useEffect, useMemo, useState } from 'react';
import Navbar from '../components/Navbar';
import lyraIcon from '../assets/icons/lyraIcon.png';
import { getProfile, getMyBusinesses, getProductsByBusiness, getSuppliersByBusiness } from '../api/users';
import { getSaleById, getSales, getSalesSummary } from '../api/sales';
import '../styles/Home.css';

const formatCurrency = (value) => {
  const n = Number(value || 0);
  if (!Number.isFinite(n)) return 'C$0.00';
  return `C$${new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)}`;
};

const toISO = (date) => date.toISOString().slice(0, 10);

const getTodayRange = () => {
  const today = toISO(new Date());
  return {
    start_date: today,
    end_date: today,
  };
};

const normalizeSales = (rows) => {
  const arr = Array.isArray(rows) ? rows : [];
  return arr.map((sale, idx) => {
    const id = String(sale.sale_id || sale.id || sale._id || sale.saleId || `sale-${idx}`);
    const total = Number(sale.total_amount || sale.total || sale.amount || sale.value || 0);
    const quantity = Number(sale.quantity || sale.quantity_sold || sale.units || 0);
    const iso = sale.sale_date || sale.date || sale.created_at || sale.createdAt || '';
    const date = iso ? String(iso).slice(0, 10) : '';
    const employee =
      sale.employee_name
      || sale.user_name
      || sale.seller
      || sale.employee?.name
      || sale.user?.name
      || 'No asignado';
    const productName = sale.product_name || sale.product || sale.item_name || '';

    return {
      id,
      total,
      quantity: Number.isFinite(quantity) ? quantity : 0,
      date,
      employee,
      productName,
    };
  });
};

const getBusinessId = (business) => String(business?.business_id || business?.id || business?._id || '');

function Home() {
  const [userName, setUserName] = useState('');
  const [businesses, setBusinesses] = useState([]);
  const [selectedBusinessId, setSelectedBusinessId] = useState('');

  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [salesRows, setSalesRows] = useState([]);
  const [salesSummary, setSalesSummary] = useState(null);
  const [topProducts, setTopProducts] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [errorState, setErrorState] = useState('');

  const selectedBusiness = useMemo(
    () => businesses.find((b) => getBusinessId(b) === selectedBusinessId) || null,
    [businesses, selectedBusinessId],
  );

  const loadInitial = useCallback(async () => {
    setIsLoading(true);
    setErrorState('');

    try {
      try {
        const response = await getProfile();
        const user = response?.data || response || {};
        setUserName(user.name || user.nombre || user.email || '');
      } catch (e) {
        setUserName('');
      }

      const businessesRaw = await getMyBusinesses();
      const list = Array.isArray(businessesRaw) ? businessesRaw : [];
      setBusinesses(list);

      if (!list.length) {
        setSelectedBusinessId('');
        setErrorState('No hay negocios activos disponibles.');
        return;
      }

      const storedBusinessId = localStorage.getItem('activeBusinessId');
      const exists = list.some((business) => getBusinessId(business) === String(storedBusinessId || ''));
      const nextBusinessId = exists
        ? String(storedBusinessId)
        : getBusinessId(list[0]);

      setSelectedBusinessId(nextBusinessId);

      const chosen = list.find((b) => getBusinessId(b) === nextBusinessId) || list[0];
      if (chosen) {
        localStorage.setItem('activeBusinessId', getBusinessId(chosen));
        try { localStorage.setItem('activeBusiness', JSON.stringify(chosen)); } catch (e) {}
        window.dispatchEvent(new CustomEvent('activeBusinessChanged', { detail: getBusinessId(chosen) }));
      }
    } catch (err) {
      setErrorState('');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchTopProducts = useCallback(async (sales, productsList) => {
    const byName = {};

    sales.forEach((sale) => {
      if (sale.productName) {
        byName[sale.productName] = (byName[sale.productName] || 0) + (sale.quantity || 1);
      }
    });

    if (Object.keys(byName).length > 0) {
      return Object.entries(byName)
        .map(([product, qty]) => ({ product, qty }))
        .sort((a, b) => b.qty - a.qty)
        .slice(0, 5);
    }

    const productNameById = (Array.isArray(productsList) ? productsList : []).reduce((acc, product) => {
      const id = String(product.product_id || product.id || product._id || '');
      if (id) acc[id] = product.name || 'Producto';
      return acc;
    }, {});

    const details = await Promise.allSettled(
      sales.slice(0, 25).map((sale) => getSaleById(sale.id)),
    );

    const qtyById = {};
    details.forEach((result) => {
      if (result.status !== 'fulfilled' || !result.value) return;
      const items = Array.isArray(result.value.items) ? result.value.items : [];
      items.forEach((item) => {
        const productId = String(item.product_id || item.id || item._id || '');
        const qty = Number(item.quantity || item.qty || 0);
        if (!productId || !Number.isFinite(qty) || qty <= 0) return;
        qtyById[productId] = (qtyById[productId] || 0) + qty;
      });
    });

    return Object.entries(qtyById)
      .map(([productId, qty]) => ({ product: productNameById[productId] || `Producto ${productId}`, qty }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);
  }, []);

  const loadDashboard = useCallback(async (businessId) => {
    if (!businessId) {
      setProducts([]);
      setSuppliers([]);
      setSalesRows([]);
      setSalesSummary(null);
      setTopProducts([]);
      return;
    }

    setIsLoading(true);
    setErrorState('');

    try {
      const todayRange = getTodayRange();

      const [productsRaw, suppliersRaw, salesRaw, summaryRaw] = await Promise.all([
        getProductsByBusiness(businessId).catch(() => []),
        getSuppliersByBusiness(businessId).catch(() => []),
        getSales(todayRange).catch(() => []),
        getSalesSummary(todayRange).catch(() => null),
      ]);

      const productsList = Array.isArray(productsRaw) ? productsRaw : [];
      const suppliersList = Array.isArray(suppliersRaw) ? suppliersRaw : [];
      const salesList = normalizeSales(Array.isArray(salesRaw) ? salesRaw : []);

      setProducts(productsList);
      setSuppliers(suppliersList);
      setSalesRows(salesList);
      setSalesSummary(summaryRaw && typeof summaryRaw === 'object' ? summaryRaw : null);

      const top = await fetchTopProducts(salesList, productsList);
      setTopProducts(top);
    } catch (err) {
      setProducts([]);
      setSuppliers([]);
      setSalesRows([]);
      setSalesSummary(null);
      setTopProducts([]);
      setErrorState('No se pudo cargar el resumen del negocio seleccionado.');
    } finally {
      setIsLoading(false);
    }
  }, [fetchTopProducts]);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  useEffect(() => {
    if (!selectedBusinessId) return;

    localStorage.setItem('activeBusinessId', selectedBusinessId);
    const selected = businesses.find((business) => getBusinessId(business) === selectedBusinessId);
    if (selected) {
      try { localStorage.setItem('activeBusiness', JSON.stringify(selected)); } catch (e) {}
      window.dispatchEvent(new CustomEvent('activeBusinessChanged', { detail: selectedBusinessId }));
    }

    loadDashboard(selectedBusinessId);
  }, [selectedBusinessId, businesses, loadDashboard]);

  const inventorySnapshot = useMemo(() => {
    const rows = Array.isArray(products) ? products : [];
    const mapped = rows.map((product, idx) => ({
      id: String(product.product_id || product.id || product._id || `p-${idx}`),
      name: product.name || 'Producto',
      stock: Number(product.stock_quantity || 0),
    }));

    const low = mapped.filter((product) => Number.isFinite(product.stock) && product.stock > 0 && product.stock <= 10);
    const out = mapped.filter((product) => Number.isFinite(product.stock) && product.stock <= 0);

    return {
      all: mapped,
      low,
      out,
    };
  }, [products]);

  const criticalProducts = useMemo(
    () => inventorySnapshot.low.concat(inventorySnapshot.out).sort((a, b) => a.stock - b.stock).slice(0, 6),
    [inventorySnapshot],
  );

  const recentSales = useMemo(() => {
    return [...salesRows]
      .sort((a, b) => {
        const at = a.date ? new Date(a.date).getTime() : 0;
        const bt = b.date ? new Date(b.date).getTime() : 0;
        return bt - at;
      })
      .slice(0, 6);
  }, [salesRows]);

  const metrics = useMemo(() => {
    const totalRevenue = salesSummary?.total_revenue !== undefined
      ? Number(salesSummary.total_revenue || 0)
      : salesRows.reduce((acc, row) => acc + Number(row.total || 0), 0);

    const totalSales = salesSummary?.total_sales !== undefined
      ? Number(salesSummary.total_sales || 0)
      : salesRows.length;

    return [
      {
        label: 'Ingresos',
        value: formatCurrency(totalRevenue),
        detail: 'Datos de hoy',
      },
      {
        label: 'Ventas',
        value: String(totalSales),
        detail: 'Registros de hoy',
      },
      {
        label: 'Productos activos',
        value: String(inventorySnapshot.all.length),
        detail: `${inventorySnapshot.low.length} con stock bajo`,
      },
      {
        label: 'Stock bajo',
        value: String(inventorySnapshot.low.length),
        detail: 'Requieren reposicion',
      },
    ];
  }, [salesSummary, salesRows, inventorySnapshot]);

  const lyraRecommendations = useMemo(() => {
    const recommendations = [];

    if (inventorySnapshot.low.length + inventorySnapshot.out.length > 0) {
      recommendations.push(`Hay ${inventorySnapshot.low.length + inventorySnapshot.out.length} productos criticos. Prioriza compras de reposicion.`);
    }

    if (salesRows.length > 0) {
      const revenue = salesSummary?.total_revenue !== undefined
        ? Number(salesSummary.total_revenue || 0)
        : salesRows.reduce((acc, row) => acc + Number(row.total || 0), 0);
      recommendations.push(`Hoy llevas ${formatCurrency(revenue)} en ventas. Revisa margen en tus productos top.`);
    } else {
      recommendations.push('No hay ventas registradas hoy. Activa una accion comercial en este turno.');
    }

    if (suppliers.length === 0) {
      recommendations.push('No hay proveedores registrados. Agrega al menos uno para disminuir riesgo de quiebre de stock.');
    } else {
      recommendations.push(`Tienes ${suppliers.length} proveedores en cartera. Consolida pedidos para mejorar tiempos y costos.`);
    }

    return recommendations.slice(0, 3);
  }, [inventorySnapshot, salesRows, salesSummary, suppliers.length]);

  return (
    <main className="home-page">
      <Navbar />
      <section className="home-content">
        <header className="home-topbar">
          <button type="button" className="home-lyra-chip">
            <img src={lyraIcon} alt="Lyra" />
            <span>Lyra</span>
          </button>
        </header>

        <header className="home-header">
          <div className="home-header-copy">
            <h1>Hola, {userName || 'usuario'}</h1>
            <p>
              {selectedBusiness
                ? `Este es el estado general de ${selectedBusiness.business_name || 'tu negocio'} el dia de hoy.`
                : 'Selecciona un negocio para ver su resumen ejecutivo.'}
            </p>
          </div>

          <div className="home-controls">
            <div className="home-business-selector">
              <label htmlFor="home-business-select">Negocio activo</label>
              <select
                id="home-business-select"
                value={selectedBusinessId}
                onChange={(e) => setSelectedBusinessId(e.target.value)}
              >
                {!businesses.length && <option value="">Sin negocios</option>}
                {businesses.map((business) => (
                  <option key={getBusinessId(business)} value={getBusinessId(business)}>
                    {business.business_name || business.name || 'Negocio'}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </header>

        {errorState && <p className="home-error">{errorState}</p>}

        <section className="home-main-grid">
          <section className="home-left-col">
            <section className="home-metrics-grid">
              {metrics.map((metric) => (
                <article key={metric.label} className="home-metric-card">
                  <span>{metric.label}</span>
                  <strong>{isLoading ? '...' : metric.value}</strong>
                  <small>{metric.detail}</small>
                </article>
              ))}
            </section>

            <section className="home-blocks-grid">
              <article className="home-card">
                <div className="home-card-head">
                  <h2>Inventario bajo</h2>
                  <span>{criticalProducts.length} items</span>
                </div>
                <ul className="home-list">
                  {isLoading ? (
                    <li className="home-list-empty">Cargando inventario...</li>
                  ) : criticalProducts.length === 0 ? (
                    <li className="home-list-empty">No hay productos criticos actualmente.</li>
                  ) : (
                    criticalProducts.map((product) => (
                      <li key={product.id}>
                        <strong>{product.name}</strong>
                        <small>{product.stock <= 0 ? 'Agotado' : `${product.stock} unidades`}</small>
                      </li>
                    ))
                  )}
                </ul>
              </article>

              <article className="home-card">
                <div className="home-card-head">
                  <h2>Productos mas vendidos</h2>
                  <span>{topProducts.length} productos</span>
                </div>
                <ul className="home-list">
                  {isLoading ? (
                    <li className="home-list-empty">Cargando ventas...</li>
                  ) : topProducts.length === 0 ? (
                    <li className="home-list-empty">Sin datos suficientes en el periodo.</li>
                  ) : (
                    topProducts.map((item, idx) => (
                      <li key={`${item.product}-${idx}`}>
                        <strong>{item.product}</strong>
                        <small>{item.qty} unidades</small>
                      </li>
                    ))
                  )}
                </ul>
              </article>
            </section>

            <article className="home-card home-sales-card">
              <div className="home-card-head">
                <h2>Ventas recientes</h2>
                <span>{recentSales.length} registros</span>
              </div>
              <div className="home-table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Venta</th>
                      <th>Precio</th>
                      <th>Fecha</th>
                    </tr>
                  </thead>
                  <tbody>
                    {isLoading ? (
                      <tr><td colSpan="3" className="home-table-state">Cargando ventas...</td></tr>
                    ) : recentSales.length === 0 ? (
                      <tr><td colSpan="3" className="home-table-state">No hay ventas recientes para este negocio.</td></tr>
                    ) : (
                      recentSales.map((sale) => (
                        <tr key={sale.id}>
                          <td>{sale.id}</td>
                          <td>{formatCurrency(sale.total)}</td>
                          <td>{sale.date || 'N/D'}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </article>
          </section>

          <aside className="home-right-col">
            <article className="home-card home-lyra-card">
              <div className="home-lyra-head">
                <img src={lyraIcon} alt="Lyra" />
                <h3>Lyra - Recomendaciones</h3>
              </div>
              <ul className="home-lyra-list">
                {lyraRecommendations.map((recommendation, idx) => (
                  <li key={`lyra-${idx}`}>{recommendation}</li>
                ))}
              </ul>
              <button type="button" className="home-lyra-btn">Ver recomendaciones</button>
            </article>

            <article className="home-card home-suppliers-card">
              <div className="home-card-head">
                <h2>Resumen de proveedores</h2>
                <span>{suppliers.length} proveedores</span>
              </div>
              <ul className="home-list">
                {isLoading ? (
                  <li className="home-list-empty">Cargando proveedores...</li>
                ) : suppliers.length === 0 ? (
                  <li className="home-list-empty">No hay proveedores registrados.</li>
                ) : (
                  suppliers.slice(0, 5).map((supplier, idx) => (
                    <li key={`${supplier.supplier_id || supplier.id || idx}`}>
                      <strong>{supplier.name || 'Proveedor'}</strong>
                      <small>{supplier.phone || supplier.email || 'Sin contacto'}</small>
                    </li>
                  ))
                )}
              </ul>
            </article>
          </aside>
        </section>
      </section>
    </main>
  );
}

export default Home;
