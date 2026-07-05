// src/components/following/Followers.jsx
import React, { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { Global } from '../../helpers/global';
import { UserList } from '../user/UserList';
import { useUserProfile } from '../../hooks/useUserProfile';
import { secureFetch } from '../../helpers/secureFetch';

export const Followers = () => {
    const { userId } = useParams();
    const [users, setUsers] = useState([]);
    const [following, setFollowing] = useState([]);   // IDs de a quién sigo yo
    const [loading, setLoading] = useState(false);
    const [showSpinner, setShowSpinner] = useState(false);
    const [page, setPage] = useState(1);
    const [more, setMore] = useState(true);
    const usersEndRef = useRef(null);
    const { userProfile, loading: loadingProfile } = useUserProfile(userId);

    // 1) Cada vez que cambian userId o page, traemos esa página de "seguidores"
    useEffect(() => {
        const getFollowers = async () => {
            setLoading(true);
            const timer = setTimeout(() => setShowSpinner(true), 500);

            try {
                const data = await secureFetch(`${Global.urlApi}follow/followers/${userId}/${page}`);

                clearTimeout(timer);
                setShowSpinner(false);
                setLoading(false);

                if (data.status !== 'success' || !Array.isArray(data.follows)) {
                    setMore(false);
                    return;
                }

                // Extraemos el objeto que nos importa (quien sigue)
                const newUsers = data.follows.map(f => ({
                    ...f.user,
                    isFollowing: data.user_following.includes(f.user._id)
                }));

                // Fusionamos con previos y deduplicamos por _id
                setUsers(prev => {
                    const merged = [...prev, ...newUsers];
                    return merged.filter((u, i) =>
                        merged.findIndex(x => x._id === u._id) === i
                    );
                });

                // Actualizamos la lista de IDs que yo sigo
                setFollowing(data.user_following);

                // ¿Hay más páginas?
                if (newUsers.length === 0 || data.currentPage >= data.totalPages) {
                    setMore(false);
                }
            } catch (err) {
                console.error('Error loading followers:', err);
                clearTimeout(timer);
                setShowSpinner(false);
                setLoading(false);
                setMore(false);
            }
        };

        if (userId) getFollowers();
    }, [userId, page]);

    // 2) Función para cargar siguiente página
    const nextPage = () => {
        if (!loading && more) setPage(p => p + 1);
    };

    // 3) Unfollow: cambio de estado local
    const unfollow = async targetId => {
        try {
            const data = await secureFetch(`${Global.urlApi}follow/unfollow/${targetId}`, {
                method: 'DELETE'
            });

            if (data.status === 'success') {
                setUsers(prev =>
                    prev.map(u =>
                        u._id === targetId ? { ...u, isFollowing: false } : u
                    )
                );
                setFollowing(prev => prev.filter(id => id !== targetId));
            }
        } catch (err) {
            console.error('Error unfollow:', err);
        }
    };

    return (
        <>
            <header className="content__header">
                <h1 className="content__title">Usuarios que siguen a {userProfile.name} {userProfile.surname}</h1>
            </header>

            <UserList
                users={users}
                following={following}
                setUsers={setUsers}
                setFollowing={setFollowing}
                loading={loading}
                showSpinner={showSpinner}
                more={more}
                nextPage={nextPage}
                usersEndRef={usersEndRef}
                unfollow={unfollow}
            />
        </>
    );
};

export default Followers;
