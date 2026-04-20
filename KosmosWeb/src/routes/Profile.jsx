import Navbar from '../components/Navbar';
import { useState, useEffect } from 'react';
import '../styles/Profile.css';
import { getProfile, updateUser } from '../api/users';

function Profile() {
	// No necesitamos userId, el backend lo toma del token
	const [form, setForm] = useState({
		name: '',
		last_name: '',
		email: '',
	});
	const [loading, setLoading] = useState(true);
	const [success, setSuccess] = useState('');
	const [error, setError] = useState('');

	useEffect(() => {
		async function fetchUser() {
			setLoading(true);
			try {
				const response = await getProfile();
				// Soportar respuesta con { success, message, ...userData }
				let user = response;
				// Si viene success/message, extraer los campos reales
				if ('success' in response || 'message' in response) {
					// Si los datos vienen anidados, buscar el objeto con email
					user = Object.values(response).find(
						v => v && typeof v === 'object' && 'email' in v && 'name' in v
					) || response;
				}
				setForm({
					name: user.name || '',
					last_name: user.last_name || '',
					email: user.email || '',
				});
				setError('');
			} catch (err) {
				setError('No se pudo cargar la información del usuario.');
			}
			setLoading(false);
		}
		fetchUser();
		// eslint-disable-next-line
	}, []);

	const handleChange = (e) => {
		setForm({ ...form, [e.target.name]: e.target.value });
		setSuccess('');
		setError('');
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		setSuccess('');
		setError('');
		try {
			// Actualizar perfil usando el endpoint de perfil
			await updateUser('profile', form);
			setSuccess('Perfil actualizado correctamente.');
		} catch (err) {
			setError('No se pudo actualizar el perfil.');
		}
	};

	return (
		<main style={{ minHeight: '100vh', width: '100vw', background: 'linear-gradient(to bottom, #00bfa0, #000476)', display: 'flex' }}>
			<Navbar />
			<section style={{ flex: 1, marginLeft: '8.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
				<div className="profile-container" style={{ minWidth: 420, maxWidth: 700, width: '100%', padding: '3.5rem 3rem 2.5rem 3rem' }}>
					<div className="profile-title">Mi Perfil</div>
					{loading ? (
						<div style={{ color: '#000c78', textAlign: 'center', fontWeight: 500 }}>Cargando...</div>
					) : (
						<form className="profile-form" onSubmit={handleSubmit} autoComplete="on">
							<label className="profile-label" htmlFor="profile-name">Nombre</label>
							<input
								className="profile-input"
								id="profile-name"
								name="name"
								type="text"
								value={form.name}
								onChange={handleChange}
								required
							/>
							<label className="profile-label" htmlFor="profile-lastname">Apellido</label>
							<input
								className="profile-input"
								id="profile-lastname"
								name="last_name"
								type="text"
								value={form.last_name}
								onChange={handleChange}
								required
							/>
							<label className="profile-label" htmlFor="profile-email">Correo electrónico</label>
							<input
								className="profile-input"
								id="profile-email"
								name="email"
								type="email"
								value={form.email}
								onChange={handleChange}
								required
							/>
							<button className="profile-btn" type="submit">Guardar cambios</button>
							{success && <div className="profile-success">{success}</div>}
							{error && <div className="profile-error">{error}</div>}
						</form>
					)}
				</div>
			</section>
		</main>
	);
}

export default Profile;
