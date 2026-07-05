import React, { useState, useEffect } from 'react';
import { useForm } from '../../hooks/useForm';
import { Global } from '../../helpers/global';
import useTemporaryStatus from '../../hooks/useTemporaryStatus';
import { secureFetch } from '../../helpers/secureFetch';
import landingPhoto from '../../assets/img/landingPhoto.jpg';
import { useNavigate } from 'react-router-dom';
import '../../assets/css/loginRegister.css';
import '../../assets/css/styles.css';

export const Register = () => {
  const navigate = useNavigate();
  const { form, changed } = useForm({});
  const [saved, setSaved] = useTemporaryStatus("not_sended", 3000);
  const [termsAccepted, setTermsAccepted] = useState(false);

  // Bloquear scroll solo en esta vista
  useEffect(() => {
    document.body.classList.add('no-scroll-register');
    return () => {
      document.body.classList.remove('no-scroll-register');
    };
  }, []);

  useEffect(() => {
    if (saved !== "saved") return;

    const redirectTimer = setTimeout(() => {
      navigate("/login", { replace: true });
    }, 1200);

    return () => clearTimeout(redirectTimer);
  }, [saved, navigate]);

  const saveUser = async (e) => {
    e.preventDefault();
    const newUser = {
      ...form,
      termsAccepted: termsAccepted
    };

    const data = await secureFetch(Global.urlApi + "user/register", {
      method: "POST",
      body: JSON.stringify(newUser)
    });

    if (!data) {
      setSaved("error");
      return;
    }

    setSaved(data.status === "success" ? "saved" : "error");
  };

  return (
    <div
      className="animated-background d-flex align-items-center justify-content-center"
      style={{ backgroundImage: `url(${landingPhoto})` }}
    >
      <div className="lilac-overlay"></div>
      <div className="container py-5 content-layer">
        <div className="row" style={{ maxWidth: '1100px', margin: '0 auto' }}>

          {/* Columna izquierda sin fondo */}
          <div className="col-md-6 text-white d-flex flex-column justify-content-center p-5">
            <h2 className="fw-bold mb-3">Bienvenido a AYANET</h2>
            <p>
              Red social ficticia creada como parte de mi formación en desarrollo web. Proyecto técnico para mostrar habilidades en React, Node y Bootstrap.
            </p>
            <button
  className="btn btn-purple mt-4 fw-bold"
  onClick={() => navigate("/login")}
>
  ¡Inicia Sesión!
</button>
          </div>

          {/* Columna derecha con tarjeta */}
          <div className="col-md-6">
            <div className="card bg-white shadow-lg rounded-4 p-5">
              <h3 className="mb-4 text-center fw-bold text-purple">Registro</h3>

              {saved === "saved" && (
                <div className="alert alert-success alert-dismissible fade show" role="alert">
                  ¡Usuario registrado correctamente!
                  <div className="mt-2 fw-semibold">Redirigiendo al login...</div>
                  <button type="button" className="btn-close" onClick={() => setSaved("not_sended")}></button>
                </div>
              )}
              {saved === "error" && (
                <div className="alert alert-danger alert-dismissible fade show" role="alert">
                  ¡El usuario no se ha registrado!
                  <button type="button" className="btn-close" onClick={() => setSaved("not_sended")}></button>
                </div>
              )}

              <form onSubmit={saveUser}>
                <div className="mb-3  rounded">
                  <input type="text" name="name" onChange={changed} className="form-control" placeholder="Nombre" />
                </div>

                <div className="mb-3  rounded">
                  <input type="text" name="surname" onChange={changed} className="form-control" placeholder="Apellidos" />
                </div>

                <div className="mb-3 rounded">
                  <input type="text" name="nick" onChange={changed} className="form-control" placeholder="Apodo" />
                </div>

                <div className="mb-3 rounded">
                  <input type="email" name="email" onChange={changed} className="form-control" placeholder="Correo electrónico" />
                </div>

                <div className="mb-3  rounded">
                  <input type="password" name="password" onChange={changed} className="form-control" placeholder="Contraseña" />
                </div>

                <div className="form-check mb-4">
                  <input
                    className="form-check-input border border-secondary"
                    type="checkbox"
                    id="terms"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                  />
                  <label className="form-check-label" htmlFor="terms">
                    Acepto los términos y condiciones del sitio
                  </label>
                </div>

                <button
                  type="submit"
                  className="btn btn-purple w-100 fw-bold"
                  disabled={!termsAccepted}
                >
                  ¡Completar registro!
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
