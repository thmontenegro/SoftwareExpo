import Navbar from '../components/Navbar';
import '../styles/Home.css';

function Home() {
  return (
    <main className="home-bg">
      <Navbar />
      <section className="home-main-section">
        <div className="home-container">
          <header className="home-header">
            <h1 className="home-title">¡Bienvenido a Kosmos!</h1>
            <p className="home-subtitle">Gestiona tu negocio, inventario y ventas desde un solo lugar.</p>
          </header>
          <section className="home-stats-row">
            <div className="home-stat-card">
              <span className="home-stat-label">Negocios</span>
              <span className="home-stat-value">—</span>
            </div>
            <div className="home-stat-card">
              <span className="home-stat-label">Inventario</span>
              <span className="home-stat-value">—</span>
            </div>
            <div className="home-stat-card">
              <span className="home-stat-label">Ventas</span>
              <span className="home-stat-value">—</span>
            </div>
          </section>
          <section className="home-actions-row">
            <button className="home-action-btn">Ir a Mis Negocios</button>
            <button className="home-action-btn">Ver Inventario</button>
            <button className="home-action-btn">Revisar Ventas</button>
          </section>
        </div>
      </section>
    </main>
  );
}

export default Home;
