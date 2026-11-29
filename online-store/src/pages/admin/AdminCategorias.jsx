import { useState } from "react";
import { useApp } from "../../context/AppContext";
import Estado from "../../components/Estado";
import { useCarga } from "../../utils/helpers";

export default function AdminCategorias() {
  const { categorias, guardarCategoria, alternarCategoria } = useApp();
  const [f, setF] = useState(null);
  const [err, setErr] = useState("");
  const cargando = useCarga();

  const enviar = (e) => {
    e.preventDefault();
    if (!f.nombre.trim()) return setErr("El nombre es obligatorio");
    guardarCategoria(f);
    setF(null); setErr("");
  };

  if (f)
    return (
      <form className="form" onSubmit={enviar} noValidate>
        <label>Nombre<input value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} />{err && <small className="msg-error">{err}</small>}</label>
        <label>Descripción<input value={f.descripcion} onChange={(e) => setF({ ...f, descripcion: e.target.value })} /></label>
        <div className="botones">
          <button className="btn" type="submit">Guardar categoría</button>
          <button className="btn claro" type="button" onClick={() => { setF(null); setErr(""); }}>Cancelar</button>
        </div>
      </form>
    );

  return (
    <>
      <button className="btn" onClick={() => setF({ nombre: "", descripcion: "" })}>+ Nueva categoría</button>
      <Estado cargando={cargando} vacio={categorias.length === 0} mensajeVacio="No hay categorías registradas.">
        <div className="scroll-x">
          <table className="tabla">
            <thead><tr><th>Nombre</th><th>Descripción</th><th>Estado</th><th></th></tr></thead>
            <tbody>
              {categorias.map((c) => (
                <tr key={c.id}>
                  <td>{c.nombre}</td><td>{c.descripcion}</td><td>{c.activa ? "Activa" : "Inactiva"}</td>
                  <td>
                    <div className="acc-tabla">
                      <button type="button" className="accion-tabla" onClick={() => setF(c)}>Editar</button>
                      <button type="button" className="accion-tabla" onClick={() => alternarCategoria(c.id)}>{c.activa ? "Desactivar" : "Activar"}</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Estado>
    </>
  );
}
