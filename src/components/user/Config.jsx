import React, { useRef, useState } from 'react';
import useAuth from '../../hooks/useAuth';
import { Global } from '../../helpers/global';
import avatar from '../../assets/img/user.png';
import defaultCover from '../../assets/img/default-cover.jpg';
import { SerializeForm } from '../../helpers/serializeForm';
import useTemporaryStatus from '../../hooks/useTemporaryStatus';
import { secureFetch } from '../../helpers/secureFetch';
import { buildAvatarUrl } from '../../helpers/avatar';
import '../../assets/css/config.css';

export const Config = () => {
    const { auth, setAuth } = useAuth();
    const [previewImage, setPreviewImage] = useState(null);
    const [previewCover, setPreviewCover] = useState(null);
    const [saved, setSaved] = useTemporaryStatus("not_saved", 3000);
    const avatarInputRef = useRef(null);
    const coverInputRef = useRef(null);

    const handleImageChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const imageUrl = URL.createObjectURL(file);
            setPreviewImage(imageUrl);
        }
    };

    const handleCoverChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const imageUrl = URL.createObjectURL(file);
            setPreviewCover(imageUrl);
        }
    };

    const updateUser = async (e) => {
        e.preventDefault();
        let newDataUser = SerializeForm(e.target);
        delete newDataUser.avatar;
        delete newDataUser.cover;

        const data = await secureFetch(Global.urlApi + "user/update", {
            method: "PUT",
            body: JSON.stringify(newDataUser)
        });

        if (data.status === "success" && data.user) {
            delete data.user.password;
            setAuth(data.user);
            setSaved("saved");
        } else {
            setSaved("error");
        }

        const avatarFile = avatarInputRef.current?.files?.[0];
        if (data.status === "success" && avatarFile) {
            const formData = new FormData();
            formData.append('avatar', avatarFile);

            const uploadData = await secureFetch(Global.urlApi + "user/upload", {
                method: "POST",
                body: formData
            });

            if (uploadData.status === "success" && uploadData.user) {
                delete uploadData.user.password;
                setAuth(uploadData.user);
                setSaved("saved");
            } else {
                setSaved("error");
            }
        }

        const coverFile = coverInputRef.current?.files?.[0];
        if (data.status === "success" && coverFile) {
            const formData = new FormData();
            formData.append('cover', coverFile);

            const uploadCover = await secureFetch(Global.urlApi + "user/upload-cover", {
                method: "POST",
                body: formData
            });

            if (uploadCover.status === "success" && uploadCover.user) {
                delete uploadCover.user.password;
                setAuth(uploadCover.user);
                setSaved("saved");
            } else {
                setSaved("error");
            }
        }
    };

    return (
        <>
            <header className="content__header config-page__header">
                <h1 className="content__title">Ajustes</h1>
                <p className="config-page__subtitle">
                    Personaliza tu perfil y mantén actualizada tu información pública.
                </p>
            </header>

            <div className="content__posts config-page">
                {saved === "saved" && (
                    <div className="alert alert-success config-alert" role="status">
                        ¡Usuario actualizado correctamente!
                        <span className="close" onClick={() => setSaved("not_saved")}>&times;</span>
                    </div>
                )}
                {saved === "error" && (
                    <div className="alert alert-danger config-alert" role="alert">
                        ¡El usuario no se ha actualizado!
                        <span className="close" onClick={() => setSaved("not_saved")}>&times;</span>
                    </div>
                )}

                <form className="config-form config-layout" onSubmit={updateUser}>
                    <section className="config-card config-card--media">
                        <h2 className="config-card__title">Imágenes de perfil</h2>

                        <div className="config-cover-preview">
                            <img
                                src={previewCover || (auth.cover
                                    ? Global.urlApi + "user/cover/" + auth.cover
                                    : defaultCover)}
                                className="config-cover-preview__img"
                                alt="Imagen de portada"
                            />
                        </div>

                        <div className="config-avatar-preview">
                            <img
                                src={previewImage || buildAvatarUrl(auth.avatar) || avatar}
                                className="config-avatar-preview__img"
                                alt="Foto de perfil"
                            />
                        </div>

                        <div className="config-file-grid">
                            <div className="config-file-field">
                                <label htmlFor="file">Avatar</label>
                                <input
                                    type="file"
                                    name="avatar"
                                    id="file"
                                    ref={avatarInputRef}
                                    onChange={handleImageChange}
                                    accept="image/*"
                                />
                            </div>

                            <div className="config-file-field">
                                <label htmlFor="cover">Portada</label>
                                <input
                                    type="file"
                                    name="cover"
                                    id="cover"
                                    ref={coverInputRef}
                                    onChange={handleCoverChange}
                                    accept="image/*"
                                />
                            </div>
                        </div>
                    </section>

                    <section className="config-card config-card--form">
                        <h2 className="config-card__title">Información personal</h2>

                        <div className="config-fields-grid">
                            <div className="form-group config-field">
                                <label htmlFor="name">Nombre</label>
                                <input id="name" type="text" name='name' defaultValue={auth.name} />
                            </div>

                            <div className="form-group config-field">
                                <label htmlFor="surname">Apellidos</label>
                                <input id="surname" type="text" name='surname' defaultValue={auth.surname} />
                            </div>

                            <div className="form-group config-field">
                                <label htmlFor="nick">Nick</label>
                                <input id="nick" type="text" name='nick' defaultValue={auth.nick} />
                            </div>

                            <div className="form-group config-field config-field--full">
                                <label htmlFor="bio">Biografía</label>
                                <textarea id="bio" name='bio' rows="4" defaultValue={auth.bio} />
                            </div>

                            <div className="form-group config-field config-field--full">
                                <label htmlFor="email">Correo electrónico</label>
                                <input id="email" type="email" name='email' defaultValue={auth.email} />
                            </div>

                            <div className="form-group config-field config-field--full">
                                <label htmlFor="password">Nueva contraseña</label>
                                <input id="password" type="password" name='password' placeholder="Dejar vacio para mantener actual" />
                            </div>
                        </div>

                        <div className="config-actions">
                            <button type="submit" className='config-save-btn'>
                                Guardar cambios
                            </button>
                        </div>
                    </section>
                </form>
            </div>
        </>
    );
};
