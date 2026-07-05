import { useEffect } from "react";
import { useSocket } from "../context/SocketContext";
import { useChat } from "../context/ChatContext";

/**
 * Hook personalizado para gestionar eventos WebSocket del chat.
 *
 * - Escucha `new-message` → agrega mensajes y actualiza contador si no es la conversación activa
 * - Escucha `message-updated` → refresca estado (✓✓, entregado)
 * - Escucha `user-typing` → activa animación en tiempo real
 *
 * @param {Function} onNewMessage - Función que maneja el mensaje recibido
 * @param {Function} onMessageUpdate - Función que maneja actualizaciones de estado
 * @param {Function} onTyping - Función que maneja el evento de escritura
 */
const useChatSocket = (onNewMessage, onMessageUpdate, onTyping) => {
    const socket = useSocket(); // 🔌 Instancia de WebSocket
    const { activeConversationId } = useChat(); // 📦 Estado global del chat

    useEffect(() => {
        if (!socket) return;

        /**
         * 📨 Evento: nuevo mensaje recibido
         * - Si pertenece a la conversación activa → se maneja normalmente
         */
        socket.on("new-message", (msg) => {
            if (typeof onNewMessage === "function") {
                onNewMessage(msg);
            }
        });

        /**
         * 🔄 Evento: mensaje actualizado (✓✓, entregado)
         */
        if (onMessageUpdate) {
            socket.on("message-updated", onMessageUpdate);
        }

        /**
         * ✍️ Evento: usuario escribiendo
         */
        if (onTyping) {
            socket.on("user-typing", onTyping);
        }

        /**
         * 🧼 Limpieza de listeners al desmontar
         */
        return () => {
            socket.off("new-message");
            if (onMessageUpdate) socket.off("message-updated");
            if (onTyping) socket.off("user-typing");
        };
    }, [socket, onNewMessage, onMessageUpdate, onTyping, activeConversationId]);
};

export default useChatSocket;
