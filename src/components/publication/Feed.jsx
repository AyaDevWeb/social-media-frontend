import useAuth from '../../hooks/useAuth';
import { useOutletContext } from 'react-router-dom';
import React, { useState, useEffect, useRef } from 'react';
import { PublicationList } from '../publication/PublicationList';
import { secureFetch } from '../../helpers/secureFetch';
import { Global } from '../../helpers/global';
import { useSocket } from '../../context/SocketContext';
import '../../assets/css/feed.css';

export const Feed = () => {
    const socket = useSocket();
    const { auth } = useAuth();
    const { publications, setPublications } = useOutletContext();
    const [page, setPage] = useState(1);
    const [more, setMore] = useState(true);
    const [showSpinner, setShowSpinner] = useState(false);
    const publicationsEndRef = useRef(null);
    const [newPostsAvailable, setNewPostsAvailable] = useState(false);
    const [pendingPosts, setPendingPosts] = useState([]);
    const topOfFeedRef = useRef(null);

    // 🔄 Cargar publicaciones del feed
    const getFeed = async (targetPage) => {
        const timer = setTimeout(() => setShowSpinner(true), 500);

        try {
            const data = await secureFetch(`${Global.urlApi}publication/feed?page=${targetPage}`);
            clearTimeout(timer);
            setShowSpinner(false);

            if (data.status === "success") {
                setPublications(prev => targetPage === 1
                    ? data.publications
                    : [...prev, ...data.publications]
                );

                const totalLoaded = (targetPage - 1) * 5 + data.publications.length;
                if (data.publications.length === 0 || totalLoaded >= data.totalPublications) {
                    setMore(false);
                }
            }
        } catch (error) {
            console.error("Error al cargar el feed:", error);
        }
    };

    useEffect(() => {
        getFeed(page);
    }, [page]);

    const pendingText = pendingPosts.length === 1
        ? '1 nueva publicación lista para ver' 
        : `${pendingPosts.length} nuevas publicaciones listas para ver`;

    // 📡 Escuchar nuevas publicaciones en tiempo real
    useEffect(() => {
        if (!socket) return;

        socket.on('new-publication', (post) => {
            setPendingPosts(prev => [...prev, { ...post, isFresh: true }]);
            setNewPostsAvailable(true);
        });

        return () => socket.off('new-publication');
    }, [socket]);

    return (
        <div className="container-fluid feed__wrapper">
            <div className="row justify-content-center">
                <div className="col-lg-10 col-md-11 col-12 feed__content">

                    {/* 🔔 Banner de nuevas publicaciones */}
                    {newPostsAvailable && (
                        <div className="feed__banner feed__banner--new">
                            <div className="feed__banner-copy">
                                <i className="fa-solid fa-bell me-2"></i>
                                <span>{pendingText}</span>
                            </div>
                            <button
                                className="btn btn-refresh"
                                onClick={() => {
                                    setPublications(prev => [...pendingPosts, ...prev]);
                                    setPendingPosts([]);
                                    setNewPostsAvailable(false);
                                    topOfFeedRef.current?.scrollIntoView({ behavior: 'smooth' });
                                }}
                            >
                                Ver ahora
                            </button>
                        </div>
                    )}

                    {/* 📍 Punto de scroll para volver arriba */}
                    <div ref={topOfFeedRef}></div>

                    {/* 🧩 Lista de publicaciones */}
                    <PublicationList
                        publications={publications}
                        page={page}
                        setPage={setPage}
                        setPublications={setPublications}
                        userProfile={auth}
                        more={more}
                        showSpinner={showSpinner}
                        auth={auth}
                        publicationsEndRef={publicationsEndRef}
                    />
                </div>
            </div>
        </div>
    );
};
