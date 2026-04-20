import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import PhoneInput, { isValidPhoneNumber } from 'react-phone-number-input'
import 'react-phone-number-input/style.css'
import '../styles/Register.css'

const initialForm = {
  primerNombre: '',
  segundoNombre: '',
  primerApellido: '',
  segundoApellido: '',
  usuario: '',
  edad: '',
  correo: '',
  telefono: '',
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
      usuario: /^[A-Za-z0-9._]+$/,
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

    if (!values.primerNombre.trim()) next.primerNombre = 'El primer nombre es obligatorio.'
    if (!values.primerApellido.trim()) next.primerApellido = 'El primer apellido es obligatorio.'

    if (!values.usuario.trim()) {
      next.usuario = 'El usuario es obligatorio.'
    } else if (/\s/.test(values.usuario)) {
      next.usuario = 'El usuario no puede tener espacios.'
    } else if (!regex.usuario.test(values.usuario)) {
      next.usuario = 'Solo se permiten letras, números, guion bajo (_) y punto (.).'
    }

    if (!values.edad.trim()) {
      next.edad = 'La edad es obligatoria.'
    } else if (!/^\d+$/.test(values.edad.trim())) {
      next.edad = 'La edad debe ser un número entero.'
    } else if (Number(values.edad) < 18) {
      next.edad = 'Debes tener al menos 18 años.'
    }

    if (!values.correo.trim()) {
      next.correo = 'El correo electrónico es obligatorio.'
    } else if (!regex.correo.test(values.correo.trim())) {
      next.correo = 'Ingresa un correo electrónico válido.'
    }

    if (!values.telefono) {
      next.telefono = 'El número de teléfono es obligatorio.'
    } else if (!isValidPhoneNumber(values.telefono)) {
      next.telefono = 'Ingresa un número de teléfono válido.'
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

  const handleSubmit = (event) => {
    event.preventDefault()
    setSubmitAttempted(true)
    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSuccess('Cuenta creada correctamente. Ahora puedes iniciar sesión.')
    setForm(initialForm)
    setErrors({})
    setTouched({})
    setSubmitAttempted(false)
    setShowPassword(false)
    setShowConfirmPassword(false)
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
                <label htmlFor="primer-nombre">Primer Nombre *</label>
                <input
                  id="primer-nombre"
                  type="text"
                  value={form.primerNombre}
                  onChange={(e) => setField('primerNombre', e.target.value)}
                  onBlur={() => markTouched('primerNombre')}
                />
                <p className="field-error">{getError('primerNombre')}</p>
              </div>

              <div className="field-group">
                <label htmlFor="segundo-nombre">Segundo Nombre (Opcional)</label>
                <input
                  id="segundo-nombre"
                  type="text"
                  value={form.segundoNombre}
                  onChange={(e) => setField('segundoNombre', e.target.value)}
                  onBlur={() => markTouched('segundoNombre')}
                />
                <p className="field-error">{getError('segundoNombre')}</p>
              </div>
            </div>

            <div className="form-row">
              <div className="field-group">
                <label htmlFor="primer-apellido">Primer Apellido *</label>
                <input
                  id="primer-apellido"
                  type="text"
                  value={form.primerApellido}
                  onChange={(e) => setField('primerApellido', e.target.value)}
                  onBlur={() => markTouched('primerApellido')}
                />
                <p className="field-error">{getError('primerApellido')}</p>
              </div>

              <div className="field-group">
                <label htmlFor="segundo-apellido">Segundo Apellido (Opcional)</label>
                <input
                  id="segundo-apellido"
                  type="text"
                  value={form.segundoApellido}
                  onChange={(e) => setField('segundoApellido', e.target.value)}
                  onBlur={() => markTouched('segundoApellido')}
                />
                <p className="field-error">{getError('segundoApellido')}</p>
              </div>
            </div>

            <div className="form-row">
              <div className="field-group">
                <label htmlFor="usuario">Usuario *</label>
                <small className="helper-text">
                  Sin espacios ni símbolos no alfanuméricos, solo guion bajo o punto
                </small>
                <input
                  id="usuario"
                  type="text"
                  value={form.usuario}
                  onChange={(e) => setField('usuario', e.target.value)}
                  onBlur={() => markTouched('usuario')}
                />
                <p className="field-error">{getError('usuario')}</p>
              </div>

              <div className="field-group age-field">
                <label htmlFor="edad">Edad</label>
                <small className="helper-text">El usuario debe ser mayor de 18 años para acceder.</small>
                <input
                  id="edad"
                  type="number"
                  min="18"
                  value={form.edad}
                  onChange={(e) => setField('edad', e.target.value)}
                  onBlur={() => markTouched('edad')}
                />
                <p className="field-error">{getError('edad')}</p>
              </div>
            </div>

            <div className="form-row">
              <div className="field-group">
                <label htmlFor="correo">Correo Electrónico *</label>
                <input
                  id="correo"
                  type="email"
                  value={form.correo}
                  onChange={(e) => setField('correo', e.target.value)}
                  onBlur={() => markTouched('correo')}
                />
                <p className="field-error">{getError('correo')}</p>
              </div>

              <div className="field-group">
                <label htmlFor="telefono">Número de Teléfono *</label>
                <small className="helper-text">Selecciona el código de país</small>
                <PhoneInput
                  id="telefono"
                  className="phone-wrap"
                  international
                  countryCallingCodeEditable={false}
                  defaultCountry="NI"
                  value={form.telefono || ''}
                  onChange={(value) => setField('telefono', value || '')}
                  onBlur={() => markTouched('telefono')}
                />
                <p className="field-error">{getError('telefono')}</p>
              </div>
            </div>

            <div className="form-row">
              <div className="field-group">
                <label htmlFor="contrasena">Contraseña *</label>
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
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? 'Ocultar' : 'Mostrar'}
                  </button>
                </div>
                <p className="field-error">{getError('contrasena')}</p>
              </div>

              <div className="field-group">
                <label htmlFor="confirmar-contrasena">Confirmar Contraseña *</label>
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
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                  >
                    {showConfirmPassword ? 'Ocultar' : 'Mostrar'}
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

            <div className="full-span actions-row">
              <button className="auth-button" type="submit">
                Registrarme
              </button>
            </div>
          </form>

          <p className="auth-link-row">
            Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
          </p>
        </section>
      </section>
    </main>
  )
}

export default Register
