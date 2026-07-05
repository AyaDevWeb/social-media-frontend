import { useState, useEffect } from 'react';
import { Global } from '../helpers/global';
import useAuth from '../hooks/useAuth';
import { secureFetch } from '../helpers/secureFetch';

export const useUserProfile = (userId) => {
    const { auth } = useAuth();
    const [userProfile, setUserProfile] = useState({});
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState({});
    const following = Array.isArray(data?.following) ? data.following : [];
    const followed = Array.isArray(data?.followed) ? data.followed : [];
    const publications = data?.publications || 0;

    useEffect(() => {
        if (!auth || !auth._id) return;

        const idToFetch = userId && userId !== auth._id ? userId : auth._id;

        if (!idToFetch || typeof idToFetch !== "string") {
            console.error("ID de usuario no válido:", idToFetch);
            setLoading(false);
            return;
        }

        const getProfile = async () => {
            try {

                const responseData = await secureFetch(`${Global.urlApi}user/profile/${String(idToFetch).trim()}`);

                if (responseData.status === 'success') {
                    setData(responseData);
                    setUserProfile(responseData.user || {});
                } else {
                    console.error("Error en la API:", responseData.message);
                }
            } catch (error) {
                console.error('Error al obtener el perfil:', error);
            } finally {
                setLoading(false);
            }
        };

        getProfile();
    }, [userId, auth]);

    return { userProfile, data, following, followed, publications, loading, setData };
};
