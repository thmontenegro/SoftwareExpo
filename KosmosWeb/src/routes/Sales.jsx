import Navbar from '../components/Navbar';
import lyraIcon from '../assets/icons/lyra.png';
import notificationIcon from '../assets/icons/notificacion.svg';
import '../styles/Sales.css';

const salesMetrics = [
  { label: 'Ventas del dia', value: '84', detail: '12 cierres en la ultima hora' },
  { label: 'Ingresos generados', value: '$12,430', detail: '+14% frente a ayer' },
  { label: 'Ticket promedio', value: '$148', detail: '$11 por encima del objetivo' },
  { label: 'Productos vendidos', value: '296', detail: '5 SKU lideran la demanda' },
];

const salesRows = [
  { id: 'V-21091', client: 'TechNova', product: 'Sensor XR-12', quantity: 18, total: '$3,960', date: '20 Abr 2026', channel: 'Online' },
  { id: 'V-21090', client: 'Electra SA', product: 'Control Helix', quantity: 9, total: '$2,070', date: '20 Abr 2026', channel: 'Distribuidor' },
  { id: 'V-21089', client: 'Mercado Uno', product: 'Kit Aurora', quantity: 22, total: '$1,760', date: '19 Abr 2026', channel: 'Tienda' },
  { id: 'V-21088', client: 'Alta Red', product: 'Cable Flux', quantity: 70, total: '$2,450', date: '19 Abr 2026', channel: 'Online' },
  { id: 'V-21087', client: 'B2B Group', product: 'Modulo Vento', quantity: 12, total: '$1,920', date: '18 Abr 2026', channel: 'Distribuidor' },
];

const recentSales = [
  { id: 'V-21091', amount: '$3,960', detail: 'TechNova - hace 20 min' },
  { id: 'V-21090', amount: '$2,070', detail: 'Electra SA - hace 1 h' },
  { id: 'V-21089', amount: '$1,760', detail: 'Mercado Uno - hace 2 h' },
];

const topProducts = [
  { product: 'Sensor XR-12', units: '48 unidades hoy' },
  { product: 'Cable Flux', units: '44 unidades hoy' },
  { product: 'Control Helix', units: '31 unidades hoy' },
];

function Sales() {
  return (
    <main className="sales-page">
      <Navbar />
      <section className="sales-content">
        <header className="sales-topbar">
          <div className="sales-topbar-search">
            <input type="search" placeholder="Buscar en ventas..." />
          </div>
          <div className="sales-topbar-actions">
            <button type="button" className="sales-notification-btn" aria-label="Notificaciones">
              <img src={notificationIcon} alt="Notificaciones" />
              <span className="sales-notification-dot" />
            </button>
            <button type="button" className="sales-lyra-chip">
              <img src={lyraIcon} alt="Lyra" />
              <span>Lyra</span>
            </button>
          </div>
        </header>

        <header className="sales-header">
          <h1>Ventas</h1>
          <p>Seguimiento de resultados comerciales, tickets e ingresos diarios</p>
        </header>

        <section className="sales-toolbar">
          <input type="search" placeholder="Buscar cliente o ID de venta" />
          <select defaultValue="semana" aria-label="Filtro por periodo">
            <option value="semana">Esta semana</option>
            <option value="mes">Este mes</option>
            <option value="3meses">Ultimos 3 meses</option>
            <option value="6meses">Ultimos 6 meses</option>
          </select>
          <select defaultValue="todos" aria-label="Filtro por canal">
            <option value="todos">Canal</option>
            <option value="online">Online</option>
            <option value="tienda">Tienda</option>
            <option value="distribuidor">Distribuidor</option>
          </select>
          <button type="button" className="sales-primary-btn">Registrar venta</button>
        </section>

        <section className="sales-metrics">
          {salesMetrics.map((metric) => (
            <article key={metric.label} className="sales-metric-card">
              <span>{metric.label}</span>
              <strong>{metric.value}</strong>
              <small>{metric.detail}</small>
            </article>
          ))}
        </section>

        <section className="sales-grid">
          <article className="sales-panel">
            <div className="sales-panel-head">
              <h2>Historial de ventas</h2>
              <span>{salesRows.length} movimientos</span>
            </div>
            <div className="sales-table-wrap">
              <table>
                <colgroup>
                  <col className="sales-col-id" />
                  <col className="sales-col-client" />
                  <col className="sales-col-product" />
                  <col className="sales-col-quantity" />
                  <col className="sales-col-total" />
                  <col className="sales-col-date" />
                  <col className="sales-col-channel" />
                  <col className="sales-col-actions" />
                </colgroup>
                <thead>
                  <tr>
                    <th className="sales-cell-id">ID</th>
                    <th className="sales-cell-client">Cliente</th>
                    <th className="sales-cell-product">Producto</th>
                    <th className="sales-cell-quantity">Cantidad</th>
                    <th className="sales-cell-total">Total</th>
                    <th className="sales-cell-date">Fecha</th>
                    <th className="sales-cell-channel">Canal</th>
                    <th className="sales-cell-actions">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {salesRows.map((item) => (
                    <tr key={item.id}>
                      <td className="sales-cell-id">{item.id}</td>
                      <td className="sales-cell-client">{item.client}</td>
                      <td className="sales-cell-product">{item.product}</td>
                      <td className="sales-cell-quantity">{item.quantity}</td>
                      <td className="sales-cell-total">{item.total}</td>
                      <td className="sales-cell-date">{item.date}</td>
                      <td className="sales-cell-channel">{item.channel}</td>
                      <td className="sales-cell-actions">
                        <button type="button" className="sales-action-btn">Ver detalle</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <aside className="sales-sidepanel">
            <div className="sales-side-card">
              <h3>Ventas recientes</h3>
              <ul>
                {recentSales.map((item) => (
                  <li key={item.id}>
                    <strong>{item.id}</strong>
                    <span>{item.amount}</span>
                    <small>{item.detail}</small>
                  </li>
                ))}
              </ul>
            </div>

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
