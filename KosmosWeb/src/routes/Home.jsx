import Navbar from '../components/Navbar';


function Home() {
  return (
    <main style={{ minHeight: '100vh', width: '100vw', background: 'linear-gradient(to bottom, #00bfa0, #000476)', display: 'flex' }}>
      <Navbar />
      {/* Aquí va el contenido principal de Home */}
      <section style={{ flex: 1, marginLeft: '8.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <h2 style={{ color: '#fff', fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, fontSize: '2rem' }}>¡Bienvenido al Home!</h2>
      </section>
    </main>
  );
}

export default Home;
