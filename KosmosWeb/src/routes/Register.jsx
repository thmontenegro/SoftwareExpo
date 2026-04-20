import { useMemo, useState } from 'react'
import { register as registerUser } from '../api/auth'
import { Link } from 'react-router-dom'
import '../styles/Register.css'
import visibilityIcon from '../assets/icons/visibility.svg'
import visibilityOffIcon from '../assets/icons/visibilityoff.svg'

const initialForm = {
  nombre: '',
  apellido: '',
  correo: '',
  contrasena: '',
  confirmarContrasena: '',
}

function Register() {
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [submitAttempted, setSubmitAttempted] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [success, setSuccess] = useState('')

  const regex = useMemo(
    () => ({
      correo: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
      mayuscula: /[A-Z]/,
      minuscula: /[a-z]/,
      numero: /[0-9]/,
      simbolo: /[^A-Za-z0-9]/,
    }),
    [],
  )

  const hasPasswordInput = form.contrasena.length > 0
  const passwordChecklist = [
    { key: 'mayuscula', label: 'Al menos una letra mayúscula', ok: regex.mayuscula.test(form.contrasena) },
    { key: 'minuscula', label: 'Al menos una letra minúscula', ok: regex.minuscula.test(form.contrasena) },
    { key: 'numero', label: 'Al menos un número', ok: regex.numero.test(form.contrasena) },
    {
      key: 'simbolo',
      label: 'Al menos un símbolo alfanumérico o especial permitido',
      ok: regex.simbolo.test(form.contrasena),
    },
    { key: 'longitud', label: 'Mínimo 8 caracteres', ok: form.contrasena.length >= 8 },
  ]

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    if (success) setSuccess('')
    if (submitAttempted || touched[name]) {
      setErrors(validate({ ...form, [name]: value }))
    }
  }

  const validate = (values = form) => {
    const next = {}

    if (!values.nombre.trim()) next.nombre = 'El nombre es obligatorio.'
    if (!values.apellido.trim()) next.apellido = 'El apellido es obligatorio.'

    if (!values.correo.trim()) {
      next.correo = 'El correo electrónico es obligatorio.'
    } else if (!regex.correo.test(values.correo.trim())) {
      next.correo = 'Ingresa un correo electrónico válido.'
    }

    if (!values.contrasena) {
      next.contrasena = 'La contraseña es obligatoria.'
    } else if (values.contrasena.length < 8) {
      next.contrasena = 'Debe tener mínimo 8 caracteres.'
    } else if (!regex.mayuscula.test(values.contrasena)) {
      next.contrasena = 'Debe incluir al menos una letra mayúscula.'
    } else if (!regex.minuscula.test(values.contrasena)) {
      next.contrasena = 'Debe incluir al menos una letra minúscula.'
    } else if (!regex.numero.test(values.contrasena)) {
      next.contrasena = 'Debe incluir al menos un número.'
    } else if (!regex.simbolo.test(values.contrasena)) {
      next.contrasena = 'Debe incluir al menos un símbolo.'
    }

    if (!values.confirmarContrasena) {
      next.confirmarContrasena = 'Confirma la contraseña.'
    } else if (values.contrasena !== values.confirmarContrasena) {
      next.confirmarContrasena = 'Las contraseñas no coinciden.'
    }
    return next
  }

  const markTouched = (name) => {
    const nextTouched = { ...touched, [name]: true }
    setTouched(nextTouched)
    setErrors(validate(form))
  }

  const getError = (name) => {
    if (!(submitAttempted || touched[name])) return ''
    return errors[name] || ''
  }

  const [apiError, setApiError] = useState('')
  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitAttempted(true)
    setApiError('')
    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    try {
      const userData = {
        name: form.nombre,
        last_name: form.apellido,
        email: form.correo,
        password: form.contrasena,
      }
      await registerUser(userData)
      setSuccess('Cuenta creada correctamente. Ahora puedes iniciar sesión.')
      setForm(initialForm)
      setErrors({})
      setTouched({})
      setSubmitAttempted(false)
      setShowPassword(false)
      setShowConfirmPassword(false)
    } catch (err) {
      // Traducción básica de errores comunes
      let msg = err?.response?.data?.message || 'Error al registrar usuario';
      if (msg.includes('required')) msg = 'Todos los campos son obligatorios.';
      if (msg.toLowerCase().includes('email') && msg.toLowerCase().includes('exists')) msg = 'El correo electrónico ya está registrado.';
      setApiError(msg)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-shell">
        <header className="auth-brand">
          <p>Bienvenido a</p>
          <h1>KOSMOS</h1>
        </header>

        <section className="auth-card register-card" aria-label="Formulario de registro">
          <h2>Crea tu cuenta</h2>

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-row">
              <div className="field-group">
                <label htmlFor="nombre">
                  Nombre <span className="required-asterisk">*</span>
                </label>
                <input
                  id="nombre"
                  type="text"
                  value={form.nombre}
                  onChange={(e) => setField('nombre', e.target.value)}
                  onBlur={() => markTouched('nombre')}
                />
                <p className="field-error">{getError('nombre')}</p>
              </div>
              <div className="field-group">
                <label htmlFor="apellido">
                  Apellido <span className="required-asterisk">*</span>
                </label>
                <input
                  id="apellido"
                  type="text"
                  value={form.apellido}
                  onChange={(e) => setField('apellido', e.target.value)}
                  onBlur={() => markTouched('apellido')}
                />
                <p className="field-error">{getError('apellido')}</p>
              </div>
            </div>

            <div className="form-row">
              <div className="field-group full-span">
                <label htmlFor="correo">
                  Correo Electrónico <span className="required-asterisk">*</span>
                </label>
                <input
                  id="correo"
                  type="email"
                  value={form.correo}
                  onChange={(e) => setField('correo', e.target.value)}
                  onBlur={() => markTouched('correo')}
                />
                <p className="field-error">{getError('correo')}</p>
              </div>
            </div>

            <div className="form-row">
              <div className="field-group">
                <label htmlFor="contrasena">
                  Contraseña <span className="required-asterisk">*</span>
                </label>
                <div className="password-wrap">
                  <input
                    id="contrasena"
                    type={showPassword ? 'text' : 'password'}
                    value={form.contrasena}
                    onChange={(e) => setField('contrasena', e.target.value)}
                    onBlur={() => markTouched('contrasena')}
                  />
                  <button
                    type="button"
                    className="toggle-pass"
                    tabIndex={0}
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    <img
                      src={showPassword ? visibilityOffIcon : visibilityIcon}
                      alt={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                      style={{ width: 22, height: 22, filter: 'grayscale(1) brightness(0.6)' }}
                    />
                  </button>
                </div>
                <p className="field-error">{getError('contrasena')}</p>
              </div>
              <div className="field-group">
                <label htmlFor="confirmar-contrasena">
                  Confirmar Contraseña <span className="required-asterisk">*</span>
                </label>
                <div className="password-wrap">
                  <input
                    id="confirmar-contrasena"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={form.confirmarContrasena}
                    onChange={(e) => setField('confirmarContrasena', e.target.value)}
                    onBlur={() => markTouched('confirmarContrasena')}
                  />
                  <button
                    type="button"
                    className="toggle-pass"
                    tabIndex={0}
                    aria-label={showConfirmPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                  >
                    <img
                      src={showConfirmPassword ? visibilityOffIcon : visibilityIcon}
                      alt={showConfirmPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                      style={{ width: 22, height: 22, filter: 'grayscale(1) brightness(0.6)' }}
                    />
                  </button>
                </div>
                <p className="field-error">{getError('confirmarContrasena')}</p>
              </div>
            </div>

            <aside className="password-rules full-span">
              <p>Normas de contraseña:</p>
              <ul>
                {passwordChecklist.map((rule) => {
                  const stateClass = !hasPasswordInput ? 'is-neutral' : rule.ok ? 'is-ok' : 'is-pending'
                  const indicator = !hasPasswordInput ? '•' : rule.ok ? '✓' : '○'

                  return (
                    <li key={rule.key} className={`password-rule-item ${stateClass}`}>
                      <span className="rule-indicator" aria-hidden="true">
                        {indicator}
                      </span>
                      <span>{rule.label}</span>
                    </li>
                  )
                })}
              </ul>
            </aside>

            <p className={`success-message full-span ${success ? 'is-visible' : ''}`}>{success}</p>
            {apiError && <p className="field-error full-span" style={{textAlign: 'center'}}>{apiError}</p>}

            <div className="full-span actions-row">
              <button className="auth-button" type="submit">
                Registrarme
              </button>
            </div>
          </form>

          <p className="auth-link-row auth-link-blue">
            ¿Ya tienes una Cuenta? <Link to="/login">Inicia Sesión</Link>
          </p>
        </section>
      </section>
    </main>
  )
}

export default Register
