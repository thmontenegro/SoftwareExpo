import Navbar from '../components/Navbar';
import lyraIcon from '../assets/icons/lyra.png';
import '../styles/Inventory.css';

const inventoryMetrics = [
  { label: 'SKU activos', value: '1,264', delta: '+34' },
  { label: 'Stock saludable', value: '82%', delta: '+4.5%' },
  { label: 'Bajo stock', value: '49', delta: '-7' },
  { label: 'Valor inventario', value: '$289K', delta: '+9.2%' },
];

const products = [
  { sku: 'KSM-1002', name: 'Sensor XR-12', category: 'Electronica', stock: 245, min: 120, status: 'ok', location: 'Bodega A1' },
  { sku: 'KSM-2034', name: 'Modulo Vento', category: 'Repuestos', stock: 78, min: 90, status: 'warning', location: 'Bodega B3' },
  { sku: 'KSM-3350', name: 'Kit Aurora', category: 'Empaques', stock: 36, min: 60, status: 'critical', location: 'Bodega C2' },
  { sku: 'KSM-4470', name: 'Cable Flux', category: 'Accesorios', stock: 502, min: 220, status: 'ok', location: 'Bodega A2' },
  { sku: 'KSM-5501', name: 'Control Helix', category: 'Electronica', stock: 93, min: 80, status: 'warning', location: 'Bodega D1' },
];

const lyraRecommendations = [
  'Reponer Kit Aurora esta semana para evitar quiebre de stock en 5 dias.',
  'Mover 40 unidades de Cable Flux a Bodega B3 para equilibrar demanda regional.',
  'Crear alerta automatica para sensores XR-12 al llegar a 150 unidades.',
];

function Inventory() {
  return (
    <main className="inventory-page">
      <Navbar />
      <section className="inventory-content">
        <header className="inventory-header">
          <div>
            <h1>Inventario</h1>
            <p>Controla niveles de stock, rotacion y acciones preventivas en tiempo real.</p>
          </div>
          <button type="button" className="inventory-primary-btn">Agregar producto</button>
        </header>

        <section className="inventory-toolbar">
          <input type="search" placeholder="Buscar por SKU, nombre o ubicacion..." />
          <select defaultValue="todos" aria-label="Filtro por estado de stock">
            <option value="todos">Todos los estados</option>
            <option value="ok">Stock saludable</option>
            <option value="warning">Bajo stock</option>
            <option value="critical">Critico</option>
          </select>
          <select defaultValue="todas" aria-label="Filtro por categoria">
            <option value="todas">Todas las categorias</option>
            <option value="electronica">Electronica</option>
            <option value="repuestos">Repuestos</option>
            <option value="accesorios">Accesorios</option>
          </select>
        </section>

        <section className="inventory-metrics">
          {inventoryMetrics.map((metric) => (
            <article key={metric.label} className="inventory-metric-card">
              <span>{metric.label}</span>
              <strong>{metric.value}</strong>
              <small>{metric.delta}</small>
            </article>
          ))}
        </section>

        <section className="inventory-grid">
          <article className="inventory-panel">
            <div className="inventory-panel-head">
              <h2>Productos</h2>
              <span>{products.length} registros</span>
            </div>
            <div className="inventory-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>SKU</th>
                    <th>Producto</th>
                    <th>Categoria</th>
                    <th>Stock actual</th>
                    <th>Minimo</th>
                    <th>Ubicacion</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.sku}>
                      <td>{product.sku}</td>
                      <td>{product.name}</td>
                      <td>{product.category}</td>
                      <td>{product.stock}</td>
                      <td>{product.min}</td>
                      <td>{product.location}</td>
                      <td>
                        <span className={`inventory-status ${product.status}`}>
                          {product.status === 'ok' ? 'Saludable' : product.status === 'warning' ? 'Bajo stock' : 'Critico'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <aside className="inventory-sidepanel">
            <div className="inventory-side-card inventory-reco">
              <div className="inventory-reco-head">
                <img src={lyraIcon} alt="Lyra" />
                <span>Lyra - Recomendaciones</span>
              </div>
              <ul>
                {lyraRecommendations.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <button type="button">Aplicar recomendaciones</button>
            </div>
          </aside>
        </section>
      </section>
    </main>
  );
}

export default Inventory;


