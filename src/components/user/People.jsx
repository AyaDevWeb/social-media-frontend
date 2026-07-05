import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Global } from '../../helpers/global';
import useAuth from '../../hooks/useAuth';
import { secureFetch } from '../../helpers/secureFetch';
import { useSocket } from '../../context/SocketContext';
import { useChat } from '../../context/ChatContext';
import { buildAvatarUrl } from '../../helpers/avatar';
import "../../assets/css/people.css";
import avatar from "../../assets/img/user.png";

export const People = () => {
    const [users, setUsers] = useState([]);
    const [followingIds, setFollowingIds] = useState([]);
    const [pendingFollowIds, setPendingFollowIds] = useState([]);
    const [showSpinner, setShowSpinner] = useState(false);
    const [page, setPage] = useState(1);
    const [more, setMore] = useState(true);
    const { auth, updateCounters } = useAuth();
    const socket = useSocket();
    const { setConversations } = useChat();
    const navigate = useNavigate();

    const getUsers = useCallback(async (pageNumber) => {
        const timer = setTimeout(() => setShowSpinner(true), 500);

        const response = await secureFetch(Global.urlApi + 'user/list/' + pageNumber);
        clearTimeout(timer);
        setShowSpinner(false);

        if (!response) return;

        if (response.data && response.status === "success") {
            if (Array.isArray(response.user_following)) {
                setFollowingIds(response.user_following.map(id => String(id)));
            }

            setUsers(prevUsers => {
                const merged = [...prevUsers, ...response.data];
                const uniqueById = Array.from(
                    new Map(merged.map(user => [user._id, user])).values()
                );

                if (response.data.length === 0 || merged.length >= response.totalUsers) {
                    setMore(false);
                }

                return uniqueById;
            });
        }
    }, []);

    // 🔄 Cargar usuarios al cambiar de página
    useEffect(() => {
        getUsers(page);
    }, [page, getUsers]);

    // ⏭️ Avanza a la siguiente página
    const nextPage = () => {
        setPage(prev => prev + 1);
    };

    // 💬 Inicia una conversación con otro usuario
    const startConversation = async (userId) => {
        try {
            const res = await secureFetch(`${Global.urlApi}chat/conversation/${userId}`, {
                method: 'POST'
            });

            if (res?.status === "success" && res.conversation?._id) {
                const newConv = res.conversation;

                setConversations(prev => {
                    const exists = prev.some(c => c._id === newConv._id);
                    return exists ? prev : [...prev, newConv];
                });

                socket.emit("join-conversation", { conversationId: newConv._id });
                localStorage.setItem("activeConversationId", newConv._id);
                navigate(`/social/chat/${newConv._id}`);
            } else {
                console.log("No se pudo iniciar la conversación");
            }
        } catch (error) {
            console.error("❌ Error al iniciar conversación:", error);
        }
    };

    const refreshMyCounters = useCallback(async () => {
        if (!auth?._id) return;

        const countersResponse = await secureFetch(`${Global.urlApi}user/counters/${auth._id}`);
        if (countersResponse?.status === "success") {
            updateCounters({
                following: countersResponse.following,
                followed: countersResponse.followed,
                publications: countersResponse.publications
            });
        }
    }, [auth?._id, updateCounters]);

    const followUser = async (userId) => {
        try {
            const res = await secureFetch(`${Global.urlApi}follow/save`, {
                method: "POST",
                body: JSON.stringify({ followed: userId })
            });

            if (res?.status === "success") {
                setFollowingIds(prev => (prev.includes(userId) ? prev : [...prev, userId]));
                await refreshMyCounters();
            }
        } catch (error) {
            console.error("❌ Error al seguir usuario:", error);
        }
    };

    const unfollowUser = async (userId) => {
        try {
            const res = await secureFetch(`${Global.urlApi}follow/unfollow/${userId}`, {
                method: "DELETE"
            });

            if (res?.status === "success") {
                setFollowingIds(prev => prev.filter(id => id !== userId));
                await refreshMyCounters();
            }
        } catch (error) {
            console.error("❌ Error al dejar de seguir usuario:", error);
        }
    };

    const toggleFollow = async (userId) => {
        if (pendingFollowIds.includes(userId)) return;

        setPendingFollowIds(prev => [...prev, userId]);
        const isFollowing = followingIds.includes(userId);

        if (isFollowing) {
            await unfollowUser(userId);
        } else {
            await followUser(userId);
        }

        setPendingFollowIds(prev => prev.filter(id => id !== userId));
    };

    return (
        <div className="container-fluid py-4">
            <div className="row">
                {/* 🧑 Lista de personas */}
                <div className="col-12 mb-4">
                    <div className="row g-3">
                        {users.map(user => {
                            const userId = String(user._id);
                            const isOwnProfile = String(auth._id) === userId;
                            const isFollowing = followingIds.includes(userId);
                            const isPending = pendingFollowIds.includes(userId);

                            return (
                            <div key={userId} className="col-md-6 col-12">
                                <div className="card user-card h-100 bg-body-tertiary">
                                    <div className="card-body d-flex align-items-center gap-3">
                                        <Link
                                            to={`/social/profile/${userId}`}
                                            className="d-flex align-items-center gap-3 text-decoration-none text-body flex-grow-1"
                                        >
                                            <img
                                                src={buildAvatarUrl(user.avatar) || avatar}
                                                alt={user.name}
                                                className="rounded-circle user-card__avatar"
                                            />
                                            <div>
                                                <h5 className="mb-1 fw-semibold text-body">
                                                    {user.name} {user.surname}
                                                </h5>
                                                <p className="text-muted mb-2">@{user.nick}</p>
                                            </div>
                                        </Link>
                                        <div className="d-flex gap-2 flex-wrap">
                                            {!isOwnProfile && (
                                                <button
                                                    type="button"
                                                    className={`btn btn-sm ${isFollowing ? "btn-danger" : "btn-purple"}`}
                                                    onClick={() => toggleFollow(userId)}
                                                    disabled={isPending}
                                                >
                                                    {isPending
                                                        ? "Actualizando..."
                                                        : (isFollowing ? "Dejar de seguir" : "Seguir")}
                                                </button>
                                            )}
                                            {!isOwnProfile && (
                                                <button
                                                    className="btn btn-sm user-card__message-btn"
                                                    onClick={() => startConversation(userId)}
                                                >
                                                    Enviar mensaje
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            );
                        })}
                    </div>

                    {/* 🔄 Botón para cargar más usuarios */}
                    {more && (
                        <div className="d-flex justify-content-center mt-4">
                            {showSpinner ? (
                                <div className="spinner-border text-purple" role="status">
                                    <span className="visually-hidden">Cargando...</span>
                                </div>
                            ) : (
                                <button className="btn btn-purple" onClick={nextPage}>
                                    Ver más personas
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
