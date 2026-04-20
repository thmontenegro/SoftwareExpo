import Navbar from '../components/Navbar';
import lyraIcon from '../assets/icons/lyra.png';
import '../styles/Sales.css';

const salesMetrics = [
  { label: 'Ventas hoy', value: '$12,430', delta: '+14%' },
  { label: 'Tickets cerrados', value: '84', delta: '+9' },
  { label: 'Promedio por ticket', value: '$148', delta: '+5.2%' },
  { label: 'Conversion', value: '37%', delta: '+3.1%' },
];

const salesRows = [
  { id: 'V-21091', client: 'TechNova', product: 'Sensor XR-12', quantity: 18, total: '$3,960', date: '20 Abr 2026', channel: 'Online' },
  { id: 'V-21090', client: 'Electra SA', product: 'Control Helix', quantity: 9, total: '$2,070', date: '20 Abr 2026', channel: 'Distribuidor' },
  { id: 'V-21089', client: 'Mercado Uno', product: 'Kit Aurora', quantity: 22, total: '$1,760', date: '19 Abr 2026', channel: 'Tienda' },
  { id: 'V-21088', client: 'Alta Red', product: 'Cable Flux', quantity: 70, total: '$2,450', date: '19 Abr 2026', channel: 'Online' },
  { id: 'V-21087', client: 'B2B Group', product: 'Modulo Vento', quantity: 12, total: '$1,920', date: '18 Abr 2026', channel: 'Distribuidor' },
];

const recentSales = [
  { id: 'V-21091', amount: '$3,960', time: 'hace 20 min' },
  { id: 'V-21090', amount: '$2,070', time: 'hace 1 h' },
  { id: 'V-21089', amount: '$1,760', time: 'hace 2 h' },
];

const featuredProducts = ['Sensor XR-12', 'Control Helix', 'Cable Flux'];

function Sales() {
  return (
    <main className="sales-page">
      <Navbar />
      <section className="sales-content">
        <header className="sales-header">
          <div>
            <h1>Ventas</h1>
            <p>Monitorea resultados comerciales y prioriza las mejores oportunidades.</p>
          </div>
          <button type="button" className="sales-primary-btn">Registrar venta</button>
        </header>

        <section className="sales-toolbar">
          <input type="search" placeholder="Buscar por cliente, producto o ID..." />
          <select defaultValue="hoy" aria-label="Filtro por periodo">
            <option value="hoy">Hoy</option>
            <option value="semana">Esta semana</option>
            <option value="mes">Este mes</option>
          </select>
          <select defaultValue="todos" aria-label="Filtro por canal">
            <option value="todos">Todos los canales</option>
            <option value="online">Online</option>
            <option value="tienda">Tienda</option>
            <option value="distribuidor">Distribuidor</option>
          </select>
        </section>

        <section className="sales-metrics">
          {salesMetrics.map((metric) => (
            <article key={metric.label} className="sales-metric-card">
              <span>{metric.label}</span>
              <strong>{metric.value}</strong>
              <small>{metric.delta}</small>
            </article>
          ))}
        </section>

        <section className="sales-grid">
          <article className="sales-panel">
            <div className="sales-panel-head">
              <h2>Ventas registradas</h2>
              <span>{salesRows.length} movimientos</span>
            </div>
            <div className="sales-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Cliente</th>
                    <th>Producto</th>
                    <th>Cantidad</th>
                    <th>Total</th>
                    <th>Fecha</th>
                    <th>Canal</th>
                  </tr>
                </thead>
                <tbody>
                  {salesRows.map((sale) => (
                    <tr key={sale.id}>
                      <td>{sale.id}</td>
                      <td>{sale.client}</td>
                      <td>{sale.product}</td>
                      <td>{sale.quantity}</td>
                      <td>{sale.total}</td>
                      <td>{sale.date}</td>
                      <td>{sale.channel}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <aside className="sales-sidepanel">
            <div className="sales-side-card">
              <h3>Ultimas ventas</h3>
              <ul>
                {recentSales.map((item) => (
                  <li key={item.id}>
                    <span>{item.id}</span>
                    <strong>{item.amount}</strong>
                    <small>{item.time}</small>
                  </li>
                ))}
              </ul>
            </div>

            <div className="sales-side-card sales-reco">
              <div className="sales-reco-head">
                <img src={lyraIcon} alt="Lyra" />
                <span>Lyra - Recomendaciones</span>
              </div>
              <p>Prioriza stock de productos con mejor traccion para sostener el crecimiento semanal.</p>
              <h4>Productos destacados</h4>
              <ul>
                {featuredProducts.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </aside>
        </section>
      </section>
    </main>
  );
}

export default Sales;


