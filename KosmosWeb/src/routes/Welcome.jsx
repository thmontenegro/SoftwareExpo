
import React from 'react';
import { Link } from 'react-router-dom';
import cosmosDeco from '../assets/images/cosmosdeco.png';
import '../styles/Welcome.css';

function Welcome() {
  return (
    <main className="welcome-bg">
      <div className="welcome-center">
        <div className="welcome-circle">
          <div className="welcome-top-text">Bienvenido a</div>
          <div className="welcome-kosmos-text">KOSMOS</div>
          <div className="welcome-card welcome-card-lower">
            <div className="welcome-card-section">
              <div className="welcome-card-label">¿Ya eres usuario de Kosmos?</div>
              <Link to="/login">
                <button type="button" className="welcome-btn welcome-btn-login">Iniciar Sesión</button>
              </Link>
            </div>
            <div className="welcome-card-section">
              <div className="welcome-card-label">¿Eres nuevo por acá?</div>
              <Link to="/register">
                <button type="button" className="welcome-btn welcome-btn-register">Registrarse</button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default Welcome;
