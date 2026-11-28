import { useState } from "react";

const vacia = { calle: "", numeroExterior: "", numeroInterior: "", colonia: "", ciudad: "", estado: "", codigoPostal: "", referencias: "", predeterminada: false };
const obligatorios = ["calle", "numeroExterior", "colonia", "ciudad", "estado", "codigoPostal"];

export default function FormularioDireccion({ inicial, onGuardar, onCancelar }) {
  const [f, setF] = useState({ ...vacia, ...inicial });
  const [err, setErr] = useState({});

  const cambiar = (e) => {
    const { name, value, type, checked } = e.target;
    setF({ ...f, [name]: type === "checkbox" ? checked : value });
  };
  const enviar = (e) => {
    e.preventDefault();
    const er = {};
    obligatorios.forEach((k) => { if (!String(f[k]).trim()) er[k] = "Campo obligatorio"; });
    if (f.codigoPostal && !/^\d{5}$/.test(f.codigoPostal)) er.codigoPostal = "Debe tener 5 dígitos";
    setErr(er);
    if (Object.keys(er).length === 0) onGuardar(f);
  };
  const campo = (name, label) => (
    <label>{label}
      <input name={name} value={f[name]} onChange={cambiar} />
      {err[name] && <small className="msg-error">{err[name]}</small>}
    </label>
  );

  return (
    <form className="form" onSubmit={enviar} noValidate>
      <div className="fila2">{campo("calle", "Calle")}{campo("numeroExterior", "Núm. exterior")}</div>
      <div className="fila2">{campo("numeroInterior", "Núm. interior (opcional)")}{campo("colonia", "Colonia")}</div>
      <div className="fila2">{campo("ciudad", "Ciudad")}{campo("estado", "Estado")}</div>
      <div className="fila2">{campo("codigoPostal", "Código postal")}{campo("referencias", "Referencias (opcional)")}</div>
      <label className="check"><input type="checkbox" name="predeterminada" checked={f.predeterminada} onChange={cambiar} /> Dirección predeterminada</label>
      <div className="botones">
        <button className="btn" type="submit">Guardar dirección</button>
        {onCancelar && <button className="btn claro" type="button" onClick={onCancelar}>Cancelar</button>}
      </div>
    </form>
  );
}
