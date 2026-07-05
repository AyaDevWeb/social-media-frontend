import { useEffect, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Inbox from "./Inbox";
import ChatWindow from "./ChatWindow";
import ChatInput from "./ChatInput";
import { useSocket } from "../../../context/SocketContext";
import useAuth from "../../../hooks/useAuth";
import { useChat } from "../../../context/ChatContext";
import { secureFetch } from "../../../helpers/secureFetch";
import { Global } from "../../../helpers/global";

const ChatPage = () => {
    const [activeConversation, setActiveConversation] = useState(null);
    const joinedRoomsRef = useRef(new Set());

    const {
        conversations,
        setConversations,
        activeConversationId,
        setActiveConversationId,
        markAsRead
    } = useChat();

    const socket = useSocket();
    const { auth } = useAuth();
    const navigate = useNavigate();
    const { id: conversationIdFromUrl } = useParams();

    // 🔄 Carga inicial de conversaciones
    useEffect(() => {
        const loadConversations = async () => {
            const response = await secureFetch(`${Global.urlApi}chat/conversations`);
            if (!response?.conversations) return;

            const newData = JSON.stringify(response.conversations);
            const currentData = JSON.stringify(conversations);

            if (newData !== currentData) {
                setConversations([...response.conversations]);
            }
        };

        loadConversations();
    }, [conversations, setConversations]);

    // 🔗 Unirse a salas de conversación sin repetir ni emitir undefined
    useEffect(() => {
        if (socket && conversations.length > 0) {
            conversations.forEach(conv => {
                if (conv?._id && !joinedRoomsRef.current.has(conv._id)) {
                    socket.emit("join-conversation", { conversationId: conv._id });
                    joinedRoomsRef.current.add(conv._id);
                }
            });
        }
    }, [socket, conversations, conversations.length]);

    // 🧠 Activar conversación desde URL o localStorage
    useEffect(() => {
        const storedId = localStorage.getItem("activeConversationId");
        const targetId = storedId || conversationIdFromUrl;

        if (!targetId || conversations.length === 0) return;

        const found = conversations.find(c => c._id === targetId);
        if (!found) return;

        if (activeConversationId !== found._id) {
            setActiveConversation(found);
            setActiveConversationId(found._id);
        }

        const currentUserId = auth?._id?.toString();
        const isUnread = found.unreadBy?.map(id => id.toString()).includes(currentUserId);

        if (isUnread) {
            markAsRead(found._id);
        }

        if (storedId) {
            localStorage.removeItem("activeConversationId");
        }
    }, [conversationIdFromUrl, conversations, activeConversationId, auth, markAsRead, setActiveConversationId]);


    // 📡 Escucha eventos de socket para actualizar la bandeja
    useEffect(() => {
        if (!socket) return;

        const refreshConversations = async () => {
            const response = await secureFetch(`${Global.urlApi}chat/conversations`);
            if (!response?.conversations) return;

            const newData = JSON.stringify(response.conversations);
            const currentData = JSON.stringify(conversations);

            if (newData !== currentData) {
                setConversations([...response.conversations]);
            }
        };

        const handleNewMessage = (message) => {
            const senderId = String(message.sender?._id || message.sender);
            const currentUserId = String(auth._id || "");

            if (senderId === currentUserId) return;
            refreshConversations();
        };

        socket.on("new-message", handleNewMessage);
        socket.on("message-updated", refreshConversations);

        return () => {
            socket.off("new-message", handleNewMessage);
            socket.off("message-updated", refreshConversations);
        };
    }, [socket, conversations, setConversations, auth._id]);

    // 🖱️ Selección manual de conversación
    const handleConversationSelect = async (conversation) => {
        setActiveConversation(conversation);
        setActiveConversationId(conversation._id);
        navigate(`/social/chat/${conversation._id}`);
        await markAsRead(conversation._id);
    };

    // 🔢 Contador de mensajes no leídos
    const totalUnread = conversations.filter(conv =>
        conv.unreadBy?.map(id => id.toString()).includes(auth._id.toString())
    ).length;

    return (
        <div className="chat-page">
            <div className="inbox">
                <Inbox
                    onSelect={handleConversationSelect}
                    conversations={conversations}
                    totalUnread={totalUnread}
                />
            </div>

            <div className="chat-panel">
                {activeConversation ? (
                    <>
                        <ChatWindow conversationId={activeConversation._id} />
                        <ChatInput conversationId={activeConversation._id} />
                    </>
                ) : (
                    <p>👈 Selecciona una conversación para empezar a chatear</p>
                )}
            </div>
        </div>
    );
};

export default ChatPage;
