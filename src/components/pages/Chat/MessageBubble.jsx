import React from "react";
import { formatTimestamp } from "../../../helpers/formatTimestamp";
import { Global } from "../../../helpers/global";

/**
 * Muestra un mensaje dentro del chat, con texto, imagen o audio.
 * También renderiza los ticks de estado (✓ enviado, ✓✓ leído).
 *
 * @param {object} message - Datos del mensaje recibido desde el backend.
 * @param {boolean} isMine - Indica si el mensaje fue enviado por el usuario actual.
 * @param {string} currentUserId - ID del usuario actual.
 * @param {string|null} recipientId - ID del receptor del mensaje (solo si es propio).
 */
const MessageBubble = ({ message, isMine, currentUserId, recipientId }) => {
    // ✅ Verifica si el receptor ha leído el mensaje
    const isRead = isMine && recipientId
    ? message.readBy?.map(String).includes(String(recipientId))
    : false;


    console.log("🔍 Evaluando ticks:", {
        messageId: message._id,
        isMine,
        recipientId,
        readBy: message.readBy,
        isRead
    });


    return (
        <div
            className={`message-bubble ${isMine ? "mine" : "theirs"}`}
            style={{
                display: "flex",
                flexDirection: "column",
                alignItems: isMine ? "flex-end" : "flex-start"
            }}
        >
            <div className="message-content">
                {/* 💬 Mensaje de texto */}
                {message.type === "text" && <p>{message.content}</p>}

                {/* 🖼️ Imagen enviada */}
                {message.type === "image" && (
                    <img src={message.imageUrl} alt="Imagen" className="bubble-image" />
                )}

                {/* 🔊 Reproductor de audio para mensajes de voz */}
                {message.type === "audio" && message._id && (
                    <audio controls preload="auto" className="bubble-audio">
                        <source
                            src={`${Global.urlApi}chat/voice/${message._id}`}
                            type={message.voice?.mime || "audio/webm"}
                        />
                        Tu navegador no soporta la reproducción de audio.
                    </audio>
                )}
            </div>

            {/* 🕓 Timestamp y ticks de estado */}
            <div className="message-timestamp">
                {/* ⏰ Fecha y hora del mensaje */}
                {formatTimestamp(message.created_at)}

                {/* ✅ Ticks de estado solo si el mensaje es propio */}
                {isMine && (
                    <span className={`read-indicator ${isRead ? "double" : "single"}`}>
                        {isRead ? "✓✓" : "✓"}
                    </span>
                )}
            </div>
        </div>
    );
};

export default MessageBubble;
