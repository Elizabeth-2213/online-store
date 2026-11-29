import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { emailOk } from "../utils/helpers";

export default function Login() {
  const { login } = useApp();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [f, setF] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const desde = state?.desde;

  async function enviar(e) {
    e.preventDefault();
    if (enviando) return;
    const email = f.email.trim();
    if (!email || !f.password) return setError("Escribe tu correo y contraseña.");
    if (!emailOk(email)) return setError("El correo no tiene un formato válido.");

    setError("");
    setEnviando(true);
    try {
      const usuario = await login(email, f.password);
      const destino = typeof desde === "string" && /^\/(?!\/)/.test(desde) ? desde : null;
      navigate(destino || (usuario.rol === "Administrador" ? "/admin" : "/"), { replace: true });
    } catch (error) {
      setError(error.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="seccion estrecha">
      <h2 className="titulo-seccion centro">Iniciar sesión</h2>
      <form className="form" onSubmit={enviar} noValidate aria-busy={enviando}>
        {state?.registro && <p role="status">Tu cuenta está lista. Inicia sesión para continuar.</p>}
        <label>Correo<input type="email" autoComplete="username" value={f.email} disabled={enviando} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
        <label>Contraseña<input type="password" autoComplete="current-password" value={f.password} disabled={enviando} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
        {error && <small className="msg-error" role="alert">{error}</small>}
        <button className="btn" type="submit" disabled={enviando}>{enviando ? "Entrando…" : "Entrar"}</button>
        <p className="centro">¿No tienes cuenta? <Link to="/registro" className="link" state={{ desde }}>Regístrate</Link></p>
      </form>
    </section>
  );
}
