import Navbar from '../components/Navbar';
import lyraIcon from '../assets/icons/lyra.png';
import notificationIcon from '../assets/icons/notificacion.svg';
import '../styles/Suppliers.css';

const supplierMetrics = [
  { label: 'Total de proveedores', value: '142', detail: 'Incluye 9 nuevos este trimestre' },
  { label: 'Proveedores activos', value: '126', detail: '88% del total en operacion' },
  { label: 'Nuevos este mes', value: '11', detail: '4 onboarding completados hoy' },
  { label: 'Con productos criticos', value: '7', detail: 'Requieren reposicion inmediata' },
];

const suppliers = [
  { name: 'Nova Distribuciones', phone: '+505 8890 1212', email: 'contacto@novadis.com', address: 'Managua, Nicaragua', status: 'activo' },
  { name: 'Aurum Components', phone: '+505 7990 4200', email: 'ventas@aurumcomp.com', address: 'Leon, Nicaragua', status: 'activo' },
  { name: 'Verde Supply Co.', phone: '+505 8722 1200', email: 'soporte@verdesupply.com', address: 'Granada, Nicaragua', status: 'activo' },
  { name: 'Delta Logistics', phone: '+505 9455 3200', email: 'logistica@deltalgt.com', address: 'Masaya, Nicaragua', status: 'revision' },
  { name: 'Icarus Parts', phone: '+505 6112 9988', email: 'operaciones@icarusparts.com', address: 'Esteli, Nicaragua', status: 'inactivo' },
];

const frequentSuppliers = [
  { name: 'Nova Distribuciones', purchases: '14 compras / mes', lastOrder: 'Pedido: 19 Abr 2026' },
  { name: 'Aurum Components', purchases: '11 compras / mes', lastOrder: 'Pedido: 17 Abr 2026' },
  { name: 'Verde Supply Co.', purchases: '9 compras / mes', lastOrder: 'Pedido: 15 Abr 2026' },
];

function Suppliers() {
  return (
    <main className="suppliers-page">
      <Navbar />
      <section className="suppliers-content">
        <header className="suppliers-topbar">
          <div className="suppliers-topbar-search">
            <input type="search" placeholder="Buscar en proveedores..." />
          </div>
          <div className="suppliers-topbar-actions">
            <button type="button" className="suppliers-notification-btn" aria-label="Notificaciones">
              <img src={notificationIcon} alt="Notificaciones" />
              <span className="suppliers-notification-dot" />
            </button>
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

        <section className="suppliers-toolbar">
          <input type="search" placeholder="Buscar proveedor" />
          <select defaultValue="" aria-label="Filtro por ubicacion">
            <option value="" disabled hidden>Ubicaciones</option>
            <option value="managua">Managua</option>
            <option value="leon">Leon</option>
            <option value="granada">Granada</option>
            <option value="masaya">Masaya</option>
            <option value="esteli">Esteli</option>
            <option value="chinandega">Chinandega</option>
            <option value="matagalpa">Matagalpa</option>
            <option value="jinotepe">Jinotepe</option>
          </select>
          <select defaultValue="todas" aria-label="Filtro por categoria">
            <option value="todas">Categoria</option>
            <option value="tecnologia">Tecnologia</option>
            <option value="electronica">Electronica</option>
            <option value="empaques">Empaques</option>
            <option value="transporte">Transporte</option>
          </select>
          <button type="button" className="suppliers-primary-btn">Agregar proveedor</button>
        </section>

        <section className="suppliers-metrics">
          {supplierMetrics.map((metric) => (
            <article key={metric.label} className="suppliers-metric-card">
              <span>{metric.label}</span>
              <strong>{metric.value}</strong>
              <small>{metric.detail}</small>
            </article>
          ))}
        </section>

        <section className="suppliers-grid">
          <article className="suppliers-panel">
            <div className="suppliers-panel-head">
              <h2>Directorio de proveedores</h2>
              <span>{suppliers.length} registros</span>
            </div>
            <div className="suppliers-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Proveedor</th>
                    <th>Telefono</th>
                    <th>Correo</th>
                    <th>Direccion</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {suppliers.map((supplier) => (
                    <tr key={supplier.name}>
                      <td>{supplier.name}</td>
                      <td>{supplier.phone}</td>
                      <td>{supplier.email}</td>
                      <td>{supplier.address}</td>
                      <td>
                        <span className={`suppliers-status ${supplier.status}`}>{supplier.status}</span>
                      </td>
                      <td>
                        <button type="button" className="suppliers-action-btn">Ver detalle</button>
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
                    <span>{supplier.purchases}</span>
                    <small>{supplier.lastOrder}</small>
                  </li>
                ))}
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


