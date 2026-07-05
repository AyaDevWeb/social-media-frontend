import { useState, useRef } from "react";
import { useSocket } from "../../../context/SocketContext";
import useAuth from "../../../hooks/useAuth";
import VoiceRecorder from "./VoiceRecorder"; // 🎙️ Botón flotante para grabación de voz
import { Global } from "../../../helpers/global";
import { secureFetch } from "../../../helpers/secureFetch";

const ChatInput = ({ conversationId }) => {
    const [content, setContent] = useState("");
    const [imageFile, setImageFile] = useState(null);
    const socket = useSocket();
    const { auth } = useAuth();
    const miId = auth?._id;
    const typingTimer = useRef(null);
    const MAX_CHARACTERS = 200;

    /**
     * ✍️ Emite evento de escritura al socket
     */
    const emitTyping = () => {
        if (socket && conversationId && miId) {
            socket.emit("typing", { conversationId, sender: miId });
            clearTimeout(typingTimer.current);
            typingTimer.current = setTimeout(() => {
                // Podrías emitir "stop-typing" si lo implementás
            }, 3000);
        }
    };

    const handleChange = (e) => {
        setContent(e.target.value);
        emitTyping();
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) setImageFile(file);
    };

    const handleSend = (e) => {
        e.preventDefault();
        if (!conversationId || !socket) return;
        if (content.length > MAX_CHARACTERS) return;

        const token = localStorage.getItem("token");
        const formData = new FormData();
        formData.append("type", imageFile ? "image" : "text");

        if (imageFile) {
            formData.append("image", imageFile);
            formData.append("content", "");
        } else {
            if (!content.trim()) return;
            formData.append("content", content.trim());
        }

        secureFetch(`${Global.urlApi}chat/message/${conversationId}`, {
            method: "POST",
            body: formData
        })
            .then(data => {
                if (data.message) {
                    setContent("");
                    setImageFile(null);
                }
            })
            .catch(err => console.error("❌ Error al enviar mensaje:", err));
    };

    /** 🎙️ Enviar mensaje de voz al backend y emitir por socket */
    const handleVoiceSend = (audioBlob) => {
        const token = localStorage.getItem("token");
        const formData = new FormData();
        formData.append("voice", audioBlob);
        formData.append("type", "voice");

        secureFetch(`${Global.urlApi}chat/voice/${conversationId}`, {
            method: "POST",
            body: formData
        })
            .then(data => {
                if (data.message) {

                }
            })
            .catch(err => console.error("❌ Error al enviar mensaje de voz:", err));
    };

    return (
        <>
            {imageFile && (
                <div className="image-preview-wrapper">
                    <div className="image-preview-box">
                        <img
                            src={URL.createObjectURL(imageFile)}
                            alt="Vista previa"
                            className="image-preview-image"
                        />
                        <button
                            type="button"
                            className="image-preview-remove"
                            onClick={() => setImageFile(null)}
                            title="Eliminar imagen"
                        >
                            ✕
                        </button>
                        <div className="image-preview-filename">{imageFile.name}</div>
                    </div>
                </div>
            )}

            <form className="chat-input" onSubmit={handleSend}>
                <input
                    type="text"
                    placeholder="Escribe tu mensaje..."
                    value={content}
                    onChange={handleChange}
                    className={
                        content.length > MAX_CHARACTERS ? "input-text over-limit" : "input-text"
                    }
                />

                {/* 📎 Icono para adjuntar imagen */}
                <label className="image-icon-label" title="Adjuntar imagen">
                    📎
                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden-file-input"
                    />
                </label>

                {/* 🎙️ Botón flotante para grabar mensaje de voz */}
                <VoiceRecorder onSend={handleVoiceSend} />

                {/* 📨 Botón de envío de mensaje */}
                <button
                    type="submit"
                    disabled={
                        content.length > MAX_CHARACTERS ||
                        (!content.trim() && !imageFile)
                    }
                    style={{
                        opacity:
                            content.length > MAX_CHARACTERS || (!content.trim() && !imageFile)
                                ? 0.5
                                : 1,
                        cursor:
                            content.length > MAX_CHARACTERS || (!content.trim() && !imageFile)
                                ? "not-allowed"
                                : "pointer"
                    }}
                >
                    Enviar
                </button>

                {/* 🔢 Contador de caracteres */}
                {content.trim().length > 0 && (
                    <div
                        className="char-counter"
                        style={{
                            color: content.length > MAX_CHARACTERS ? "#f7524f" : "#666"
                        }}
                    >
                        {content.length} / {MAX_CHARACTERS} caracteres
                    </div>
                )}
            </form>
        </>
    );
};

export default ChatInput;
