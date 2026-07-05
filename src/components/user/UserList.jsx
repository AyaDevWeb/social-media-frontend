import React, { useEffect, useState } from 'react';
import Spinner from '../../components/common/Spinner';
import avatar from '../../assets/img/user.png';
import { Global } from '../../helpers/global';
import useAuth from '../../hooks/useAuth';
import { Link } from 'react-router-dom';
import { secureFetch } from '../../helpers/secureFetch';
import { buildAvatarUrl } from '../../helpers/avatar';

export const UserList = ({
    users,
    following,
    setFollowing,
    loading,
    showSpinner,
    more,
    nextPage,
    usersEndRef,
    enableMessaging = true,
    onSendMessage = () => { }
}) => {

    const { auth, counters, updateCounters } = useAuth();
    const follow = async (userId) => {

        if (!counters || counters.following === undefined) return; // 🔄 Evita error si `counters` no está disponible

        const data = await secureFetch(Global.urlApi + 'follow/save', {
            method: "POST",
            body: JSON.stringify({ followed: userId })
        });

        if (data.status === "success") {
            setFollowing([...following, userId]); // 🔄 Actualiza `following`
            updateCounters({ following: counters.following + 1 }); // ✅ Actualiza `Sidebar.jsx`
        }
    };

    const unfollow = async (userId) => {
        if (!counters || counters.following === undefined) return; // 🔄 Evita error si `counters` no está disponible

        const data = await secureFetch(Global.urlApi + 'follow/unfollow/' + userId, {
            method: "DELETE"
        });

        if (data.status === "success") {
            setFollowing(prev => prev.filter(followingId => followingId !== userId)); // 🔄 Remueve el usuario de `following`
            updateCounters({ following: counters.following - 1 }); // ✅ Actualiza `Sidebar.jsx`
        }
    };

    useEffect(() => {
        if (usersEndRef?.current) {
            usersEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [users]);


    if (!users || users.length === 0) {
        return (
            <div className="content__posts">
                {loading && showSpinner ? <Spinner /> : <p>No se encontraron usuarios.</p>}
            </div>
        );
    }

    return (
        <>
            <div className="content__posts" style={{ overflowY: 'auto', maxHeight: '80vh' }}>
                {loading && showSpinner ? (
                    <Spinner />
                ) : (
                    users.map((user, index) => (
                        <article
                            className="posts__post"
                            key={user._id || index}
                            ref={index === users.length - 1 ? usersEndRef : null}
                        >
                            <div className="post__container">
                                <div className="post__image-user">
                                    <Link to={`/social/profile/${user._id}`} className="post__image-link">
                                        <img
                                            // 🧠 Si el usuario tiene un avatar personalizado, lo cargamos desde el backend.
                                            // Si no, usamos la imagen local por defecto importada como `avatar`.
                                            src={
                                                buildAvatarUrl(user.avatar) || avatar
                                            }

                                            // 🛡️ Si la imagen falla al cargar (por ejemplo, URL rota o archivo no encontrado),
                                            // se reemplaza automáticamente por la imagen local `user.png`.
                                            onError={(e) => {
                                                e.target.onerror = null; // 🔁 Evita bucle infinito si el fallback también falla
                                                e.target.src = avatar;   // 🖼️ Usa la imagen local como reemplazo
                                            }}

                                            className="post__user-image"
                                            alt="Foto de perfil"
                                        />

                                    </Link>
                                </div>
                                <div className="post__body">
                                    <div className="post__user-info">
                                        <Link to={`/social/profile/${user._id}`} className="user-info__name">
                                            {user.name} {user.surname}
                                        </Link>
                                        <span className="user-info__divider"> | </span>
                                        <Link to={`/social/profile/${user._id}`} className="user-info__create-date">
                                            {user.created_at}
                                        </Link>
                                    </div>
                                    <h4 className="post__content">{user.bio}</h4>
                                </div>
                            </div>

                            {user._id !== auth._id && (
                                <div className="post__buttons">
                                    {!following.includes(user._id) ? (
                                        <button className="post__button post__button--green" onClick={() => follow(user._id)}>
                                            Seguir
                                        </button>
                                    ) : (
                                        <button className="post__button" onClick={() => unfollow(user._id)}>
                                            Dejar de seguir
                                        </button>
                                    )}

                                    {enableMessaging && (
                                        <button
                                            className="post__button post__button--blue"
                                            onClick={() => onSendMessage(user._id)}
                                        >
                                            💬 Enviar mensaje
                                        </button>
                                    )}

                                </div>
                            )}
                        </article>
                    ))
                )}
            </div>

            {more && !loading && (
                <div className="content__container-btn">
                    <button className="content__btn-more-post" onClick={nextPage}>
                        Ver más personas
                    </button>
                </div>
            )}
        </>
    );
};

export default UserList;
