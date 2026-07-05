import { useState, useRef, useEffect } from "react";
import useChatSocket from "../../../hooks/useChatSocket";
import useAuth from "../../../hooks/useAuth";
import { useSocket } from "../../../context/SocketContext";
import { useChat } from "../../../context/ChatContext"; // 📦 Contexto del chat
import MessageBubble from "./MessageBubble";
import { Global } from "../../../helpers/global";
import { secureFetch } from "../../../helpers/secureFetch";
import "../../../assets/css/chat.css";

const ChatWindow = ({ conversationId }) => {
    const [messages, setMessages] = useState([]); // 📨 Lista de mensajes
    const [isTyping, setIsTyping] = useState(false); // ✍️ Indicador de escritura
    const [showImageModal, setShowImageModal] = useState(false); // 🖼️ Modal de imagen
    const [modalImageSrc, setModalImageSrc] = useState(""); // 🖼️ Fuente de imagen ampliada
    const bottomRef = useRef(null); // 📍 Referencia para scroll automático
    const typingTimerRef = useRef(null); // ⏱️ Temporizador de escritura
    const { auth } = useAuth();
    const currentUserId = String(auth?._id || ""); // 🧑 ID del usuario actual
    const socket = useSocket();
    const { setActiveConversationId, activeConversationId, conversations } = useChat(); // 🧠 Contexto global del chat

    /**
     * 🔄 Carga los mensajes de la conversación desde el backend
     */
    const fetchMessages = async () => {
        try {
            const data = await secureFetch(`${Global.urlApi}chat/messages/${conversationId}`);
            const mensajes = data.messages || [];
            setMessages(mensajes);
        } catch (err) {
            console.error("❌ Error al cargar mensajes:", err);
        }
    };


    /**
     * ✅ Marca los mensajes como leídos en el backend
     * - Elimina al usuario actual del campo `unreadBy`
     */
    const markMessagesAsRead = async () => {
        try {
            const data = await secureFetch(`${Global.urlApi}chat/read/${conversationId}`, {
                method: "PUT"
            });

            if (data.status === "success") {
                console.log("✅ Mensajes marcados como leídos");
            } else {
                console.warn("⚠️ No se pudo marcar como leído:", data.message || "Respuesta inesperada");
            }
        } catch (err) {
            console.error("❌ Error en la petición de marcado como leído:", err);
        }
    };

    /**
     * 📡 Se une a la conversación activa por WebSocket
     */
    useEffect(() => {
        if (conversationId && socket) {
            socket.emit("join-conversation", { conversationId });
        }
    }, [conversationId, socket]);

    /**
     * 🧠 Actualiza el contexto con la conversación activa
     */
    useEffect(() => {
        setActiveConversationId(conversationId); // 🧭 Actualiza el contexto global
    }, [conversationId]);

    /**
     * 🔌 Escucha eventos de WebSocket relacionados con el chat
     * - Agrega el mensaje si no existe
     */
    useChatSocket(
        (msg) => {
            if (msg.conversation === conversationId) {
                setMessages(prev => {
                    const exists = prev.some(m => m._id === msg._id);
                    return exists ? prev : [...prev, msg];
                });
            }
        },
        fetchMessages,
        (typingData) => {
            if (
                typingData.conversationId === conversationId &&
                typingData.sender !== currentUserId
            ) {
                setIsTyping(true);
                clearTimeout(typingTimerRef.current);
                typingTimerRef.current = setTimeout(() => setIsTyping(false), 3900);
            }
        },
        currentUserId,
        conversationId
    );

    /**
     * 📥 Carga los mensajes al montar o cambiar de conversación
     */
    useEffect(() => {
        fetchMessages();
    }, [conversationId]);

    /**
     * 🧼 Marca como leídos los mensajes no leídos que no son propios
     */
    useEffect(() => {
        const hasUnread = messages.some(
            msg => !msg.read && String(msg.sender._id) !== currentUserId
        );

        if (hasUnread && conversationId === activeConversationId) {
            markMessagesAsRead();
        }
    }, [messages, currentUserId, conversationId, activeConversationId]);

    /**
     * 🔄 Escucha el evento `message-updated` para actualizar mensajes en tiempo real
     */
    useEffect(() => {
        if (!socket || !conversationId) return;

        const handleUpdate = ({ conversationId: updatedId }) => {
            if (updatedId === conversationId && conversationId === activeConversationId) {
                fetchMessages();
            }
        };

        socket.on("message-updated", handleUpdate);

        return () => socket.off("message-updated", handleUpdate);
    }, [socket, conversationId, activeConversationId]);

    /**
     * 📍 Hace scroll automático al final del chat
     */
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    /**
     * 🖼️ Abre el modal de imagen ampliada
     */
    const openImageModal = (src) => {
        setModalImageSrc(src);
        setShowImageModal(true);
    };

    /**
     * ❌ Cierra el modal de imagen
     */
    const closeModal = () => {
        setShowImageModal(false);
        setModalImageSrc("");
    };

    /**
     * 🔍 Obtiene los participantes de la conversación actual
     */
    const currentConversation = conversations.find(conv => conv._id === conversationId);
    const participants = currentConversation?.participants || [];

    return (
        <div className="chat-window">
            <h2>💬 Conversación activa</h2>

            <ul className="chat-list">
                {messages.map((msg) => {
                    const isMine = String(msg.sender._id) === currentUserId;

                    // 🧑‍🤝‍🧑 Determina el receptor del mensaje (solo si es propio)
                    const recipientId = isMine
  ? String(
      participants.find(p => String(p?._id || p) !== currentUserId)?._id || 
      participants.find(p => String(p) !== currentUserId)
    )
  : null;


                    return (
                        <li key={msg._id}>
                            {/* 🧑 Nombre del remitente si el mensaje no es propio */}
                            {!isMine && (
                                <div className="sender-name">{msg.sender.name}</div>
                            )}

                            {/* 💬 Burbuja del mensaje con ticks de estado */}
                            <MessageBubble
                                message={msg}
                                isMine={isMine}
                                currentUserId={currentUserId}
                                recipientId={recipientId} // ✅ Necesario para mostrar doble tick correctamente
                            />
                        </li>
                    );
                })}
                <div ref={bottomRef} />
            </ul>

            {/* ✍️ Indicador de escritura en tiempo real */}
            {isTyping && (
                <div className="typing-indicator">Está escribiendo...</div>
            )}

            {/* 🖼️ Modal para mostrar imagen ampliada */}
            {showImageModal && (
                <div className="image-modal-overlay" onClick={closeModal}>
                    <div className="image-modal-content">
                        <img src={modalImageSrc} alt="Vista ampliada" />
                    </div>
                </div>
            )}
        </div>
    );
};

export default ChatWindow;
