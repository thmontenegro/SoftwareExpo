import Navbar from '../components/Navbar';
import { useState, useEffect } from 'react';
import '../styles/Profile.css';
import { getProfile, updateUser } from '../api/users';
import { logout } from '../api/auth';
import logoutIcon from '../assets/icons/logout.svg';
import { useNavigate } from 'react-router-dom';

function Profile() {
	const navigate = useNavigate();
	const [form, setForm] = useState({
		name: '',
		last_name: '',
		email: '',
	});
	const [originalForm, setOriginalForm] = useState({
		name: '',
		last_name: '',
		email: '',
	});
	const [businesses, setBusinesses] = useState([]);
	const [loading, setLoading] = useState(true);
	const [success, setSuccess] = useState('');
	const [error, setError] = useState('');

	useEffect(() => {
		async function fetchUser() {
			setLoading(true);
			try {
				const response = await getProfile();
				let user = response;
				if ('success' in response || 'message' in response) {
					user = Object.values(response).find(
						v => v && typeof v === 'object' && 'email' in v && 'name' in v
					) || response;
				}
				const userForm = {
					name: user.name || '',
					last_name: user.last_name || '',
					email: user.email || '',
				};
				setForm(userForm);
				setOriginalForm(userForm);
				// Negocios: buscar en user.businesses, user.negocios, o user.business_list
				const biz = user.businesses || user.negocios || user.business_list || [];
				setBusinesses(Array.isArray(biz) ? biz : []);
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

	const isFormChanged = () => {
		return (
			form.name !== originalForm.name ||
			form.last_name !== originalForm.last_name ||
			form.email !== originalForm.email
		);
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		setSuccess('');
		setError('');
		if (!isFormChanged()) {
			setSuccess('No hay nada que actualizar');
			return;
		}
		try {
			await updateUser('profile', form);
			setSuccess('Perfil actualizado correctamente.');
			setOriginalForm(form);
		} catch (err) {
			setError('No se pudo actualizar el perfil.');
		}
	};

		return (
		<main className="profile-bg">
			<Navbar />
			<section className="profile-main-section">
				<div className="profile-container">
					  <div className="profile-title">Mi Perfil</div>
						{loading ? (
							<div className="profile-loading">Cargando...</div>
						) : (
							<form className="profile-form" onSubmit={handleSubmit} autoComplete="on">
								<div className="profile-row-labels">
									<label className="profile-label" htmlFor="profile-name">Nombre</label>
									<label className="profile-label" htmlFor="profile-lastname">Apellido</label>
								</div>
								<div className="profile-row-inputs">
									<input
										className="profile-input"
										id="profile-name"
										name="name"
										type="text"
										value={form.name}
										onChange={handleChange}
										required
									/>
									<input
										className="profile-input"
										id="profile-lastname"
										name="last_name"
										type="text"
										value={form.last_name}
										onChange={handleChange}
										required
									/>
								</div>
								<div className="profile-email-block">
									<label className="profile-label" htmlFor="profile-email">Correo Electrónico</label>
									<input
										className="profile-input"
										id="profile-email"
										name="email"
										type="email"
										value={form.email}
										onChange={handleChange}
										required
									/>
								</div>
								<button className="profile-btn" type="submit">Guardar cambios</button>
								{success && <div className="profile-success">{success}</div>}
								{error && <div className="profile-error">{error}</div>}
							</form>
						)}
						<hr className="profile-divider" />
						<div className="profile-subtitle">Negocios</div>
						<div className="profile-business-block">
							<label className="profile-label" htmlFor="profile-businesses">Mis Negocios</label>
							{businesses.length > 0 ? (
								<select
									id="profile-businesses"
									className="profile-input profile-business-select"
									multiple
									value={businesses.map(b => b.id || b._id || b.business_id || b.name)}
									readOnly
								>
									{businesses.map((b, idx) => (
										<option key={b.id || b._id || b.business_id || idx} value={b.id || b._id || b.business_id || b.name}>
											{b.name || b.nombre || b.business_name || 'Negocio'}
										</option>
									))}
								</select>
							) : (
								<div className="profile-no-business">No tienes negocios registrados aún</div>
							)}
						</div>
						{/* Logout icon at the bottom */}
						<div className="profile-logout-row">
							<button
								type="button"
								className="profile-logout-btn"
								title="Cerrar sesión"
								onClick={() => {
									logout();
									navigate('/');
								}}
							>
								<img src={logoutIcon} alt="Cerrar sesión" className="profile-logout-icon" />
							</button>
						</div>
					</div>
				</section>
			</main>
	);
}

export default Profile;
