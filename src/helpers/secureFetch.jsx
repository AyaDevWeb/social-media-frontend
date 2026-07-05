import { toast } from 'react-toastify';

export const secureFetch = async (url, options = {}) => {
    const token = localStorage.getItem("token");

    const isFormData = options.body instanceof FormData;

    const headers = {
        Authorization: `Bearer ${token}`,
        ...(!isFormData && { "Content-Type": "application/json" }),
        ...options.headers
    };

    const response = await fetch(url, {
        ...options,
        headers,
        credentials: "include" // Permite que la petición incluya cookies/autenticación cross-origin
    });

    if (response.status === 401) {
        toast.error("⚠️ Tu sesión ha expirado. Inicia sesión nuevamente.");
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setTimeout(() => {
            window.location.href = "/login";
        }, 2000);

        return null;
    }

    try {
        return await response.json();
    } catch (err) {
        toast.error("❌ Error al procesar la respuesta del servidor.");
        return null;
    }
};
