import { Link, useNavigate } from 'react-router-dom';
import '../styles/Login.css';

function Login() {
  const navigate = useNavigate();

  const handleSubmit = (event) => {
    event.preventDefault();
    navigate('/dashboard/inicio');
  };

  return (
    <div className="login-bg">
      <div className="login-card">
        <div className="login-title">Iniciar sesión</div>
        <form className="login-form" onSubmit={handleSubmit} autoComplete="on">
          <label className="login-label" htmlFor="login-email">Correo electrónico</label>
          <input className="login-input" id="login-email" type="email" placeholder="you@example.com" autoComplete="email" required />

          <label className="login-label" htmlFor="login-password">Contraseña</label>
          <input className="login-input" id="login-password" type="password" placeholder="••••••••" autoComplete="current-password" required />

          <button type="submit" className="login-btn">Entrar</button>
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
