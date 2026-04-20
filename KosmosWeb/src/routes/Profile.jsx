import Navbar from '../components/Navbar';
import { useState, useEffect } from 'react';
import '../styles/Profile.css';
import { getUserById, updateUser } from '../api/users';

function Profile() {
	// Obtener el ID del usuario autenticado desde localStorage (acepta userId o user_id)
	const userId = (localStorage.getItem('userId') || localStorage.getItem('user_id') || '').toString();

	// Si no hay usuario autenticado, mostrar mensaje
	if (!userId) {
		return (
			<main style={{ minHeight: '100vh', width: '100vw', background: 'linear-gradient(to bottom, #00bfa0, #000476)', display: 'flex' }}>
				<Navbar />
				<section style={{ flex: 1, marginLeft: '8.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
					<div className="profile-container" style={{ minWidth: 420, maxWidth: 700, width: '100%', padding: '3.5rem 3rem 2.5rem 3rem', textAlign: 'center' }}>
						<div className="profile-title">Mi Perfil</div>
						<div className="profile-error">Debes iniciar sesión para ver tu perfil.</div>
					</div>
				</section>
			</main>
		);
	}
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
				const data = await getUserById(userId);
				setForm({
					name: data.name || '',
					last_name: data.last_name || '',
					email: data.email || '',
				});
				setError('');
			} catch (err) {
				setError('No se pudo cargar la información del usuario.');
			}
			setLoading(false);
		}
		fetchUser();
		// eslint-disable-next-line
	}, [userId]);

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
			await updateUser(userId, form);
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
