import React, { useState } from "react";
import lyraIcon from "../assets/icons/lyraIcon.svg";
import closeIcon from "../assets/icons/close.svg";
import "../styles/LyraChat.css";

function LyraChat({ open, onClose }) {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    { role: "bot", text: "Hola, soy Lyra. ¿En qué puedo ayudarte?" },
  ]);
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const sendMessage = async () => {
    if (!message.trim() || loading) return;

    const userMsg = message.trim();

    // ✅ 1. Show user message immediately
    setMessages((prev) => [...prev, { role: "user", text: userMsg }]);

    // ✅ 2. Clear input immediately
    setMessage("");

    setLoading(true);

    try {
      const res = await fetch("http://127.0.0.1:5000/api/v1/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: userMsg }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Error al conectar con Lyra.");
      }

      const response = data.response || {};
      const summary = response.summary || "Sin resumen disponible.";
      const recommendations = Array.isArray(response.recommendations)
        ? response.recommendations
        : [];
      const insights = Array.isArray(response.insights)
        ? response.insights
        : [];

      const aiResponse = `${summary}

Recomendaciones:
${recommendations.length ? `- ${recommendations.join("\n- ")}` : "N/A"}

Insights:
${insights.length ? `- ${insights.join("\n- ")}` : "N/A"}`;

      // ✅ 3. Add AI response
      setMessages((prev) => [...prev, { role: "bot", text: aiResponse }]);
    } catch (error) {
      console.error("Error:", error);

      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: "Hubo un error al conectar con Lyra.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="lyra-chat-overlay" onMouseDown={onClose}>
      <div
        className="lyra-chat"
        onMouseDown={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <button
          className="lyra-chat-close"
          onClick={onClose}
          aria-label="Cerrar chat"
        >
          <img src={closeIcon} alt="Cerrar" />
        </button>

        <div className="lyra-chat-header">
          <img src={lyraIcon} alt="Lyra" />
          <h3>Lyra</h3>
        </div>

        <div className="lyra-chat-body">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={
                msg.role === "user" ? "lyra-user-message" : "lyra-bot-message"
              }
            >
              {msg.text.split("\n").map((line, i) => (
                <div key={i}>{line}</div>
              ))}
            </div>
          ))}

          {loading && (
            <div className="lyra-bot-message">Lyra está pensando...</div>
          )}
        </div>

        <div className="lyra-chat-input">
          <input
            type="text"
            placeholder="Escribe un mensaje..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            disabled={loading}
          />
          <button
            type="button"
            className="lyra-send-btn"
            onClick={sendMessage}
            disabled={loading}
          >
            Enviar
          </button>
        </div>
      </div>
    </div>
  );
}

export default LyraChat;
