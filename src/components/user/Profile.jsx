import React, { useState, useEffect, useRef } from 'react';
import avatar from '../../assets/img/user.png';
import defaultCover from '../../assets/img/default-cover.jpg';
import { Link, useParams, useOutletContext } from 'react-router-dom';
import { useUserProfile } from '../../hooks/useUserProfile';
import useAuth from '../../hooks/useAuth';
import { Global } from '../../helpers/global';
import { buildAvatarUrl } from '../../helpers/avatar';
import { secureFetch } from '../../helpers/secureFetch';
import { PublicationList } from '../publication/PublicationList';
import '../../assets/css/profile.css';
import '../../assets/css/sidebar.css';

export const Profile = () => {
    const { userId } = useParams();
    const { auth, updateCounters, counters } = useAuth();
    const idToFetch = userId && userId !== auth?._id ? userId : auth?._id;
    const { data, loading } = useUserProfile(idToFetch);
    const [iFollow, setIfollow] = useState(false);
    const [following, setFollowing] = useState([]);
    const { publications, setPublications } = useOutletContext();
    const [page, setPage] = useState(1);
    const [more, setMore] = useState(true);
    const [showSpinner, setShowSpinner] = useState(false);
    const publicationsEndRef = useRef(null);

    const [profileCounters, setProfileCounters] = useState({
        following: 0,
        followed: 0,
        publications: 0
    });

    // ✅ Procesar lista de seguidos
    useEffect(() => {
        if (Array.isArray(data?.following)) {
            setFollowing(data.following.map(f => f.followed));
        } else if (data?.following && typeof data.following === "object") {
            setFollowing([data.following.followed]);
        } else {
            setFollowing([]);
        }
    }, [data]);

    // ✅ Cargar publicaciones y contadores al recibir datos
    useEffect(() => {
        if (!loading && data?.user?._id) {
            setPublications([]);
            setPage(1);
            setMore(true);
            getCounters(data.user._id);
            getPublications(data.user._id);
        }
    }, [data]);

    // ✅ Verificar si sigo al usuario
    useEffect(() => {
        setIfollow(data?.user?._id && following.includes(data.user._id));
    }, [following, data]);

    const followUser = async () => {
        try {
            const res = await secureFetch(`${Global.urlApi}follow/save`, {
                method: "POST",
                body: JSON.stringify({ followed: data.user._id })
            });
            if (res.status === "success") {
                setFollowing(prev => [...prev, data.user._id]);
                setIfollow(true);
                updateCounters({ following: counters.following + 1 });
                getCounters(data.user._id);
            }
        } catch (err) {
            console.error("Error al seguir usuario:", err);
        }
    };

    const unfollowUser = async () => {
        try {
            const res = await secureFetch(`${Global.urlApi}follow/unfollow/${data.user._id}`, {
                method: "DELETE"
            });
            if (res.status === "success") {
                setFollowing(prev => prev.filter(id => id !== data.user._id));
                setIfollow(false);
                updateCounters({ following: counters.following - 1 });
                getCounters(data.user._id);
            }
        } catch (err) {
            console.error("Error al dejar de seguir usuario:", err);
        }
    };

    const getCounters = async (targetUserId) => {
        try {
            const res = await secureFetch(`${Global.urlApi}user/counters/${targetUserId}`);
            if (res.status === "success") {
                setProfileCounters({
                    following: res.following,
                    followed: res.followed,
                    publications: res.publications
                });
            }
        } catch (err) {
            console.error("Error al obtener contadores:", err);
        }
    };

    const getPublications = async (targetUserId, nextPage = 1) => {
        const timer = setTimeout(() => setShowSpinner(true), 500);
        try {
            const res = await secureFetch(`${Global.urlApi}publication/user/${targetUserId}?page=${nextPage}`);
            clearTimeout(timer);
            setShowSpinner(false);
            if (res.status === "success") {
                if (nextPage === 1) {
                    setPublications(res.publications);
                } else {
                    setPublications(prev => [...prev, ...res.publications]);
                }
                const totalLoaded = (nextPage - 1) * 5 + res.publications.length;
                if (res.publications.length === 0 || totalLoaded >= res.totalPublications) {
                    setMore(false);
                }
            }
        } catch (err) {
            console.error("Error al obtener publicaciones:", err);
        }
    };

    if (loading || !data?.user?._id) return <p>Cargando perfil...</p>;

    const userProfile = data.user;

    return (
        <>
            {/* 🏞️ Portada + avatar + info */}
            <section className="profile__header position-relative">
                <div className="profile__cover-wrapper">
                    <img
                        src={
                            userProfile.cover
                                ? Global.urlApi + "user/cover/" + userProfile.cover
                                : defaultCover
                        }
                        alt="Portada"
                        className="profile__cover-img"
                    />
                </div>

                <div className="profile__avatar-wrapper text-center">
                    <img
                        src={buildAvatarUrl(userProfile.avatar) || avatar}
                        alt="Avatar"
                        className="profile__avatar"
                    />

                    {/* ✅ Botón seguir/dejar de seguir debajo del avatar */}
                    {userProfile._id !== auth._id && (
                        <div className="mt-1 d-grid justify-content-center">
                            {iFollow ? (
                                <button className="btn btn-danger btn-sm btn-unfollow" onClick={unfollowUser}>
                                    Dejar de seguir
                                </button>
                            ) : (
                                <button className="btn btn-purple btn-sm btn-follow" onClick={followUser}>
                                    Seguir
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {/* 🧑 Información del usuario */}
                <div className="container profile__info text-center text-md-start">
                    <h2 className="profile__name">{userProfile.name} {userProfile.surname}</h2>
                    <p className="profile__location">📍 San Francisco, CA</p>
                    <p className="profile__nick">@{userProfile.nick}</p>
                </div>

                {/* 🧭 Submenú de navegación */}
                <div className="container mt-4">
                    <ul className="nav nav-pills profile__tabs justify-content-center">
                        <li className="nav-item"><a className="nav-link active" href="#"><i className="fa-solid fa-list me-2"></i>Timeline</a></li>
                        <li className="nav-item"><a className="nav-link" href="#"><i className="fa-solid fa-user me-2"></i>About</a></li>
                        <li className="nav-item"><a className="nav-link" href="#"><i className="fa-solid fa-users me-2"></i>Friends</a></li>
                        <li className="nav-item"><a className="nav-link" href="#"><i className="fa-solid fa-image me-2"></i>Photos</a></li>
                        <li className="nav-item"><a className="nav-link" href="#"><i className="fa-solid fa-video me-2"></i>Videos</a></li>
                    </ul>
                </div>
            </section>
            {/* 📊 Estadísticas del perfil */}
            <section className="container mb-4">
                <div className="row justify-content-center">
                    <div className="col-md-3">
                        <div className="card text-center">
                            <div className="card-body">
                                <Link to={`/social/following/${userProfile._id}`} className="text-decoration-none">
                                    <h6 className="mb-1">Siguiendo</h6>
                                    <span className="fw-bold">{profileCounters.following}</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div className="card text-center">
                            <div className="card-body">
                                <Link to={`/social/followers/${userProfile._id}`} className="text-decoration-none">
                                    <h6 className="mb-1">Seguidores</h6>
                                    <span className="fw-bold">{profileCounters.followed}</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div className="card text-center">
                            <div className="card-body">
                                <Link to={`/social/profile/${userProfile._id}`} className="text-decoration-none">
                                    <h6 className="mb-1">Publicaciones</h6>
                                    <span className="fw-bold">{profileCounters.publications}</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 🧩 Layout principal con sidebar izquierdo, publicaciones y sidebar derecho */}
            <section className="profile__layout container">
                <div className="row gx-4">

                    {/* 📘 Sidebar izquierdo: Biografía + redes */}
                    <aside className="col-md-3 profile__sidebar-left">
                        {userProfile.bio && (
                            <div className="card mb-3">
                                <div className="card-body">
                                    <h5 className="card-title">Sobre mí</h5>
                                    <p className="card-text">{userProfile.bio}</p>
                                </div>
                            </div>
                        )}
                        <div className="card">
                            <div className="card-body">
                                <h6 className="card-title">Redes sociales</h6>
                                <ul className="list-unstyled mb-0">
                                    <li>
                                        <i className="fa-brands fa-facebook me-2"></i>
                                        <a href="#" className="text-decoration-none">Facebook</a>
                                    </li>
                                    <li>
                                        <i className="fa-brands fa-twitter me-2"></i>
                                        <a href="#" className="text-decoration-none">Twitter</a>
                                    </li>
                                    <li>
                                        <i className="fa-brands fa-instagram me-2"></i>
                                        <a href="#" className="text-decoration-none">Instagram</a>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </aside>

                    {/* 📝 Publicaciones */}
                    <main className="col-md-6 profile__center">
                        <PublicationList
                            publications={publications}
                            setPublications={setPublications}
                            page={page}
                            setPage={setPage}
                            more={more}
                            setMore={setMore}
                            showSpinner={showSpinner}
                            publicationsEndRef={publicationsEndRef}
                            userId={userProfile._id}
                            auth={auth}
                        />
                    </main>

                    {/* 📊 Sidebar derecho */}
                    <aside className="col-md-3 profile__sidebar-right">
                        {/* Aquí puedes insertar widgets, sugerencias, contactos, etc. */}
                    </aside>
                </div>
            </section>
        </>
    );
};
