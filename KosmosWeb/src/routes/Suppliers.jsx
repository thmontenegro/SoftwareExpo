import Navbar from '../components/Navbar';
import lyraIcon from '../assets/icons/lyra.png';
import '../styles/Suppliers.css';

const supplierMetrics = [
  { label: 'Proveedores activos', value: '126', delta: '+8 este mes' },
  { label: 'Entrega puntual', value: '94%', delta: '+2.1%' },
  { label: 'Orden promedio', value: '$4,820', delta: '+11.4%' },
  { label: 'Riesgo alto', value: '7', delta: '-3' },
];

const suppliers = [
  { name: 'Nova Distribuciones', category: 'Tecnologia', contact: 'Ana Ruiz', orders: 42, lastOrder: '18 Abr 2026', status: 'activo' },
  { name: 'Aurum Components', category: 'Electronica', contact: 'Luis Mena', orders: 31, lastOrder: '16 Abr 2026', status: 'revision' },
  { name: 'Verde Supply Co.', category: 'Empaques', contact: 'Carmen Diaz', orders: 24, lastOrder: '14 Abr 2026', status: 'activo' },
  { name: 'Delta Logistics', category: 'Transporte', contact: 'Hector Lobo', orders: 19, lastOrder: '11 Abr 2026', status: 'activo' },
  { name: 'Icarus Parts', category: 'Repuestos', contact: 'Mario Navas', orders: 11, lastOrder: '08 Abr 2026', status: 'pausado' },
];

const frequentSuppliers = [
  { name: 'Nova Distribuciones', frequency: '10 ordenes / mes', reliability: '96%' },
  { name: 'Aurum Components', frequency: '8 ordenes / mes', reliability: '93%' },
  { name: 'Verde Supply Co.', frequency: '7 ordenes / mes', reliability: '95%' },
];

function Suppliers() {
  return (
    <main className="suppliers-page">
      <Navbar />
      <section className="suppliers-content">
        <header className="suppliers-header">
          <div>
            <h1>Proveedores</h1>
            <p>Gestiona tu red de abastecimiento y detecta oportunidades de mejora.</p>
          </div>
          <button type="button" className="suppliers-primary-btn">Agregar proveedor</button>
        </header>

        <section className="suppliers-toolbar">
          <input type="search" placeholder="Buscar por proveedor, contacto o categoria..." />
          <select defaultValue="todos" aria-label="Filtro por estado">
            <option value="todos">Todos los estados</option>
            <option value="activo">Activos</option>
            <option value="revision">En revision</option>
            <option value="pausado">Pausados</option>
          </select>
          <select defaultValue="todas" aria-label="Filtro por categoria">
            <option value="todas">Todas las categorias</option>
            <option value="tecnologia">Tecnologia</option>
            <option value="electronica">Electronica</option>
            <option value="empaques">Empaques</option>
            <option value="transporte">Transporte</option>
          </select>
        </section>

        <section className="suppliers-metrics">
          {supplierMetrics.map((metric) => (
            <article key={metric.label} className="suppliers-metric-card">
              <span>{metric.label}</span>
              <strong>{metric.value}</strong>
              <small>{metric.delta}</small>
            </article>
          ))}
        </section>

        <section className="suppliers-grid">
          <article className="suppliers-panel">
            <div className="suppliers-panel-head">
              <h2>Directorio principal</h2>
              <span>{suppliers.length} registros</span>
            </div>
            <div className="suppliers-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Proveedor</th>
                    <th>Categoria</th>
                    <th>Contacto</th>
                    <th>Ordenes</th>
                    <th>Ultima orden</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {suppliers.map((supplier) => (
                    <tr key={supplier.name}>
                      <td>{supplier.name}</td>
                      <td>{supplier.category}</td>
                      <td>{supplier.contact}</td>
                      <td>{supplier.orders}</td>
                      <td>{supplier.lastOrder}</td>
                      <td>
                        <span className={`suppliers-status ${supplier.status}`}>{supplier.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <aside className="suppliers-sidepanel">
            <div className="suppliers-side-card">
              <h3>Proveedores frecuentes</h3>
              <ul>
                {frequentSuppliers.map((supplier) => (
                  <li key={supplier.name}>
                    <strong>{supplier.name}</strong>
                    <span>{supplier.frequency}</span>
                    <small>Confiabilidad: {supplier.reliability}</small>
                  </li>
                ))}
              </ul>
            </div>

            <div className="suppliers-side-card suppliers-reco">
              <div className="suppliers-reco-head">
                <img src={lyraIcon} alt="Lyra" />
                <span>Lyra - Recomendaciones</span>
              </div>
              <p>Centraliza ordenes con los 3 proveedores con mejor puntualidad para reducir retrasos en un 12%.</p>
              <button type="button">Ver plan sugerido</button>
            </div>
          </aside>
        </section>
      </section>
    </main>
  );
}

export default Suppliers;


