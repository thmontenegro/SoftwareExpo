import { useState } from 'react';
import Navbar from '../components/Navbar';
import '../styles/Help.css';

const quickGuides = [
  {
    icon: '01',
    title: 'Primeros pasos',
    description: 'Inicia en el dashboard, revisa tus modulos activos y valida el negocio seleccionado.',
  },
  {
    icon: 'INV',
    title: 'Gestionar inventario',
    description: 'Consulta stock disponible, identifica productos criticos y agrega nuevos productos cuando sea necesario.',
  },
  {
    icon: 'VEN',
    title: 'Registrar ventas',
    description: 'Filtra por periodo, revisa el historial y monitorea ingresos para tomar decisiones comerciales.',
  },
  {
    icon: 'PRV',
    title: 'Administrar proveedores',
    description: 'Visualiza contactos, seguimiento de compras y disponibilidad de abastecimiento.',
  },
  {
    icon: 'MET',
    title: 'Revisar metricas del sistema',
    description: 'Apoyate en tarjetas resumen para entender rapidamente ventas, productos y actividad operativa.',
  },
  {
    icon: 'CFG',
    title: 'Configuracion de cuenta',
    description: 'Actualiza datos de perfil, preferencias de uso y seguridad desde el modulo de configuracion.',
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
    question: 'Como veo mis proveedores?',
    answer: 'En Proveedores puedes ver directorio, estado operativo y actividad reciente.',
  },
  {
    question: 'Como identifico productos con stock bajo?',
    answer: 'En Inventario revisa el estado Stock bajo y las alertas de productos criticos.',
  },
  {
    question: 'Como actualizo mis datos?',
    answer: 'En Perfil y Configuracion puedes ajustar informacion de cuenta, seguridad y preferencias del sistema.',
  },
  {
    question: 'Como empiezo a usar Kosmos?',
    answer: 'Inicia revisando metricas generales y luego gestiona inventario, ventas y proveedores por modulo.',
  },
];

const featuredTopics = [
  { title: 'Como empezar con Kosmos', text: 'Configura tu negocio, valida inventario inicial y registra tu primera venta.', tag: 'Inicio' },
  { title: 'Interpretar el panel principal', text: 'Usa indicadores clave para detectar riesgos de stock y rendimiento comercial.', tag: 'Dashboard' },
  { title: 'Guia rapida de Inventario', text: 'Monitorea existencias, identifica alertas y programa reposiciones oportunas.', tag: 'Inventario' },
  { title: 'Guia rapida de Ventas', text: 'Filtra por periodo, revisa historico y analiza movimientos con mayor impacto.', tag: 'Ventas' },
  { title: 'Guia rapida de Proveedores', text: 'Da seguimiento a actividad de abastecimiento y relaciones comerciales.', tag: 'Proveedores' },
  { title: 'Aprovechar la informacion del sistema', text: 'Combina metricas y movimientos para tomar decisiones mas precisas.', tag: 'Analisis' },
];

function Help() {
  const [openFaq, setOpenFaq] = useState(0);

  const toggleFaq = (index) => {
    setOpenFaq((prev) => (prev === index ? -1 : index));
  };

  return (
    <main className="help-page">
      <Navbar />
      <section className="help-content">
        <header className="help-header">
          <span className="help-header-kicker">Manual de usuario</span>
          <h1>Ayuda</h1>
          <p>Aprende a utilizar Kosmos y aprovecha mejor sus herramientas.</p>
        </header>

        <section className="help-layout">
          <article className="help-panel help-guide-panel">
            <div className="help-panel-head">
              <h2>Como usar Kosmos</h2>
              <span className="help-panel-meta">Primeros pasos</span>
            </div>
            <div className="help-steps-grid">
              {quickGuides.map((step) => (
                <div key={step.title} className="help-step-card">
                  <span className="help-step-icon">{step.icon}</span>
                  <strong>{step.title}</strong>
                  <p>{step.description}</p>
                </div>
              ))}
            </div>
          </article>

          <article className="help-panel help-featured-panel">
            <div className="help-panel-head">
              <h2>Temas destacados</h2>
              <span className="help-panel-meta">Guias rapidas</span>
            </div>
            <div className="help-featured-grid">
              {featuredTopics.map((topic) => (
                <div key={topic.title} className="help-featured-card">
                  <span className="help-featured-tag">{topic.tag}</span>
                  <strong>{topic.title}</strong>
                  <p>{topic.text}</p>
                </div>
              ))}
            </div>
          </article>

          <article className="help-panel help-faq-panel">
            <div className="help-panel-head">
              <h2>Preguntas frecuentes</h2>
              <span className="help-panel-meta">FAQ</span>
            </div>
            <div className="help-faq-list">
              {faqItems.map((item, index) => {
                const isOpen = openFaq === index;
                return (
                  <div key={item.question} className={`help-faq-item ${isOpen ? 'open' : ''}`}>
                    <button
                      type="button"
                      className="help-faq-trigger"
                      onClick={() => toggleFaq(index)}
                      aria-expanded={isOpen}
                    >
                      <span>{item.question}</span>
                      <span className="help-faq-symbol">{isOpen ? '-' : '+'}</span>
                    </button>
                    <div className="help-faq-answer">
                      <p>{item.answer}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </article>

          <article className="help-panel help-support">
            <div className="help-panel-head">
              <h2>Soporte</h2>
              <span className="help-panel-meta">Contacto</span>
            </div>
            <p>No encontraste lo que buscabas? Contacta al equipo de soporte de Kosmos para recibir asistencia.</p>
            <div className="help-support-actions">
              <a className="help-support-link" href="mailto:soporte@kosmosapp.com">
                Contactar soporte
              </a>
              <button type="button" className="help-support-btn">Ver mas ayuda</button>
            </div>
            <small>Correo de referencia: soporte@kosmosapp.com</small>
          </article>
        </section>
      </section>
    </main>
  );
}

export default Help;
