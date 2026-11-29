import { useState } from "react";
import { useApp } from "../../context/AppContext";
import Estado from "../../components/Estado";
import { money } from "../../utils/helpers";

const vacio = { nombre: "", descripcion: "", precio: "", stock: "", imagenUrl: "", categoriaId: "" };

export default function AdminProductos() {
  const {productos, categorias, guardarProducto, alternarProducto,cargandoCatalogo, errorCatalogo,} = useApp();
  const [f, setF] = useState(null);
  const [err, setErr] = useState({});
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const enviar = async(e) => {
    e.preventDefault();
    const er = {};
    if (!f.nombre.trim()) er.nombre = "Campo obligatorio";
    if (!(Number(f.precio) > 0)) er.precio = "El precio debe ser mayor a 0";
    if (!(Number(f.stock) > 0)) er.stock = "El stock debe ser mayor a 0";
    if (!f.categoriaId) er.categoriaId = "Elige una categoría";
    if (!f.imagenUrl.trim()) er.imagenUrl = "Escribe la URL de la imagen";
    setErr(er);
    if (Object.keys(er).length) return;
    const guardado = await guardarProducto({...f, precio: Number(f.precio), stock: Number(f.stock),categoriaId: Number(f.categoriaId),});
    if (guardado) setF(null);
  };
  const campo = (k, label, type = "text") => (
    <label>{label}<input type={type} value={f[k]} onChange={set(k)} />{err[k] && <small className="msg-error">{err[k]}</small>}</label>
  );

  if (f)
    return (
      <form className="form" onSubmit={enviar} noValidate>
        {campo("nombre", "Nombre")}
        {campo("descripcion", "Descripción")}
        <div className="fila2">{campo("precio", "Precio", "number")}{campo("stock", "Stock", "number")}</div>
        {campo("imagenUrl", "Imagen (URL, ej. /images/descarga (15).jpg)")}
        <label>Categoría
          <select value={f.categoriaId} onChange={set("categoriaId")}>
            <option value="">Selecciona…</option>
            {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
          {err.categoriaId && <small className="msg-error">{err.categoriaId}</small>}
        </label>
        <div className="botones">
          <button className="btn" type="submit">Guardar producto</button>
          <button className="btn claro" type="button" onClick={() => { setF(null); setErr({}); }}>Cancelar</button>
        </div>
      </form>
    );

  return (
    <>
      <button className="btn" onClick={() => setF(vacio)}>+ Nuevo producto</button>
      <Estado cargando={cargandoCatalogo} error={errorCatalogo} vacio={productos.length === 0} mensajeVacio="No hay productos registrados.">
        <div className="scroll-x">
          <table className="tabla">
            <thead><tr><th></th><th>Nombre</th><th>Precio</th><th>Stock</th><th>Categoría</th><th>Estado</th><th></th></tr></thead>
            <tbody>
              {productos.map((p) => (
                <tr key={p.id}>
                  <td><img className="mini-img" src={p.imagenUrl} alt="" /></td>
                  <td>{p.nombre}</td><td>{money(p.precio)}</td><td>{p.stock}</td>
                  <td>{categorias.find((c) => c.id === p.categoriaId)?.nombre}</td>
                  <td>{p.activo ? "Activo" : "Inactivo"}</td>
                  <td>
                    <div className="acc-tabla">
                      <button type="button" className="accion-tabla" onClick={() => setF({ ...p, categoriaId: String(p.categoriaId) })}>Editar</button>
                      <button type="button" className="accion-tabla" onClick={() => alternarProducto(p.id)}>{p.activo ? "Desactivar" : "Activar"}</button>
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
