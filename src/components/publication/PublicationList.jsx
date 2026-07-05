import React, { useRef, useEffect, useState } from 'react';
import '../../assets/css/PublicationList.css';
import { Global } from '../../helpers/global';
import { secureFetch } from '../../helpers/secureFetch';
import { TransitionGroup } from 'react-transition-group';
import { AnimatedPost } from './AnimatedPost';
import '../../assets/css/modalConfirm.css';

export const PublicationList = ({
    publications,
    setPublications,
    page,
    setPage,
    userProfile,
    more,
    showSpinner,
    auth
}) => {
    const publicationsEndRef = useRef(null);
    const [loading, setLoading] = useState(false);
    const [postToDelete, setPostToDelete] = useState(null);
    const [confirmId, setConfirmId] = useState(null);

    // 🔄 Cargar siguiente página
    const nextPage = () => {
        const next = page + 1;
        setPage(next); // Dispara `getFeed` automáticamente desde `Feed`

        setTimeout(() => {
            publicationsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 300);
    };

    // 🗑️ Abrir modal de confirmación
    const handleDelete = (id) => {
        setConfirmId(id);
    };

    // ✅ Eliminar publicación confirmada
    useEffect(() => {
        if (postToDelete) {
            setTimeout(async () => {
                try {
                    const data = await secureFetch(`${Global.urlApi}publication/delete/${postToDelete}`, {
                        method: 'DELETE'
                    });
                    if (data?.status === 'success') {
                        setPublications(prev => prev.filter(pub => pub._id !== postToDelete));
                    } else {
                        console.warn('No se pudo borrar la publicación');
                    }
                } catch (err) {
                    console.error('Error al borrar publicación:', err);
                } finally {
                    setPostToDelete(null);
                }
            }, 300);
        }
    }, [postToDelete]);

    // ✅ Cerrar modal al hacer clic fuera
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (e.target.classList.contains('modal-overlay')) {
                setConfirmId(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <>
            {/* 🧩 Lista animada de publicaciones */}
            <TransitionGroup className="content__posts">
                {publications.map(pub => (
                    <AnimatedPost
                        key={pub._id}
                        publication={pub}
                        auth={auth}
                        onDelete={handleDelete}
                        isFresh={!!pub.isFresh}
                        isBeingDeleted={pub._id === postToDelete}
                    />
                ))}
            </TransitionGroup>

            {/* 📍 Punto de scroll para cargar más */}
            <div ref={publicationsEndRef}></div>

            {/* 🔄 Botón para cargar más publicaciones */}
            {more && (
                <div className="d-flex justify-content-center mt-4">
                    {showSpinner ? (
                        <div className="spinner">Cargando...</div>
                    ) : (
                        <button className="btn btn-purple" onClick={nextPage}>
                            Ver más publicaciones
                        </button>
                    )}
                </div>
            )}

            {/* ⚠️ Modal de confirmación de borrado */}
            {confirmId && (
                <div className="modal-overlay">
                    <div className="confirm-modal">
                        <div className="modal-icon">⚠️</div>
                        <p className="modal-dark">
                            ¿Estás seguro de que quieres eliminar esta publicación?
                        </p>
                        <div className="modal-buttons">
                            <button
                                className="btn-delete"
                                onClick={() => {
                                    setPostToDelete(confirmId);
                                    setConfirmId(null);
                                }}
                            >
                                Eliminar
                            </button>
                            <button className="btn-cancel" onClick={() => setConfirmId(null)}>
                                Cancelar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};
