import Navbar from '../components/Navbar';
import notificationIcon from '../assets/icons/notificacion.svg';
import '../styles/Help.css';

const quickGuides = [
  {
    title: '1. Navega por el dashboard',
    description: 'Usa el menu lateral para moverte entre Perfil, Inventario, Ventas, Proveedores y Configuracion.',
  },
  {
    title: '2. Revisa y actualiza inventario',
    description: 'Consulta stock disponible, identifica productos criticos y agrega nuevos productos cuando sea necesario.',
  },
  {
    title: '3. Registra y consulta ventas',
    description: 'Filtra por periodo, revisa el historial y monitorea ingresos para tomar decisiones comerciales.',
  },
  {
    title: '4. Gestiona tus proveedores',
    description: 'Visualiza contactos, seguimiento de compras y disponibilidad de abastecimiento.',
  },
  {
    title: '5. Interpreta las metricas del sistema',
    description: 'Apoyate en tarjetas resumen para entender rapidamente ventas, productos y actividad operativa.',
  },
];

const faqItems = [
  {
    question: 'Como agrego un nuevo producto?',
    answer: 'Ve a Inventario, selecciona Agregar producto y completa los datos basicos del articulo.',
  },
  {
    question: 'Como registro una venta?',
    answer: 'Desde Ventas, usa Registrar venta para crear el movimiento y actualizar tu historial.',
  },
  {
    question: 'Como consulto ventas por fecha?',
    answer: 'En Ventas usa el selector de periodo o fecha especifica para ver solo movimientos del rango deseado.',
  },
  {
    question: 'Como identifico productos con stock bajo?',
    answer: 'En Inventario revisa el estado Stock bajo y las alertas de productos criticos.',
  },
  {
    question: 'Donde reviso mis proveedores?',
    answer: 'En Proveedores puedes ver directorio, estado operativo y actividad reciente.',
  },
  {
    question: 'Como actualizo mi perfil o configuracion?',
    answer: 'En Perfil y Configuracion puedes ajustar informacion de cuenta, seguridad y preferencias del sistema.',
  },
];

function Help() {
  return (
    <main className="help-page">
      <Navbar />
      <section className="help-content">
        <header className="help-topbar">
          <div className="help-topbar-search">
            <input type="search" placeholder="Buscar en ayuda..." />
          </div>
          <div className="help-topbar-actions">
            <button type="button" className="help-notification-btn" aria-label="Notificaciones">
              <img src={notificationIcon} alt="Notificaciones" />
              <span className="help-notification-dot" />
            </button>
            <button type="button" className="help-lyra-chip">
              <img src={lyraIcon} alt="Lyra" />
              <span>Lyra</span>
            </button>
          </div>
        </header>

        <header className="help-header">
          <h1>Ayuda</h1>
          <p>Aprende a utilizar Kosmos y aprovecha mejor sus herramientas.</p>
        </header>

        <section className="help-layout">
          <article className="help-panel">
            <div className="help-panel-head">
              <h2>Como usar Kosmos</h2>
            </div>
            <div className="help-steps-grid">
              {quickGuides.map((step) => (
                <div key={step.title} className="help-step-card">
                  <strong>{step.title}</strong>
                  <p>{step.description}</p>
                </div>
              ))}
            </div>
          </article>

          <article className="help-panel">
            <div className="help-panel-head">
              <h2>Preguntas frecuentes</h2>
            </div>
            <div className="help-faq-list">
              {faqItems.map((item) => (
                <div key={item.question} className="help-faq-item">
                  <strong>{item.question}</strong>
                  <p>{item.answer}</p>
                </div>
              ))}
            </div>
          </article>
        </section>
      </section>
    </main>
  );
}

export default Help;

