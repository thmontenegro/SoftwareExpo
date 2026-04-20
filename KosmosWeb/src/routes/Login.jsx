import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { login as loginUser } from '../api/auth';
import '../styles/Login.css';

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
          <input
            className="login-input"
            id="login-password"
            type="password"
            placeholder="••••••••"
            autoComplete="current-password"
            required
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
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
  );
}

export default Login;
