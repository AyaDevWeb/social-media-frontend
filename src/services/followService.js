// src/services/followService.js

// 🌐 Usamos la variable del entorno (.env) para definir la URL base de la API
const API_URL = import.meta.env.VITE_API_BASE_URL;

// 🛠️ Servicio que gestiona las acciones de seguimiento entre usuarios
export const followService = {
    /**
     * 🔍 Comprueba si el usuario autenticado ya sigue a otro usuario.
     * @param {string} userIdToCheck - ID del usuario que queremos verificar.
     * @param {string} token - Token de autenticación del usuario actual.
     * @returns {boolean} - true si lo sigue, false si no.
     */
    async isFollowing(userIdToCheck, token) {
        try {
            const res = await fetch(`${API_URL}/api/follow/check/${userIdToCheck}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            // ⚠️ Si la respuesta no es OK, mostramos el error y devolvemos false
            if (!res.ok) {
                const errorText = await res.text();
                console.error("Error al verificar seguimiento:", errorText);
                return false;
            }

            // ✅ Si la respuesta es válida, devolvemos el estado de seguimiento
            const data = await res.json();
            return data.isFollowing;
        } catch (error) {
            console.error("Excepción en isFollowing:", error);
            return false;
        }
    },

    /**
     * ➕ Envía una petición para seguir a otro usuario.
     * @param {string} userIdToFollow - ID del usuario que queremos seguir.
     * @param {string} token - Token de autenticación del usuario actual.
     * @returns {object} - Respuesta del servidor (puede incluir estado o mensaje).
     */
    async follow(userIdToFollow, token) {
        const res = await fetch(`${API_URL}/api/follow/save`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ followed: userIdToFollow }),
        });

        // 🧠 Manejo seguro de la respuesta: intentamos parsear como JSON
        const text = await res.text();
        try {
            return JSON.parse(text);
        } catch (err) {
            console.warn("Respuesta no JSON en follow:", text);
            return { success: false };
        }
    },

    /**
     * ➖ Envía una petición para dejar de seguir a un usuario.
     * @param {string} userIdToUnfollow - ID del usuario que queremos dejar de seguir.
     * @param {string} token - Token de autenticación del usuario actual.
     * @returns {object} - Respuesta del servidor (puede incluir estado o mensaje).
     */
    async unfollow(userIdToUnfollow, token) {
        const res = await fetch(`${API_URL}/api/follow/unfollow/${userIdToUnfollow}`, {
            method: 'DELETE',
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        // 🧠 Manejo seguro de la respuesta: intentamos parsear como JSON
        const text = await res.text();
        try {
            return JSON.parse(text);
        } catch (err) {
            console.warn("Respuesta no JSON en unfollow:", text);
            return { success: false };
        }
    },
};
