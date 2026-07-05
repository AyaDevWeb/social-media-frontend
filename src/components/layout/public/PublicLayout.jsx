import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { Header } from './Header';
import useAuth from '../../../hooks/useAuth';
import Spinner from '../../common/Spinner';

export const PublicLayout = () => {

    const { auth, loading } = useAuth();  // Obtiene el estado de autenticación y carga

    
    // Muestra un spinner mientras se cargan los datos de autenticación
    if (loading) {
        return <Spinner/>;
    }

    return (
        <>
            {/* Cabecera común para las rutas públicas */}
            <Header />

            {/* Contenido principal */}
            <section className='layout__content'>
                {/* Outlet es un espacio reservado para las rutas hijas */}
                {/* Condición para restringir el acceso una vez logueado al login y registro */}
                {!auth._id ?
                    <Outlet />
                    :
                    // Redirige al área privada si ya hay un usuario autenticado
                    <Navigate to="/social" />
                }
            </section>
        </>
    );
}
