import { useState, useEffect } from "react";
import { followService } from "../../../services/followService.js";
import "../../../assets/css/UserPreview.css";
import avatar from "../../../assets/img/user.png"; 
import { Link } from "react-router-dom";
import useAuth from "../../../hooks/useAuth.jsx";
import { Global } from "../../../helpers/global"; 
import { buildAvatarUrl } from "../../../helpers/avatar";

/**
 * Componente que muestra la información emergente de un usuario
 * junto con su avatar, nombre, biografía y botón de seguir.
 *
 * Props:
 * - user: objeto con los datos básicos del usuario (id, name, surname, avatar)
 * - fullUser: objeto con los datos completos del usuario (bio, nick, avatar actualizado)
 * - floating: booleano que indica si se usa como popup flotante
 */
const UserPreview = ({ user, fullUser, floating = false }) => {
    const [isFollowing, setIsFollowing] = useState(null); // Estado local para saber si el usuario está siendo seguido
    const { auth, counters, updateCounters } = useAuth(); // 🔐 Accede al usuario autenticado y sus contadores
    const userAvatarSrc = buildAvatarUrl(fullUser?.avatar || user.avatar) || avatar;

    // 🔍 Verifica si el usuario autenticado ya sigue al usuario mostrado
    useEffect(() => {
        const checkFollow = async () => {
            try {
                const token = auth?.token || localStorage.getItem("token");
                const cleanUserId = user._id?.trim();

                if (cleanUserId && token) {
                    // ✅ Usa la URL base desde Global para mantener consistencia entre entornos
                    const result = await followService.isFollowing(cleanUserId, token, Global.urlApi);
                    setIsFollowing(result); // Actualiza el estado según la respuesta del backend
                }
            } catch (err) {
                console.error("Error al verificar seguimiento", err);
            }
        };

        checkFollow();
    }, [user._id, auth?.token]);

    // 🔁 Alterna entre seguir y dejar de seguir al usuario
    const handleFollowToggle = async () => {
        try {
            const token = auth?.token || localStorage.getItem("token");
            const cleanUserId = user._id?.trim();

            if (!cleanUserId || !token) return;

            if (isFollowing) {
                // ➖ Si ya lo sigue, lo deja de seguir
                const res = await followService.unfollow(cleanUserId, token, Global.urlApi);
                if (res.status === "success") {
                    setIsFollowing(false); // Actualiza el estado local
                    updateCounters({ following: counters.following - 1 }); // Actualiza contador global
                }
            } else {
                // ➕ Si no lo sigue, lo empieza a seguir
                const res = await followService.follow(cleanUserId, token, Global.urlApi);
                if (res.status === "success") {
                    setIsFollowing(true); // Actualiza el estado local
                    updateCounters({ following: counters.following + 1 }); // Actualiza contador global
                }
            }
        } catch (err) {
            console.error("Error al cambiar estado de seguimiento", err);
        }
    };

    return (
        <div className={floating ? "floating-user-preview" : "user-preview-wrapper"}>
            <div className={`user-preview-popup ${floating ? "visible-popup" : ""}`}>

                {/* 🔗 Enlace al perfil del usuario */}
                <Link to={`/social/profile/${fullUser?._id || user._id}`} className="user-preview__link">
                    {/* 🖼️ Avatar del usuario */}
                    <img
                        src={userAvatarSrc}
                        alt={`${fullUser?.name || user.name} ${fullUser?.surname || user.surname}`}
                        className="user-preview__avatar"
                    />

                    {/* 🧑 Nombre completo */}
                    <span className="user-preview__name">
                        {fullUser?.name || user.name} {fullUser?.surname || user.surname}
                    </span>
                </Link>

                {/* 🧑 Nick del usuario */}
                <p className="user-preview__nick">
                    {(fullUser?.nick || user.nick) ?? "Sin nick"}
                </p>

                {/* 📝 Biografía del usuario */}
                <p className="user-preview__bio">
                    {fullUser
                        ? fullUser.bio?.trim().length > 0
                            ? fullUser.bio
                            : "Sin descripción disponible"
                        : "Cargando biografía..."}
                </p>

                {/* 🔘 Botón de seguir / dejar de seguir */}
                {user._id !== auth._id && (
                    <button
                        className={`follow-button ${isFollowing ? "following" : "not-following"}`}
                        onClick={handleFollowToggle}
                        disabled={isFollowing === null} // ⏳ Desactiva el botón mientras se carga el estado
                    >
                        {isFollowing !== null
                            ? isFollowing
                                ? "Siguiendo"
                                : "Seguir"
                            : "Cargando..."}
                    </button>
                )}
            </div>
        </div>
    );
};

export default UserPreview;
