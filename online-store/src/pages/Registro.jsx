import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { emailOk } from "../utils/helpers";

const vacio = { nombre: "", apellidos: "", email: "", telefono: "", password: "", confirmar: "" };

export default function Registro() {
  const { registro } = useApp();
  const [f, setF] = useState(vacio);
  const [err, setErr] = useState({});
  const [enviando, setEnviando] = useState(false);
  const navigate = useNavigate();
  const { state } = useLocation();
  const desde = state?.desde;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function enviar(e) {
    e.preventDefault();
    if (enviando) return;
    const { confirmar, ...datos } = f;
    datos.nombre = datos.nombre.trim();
    datos.apellidos = datos.apellidos.trim();
    datos.email = datos.email.trim();
    datos.telefono = datos.telefono.trim();

    const er = {};
    if (!datos.nombre) er.nombre = "Campo obligatorio";
    if (!datos.apellidos) er.apellidos = "Campo obligatorio";
    if (!emailOk(datos.email)) er.email = "Escribe un correo válido";
    if (!/^\d{10}$/.test(datos.telefono)) er.telefono = "Debe tener 10 dígitos";
    if (datos.password.length < 8) er.password = "Mínimo 8 caracteres";
    if (confirmar !== datos.password) er.confirmar = "Las contraseñas no coinciden";
    setErr(er);
    if (Object.keys(er).length) return;

    setEnviando(true);
    try {
      await registro(datos);
      navigate("/login", { replace: true, state: { desde, registro: true } });
    } catch (error) {
      setErr({ general: error.message });
    } finally {
      setEnviando(false);
    }
  }

  const campo = (k, label, type = "text") => (
    <label>{label}
      <input type={type} value={f[k]} disabled={enviando} onChange={set(k)} />
      {err[k] && <small className="msg-error">{err[k]}</small>}
    </label>
  );

  return (
    <section className="seccion estrecha">
      <h2 className="titulo-seccion">Crear cuenta</h2>
      <form className="form" onSubmit={enviar} noValidate aria-busy={enviando}>
        <div className="fila2">{campo("nombre", "Nombre")}{campo("apellidos", "Apellidos")}</div>
        {campo("email", "Correo", "email")}
        {campo("telefono", "Teléfono", "tel")}
        <div className="fila2">{campo("password", "Contraseña", "password")}{campo("confirmar", "Confirmar contraseña", "password")}</div>
        {err.general && <small className="msg-error" role="alert">{err.general}</small>}
        <button className="btn" type="submit" disabled={enviando}>{enviando ? "Registrando…" : "Registrarme"}</button>
        <p>¿Ya tienes cuenta? <Link to="/login" className="link" state={{ desde }}>Inicia sesión</Link></p>
      </form>
    </section>
  );
}
