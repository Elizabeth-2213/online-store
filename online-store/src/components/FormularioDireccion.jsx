import { useState } from "react";

const vacia = { alias: "", calle: "", numeroExterior: "", numeroInterior: "", colonia: "", ciudad: "", estado: "", codigoPostal: "", referencias: "", predeterminada: false };
const obligatorios = ["calle", "numeroExterior", "colonia", "ciudad", "estado", "codigoPostal"];

export default function FormularioDireccion({ inicial, onGuardar, onCancelar }) {
  const [f, setF] = useState({ ...vacia, ...inicial });
  const [err, setErr] = useState({});
  const [guardando, setGuardando] = useState(false);

  function cambiar(e) {
    const { name, value, type, checked } = e.target;
    setF({ ...f, [name]: type === "checkbox" ? checked : value });
  }

  async function enviar(e) {
    e.preventDefault();
    if (guardando) return;

    const datos = Object.fromEntries(
      Object.entries(f).map(([clave, valor]) => [clave, typeof valor === "string" ? valor.trim() : valor])
    );
    const er = {};
    obligatorios.forEach((k) => { if (!datos[k]) er[k] = "Campo obligatorio"; });
    if (datos.codigoPostal && !/^\d{5}$/.test(datos.codigoPostal)) er.codigoPostal = "Debe tener 5 dígitos";
    setErr(er);
    if (Object.keys(er).length) return;

    setGuardando(true);
    try {
      await onGuardar(datos);
    } catch (error) {
      setErr({ general: error.message });
    } finally {
      setGuardando(false);
    }
  }

  const campo = (name, label) => (
    <label>{label}
      <input name={name} value={f[name]} onChange={cambiar} disabled={guardando} />
      {err[name] && <small className="msg-error">{err[name]}</small>}
    </label>
  );

  return (
    <form className="form" onSubmit={enviar} noValidate aria-busy={guardando}>
      {campo("alias", "Nombre de la dirección (opcional)")}
      <div className="fila2">{campo("calle", "Calle")}{campo("numeroExterior", "Núm. exterior")}</div>
      <div className="fila2">{campo("numeroInterior", "Núm. interior (opcional)")}{campo("colonia", "Colonia")}</div>
      <div className="fila2">{campo("ciudad", "Ciudad")}{campo("estado", "Estado")}</div>
      <div className="fila2">{campo("codigoPostal", "Código postal")}{campo("referencias", "Referencias (opcional)")}</div>
      <label className="check"><input type="checkbox" name="predeterminada" checked={f.predeterminada} onChange={cambiar} disabled={guardando} /> Dirección predeterminada</label>
      {err.general && <small className="msg-error" role="alert">{err.general}</small>}
      <div className="botones">
        <button className="btn" type="submit" disabled={guardando}>{guardando ? "Guardando…" : "Guardar dirección"}</button>
        {onCancelar && <button className="btn claro" type="button" disabled={guardando} onClick={onCancelar}>Cancelar</button>}
      </div>
    </form>
  );
}
