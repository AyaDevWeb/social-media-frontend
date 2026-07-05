import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { toast } from 'react-toastify';

export const Logout = () => {
    const navigate = useNavigate();
    const { setAuth, setCounters } = useAuth();

    useEffect(() => {
        // Elimina los datos almacenados localmente
        localStorage.clear();

        // Restaura el estado de autenticación y contadores a su valor inicial
        setAuth({});
        setCounters({});

        toast.success("Has cerrado sesión correctamente.");

        // Redirige a la página de login
        navigate('/login');
    }, []);

    return null;
};
