import React, { useState, useEffect } from 'react';
import { useForm } from '../../hooks/useForm';
import { Global } from '../../helpers/global';
import useAuth from '../../hooks/useAuth';
import useTemporaryStatus from '../../hooks/useTemporaryStatus';
import { secureFetch } from '../../helpers/secureFetch';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import landingPhoto from '../../assets/img/landingPhoto.jpg';
import '../../assets/css/loginRegister.css';
import '../../assets/css/styles.css';


export const Login = () => {
    const { form, changed } = useForm({});
    const [saved, setSaved] = useTemporaryStatus("not_sended", 3000);
    const { setAuth } = useAuth();
    const navigate = useNavigate();

    // Mostrar alerta si la sesión expiró
    useEffect(() => {
        const fromExpiredSession = sessionStorage.getItem('expiredSession') === 'true';
        const cameFromOutside = document.referrer && !document.referrer.includes('/login');
        const isReload = performance.getEntriesByType('navigation')[0]?.type === 'reload';

        const shouldShow = fromExpiredSession && (cameFromOutside || isReload);

        if (shouldShow) {
            toast.warn('Tu sesión ha expirado. Vuelve a iniciar sesión.', {
                toastId: 'expired-session',
            });
        }

        sessionStorage.removeItem('expiredSession');
    }, []);

    // Función para enviar datos de login
    const loginUser = async (e) => {
        e.preventDefault();
        const userToLogin = form;

        const data = await secureFetch(Global.urlApi + "user/login", {
            method: "POST",
            body: JSON.stringify(userToLogin)
        });

        if (!data) {
            setSaved("error");
            return;
        }

        if (data.status === "success") {
            // Guardar datos en localStorage
            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));

            // Actualizar estado de autenticación
            setAuth(data.user);
            setSaved("login");

            // Recargar la página para aplicar sesión
            setTimeout(() => {
                window.location.reload();
            }, 1000);
        } else {
            setSaved("error");
        }
    };

    return (
        <div
            className="animated-background d-flex align-items-center justify-content-center"
            style={{ backgroundImage: `url(${landingPhoto})` }}
        >
            {/* Capa lila translúcida */}
            <div className="lilac-overlay"></div>


            {/* Capa de contenido principal */}
            <div className="container py-5 content-layer">
                <div className="row" style={{ maxWidth: '1100px', margin: '0 auto' }}>

                    {/* Columna izquierda con bienvenida */}
                    <div className="col-md-6 text-white d-flex flex-column justify-content-center p-5">
                        <h2 className="fw-bold mb-3">Bienvenido a AYANET</h2>
                        <p>
                            Inicia sesión para acceder a AYANET, red social ficticia creada como parte de mi formación en desarrollo web. Proyecto técnico para mostrar habilidades en React, Node y Bootstrap.
                        </p>
                        <button
                            className="btn btn-purple mt-4 fw-bold"
                            onClick={() => navigate("/register")}
                        >
                            ¡Regístrate!
                        </button>
                    </div>

                    {/* Columna derecha con formulario de login */}
                    <div className="col-md-6">
                        <div className="card bg-white shadow-lg rounded-4 p-5">
                            <h3 className="mb-4 text-center fw-bold text-purple">Login</h3>

                            {/* Alerta de éxito */}
                            {saved === "login" && (
                                <div className="alert alert-success alert-dismissible fade show" role="alert">
                                    ¡Usuario logueado correctamente!
                                    <button type="button" className="btn-close" onClick={() => setSaved("not_sended")}></button>
                                </div>
                            )}

                            {/* Alerta de error */}
                            {saved === "error" && (
                                <div className="alert alert-danger alert-dismissible fade show" role="alert">
                                    ¡El usuario no ha podido iniciar sesión!
                                    <button type="button" className="btn-close" onClick={() => setSaved("not_sended")}></button>
                                </div>
                            )}

                            {/* Formulario de login */}
                            <form onSubmit={loginUser}>
                                <div className="mb-3 rounded">
                                    <input
                                        type="email"
                                        name="email"
                                        onChange={changed}
                                        className="form-control"
                                        placeholder="Correo electrónico"
                                    />
                                </div>

                                <div className="mb-3 rounded">
                                    <input
                                        type="password"
                                        name="password"
                                        onChange={changed}
                                        className="form-control"
                                        placeholder="Contraseña"
                                    />
                                </div>

                                <button type="submit" className="btn btn-purple w-100 fw-bold">
                                    ¡Iniciar sesión!
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
