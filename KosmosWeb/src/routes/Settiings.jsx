import { useCallback, useEffect, useMemo, useState } from 'react';
import Navbar from '../components/Navbar';
import addIcon from '../assets/icons/add.svg';
import closeIcon from '../assets/icons/close.svg';
import {
  createEmployee,
  getEmployeesByBusiness,
  getMyBusinesses,
} from '../api/users';
import '../styles/Settings.css';

const normalizeEmployees = (raw) => {
  const rows = Array.isArray(raw) ? raw : [];
  return rows.map((item, idx) => ({
    user_id: String(item.user_id || item.id || item._id || `emp-${idx}`),
    name: item.employee_name || item.name || 'Sin nombre',
    email: item.email || 'Sin correo',
    status: String(item.status || 'ACTIVE').toUpperCase(),
    created_at: item.created_at || '',
  }));
};

const getBusinessId = (business) => String(business?.business_id || business?.id || business?._id || '');

function Settings() {
  const [businesses, setBusinesses] = useState([]);
  const [isLoadingBusinesses, setIsLoadingBusinesses] = useState(true);
  const [businessesError, setBusinessesError] = useState('');

  const [employeesByBusiness, setEmployeesByBusiness] = useState({});

  const [showAddEmployeeModal, setShowAddEmployeeModal] = useState(false);
  const [targetBusinessId, setTargetBusinessId] = useState('');
  const [isSubmittingEmployee, setIsSubmittingEmployee] = useState(false);
  const [employeeSubmitError, setEmployeeSubmitError] = useState('');
  const [employeeSubmitSuccess, setEmployeeSubmitSuccess] = useState('');
  const [newEmployeeForm, setNewEmployeeForm] = useState({
    email: '',
    password: '',
  });

  const fetchEmployeesForBusiness = useCallback(async (businessId) => {
    if (!businessId) return;

    setEmployeesByBusiness((prev) => ({
      ...prev,
      [businessId]: {
        data: prev[businessId]?.data || [],
        loading: true,
        error: '',
      },
    }));

    try {
      const raw = await getEmployeesByBusiness(businessId);
      setEmployeesByBusiness((prev) => ({
        ...prev,
        [businessId]: {
          data: normalizeEmployees(raw),
          loading: false,
          error: '',
        },
      }));
    } catch (err) {
      const backendMessage = err?.response?.data?.message;
      setEmployeesByBusiness((prev) => ({
        ...prev,
        [businessId]: {
          data: [],
          loading: false,
          error: backendMessage || 'No se pudieron cargar los empleados de este negocio.',
        },
      }));
    }
  }, []);

  const loadBusinessesAndEmployees = useCallback(async () => {
    setIsLoadingBusinesses(true);
    setBusinessesError('');

    try {
      const businessesRaw = await getMyBusinesses();
      const list = Array.isArray(businessesRaw) ? businessesRaw : [];
      setBusinesses(list);

      if (!list.length) {
        setBusinessesError('No hay negocios disponibles para gestionar empleados.');
        setEmployeesByBusiness({});
        return;
      }

      await Promise.all(list.map((business) => fetchEmployeesForBusiness(getBusinessId(business))));
    } catch (err) {
      const backendMessage = err?.response?.data?.message;
      let fallbackBusiness = null;
      let fallbackBusinessId = '';
      try {
        const activeRaw = localStorage.getItem('activeBusiness');
        fallbackBusiness = activeRaw ? JSON.parse(activeRaw) : null;
        fallbackBusinessId = String(localStorage.getItem('activeBusinessId') || '');
      } catch (e) {
        fallbackBusiness = null;
        fallbackBusinessId = String(localStorage.getItem('activeBusinessId') || '');
      }

      const fallbackId = getBusinessId(fallbackBusiness) || fallbackBusinessId;
      if (fallbackId) {
        const normalizedFallbackBusiness = fallbackBusiness && getBusinessId(fallbackBusiness)
          ? fallbackBusiness
          : {
              business_id: fallbackId,
              business_name: 'Negocio activo',
            };

        setBusinesses([normalizedFallbackBusiness]);
        setBusinessesError('');
        await fetchEmployeesForBusiness(fallbackId);
      } else {
        setBusinesses([]);
        setEmployeesByBusiness({});
        setBusinessesError(backendMessage || 'No se pudo cargar la lista de negocios.');
      }
    } finally {
      setIsLoadingBusinesses(false);
    }
  }, [fetchEmployeesForBusiness]);

  useEffect(() => {
    loadBusinessesAndEmployees();
  }, [loadBusinessesAndEmployees]);

  const openAddEmployeeModal = (businessId) => {
    setTargetBusinessId(String(businessId || ''));
    setEmployeeSubmitError('');
    setEmployeeSubmitSuccess('');
    setNewEmployeeForm({ email: '', password: '' });
    setShowAddEmployeeModal(true);
  };

  const closeAddEmployeeModal = () => {
    setShowAddEmployeeModal(false);
    setTargetBusinessId('');
    setIsSubmittingEmployee(false);
    setEmployeeSubmitError('');
    setEmployeeSubmitSuccess('');
  };

  const handleCreateEmployee = async (event) => {
    event.preventDefault();

    if (!targetBusinessId) {
      setEmployeeSubmitError('Debes seleccionar un negocio para agregar el empleado.');
      return;
    }

    const email = newEmployeeForm.email.trim();
    const password = newEmployeeForm.password;

    if (!email || !password) {
      setEmployeeSubmitError('Completa correo electronico y contrasena.');
      return;
    }

    if (!email.includes('@')) {
      setEmployeeSubmitError('El correo electronico debe tener un formato valido.');
      return;
    }

    const localPart = email.split('@')[0] || 'empleado';
    const parts = localPart
      .replace(/[^a-zA-Z0-9._-]/g, ' ')
      .split(/[._\s-]+/)
      .filter(Boolean);

    const payload = {
      name: parts[0] || 'Empleado',
      last_name: parts.slice(1).join(' ') || 'Kosmos',
      email,
      password,
    };

    setIsSubmittingEmployee(true);
    setEmployeeSubmitError('');
    setEmployeeSubmitSuccess('');

    try {
      await createEmployee(payload, targetBusinessId);
      setEmployeeSubmitSuccess('Empleado agregado correctamente al negocio.');
      await fetchEmployeesForBusiness(targetBusinessId);
      setTimeout(() => {
        closeAddEmployeeModal();
      }, 550);
    } catch (err) {
      const backendMessage = err?.response?.data?.message;
      setEmployeeSubmitError(backendMessage || 'No se pudo agregar el empleado al negocio.');
    } finally {
      setIsSubmittingEmployee(false);
    }
  };

  const selectedBusinessForModal = useMemo(
    () => businesses.find((business) => getBusinessId(business) === targetBusinessId) || null,
    [businesses, targetBusinessId],
  );

  return (
    <main className="settings-page">
      <Navbar />
      <section className="settings-content">
        <header className="settings-header">
          <h1>Configuracion</h1>
        </header>

        {isLoadingBusinesses ? (
          <section className="settings-feedback-panel">
            <p>Cargando negocios y empleados...</p>
          </section>
        ) : businessesError ? (
          <section className="settings-feedback-panel settings-feedback-error">
            <p>{businessesError}</p>
          </section>
        ) : (
          <section className="settings-business-grid">
            {businesses.map((business) => {
              const businessId = getBusinessId(business);
              const employeesState = employeesByBusiness[businessId] || { data: [], loading: false, error: '' };
              const employees = employeesState.data || [];
              const activeEmployees = employees.filter((employee) => employee.status === 'ACTIVE').length;

              return (
                <article key={businessId} className="settings-business-card">
                  <header className="settings-business-head">
                    <div>
                      <h2>{business.business_name || 'Negocio sin nombre'}</h2>
                      <p>{businessId ? `ID: ${businessId}` : 'ID no disponible'}</p>
                    </div>
                    <button
                      type="button"
                      className="settings-primary-btn"
                      onClick={() => openAddEmployeeModal(businessId)}
                    >
                      <img src={addIcon} alt="add" className="settings-add-icon" />
                      <span>Anadir empleado</span>
                    </button>
                  </header>

                  <div className="settings-business-stats">
                    <span>Total: {employees.length}</span>
                    <span>Activos: {activeEmployees}</span>
                  </div>

                  <div className="settings-table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Nombre</th>
                          <th>Correo</th>
                          <th>Estado</th>
                          <th>Registro</th>
                        </tr>
                      </thead>
                      <tbody>
                        {employeesState.loading ? (
                          <tr><td colSpan="4" className="settings-table-state">Cargando empleados...</td></tr>
                        ) : employeesState.error ? (
                          <tr><td colSpan="4" className="settings-table-state settings-table-state-error">{employeesState.error}</td></tr>
                        ) : employees.length === 0 ? (
                          <tr><td colSpan="4" className="settings-table-state">Este negocio no tiene empleados registrados.</td></tr>
                        ) : (
                          employees.map((employee) => (
                            <tr key={employee.user_id}>
                              <td>{employee.name}</td>
                              <td>{employee.email}</td>
                              <td>
                                <span className={`settings-status ${employee.status === 'ACTIVE' ? 'activo' : 'inactivo'}`}>
                                  {employee.status === 'ACTIVE' ? 'Activo' : 'Inactivo'}
                                </span>
                              </td>
                              <td>{employee.created_at ? String(employee.created_at).slice(0, 10) : 'N/D'}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </article>
              );
            })}
          </section>
        )}

        {showAddEmployeeModal && (
          <div className="settings-modal-overlay" onMouseDown={closeAddEmployeeModal}>
            <div className="settings-modal" onMouseDown={(e) => e.stopPropagation()}>
              <button type="button" className="settings-modal-close" onClick={closeAddEmployeeModal} aria-label="Cerrar">
                <img src={closeIcon} alt="close" width="18" height="18" />
              </button>
              <h3>Agregar empleado</h3>
              <p className="settings-modal-business-name">
                {selectedBusinessForModal?.business_name || 'Negocio seleccionado'}
              </p>
              <form onSubmit={handleCreateEmployee}>
                <input
                  type="email"
                  placeholder="Correo electronico"
                  value={newEmployeeForm.email}
                  onChange={(e) => setNewEmployeeForm((prev) => ({ ...prev, email: e.target.value }))}
                  disabled={isSubmittingEmployee}
                  required
                />
                <input
                  type="password"
                  placeholder="Contrasena"
                  value={newEmployeeForm.password}
                  onChange={(e) => setNewEmployeeForm((prev) => ({ ...prev, password: e.target.value }))}
                  disabled={isSubmittingEmployee}
                  required
                />
                {employeeSubmitError && <small className="settings-submit-error">{employeeSubmitError}</small>}
                {employeeSubmitSuccess && <small className="settings-submit-success">{employeeSubmitSuccess}</small>}
                <div className="settings-modal-actions">
                  <button type="button" className="settings-btn-cancel" onClick={closeAddEmployeeModal} disabled={isSubmittingEmployee}>
                    Cancelar
                  </button>
                  <button type="submit" className="settings-btn-submit" disabled={isSubmittingEmployee}>
                    {isSubmittingEmployee ? 'Guardando...' : 'Anadir empleado'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

export default Settings;
