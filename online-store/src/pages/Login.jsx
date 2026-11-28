import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { emailOk } from "../utils/helpers";

export default function Login() {
  const { login } = useApp();
  const [f, setF] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const loc = useLocation();

  const enviar = (e) => {
    e.preventDefault();
    if (!f.email.trim() || !f.password) return setError("Escribe tu correo y contraseña.");
    if (!emailOk(f.email)) return setError("El correo no tiene un formato válido.");
    const r = login(f.email, f.password);
    if (!r.ok) return setError(r.error);
    navigate(loc.state?.desde || (r.usuario.rol === "Administrador" ? "/admin" : "/"), { replace: true });
  };

  return (
    <section className="seccion estrecha">
      <h2 className="titulo-seccion">Iniciar sesión</h2>
      <form className="form" onSubmit={enviar} noValidate>
        <label>Correo<input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
        <label>Contraseña<input type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
        {error && <small className="msg-error">{error}</small>}
        <button className="btn" type="submit">Entrar</button>
        <p>¿No tienes cuenta? <Link to="/registro" className="link">Regístrate</Link></p>
        <p className="nota">Administrador de prueba: admin@hilvana.com / admin123</p>
      </form>
    </section>
  );
}
