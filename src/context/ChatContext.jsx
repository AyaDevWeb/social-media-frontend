import { createContext, useContext, useState, useMemo, useEffect, useCallback } from "react";
import useAuth from "../hooks/useAuth";
import { SocketContext } from "../context/SocketContext";
import { secureFetch } from "../helpers/secureFetch";
import { Global } from "../helpers/global";

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
    const [conversations, setConversations] = useState([]); // 🧠 Lista global de conversaciones
    const [activeConversationId, setActiveConversationId] = useState(null); // 🧭 ID de conversación activa

    const { auth } = useAuth(); // 👤 Usuario autenticado
    const socket = useContext(SocketContext); // 🔌 Conexión WebSocket

    // 🔍 Comparación profunda para evitar renders innecesarios
    const areEqual = (a, b) => JSON.stringify(a) === JSON.stringify(b);

    // 📡 Función reutilizable para cargar conversaciones desde el backend
    const fetchConversations = useCallback(async () => {
        if (!auth?._id) return;

        try {
            const data = await secureFetch(`${Global.urlApi}chat/conversations`);
            const newConversations = data?.conversations || [];

            if (!areEqual(newConversations, conversations)) {
                setConversations(newConversations);
            }
        } catch (err) {
            console.error("❌ Error al cargar conversaciones:", err);
        }
    }, [auth?._id, conversations]);

    // 🧮 Contador de mensajes no leídos para mostrar en badges o encabezados
    const unreadCount = useMemo(() => {
        if (!auth?._id || conversations.length === 0) return 0;
        const normalizedUserId = auth._id.toString();

        return conversations.reduce((conversationSum, conv) => {
            const unreadMessages = (conv.messages || []).reduce((messageSum, message) => {
                const messageFromOther = String(message.sender?._id || message.sender) !== normalizedUserId;
                const readByCurrent = (message.readBy || []).some(
                    id => String(id) === normalizedUserId
                );
                return messageSum + (messageFromOther && !readByCurrent ? 1 : 0);
            }, 0);

            return conversationSum + unreadMessages;
        }, 0);
    }, [conversations, auth]);


    /**
     * ✅ Marca los mensajes como leídos en una conversación
     * - Actualiza el estado local con la conversación actualizada desde el backend
     */
    const markAsRead = async (conversationId) => {
        if (!auth?._id || !conversationId) return;

        try {
            const data = await secureFetch(`${Global.urlApi}chat/read/${conversationId}`, {
                method: "PUT"
            });

            const updatedConv = data?.conversation;

            if (updatedConv) {
                setConversations(prev =>
                    prev.map(c => c._id === updatedConv._id ? updatedConv : c)
                );
            }

            return updatedConv;
        } catch (err) {
            console.error("❌ Error al marcar como leído en el backend:", err);
        }
    };

    // 🔗 Unirse a la sala personal del usuario para recibir mensajes en tiempo real
    useEffect(() => {
        if (socket && auth?._id) {
            socket.emit("join-user", auth._id);
        }
    }, [socket, auth]);

    // 📦 Carga inicial de conversaciones al iniciar sesión
    useEffect(() => {
        fetchConversations();
    }, [fetchConversations]);

    // 📡 Escucha eventos de socket para mantener el chat actualizado en tiempo real
    const playNotificationSound = () => {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!AudioContext) return;

            const audioCtx = new AudioContext();
            if (audioCtx.state === 'suspended') {
                audioCtx.resume();
            }

            const oscillator = audioCtx.createOscillator();
            const gain = audioCtx.createGain();

            oscillator.type = 'triangle';
            oscillator.frequency.setValueAtTime(880, audioCtx.currentTime);
            gain.gain.setValueAtTime(0.12, audioCtx.currentTime);

            oscillator.connect(gain);
            gain.connect(audioCtx.destination);
            oscillator.start();
            oscillator.stop(audioCtx.currentTime + 0.12);
            oscillator.onended = () => audioCtx.close();
        } catch (error) {
            console.warn('No se pudo reproducir sonido de notificación:', error);
        }
    };

    useEffect(() => {
        if (!socket || !auth?._id) return;

        socket.on("message-received", () => {
            if (auth?._id) {
                playNotificationSound();
            }
            fetchConversations();
        });

        const handleNewMessage = (message) => {
            const senderId = String(message.sender?._id || message.sender || "");
            const currentUserId = auth._id?.toString();

            if (senderId !== currentUserId) {
                fetchConversations();
            }
        };

        socket.on("new-message", handleNewMessage);
        socket.on("message-updated", fetchConversations);

        return () => {
            socket.off("message-received", fetchConversations);
            socket.off("new-message", handleNewMessage);
            socket.off("message-updated", fetchConversations);
        };
    }, [socket, auth, fetchConversations]);

    return (
        <ChatContext.Provider
            value={{
                conversations,
                setConversations,
                unreadCount,
                activeConversationId,
                setActiveConversationId,
                markAsRead
            }}
        >
            {children}
        </ChatContext.Provider>
    );
};

export const useChat = () => useContext(ChatContext);
