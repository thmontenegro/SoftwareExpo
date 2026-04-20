import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import visibilityIcon from '../assets/icons/visibility.svg';
import visibilityOffIcon from '../assets/icons/visibilityoff.svg';
import { login as loginUser } from '../api/auth';
import '../styles/Login.css';

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      await loginUser(email, password);
      navigate('/dashboard/perfil');
    } catch (err) {
      setError(err?.response?.data?.message || 'Error al iniciar sesión');
    }
  };

  return (
    <div className="login-bg">
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div className="auth-brand" style={{ textAlign: 'center', color: '#ecf0f6', marginBottom: 14 }}>
          <p style={{ margin: '0 0 8px', fontSize: 'clamp(1.05rem, 2.2vw, 1.65rem)', fontWeight: 600 }}>Bienvenido a</p>
          <h1 style={{ margin: 0, fontSize: 'clamp(3.1rem, 9.4vw, 5.3rem)', fontWeight: 700, lineHeight: 0.92, letterSpacing: '0.02em', color: '#edf1f8', textShadow: '5px 0 0 rgba(0, 197, 161, 0.42), 0 10px 28px rgba(0, 3, 118, 0.32)' }}>KOSMOS</h1>
        </div>
        <div className="login-card">
          <div className="login-title">Iniciar sesión</div>
          <form className="login-form" onSubmit={handleSubmit} autoComplete="on">
          <label className="login-label" htmlFor="login-email">Correo electrónico</label>
          <input
            className="login-input"
            id="login-email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
          />

          <label className="login-label" htmlFor="login-password">Contraseña</label>
          <div className="password-wrap">
            <input
              className="login-input password-input"
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              autoComplete="current-password"
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
            <button
              type="button"
              tabIndex={-1}
              aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              onClick={() => setShowPassword((prev) => !prev)}
              className="toggle-pass"
            >
              <img
                src={showPassword ? visibilityOffIcon : visibilityIcon}
                alt={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                style={{ width: 22, height: 22, filter: 'grayscale(1) brightness(0.6)' }}
              />
            </button>
          </div>
          <a href="/recuperar" className="forgot-link">¿Olvidaste tu Contraseña?</a>

          <button type="submit" className="login-btn">Entrar</button>
          {error && <p className="field-error" style={{textAlign: 'center', marginTop: '0.7rem'}}>{error}</p>}
        </form>
        <div className="login-link">
          ¿No tienes cuenta?
          <Link to="/register">Regístrate</Link>
        </div>
      </div>
    </div>
  </div>
  );
}

export default Login;
