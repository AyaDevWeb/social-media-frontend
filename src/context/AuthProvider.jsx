import React, { createContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Global } from '../helpers/global';
import { secureFetch } from '../helpers/secureFetch';

/**
 * AuthContext
 *
 * Contexto global de autenticación.
 * Contiene los datos del usuario actual, contadores, estado de sesión, y control de carga.
 */
export const AuthContext = createContext();

/**
 * AuthProvider
 *
 * Proveedor de autenticación que gestiona:
 * - Validación del token JWT
 * - Obtención del perfil y contadores del usuario
 * - Manejo de expiración de sesión
 *
 * @component
 * @param {ReactNode} children - Componentes hijos que tendrán acceso a los datos de autenticación
 */
export const AuthProvider = ({ children }) => {
    const [auth, setAuth] = useState({});          // Datos del usuario autenticado
    const [counters, setCounters] = useState({});  // Contadores de actividad del usuario
    const [loading, setLoading] = useState(true);  // Estado de carga para sincronizar el inicio
    const navigate = useNavigate();

    // Efecto que ejecuta la autenticación del usuario al montar el proveedor
    useEffect(() => {
        authUser();
    }, []);

    /**
     * Actualiza los contadores individuales de forma segura
     * sin sobrescribir valores no incluidos.
     *
     * @param {Object} newCounters - Nuevos valores para actualizar
     */
    const updateCounters = (newCounters) => {
        setCounters(prev => ({
            following: newCounters.following ?? prev.following,
            followed: newCounters.followed ?? prev.followed,
            publications: newCounters.publications ?? prev.publications
        }));
    };

    /**
     * Función para autenticar al usuario actual usando el token guardado en localStorage.
     * Obtiene el perfil y contadores desde el backend.
     * Si el token es inválido o expiró, limpia la sesión y redirige al login.
     */
    const authUser = async () => {
        const isPrivateRoute = window.location.pathname.startsWith('/social');

        const handleExpiredSession = () => {
            localStorage.clear();
            setAuth({});
            setCounters({});

            // Marca la sesión como expirada en sessionStorage para que el login lo detecte
            if (isPrivateRoute) {
                sessionStorage.setItem('expiredSession', 'true');
                navigate('/login', { replace: true });
            }
        };

        const user = localStorage.getItem("user");
        const token = localStorage.getItem("token");

        // Si no hay datos de sesión, redirige
        if (!user || !token) {
            setAuth({});
            setCounters({});

            if (isPrivateRoute) {
                handleExpiredSession();
            }

            setLoading(false);
            return;
        }

        const userObj = JSON.parse(user);
        const userId = userObj.id;

        try {
            // Peticiones paralelas para perfil y contadores
            const [data, dataCounters] = await Promise.all([
                secureFetch(Global.urlApi + "user/profile/" + userId),
                secureFetch(Global.urlApi + "user/counters/" + userId)
            ]);

            // Si ambas respuestas fueron exitosas, actualiza el estado
            if (data?.status === "success" && dataCounters?.status === "success") {
                setAuth(data.user);
                setCounters(dataCounters);
            } else {
                throw new Error("Token inválido o expirado");
            }
        } catch (error) {
            handleExpiredSession();
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthContext.Provider
            value={{ auth, setAuth, counters, setCounters, updateCounters, loading, setLoading }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export default AuthProvider;
