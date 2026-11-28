import { useState } from "react";
import { useApp } from "../context/AppContext";
import { emailOk } from "../utils/helpers";

export default function Perfil() {
  const { usuario, actualizarPerfil, notificar } = useApp();
  const [f, setF] = useState({ nombre: usuario.nombre, apellidos: usuario.apellidos, email: usuario.email, telefono: usuario.telefono });
  const [err, setErr] = useState({});
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const enviar = (e) => {
    e.preventDefault();
    const er = {};
    if (!f.nombre.trim()) er.nombre = "Campo obligatorio";
    if (!f.apellidos.trim()) er.apellidos = "Campo obligatorio";
    if (!emailOk(f.email)) er.email = "Correo no válido";
    if (!/^\d{10}$/.test(f.telefono)) er.telefono = "Debe tener 10 dígitos";
    setErr(er);
    if (Object.keys(er).length) return;
    actualizarPerfil(f);
    notificar("Cambios guardados en esta sesión.");
  };
  const campo = (k, label) => (
    <label>{label}<input value={f[k]} onChange={set(k)} />{err[k] && <small className="msg-error">{err[k]}</small>}</label>
  );

  return (
    <section className="seccion estrecha">
      <h2 className="titulo-seccion">Mi perfil</h2>
      <form className="form" onSubmit={enviar} noValidate>
        <div className="fila2">{campo("nombre", "Nombre")}{campo("apellidos", "Apellidos")}</div>
        {campo("email", "Correo")}
        {campo("telefono", "Teléfono")}
        <button className="btn" type="submit">Guardar cambios</button>
      </form>
    </section>
  );
}
