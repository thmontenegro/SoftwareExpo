import React from 'react';
import lyraIcon from '../assets/icons/lyraIcon.svg';
import closeIcon from '../assets/icons/close.svg';
import '../styles/LyraChat.css';

function LyraChat({ open, onClose }) {
  if (!open) return null;

  return (
    <div className="lyra-chat-overlay" onMouseDown={onClose}>
      <div className="lyra-chat" onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <button className="lyra-chat-close" onClick={onClose} aria-label="Cerrar chat">
          <img src={closeIcon} alt="Cerrar" />
        </button>

        <div className="lyra-chat-header">
          <img src={lyraIcon} alt="Lyra" />
          <h3>Lyra</h3>
        </div>

        <div className="lyra-chat-body">
          <div className="lyra-bot-message">Hola, soy Lyra. ¿En qué puedo ayudarte?</div>
        </div>

        <div className="lyra-chat-input">
          <input type="text" placeholder="Escribe un mensaje..." aria-label="Mensaje" />
          <button type="button" className="lyra-send-btn">Enviar</button>
        </div>
      </div>
    </div>
  );
}

export default LyraChat;
