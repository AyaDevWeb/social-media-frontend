import React, { useEffect, useState, useRef } from "react";
import { Global } from "../../helpers/global";
import { useSocket } from "../../context/SocketContext";
import UserPreview from "../user/userPreview/UserPreview";
import { Link } from "react-router-dom";
import avatar from '../../assets/img/user.png';
import { buildAvatarUrl } from '../../helpers/avatar';
import '../../assets/css/commentSection.css';


export const CommentSection = ({ postId, auth }) => {
    const socket = useSocket();
    const [comments, setComments] = useState([]);
    const [content, setContent] = useState("");
    const [loading, setLoading] = useState(false);
    const [clickedReaction, setClickedReaction] = useState(null);
    const [disabledReaction, setDisabledReaction] = useState(null);

    // 🪄 Estado para mostrar el preview flotante del usuario
    const [hoveredUser, setHoveredUser] = useState(null);
    const [fullUser, setFullUser] = useState(null);
    const [previewPosition, setPreviewPosition] = useState({ x: 0, y: 0 });
    const hoverTimeoutRef = useRef(null);

    // 🔄 Cargar comentarios al montar el componente
    useEffect(() => {
        const fetchComments = async () => {
            try {
                const res = await fetch(`${Global.urlApi}comments/post/${postId}`);
                if (!res.ok) throw new Error(`Error ${res.status}: ${res.statusText}`);
                const data = await res.json();
                if (data.status === "success") {
                    const enrichedComments = data.comments.map(comment => ({
                        ...comment,
                        reactions: comment.reactions || { like: 0, love: 0, laugh: 0 },
                        reactionUsers: comment.reactionUsers || { like: [], love: [], laugh: [] }
                    }));
                    setComments(enrichedComments);
                }
            } catch (err) {
                console.error("Error al cargar comentarios:", err.message);
            }
        };

        fetchComments();
    }, [postId]);

    // 📡 Escuchar nuevos comentarios en tiempo real vía socket
    useEffect(() => {
        if (!socket) return;

        const handleNewComment = ({ postId: incomingPostId, comment }) => {
            if (incomingPostId === postId) {
                const enrichedComment = {
                    ...comment,
                    reactions: comment.reactions || { like: 0, love: 0, laugh: 0 },
                    reactionUsers: comment.reactionUsers || { like: [], love: [], laugh: [] }
                };
                setComments(prev => [enrichedComment, ...prev]);
            }
        };

        socket.on("new-comment", handleNewComment);
        return () => socket.off("new-comment", handleNewComment);
    }, [socket, postId]);

    // 📝 Enviar nuevo comentario
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!content.trim()) return;

        setLoading(true);
        try {
            const res = await fetch(`${Global.urlApi}comments/post/${postId}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: localStorage.getItem("token")
                },
                body: JSON.stringify({ content })
            });

            if (!res.ok) throw new Error(`Error ${res.status}: ${res.statusText}`);
            const data = await res.json();
            if (data.status === "success") {
                setContent(""); // El comentario nuevo llegará por socket
            }
        } catch (err) {
            console.error("Error al enviar comentario:", err.message);
        } finally {
            setLoading(false);
        }
    };

    // 💬 Reaccionar a un comentario con animación y lógica toggle
    const handleReaction = async (commentId, type) => {
        const key = `${commentId}-${type}`;
        setClickedReaction(key);
        setDisabledReaction(key);

        setTimeout(() => {
            setClickedReaction(null);
            setDisabledReaction(null);
        }, 300);

        try {
            const res = await fetch(`${Global.urlApi}comments/${commentId}/reactions`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: localStorage.getItem("token")
                },
                body: JSON.stringify({ type })
            });

            if (!res.ok) throw new Error("Error al enviar reacción");

            setComments(prev =>
                prev.map(comment => {
                    if (comment._id !== commentId) return comment;

                    const hasReacted = comment.reactionUsers?.[type]?.includes(auth._id);
                    const updatedReactions = {
                        ...comment.reactions,
                        [type]: hasReacted
                            ? Math.max(0, comment.reactions[type] - 1)
                            : (comment.reactions[type] || 0) + 1
                    };

                    const updatedUsers = {
                        ...comment.reactionUsers,
                        [type]: hasReacted
                            ? comment.reactionUsers[type].filter(id => id !== auth._id)
                            : [...(comment.reactionUsers[type] || []), auth._id]
                    };

                    return {
                        ...comment,
                        reactions: updatedReactions,
                        reactionUsers: updatedUsers
                    };
                })
            );
        } catch (err) {
            console.error("Error al reaccionar:", err.message);
        }
    };

    // 🧠 Mostrar preview flotante al hacer hover sobre avatar o nombre
    const handleMouseEnter = async (e, user) => {
        if (hoverTimeoutRef.current) {
            clearTimeout(hoverTimeoutRef.current);
        }

        const rect = e.target.getBoundingClientRect();
        setPreviewPosition({
            x: rect.left + window.scrollX,
            y: rect.bottom + window.scrollY + 8
        });
        setHoveredUser(user);

        // 📡 Cargar datos completos del usuario
        try {
            const token = localStorage.getItem("token");
            const res = await fetch(`${Global.urlApi}user/profile/${user._id}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            const data = await res.json();
            if (data.status === "success") {
                setFullUser(data.user);
            } else {
                setFullUser(null);
            }
        } catch (error) {
            console.error("❌ Error al cargar perfil completo:", error);
            setFullUser(null);
        }
    };

    // 🧹 Ocultar preview flotante con retardo
    const handleMouseLeave = () => {
        hoverTimeoutRef.current = setTimeout(() => {
            setHoveredUser(null);
            setFullUser(null);
        }, 800);
    };

    return (
        <div className="comments-wrapper">
            {/* 📝 Formulario para añadir comentario */}
            <form onSubmit={handleSubmit} className="row g-2 align-items-start mb-3">
                <div className="col">
                    <textarea
                        className="form-control"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="Escribe un comentario..."
                        rows={2}
                    />
                </div>
                <div className="col-auto">
                    <button type="submit" className="btn btn-purple" disabled={loading}>
                        {loading ? "Enviando..." : "Comentar"}
                    </button>
                </div>
            </form>

            {/* 🔢 Contador de comentarios */}
            <h6 className="text-muted mb-3">
                {comments.length} comentario{comments.length !== 1 ? "s" : ""}
            </h6>

            {/* 🗨️ Lista de comentarios */}
            <ul className="list-unstyled">
                {comments.map(comment => (
                    <li key={comment._id} className="comment mb-3 p-3 rounded shadow-sm">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                            {/* 👤 Usuario + Hover */}
                            <div
                                className="d-flex align-items-center gap-2 comment__user-info"
                                onMouseEnter={(e) => handleMouseEnter(e, comment.user)}
                                onMouseLeave={handleMouseLeave}
                            >
                                <img
                                    src={buildAvatarUrl(comment.user.avatar) || avatar}
                                    alt="avatar"
                                    className="rounded-circle"
                                    style={{ width: "32px", height: "32px", objectFit: "cover" }}
                                />
                                <Link
                                    to={`/social/profile/${comment.user._id}`}
                                    className="fw-semibold text-decoration-none comment__author-name"
                                >
                                    {comment.user.name} {comment.user.surname}
                                </Link>
                            </div>

                            {/* 🕒 Fecha */}
                            <small className="text-muted">
                                {new Date(comment.created_at).toLocaleDateString("es-ES", {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit"
                                })}
                            </small>
                        </div>

                        {/* 💬 Contenido */}
                        <p className="mb-2">{comment.content}</p>

                        {/* 🔥 Reacciones */}
                        <div className="d-flex gap-2">
                            {["like", "love", "laugh"].map(type => {
                                const hasReacted = comment.reactionUsers?.[type]?.includes(auth._id);
                                const key = `${comment._id}-${type}`;
                                return (
                                    <button
                                        key={type}
                                        onClick={() => handleReaction(comment._id, type)}
                                        disabled={disabledReaction === key}
                                        className={`btn btn-sm border reaction-btn ${hasReacted ? "active" : ""} ${clickedReaction === key ? "clicked" : ""}`}
                                    >
                                        {type === "like" && "👍"}
                                        {type === "love" && "❤️"}
                                        {type === "laugh" && "😂"}
                                        <span className="ms-1">{comment.reactions?.[type] ?? 0}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </li>
                ))}
            </ul>

        {/* 🪄 Preview flotante del usuario */ }
    {
        hoveredUser && (
            <div
                className="floating-preview position-absolute"
                style={{ top: previewPosition.y, left: previewPosition.x }}
                onMouseEnter={() => clearTimeout(hoverTimeoutRef.current)}
                onMouseLeave={handleMouseLeave}
            >
                <UserPreview user={hoveredUser} fullUser={fullUser} floating={true} />
            </div>
        )
    }
    </div >
);
}
