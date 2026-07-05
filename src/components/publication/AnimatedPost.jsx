import React, { useRef, useEffect, useState } from 'react';
import { CSSTransition } from 'react-transition-group';
import { Global } from '../../helpers/global';
import { buildAvatarUrl } from '../../helpers/avatar';
import avatar from '../../assets/img/user.png';
import { Link } from 'react-router-dom';
import { CommentSection } from "../publication/CommentSection";

export const AnimatedPost = ({ publication, auth, onDelete, isFresh, isBeingDeleted }) => {
    const nodeRef = useRef(null);
    const [visible, setVisible] = useState(!isFresh);
    const [isPortrait, setIsPortrait] = useState(false);
    const [showMenu, setShowMenu] = useState(false); // ⋯ Menú desplegable

    // 📷 Detectar orientación de la imagen
    useEffect(() => {
        if (!publication.image || publication.image === "default.png") return;

        const img = new Image();
        img.src = `${Global.urlApi}publication/media/${publication.image}`;
        img.onload = () => {
            setIsPortrait(img.height > img.width);
        };
    }, [publication.image]);

    // ✨ Mostrar publicación si es nueva
    useEffect(() => {
        if (isFresh) {
            const timer = setTimeout(() => setVisible(true), 30);
            return () => clearTimeout(timer);
        }
    }, [isFresh]);

    // 🧼 Cerrar menú al hacer clic fuera
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (!nodeRef.current?.contains(e.target)) {
                setShowMenu(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <CSSTransition
            in={visible && !isBeingDeleted}
            appear={false}
            timeout={300}
            classNames="fade-slide"
            nodeRef={nodeRef}
            unmountOnExit
        >
            {/* 🧩 Tarjeta Olympus para publicación */}
            <article ref={nodeRef} className={`olympus-post card mb-4 ${isFresh ? 'highlighted' : ''}`}>
                <div className="card-body">
                    {/* 👤 Encabezado del post: avatar + nombre + menú ⋯ */}
                    <div className="post-header">
                        <div className="d-flex align-items-center">
                            <Link to={`/social/profile/${publication.user._id}`}>
                                <img
                                    src={buildAvatarUrl(publication.user.avatar) || avatar}
                                    alt="Avatar"
                                    className="post-avatar me-3"
                                />
                            </Link>
                            <div>
                                <h6 className="mb-0">{publication.user.name} {publication.user.surname}</h6>
                                <small className="text-muted">@{publication.user.nick}</small>
                            </div>
                        </div>

                        {/* ⋯ Menú de opciones si es el autor */}
                        {auth._id === publication.user._id && (
                            <div className="post__menu-wrapper text-end">
                                <button
                                    className="post__menu-toggle"
                                    onClick={() => setShowMenu(prev => !prev)}
                                    aria-label="Opciones"
                                >
                                    <i className="fa-solid fa-ellipsis-vertical"></i>
                                </button>

                                {showMenu && (
                                    <div className="post__menu-dropdown">
                                        <button
                                            className="post__menu-item"
                                            onClick={() => {
                                                onDelete(publication._id);
                                                setShowMenu(false);
                                            }}
                                        >
                                            <i className="fa-solid fa-trash-can me-2"></i>Eliminar
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* ✍️ Texto del post */}
                    <p className="post-text">{publication.text}</p>

                    {/* 🖼️ Imagen del post adaptada */}
                    {publication.image && publication.image !== "default.png" && (
                        <div className="post-image-wrapper mt-3">
                            <img
                                src={`${Global.urlApi}publication/media/${publication.image}`}
                                alt="Imagen de la publicación"
                                className={`post-image ${isPortrait ? 'portrait' : 'landscape'}`}
                            />
                        </div>
                    )}

                    {/* 💬 Sección de comentarios */}
                    <div className="comments-wrapper mt-4">
                        <CommentSection postId={publication._id} auth={auth} />
                    </div>
                </div>
            </article>
        </CSSTransition>
    );
};
