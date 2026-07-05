import React, { useState, useRef, useEffect } from 'react';
import useAuth from '../../../hooks/useAuth';
import { Global } from '../../../helpers/global';
import { Link } from 'react-router-dom';
import { serializeForm } from '../../../../helpers/serializeForm.jsx';
import { buildAvatarUrl } from '../../../helpers/avatar';
import avatar from '../../../assets/img/user.png';
import useTemporaryStatus from '../../../hooks/useTemporaryStatus';
import { secureFetch } from '../../../helpers/secureFetch';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../../../assets/css/sidebar.css';

export const Sidebar = ({ onPublish }) => {
    const { auth, counters } = useAuth();
    const [saved, setSaved] = useTemporaryStatus('not_saved', 3000);
    const [previewImage, setPreviewImage] = useState(null);
    const [file, setFile] = useState(null);
    const formRef = useRef(null);
    const textareaRef = useRef(null);

    // 🖼️ Validación de imagen subida
    const handleImageChange = (e) => {
        const selectedFile = e.target.files?.[0];
        const allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];
        const maxSize = 2 * 1024 * 1024;

        if (!selectedFile) return;

        if (!allowedTypes.includes(selectedFile.type)) {
            toast.error("❌ Formato no permitido. Solo JPG, PNG o GIF.");
            e.target.value = '';
            setFile(null);
            setPreviewImage(null);
            return;
        }

        if (selectedFile.size > maxSize) {
            toast.error("❌ La imagen es demasiado grande (máximo 2MB).");
            e.target.value = '';
            setFile(null);
            setPreviewImage(null);
            return;
        }

        setFile(selectedFile);
        setPreviewImage(URL.createObjectURL(selectedFile));
        setSaved('not_saved');
    };

    // 📝 Guardar publicación
    const savePublication = async (e) => {
        e.preventDefault();
        const newPublication = SerializeForm(e.target);
        newPublication.user = auth._id;

        try {
            const data = await secureFetch(Global.urlApi + 'publication/save', {
                method: 'POST',
                body: JSON.stringify(newPublication),
            });

            if (data.status === 'success') {
                let finalPublication = { ...data.publication, user: auth };

                // 📤 Subir imagen si existe
                if (file) {
                    const formData = new FormData();
                    formData.append('image', file);

                    const uploadData = await secureFetch(
                        Global.urlApi + 'publication/upload/' + data.publication._id,
                        {
                            method: 'POST',
                            body: formData,
                        }
                    );

                    if (!uploadData || uploadData.status !== 'success') {
                        toast.error(uploadData?.message || '❌ La imagen no se ha podido subir.');
                        setFile(null);
                        setPreviewImage(null);
                        formRef.current?.reset();
                        return;
                    }

                    if (uploadData.status === 'success') {
                        finalPublication.image = uploadData.file.filename;
                    }
                }

                if (onPublish) {
                    finalPublication.isFresh = true;
                    onPublish(finalPublication);
                }

                setSaved('saved');
                formRef.current?.reset();
                setFile(null);
                setPreviewImage(null);
                textareaRef.current?.focus();
            } else {
                setSaved('error');
            }
        } catch (err) {
            console.error('Error al guardar la publicación:', err);
            setSaved('error');
        }
    };

    return (
        <aside className="layout__aside">
            {/* 👋 Encabezado de bienvenida */}
            <header className="aside__header">
                <h1 className="aside__title">Hola, {auth.name}</h1>
            </header>

            <div className="aside__container">
                {/* 👤 Información del perfil */}
                <div className="aside__profile-info">
                    <div className="profile-info__general-info">
                        <div className="general-info__container-avatar">
                            <img
                                src={buildAvatarUrl(auth.avatar) || avatar}
                                className="container-avatar__img"
                                alt="Foto de perfil"
                            />
                        </div>

                        <div className="general-info__container-names">
                            <Link to={`/social/profile/${auth._id}`} className="container-names__name">
                                {auth.name} {auth.surname}
                            </Link>
                            <div>
                                <Link to={`/social/profile/${auth._id}`} className="container-names__nickname">
                                    {auth.nick}
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* 📊 Estadísticas del usuario */}
                    <div className="profile-info__stats">
                        <div className="stats__following">
                            <Link to={`/social/following/${auth._id}`} className="following__link">
                                <span className="following__title">Siguiendo</span>
                                <span className="following__number">{counters.following}</span>
                            </Link>
                        </div>

                        <div className="stats__following">
                            <Link to={`/social/followers/${auth._id}`} className="following__link">
                                <span className="following__title">Seguidores</span>
                                <span className="following__number">{counters.followed}</span>
                            </Link>
                        </div>

                        <div className="stats__following">
                            <Link to={`/social/profile/${auth._id}`} className="following__link">
                                <span className="following__title">Publicaciones</span>
                                <span className="following__number">{counters.publications}</span>
                            </Link>
                        </div>
                    </div>
                </div>

                {/* 📝 Formulario de publicación */}
                <div className="aside__container-form">
                    {saved === 'saved' && (
                        <div className="alert alert-success">
                            ¡Publicada correctamente!
                            <span className="close" onClick={() => setSaved('not_saved')}></span>
                        </div>
                    )}

                    {saved === 'error' && (
                        <div className="alert alert-danger">
                            ¡No se ha publicado nada!
                            <span className="close" onClick={() => setSaved('not_saved')}></span>
                        </div>
                    )}

                    {saved === 'image_too_large' && (
                        <div className="alert alert-danger">
                            ¡La imagen es demasiado grande! (Máximo 2MB)
                            <span className="close" onClick={() => setSaved('not_saved')}></span>
                        </div>
                    )}

                    <form
                        ref={formRef}
                        id="publication-form"
                        className="container-form__form-post"
                        onSubmit={savePublication}
                    >
                        {/* 📝 Campo de texto */}
                        <div className="form-post__inputs">
                            <label htmlFor="text" className="form-post__label">
                                ¿Qué estás pensando hoy?
                            </label>
                            <textarea
                                ref={textareaRef}
                                name="text"
                                className="form-post__textarea"
                                placeholder="Escribe tu publicación..."
                            />
                        </div>

                        {/* 🖼️ Campo de imagen */}
                        <div className="form-post__inputs">
                            <label htmlFor="avatar" className="form-post__label">
                                Sube tu foto
                            </label>
                            <input
                                type="file"
                                name="avatar"
                                id="file"
                                className="form-post__image"
                                onChange={handleImageChange}
                            />
                            {previewImage && (
                                <img src={previewImage} alt="Vista previa" className="preview-image" />
                            )}
                        </div>

                        {/* 📤 Botón de envío */}
                        <input type="submit" value="Enviar" className="form-post__btn-submit" />
                    </form>
                </div>
            </div>
        </aside>
    );
};
