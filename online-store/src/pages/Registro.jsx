import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { emailOk } from "../utils/helpers";

const vacio = { nombre: "", apellidos: "", email: "", telefono: "", password: "", confirmar: "" };

export default function Registro() {
  const { registro } = useApp();
  const [f, setF] = useState(vacio);
  const [err, setErr] = useState({});
  const navigate = useNavigate();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const enviar = (e) => {
    e.preventDefault();
    const er = {};
    if (!f.nombre.trim()) er.nombre = "Campo obligatorio";
    if (!f.apellidos.trim()) er.apellidos = "Campo obligatorio";
    if (!emailOk(f.email)) er.email = "Escribe un correo válido";
    if (!/^\d{10}$/.test(f.telefono)) er.telefono = "Debe tener 10 dígitos";
    if (f.password.length < 6) er.password = "Mínimo 6 caracteres";
    if (f.confirmar !== f.password) er.confirmar = "Las contraseñas no coinciden";
    setErr(er);
    if (Object.keys(er).length) return;
    const { confirmar, ...datos } = f;
    const r = registro(datos);
    if (!r.ok) return setErr({ email: r.error });
    navigate("/");
  };
  const campo = (k, label, type = "text") => (
    <label>{label}<input type={type} value={f[k]} onChange={set(k)} />{err[k] && <small className="msg-error">{err[k]}</small>}</label>
  );

  return (
    <section className="seccion estrecha">
      <h2 className="titulo-seccion">Crear cuenta</h2>
      <form className="form" onSubmit={enviar} noValidate>
        <div className="fila2">{campo("nombre", "Nombre")}{campo("apellidos", "Apellidos")}</div>
        {campo("email", "Correo", "email")}
        {campo("telefono", "Teléfono", "tel")}
        <div className="fila2">{campo("password", "Contraseña", "password")}{campo("confirmar", "Confirmar contraseña", "password")}</div>
        <button className="btn" type="submit">Registrarme</button>
        <p>¿Ya tienes cuenta? <Link to="/login" className="link">Inicia sesión</Link></p>
      </form>
    </section>
  );
}
