import React, { useContext, useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import useAuth from '../../../hooks/useAuth';
import { Global } from '../../../helpers/global';
import avatar from '../../../assets/img/user.png';
import { FancyToggle } from '../../common/FancyToggle';
import { useChat } from '../../../context/ChatContext';
import { ThemeContext } from '../../../context/Theme.jsx';
import logo from '../../../assets/img/logo.png';
import { buildAvatarUrl } from '../../../helpers/avatar';
import '../../../assets/css/nav.css';

export const Nav = () => {
    const { auth } = useAuth();
    const { unreadCount } = useChat();
    const { darkMode, setDarkMode } = useContext(ThemeContext);

    const avatarSrc = buildAvatarUrl(auth.avatar) || avatar;

    const badgeRef = useRef(null);
    const prevUnread = useRef(0);

    useEffect(() => {
        const el = badgeRef.current;
        if (!el) return;
        // animate only when unread increases
        if (unreadCount > prevUnread.current) {
            el.classList.add('animate');
            // remove after the animation duration
            const t = setTimeout(() => el.classList.remove('animate'), 1400);
            return () => clearTimeout(t);
        }
        prevUnread.current = unreadCount;
    }, [unreadCount]);

    return (
        <nav className="navbar navbar-expand-md nav__topbar">
            <div className="container-fluid">
                {/* 🔰 Logo */}
                <NavLink to="/social" className="navbar-brand">
                    <img src={logo} alt="Logo" className="topbar__logo-img" />
                </NavLink>

                {/* 🍔 Botón hamburguesa */}
                <button
                    className="navbar-toggler"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#navbarContent"
                    aria-controls="navbarContent"
                    aria-expanded="false"
                    aria-label="Toggle navigation"
                >
                    <span className="navbar-toggler-icon"></span>
                </button>

                {/* 📂 Contenido colapsable */}
                <div className="collapse navbar-collapse" id="navbarContent">
                    <ul className="navbar-nav me-auto mb-2 mb-md-0 topbar__nav">
                        <li className="nav-item">
                            <NavLink to="/social" className={({isActive}) => `nav-link topbar__link ${isActive ? 'active' : ''}`}>
                                <i className="fa-solid fa-house"></i> Inicio
                            </NavLink>
                        </li>
                        <li className="nav-item">
                            <NavLink to="/social/feed" className={({isActive}) => `nav-link topbar__link ${isActive ? 'active' : ''}`}>
                                <i className="fa-solid fa-list"></i> Timeline
                            </NavLink>
                        </li>
                        <li className="nav-item">
                            <NavLink to="/social/people" className={({isActive}) => `nav-link topbar__link ${isActive ? 'active' : ''}`}>
                                <i className="fa-solid fa-user"></i> Gente
                            </NavLink>
                        </li>
                        <li className="nav-item position-relative">
                            <NavLink to="/social/chat" className={({isActive}) => `nav-link topbar__link topbar__chat ${isActive ? 'active' : ''}`}>
                                <i className="fa-solid fa-comments"></i> Chat
                                {unreadCount > 0 && (
                                    <span ref={badgeRef} className="topbar__badge" aria-live="polite" aria-label={`${unreadCount} mensajes sin leer`}>{unreadCount > 99 ? '99+' : unreadCount}</span>
                                )}
                            </NavLink>
                        </li>
                    </ul>

                    {/* 👤 Perfil + Dropdown */}
                    <div className="d-flex align-items-center gap-3">
                        <FancyToggle />
                        <div className="dropdown">
                            <button
                                className="btn dropdown-toggle topbar__profile"
                                type="button"
                                id="dropdownMenuButton"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                            >
                                <img
                                    src={avatarSrc}
                                    alt="Avatar"
                                    className="topbar__avatar"
                                />
                                <div className="topbar__info">
                                    <span className="topbar__name">{auth.nick}</span>
                                    <span className="topbar__role">Mi perfil</span>
                                </div>
                            </button>
                            <ul className="dropdown-menu dropdown-menu-end" aria-labelledby="dropdownMenuButton">
                                <li className="dropdown-header p-3 profile-dropdown-header">
                                    <div className="d-flex align-items-center gap-2">
                                        <img
                                            src={avatarSrc}
                                            alt="Avatar"
                                            className="dropdown-profile-avatar"
                                        />
                                        <div>
                                            <div className="dropdown-profile-name">{auth.nick}</div>
                                            <NavLink to={`/social/profile/${auth._id}`} className="text-decoration-none small text-muted">Ver perfil</NavLink>
                                        </div>
                                    </div>
                                </li>
                                <li><hr className="dropdown-divider" /></li>
                                <li>
                                    <NavLink to="/social/config" className="dropdown-item">
                                        <i className="fa-solid fa-gear me-2"></i> Configuración
                                    </NavLink>
                                </li>
                                <li>
                                    <NavLink to="/social/logout" className="dropdown-item">
                                        <i className="fa-solid fa-arrow-right-from-bracket me-2"></i> Cerrar sesión
                                    </NavLink>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    );
};
