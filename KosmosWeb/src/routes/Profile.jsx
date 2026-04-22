// Utilidad para filtrar negocios activos
function filtrarActivos(arr) {
	return Array.isArray(arr)
		? arr.filter(b => {
				if (b.status) {
					return (
						b.status.toLowerCase() === 'activo' ||
						b.status.toUpperCase() === 'ACTIVE'
					);
				}
				if (b.estado) {
					return b.estado.toLowerCase() === 'activo';
				}
				if (typeof b.active === 'boolean') return b.active;
				if (typeof b.activo === 'boolean') return b.activo;
				return true;
			})
		: [];
}
// Valida RUC según tipos permitidos por la DGI
// Acepta 14 caracteres en total y rechaza los que inician con cuatro ceros
const validateRUC = (raw) => {
	if (!raw) return false;
	const ruc = String(raw).trim().toUpperCase();
	if (ruc.length !== 14) return false;
	if (ruc.startsWith('0000')) return false; // rechazados según regla
	// Patrones admitidos (según ejemplos proporcionados):
	// - 14 dígitos (posible variante)
	// - 13 dígitos + letra al final (ej: 0013007660022M)
	// - letra inicial N/R/E/J seguida de 13 dígitos (ej: N0000000000019, R123...)
	const patterns = [
		/^[0-9]{14}$/,    // 14 dígitos
		/^[0-9]{13}[A-Z]$/, // 13 dígitos + letra
		/^[NREJ][0-9]{13}$/i // inicial N|R|E|J + 13 dígitos
	];
	return patterns.some((re) => re.test(ruc));
};
import Navbar from '../components/Navbar';
import { useState, useEffect } from 'react';
import '../styles/Profile.css';
import { getProfile, updateUser, createBusiness, getMyBusinesses, updateBusinessName, deleteBusiness } from '../api/users';
import editIcon from '../assets/icons/edit.svg';
import deleteIcon from '../assets/icons/delete.svg';
import { logout } from '../api/auth';
import logoutIcon from '../assets/icons/logout.svg';
import addIcon from '../assets/icons/add.svg';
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
	const [showAddBusiness, setShowAddBusiness] = useState(false);
	const [addBusinessForm, setAddBusinessForm] = useState({ ruc: '', businessName: '' });
	const [addBusinessError, setAddBusinessError] = useState('');
	const [addBusinessSuccess, setAddBusinessSuccess] = useState('');
	const [editBusinessId, setEditBusinessId] = useState(null);
	const [editBusinessName, setEditBusinessName] = useState('');
	const [editBusinessError, setEditBusinessError] = useState('');
	const [showDeleteBusinessId, setShowDeleteBusinessId] = useState(null);
		useEffect(() => {
			const fetchUser = async () => {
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
					setError('');
				} catch (err) {
					setError('No se pudo cargar la información del usuario.');
				}
				try {
					const myBiz = await getMyBusinesses();
					console.log('[DEBUG] Negocios recibidos:', myBiz);
					// Filtrar solo negocios activos
					setBusinesses(filtrarActivos(myBiz));
				} catch (err) {
					console.log('[DEBUG] Error al obtener negocios:', err);
					setBusinesses([]);
				}
				setLoading(false);
			};
			fetchUser();
			// eslint-disable-next-line
		}, [navigate]);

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
						<hr className="profile-divider" />
						<div className="profile-subtitle-row">
							<div className="profile-subtitle">Negocios</div>
							<button
								type="button"
								className="profile-add-business-btn"
								title="Agregar negocio"
								onClick={() => setShowAddBusiness(true)}
							>
								<img src={addIcon} alt="Agregar negocio" className="profile-add-business-icon" />
							</button>
						</div>
						<div className="profile-business-block">
							<label className="profile-label">Mis Negocios</label>
							{loading ? (
								<div className="profile-loading">Cargando...</div>
							) : businesses.length > 0 ? (
								<div className="profile-business-list">
									{businesses.map((b, idx) => {
										const businessId = b.business_id || b.id || b._id || idx;
										const businessName = b.business_name || b.name || b.nombre || '-';
										return (
											<div className="profile-business-row" key={businessId}>
												<span className="profile-business-name">{businessName}</span>
												<button
													className="profile-business-action-btn"
													title="Editar nombre"
													onClick={() => {
														setEditBusinessId(businessId);
														setEditBusinessName(businessName);
														setEditBusinessError('');
													}}
												>
													<img src={editIcon} alt="Editar" className="profile-business-icon" />
												</button>
												<button
													className="profile-business-action-btn"
													title="Eliminar negocio"
													onClick={() => setShowDeleteBusinessId(businessId)}
												>
													<img src={deleteIcon} alt="Eliminar" className="profile-business-icon" />
												</button>
											</div>
										);
									})}
								</div>
							) : (
								<div className="profile-no-business">No tienes negocios registrados aún</div>
							)}
						</div>

						{/* Popup para editar nombre del negocio */}
						{editBusinessId !== null && (
							<div className="profile-popup-overlay" onClick={() => setEditBusinessId(null)}>
								<div className="profile-popup" onClick={e => e.stopPropagation()}>
									<div className="profile-popup-title">Editar Nombre del Negocio</div>
									<form
										className="profile-popup-form"
										onSubmit={async e => {
											e.preventDefault();
											setEditBusinessError('');
											if (!editBusinessName.trim()) {
												setEditBusinessError('El nombre no puede estar vacío.');
												return;
											}
											try {
												await updateBusinessName(editBusinessId, editBusinessName.trim());
												// Recargar negocios
																								try {
																										const myBiz = await getMyBusinesses();
																										const activos = Array.isArray(myBiz)
																											? myBiz.filter(b => {
																													if (b.status) {
																														return (
																															b.status.toLowerCase() === 'activo' ||
																															b.status.toUpperCase() === 'ACTIVE'
																														);
																													}
																													if (b.estado) {
																														return b.estado.toLowerCase() === 'activo';
																													}
																													if (typeof b.active === 'boolean') return b.active;
																													if (typeof b.activo === 'boolean') return b.activo;
																													return true;
																												})
																											: [];
																										setBusinesses(activos);
																								} catch {}
												setEditBusinessId(null);
											} catch (err) {
												setEditBusinessError(err?.response?.data?.message || 'Error al actualizar el nombre.');
											}
										}}
										autoComplete="off"
									>
										<label className="profile-label" htmlFor="edit-business-name">Nombre del Negocio</label>
										<input
											className="profile-input"
											id="edit-business-name"
											name="editBusinessName"
											type="text"
											value={editBusinessName}
											onChange={e => setEditBusinessName(e.target.value)}
											required
										/>
										{editBusinessError && <div className="profile-error">{editBusinessError}</div>}
										<div className="profile-popup-actions">
											<button type="button" className="profile-btn profile-popup-cancel" onClick={() => setEditBusinessId(null)}>Cancelar</button>
											<button type="submit" className="profile-btn">Guardar</button>
										</div>
									</form>
								</div>
							</div>
						)}

						{/* Popup para eliminar negocio */}
						{showDeleteBusinessId !== null && (
							<div className="profile-popup-overlay" onClick={() => setShowDeleteBusinessId(null)}>
								<div className="profile-popup" onClick={e => e.stopPropagation()}>
									<div className="profile-popup-title">¿Eliminar negocio?</div>
									<div className="profile-popup-message">
										¿Estás seguro de querer eliminar este negocio? <br />
										<b>Recuerda que al ser eliminado no podrás seguir dando seguimiento a los datos de tu negocio desde Kosmos.</b>
									</div>
									<div className="profile-popup-actions">
										<button type="button" className="profile-btn profile-popup-cancel" onClick={() => setShowDeleteBusinessId(null)}>Cancelar</button>
										<button type="button" className="profile-btn profile-popup-delete" onClick={async () => {
											try {
												await deleteBusiness(showDeleteBusinessId);
												// Recargar negocios
																								try {
																										const myBiz = await getMyBusinesses();
																										const activos = Array.isArray(myBiz)
																											? myBiz.filter(b => {
																													if (b.status) {
																														return (
																															b.status.toLowerCase() === 'activo' ||
																															b.status.toUpperCase() === 'ACTIVE'
																														);
																													}
																													if (b.estado) {
																														return b.estado.toLowerCase() === 'activo';
																													}
																													if (typeof b.active === 'boolean') return b.active;
																													if (typeof b.activo === 'boolean') return b.activo;
																													return true;
																												})
																											: [];
																										setBusinesses(activos);
																								} catch {}
											} catch (err) {
												alert(err?.response?.data?.message || 'Error al eliminar el negocio.');
											}
											setShowDeleteBusinessId(null);
										}}>Eliminar</button>
									</div>
								</div>
							</div>
						)}
						{/* Popup para agregar negocio */}
						{showAddBusiness && (
							<div className="profile-popup-overlay" onClick={() => {
								setShowAddBusiness(false);
								setAddBusinessError('');
								setAddBusinessSuccess('');
							}}>
								<div className="profile-popup" onClick={e => e.stopPropagation()}>
									<div className="profile-popup-title">Agregar Negocio</div>
									<form
										className="profile-popup-form"
										onSubmit={async e => {
											e.preventDefault();
											setAddBusinessError('');
											setAddBusinessSuccess('');
											const ruc = addBusinessForm.ruc.trim();
											const business_name = addBusinessForm.businessName.trim();
											if (!ruc || !business_name) {
												setAddBusinessError('Completa ambos campos.');
												return;
											}
											if (!validateRUC(ruc)) {
												setAddBusinessError('RUC inválido. Debe tener 14 caracteres y ajustarse a los tipos aceptados (N/R/E/J + 13 dígitos, 13 dígitos + letra, o 14 dígitos). No puede iniciar con "0000".');
												return;
											}
											try {
												const response = await createBusiness({ ruc, business_name });
												// Axios response: negocio creado puede estar en response.data o response.data.data
												const newBiz = response?.data?.data || response?.data || response;
												setAddBusinessSuccess('Negocio registrado correctamente.');
												setAddBusinessForm({ ruc: '', businessName: '' });
												setBusinesses(prev => [
													...prev,
													newBiz && typeof newBiz === 'object' ? newBiz : { ruc, business_name, status: 'activo' }
												]);
												setShowAddBusiness(false);
											} catch (err) {
												setAddBusinessError(err?.response?.data?.message || 'Error al registrar negocio.');
											}
										}}
										autoComplete="off"
									>
										<label className="profile-label" htmlFor="popup-ruc">Número RUC</label>
										<input
											className="profile-input"
											id="popup-ruc"
											name="ruc"
											type="text"
											maxLength={14}
											value={addBusinessForm.ruc}
											onChange={e => {
												const v = e.target.value.toUpperCase();
												// permitir solo caracteres alfanuméricos hasta 14
												if (/^[A-Z0-9]{0,14}$/.test(v)) setAddBusinessForm(f => ({ ...f, ruc: v }));
												setAddBusinessError('');
												setAddBusinessSuccess('');
											}}
											required
										/>
										<label className="profile-label" htmlFor="popup-business-name">Nombre del Negocio</label>
										<input
											className="profile-input"
											id="popup-business-name"
											name="businessName"
											type="text"
											value={addBusinessForm.businessName}
											onChange={e => {
												setAddBusinessForm(f => ({ ...f, businessName: e.target.value }));
												setAddBusinessError('');
												setAddBusinessSuccess('');
											}}
											required
										/>
										{addBusinessError && <div className="profile-error" style={{ marginTop: 0 }}>{addBusinessError}</div>}
										{addBusinessSuccess && <div className="profile-success" style={{ marginTop: 0 }}>{addBusinessSuccess}</div>}
										<div className="profile-popup-actions">
											<button type="button" className="profile-btn profile-popup-cancel" onClick={() => {
												setShowAddBusiness(false);
												setAddBusinessError('');
												setAddBusinessSuccess('');
											}}>Cancelar</button>
											<button type="submit" className="profile-btn">Registrar</button>
										</div>
									</form>
								</div>
							</div>
						)}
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
