import Navbar from '../components/Navbar';
import lyraIcon from '../assets/icons/lyraIcon.png';
import notificationIcon from '../assets/icons/notificacion.svg';
import deleteIcon from '../assets/icons/delete.svg';
import '../styles/Inventory.css';

const inventoryMetrics = [
  { label: 'Total de productos', value: '1,264', detail: '32 nuevos esta semana' },
  { label: 'Stock bajo', value: '49', detail: '12 requieren pedido hoy' },
  { label: 'Agotados', value: '18', detail: '6 de alta rotacion' },
  { label: 'Valor estimado', value: '$289K', detail: 'Actualizado hoy 08:30' },
];

const inventoryRows = [
  { sku: 'KSM-1002', product: 'Sensor XR-12', category: 'Electronica', stock: 245, location: 'Bodega A1', status: 'disponible' },
  { sku: 'KSM-2034', product: 'Modulo Vento', category: 'Repuestos', stock: 78, location: 'Bodega B3', status: 'stock-bajo' },
  { sku: 'KSM-3350', product: 'Kit Aurora', category: 'Empaques', stock: 0, location: 'Bodega C2', status: 'agotado' },
  { sku: 'KSM-4470', product: 'Cable Flux', category: 'Accesorios', stock: 502, location: 'Bodega A2', status: 'disponible' },
  { sku: 'KSM-5501', product: 'Control Helix', category: 'Electronica', stock: 14, location: 'Bodega D1', status: 'stock-bajo' },
];

const statusLabels = {
  disponible: 'Disponible',
  'stock-bajo': 'Stock bajo',
  agotado: 'Agotado',
};

const criticalProducts = [
  { name: 'Kit Aurora', stock: '0 unidades', movement: 'Sin stock desde ayer' },
  { name: 'Control Helix', stock: '14 unidades', movement: 'Consumo alto en 24h' },
  { name: 'Modulo Vento', stock: '78 unidades', movement: 'Llegara minimo manana' },
];

const recentMovements = [
  { item: 'Entrada de Cable Flux', detail: '+120 unidades - 20 Abr 2026' },
  { item: 'Salida de Sensor XR-12', detail: '-42 unidades - 20 Abr 2026' },
  { item: 'Ajuste de inventario', detail: 'Kit Aurora - 19 Abr 2026' },
];

function Inventory() {
  return (
    <main className="inventory-page">
      <Navbar />
      <section className="inventory-content">
        <header className="inventory-topbar">
          <div className="inventory-topbar-search">
            <input type="search" placeholder="Buscar en inventario..." />
          </div>
          <div className="inventory-topbar-actions">
            <button type="button" className="inventory-notification-btn" aria-label="Notificaciones">
              <img src={notificationIcon} alt="Notificaciones" />
              <span className="inventory-notification-dot" />
            </button>
            <button type="button" className="inventory-lyra-chip">
              <img src={lyraIcon} alt="Lyra" />
              <span>Lyra</span>
            </button>
          </div>
        </header>

        <header className="inventory-header">
          <h1>Inventario</h1>
          <p>Gestion integral de productos, stock y reposiciones prioritarias</p>
        </header>

        <section className="inventory-toolbar">
          <input type="search" placeholder="Buscar producto o SKU" />
          <select defaultValue="todos" aria-label="Filtro por almacen">
            <option value="todos">Almacen</option>
            <option value="a1">Bodega A1</option>
            <option value="b3">Bodega B3</option>
            <option value="d1">Bodega D1</option>
          </select>
          <select defaultValue="todas" aria-label="Filtro por categoria">
            <option value="todas">Categoria</option>
            <option value="electronica">Electronica</option>
            <option value="repuestos">Repuestos</option>
            <option value="accesorios">Accesorios</option>
          </select>
          <button type="button" className="inventory-primary-btn">Agregar producto</button>
        </section>

        <section className="inventory-metrics">
          {inventoryMetrics.map((metric) => (
            <article key={metric.label} className="inventory-metric-card">
              <span>{metric.label}</span>
              <strong>{metric.value}</strong>
              <small>{metric.detail}</small>
            </article>
          ))}
        </section>

        <section className="inventory-grid">
          <article className="inventory-panel">
            <div className="inventory-panel-head">
              <h2>Inventario general</h2>
              <span>{inventoryRows.length} registros</span>
            </div>
            <div className="inventory-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>SKU</th>
                    <th>Producto</th>
                    <th>Categoria</th>
                    <th>Stock</th>
                    <th>Ubicacion</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {inventoryRows.map((item) => (
                    <tr key={item.sku}>
                      <td>{item.sku}</td>
                      <td>{item.product}</td>
                      <td>{item.category}</td>
                      <td>{item.stock}</td>
                      <td>{item.location}</td>
                      <td>
                        <span className={`inventory-status ${item.status}`}>{statusLabels[item.status]}</span>
                      </td>
                      <td>
                        <div className="inventory-actions">
                          <button type="button" className="inventory-action-btn">Ver detalle</button>
                          <button type="button" className="inventory-icon-btn" aria-label={`Eliminar ${item.product}`}>
                            <img src={deleteIcon} alt="" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <aside className="inventory-sidepanel">
            <div className="inventory-side-card">
              <h3>Productos criticos</h3>
              <ul>
                {criticalProducts.map((item) => (
                  <li key={item.name}>
                    <strong>{item.name}</strong>
                    <span>{item.stock}</span>
                    <small>{item.movement}</small>
                  </li>
                ))}
              </ul>
            </div>

            <div className="inventory-side-card">
              <h3>Movimientos recientes</h3>
              <ul>
                {recentMovements.map((item) => (
                  <li key={item.item}>
                    <strong>{item.item}</strong>
                    <small>{item.detail}</small>
                  </li>
                ))}
              </ul>
            </div>

            <div className="inventory-side-card inventory-reco">
              <div className="inventory-reco-head">
                <img src={lyraIcon} alt="Lyra" />
                <span>Lyra - Recomendaciones</span>
              </div>
              <p>Prioriza reposicion de Kit Aurora y Control Helix para evitar quiebres en las proximas 48 horas.</p>
              <button type="button">Ver recomendaciones</button>
            </div>
          </aside>
        </section>
      </section>
    </main>
  );
}

export default Inventory;
