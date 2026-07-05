import React, { useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import useAuth from '../../../hooks/useAuth';
import Spinner from '../../common/Spinner';
import { Sidebar } from './Sidebar';
import { Nav } from './Nav';
import '../../../assets/css/styles.css';
import '../../../assets/css/privateLayout.css';

export const PrivateLayout = () => {
    const { auth, loading } = useAuth();
    const [publications, setPublications] = useState([]);
    const [page, setPage] = useState(1);
    const [more, setMore] = useState(true);

    const handleNewPublication = (newPost) => {
        setPublications(prev => [newPost, ...prev]);
    };

    if (loading) return <Spinner />;

    return (
        <>
            {/* 🔝 Barra superior horizontal */}
            <Nav />

            <div className="container-fluid layout__main">
                <div className="row">
                    {/* 📝 Feed y contenido principal */}
                    <div className="col-md-9 layout__content-wrapper">
                        {auth._id ? (
                            <Outlet context={{ publications, setPublications, page, setPage, more, setMore }} />
                        ) : (
                            <Navigate to="/login" state={{ expiredSession: true }} replace />
                        )}
                    </div>

                    {/* 📎 Sidebar a la derecha */}
                    <div className="col-md-3 layout__aside-wrapper">
                        <Sidebar onPublish={handleNewPublication} />
                    </div>
                </div>
            </div>
        </>
    );
};
