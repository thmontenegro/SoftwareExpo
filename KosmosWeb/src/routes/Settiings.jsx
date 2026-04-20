import Navbar from '../components/Navbar';

function Settings() {
	return (
		<main style={{ minHeight: '100vh', width: '100vw', background: 'linear-gradient(to bottom, #00bfa0, #000476)', display: 'flex' }}>
			<Navbar />
			<section style={{ flex: 1, marginLeft: '8.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
				<h2 style={{ color: '#fff', fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, fontSize: '2rem' }}>Configuración</h2>
			</section>
		</main>
	);
}

export default Settings;
