import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../styles/Login.css'

function Recuperar() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = (e) => {
    e.preventDefault()
    setSent(true)
    // Aquí iría la lógica para enviar el correo
  }

  return (
    <div className="login-bg">
      <div className="login-card" style={{ minHeight: 400, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div className="login-title">Recuperar cuenta</div>
        <form className="login-form" onSubmit={handleSubmit} autoComplete="on" style={{ marginBottom: '1rem' }}>
          <label className="login-label" htmlFor="recuperar-email">Correo electrónico</label>
          <input
            className="login-input"
            id="recuperar-email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
            disabled={sent}
          />
          <button type="submit" className="login-btn" disabled={sent}>Enviar código</button>
        </form>
        <button
          className="volver-btn"
          type="button"
          onClick={() => navigate('/')}
        >
          Volver al Inicio
        </button>
        <div style={{ minHeight: 48, marginTop: '1rem', color: '#000c78', textAlign: 'center', fontWeight: 500, transition: 'min-height 0.3s' }}>
          {sent && (
            <>Se ha enviado un código a tu correo. Sigue los pasos en tu correo para recuperar tu cuenta.</>
          )}
        </div>
      </div>
    </div>
  )
}

export default Recuperar
