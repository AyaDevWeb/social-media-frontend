import useAuth from "../../../hooks/useAuth";
import { useChat } from "../../../context/ChatContext";

/**
 * Inbox
 *
 * Muestra la lista de conversaciones del usuario actual.
 * Renderiza el 🔵 punto azul si el usuario aparece en `unreadBy`
 */
const Inbox = ({ onSelect, conversations }) => {
    const { auth } = useAuth();
    const { activeConversationId } = useChat();
    const currentUserId = String(auth?._id || "");
    const baseURL = import.meta.env.VITE_API_BASE_URL;

    const handleSelect = (conv) => {
        onSelect(conv);
    };

    return (
        <div className="inbox">
            <h3>📨 Tus conversaciones</h3>

            {conversations.length === 0 ? (
                <p>No hay conversaciones activas.</p>
            ) : (
                <ul className="conversation-list">
                    {conversations.map((conv) => {
                        const participants = conv.participants || [];

                        // 👤 Verifica que el usuario actual esté en la conversación
                        const isParticipant = participants.some(
                            (p) => String(p._id) === currentUserId
                        );
                        if (!isParticipant) return null;

                        // 👥 Filtra los otros participantes para mostrar nombre y avatar
                        const otherUsers = participants.filter(
                            (p) => String(p._id) !== currentUserId
                        );
                        if (otherUsers.length === 0) return null;

                        const displayName = otherUsers
                            .map((p) => p.name || "Sin nombre")
                            .join(", ");

                        const avatar = otherUsers[0]?.avatar || "default.png";

                        // 🔵 Calcula mensajes sin leer a partir del historial incluido
                        const unreadCount = (conv.messages || []).reduce((count, message) => {
                            const readByCurrent = (message.readBy || []).some(
                                (id) => String(id) === currentUserId
                            );

                            const messageFromOther = String(message.sender?._id || message.sender) !== currentUserId;
                            return count + (messageFromOther && !readByCurrent ? 1 : 0);
                        }, 0);

                        return (
                            <li
                                key={conv._id}
                                onClick={() => handleSelect(conv)}
                                className={activeConversationId === conv._id ? "active" : ""}
                            >
                                <div className="conversation-item">
                                    <img
                                        src={`${baseURL}/uploads/avatars/${avatar}`}
                                        alt={displayName}
                                        className="avatar"
                                    />
                                    <div className="conversation-info">
                                        <strong>{displayName}</strong>
                                        <span className="last-message">
                                            {conv.lastMessage
                                                ? `${conv.lastMessage.sender?.name || "?"}: ${conv.lastMessage.content || ""}`
                                                : "⛔ Sin mensaje"}
                                        </span>
                                    </div>

                                    {unreadCount > 0 && (
                                        <span className="conversation-unread-pill">
                                            {unreadCount}
                                        </span>
                                    )}
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
};

export default Inbox;
