import { useState } from "react";
import { Link } from "react-router-dom";
import { formatoPrecio } from "../utils/calcularBolsa";

const formularioVacio = {
  nombre: "",
  descripcion: "",
  categoria: "",
  precio: "",
  stock: "",
  imagen: "",
};

export default function AdminProductos({
  productos,
  categorias,
  guardarProducto,
  desactivarProducto,
}) {
  const [formulario, setFormulario] = useState(formularioVacio);
  const [idEnEdicion, setIdEnEdicion] = useState(null);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [mensaje, setMensaje] = useState("");

  function nuevaPrenda() {
    setFormulario(formularioVacio);
    setIdEnEdicion(null);
    setMostrarFormulario(true);
    setMensaje("");
  }

  function editarPrenda(producto) {
    setFormulario({
      nombre: producto.nombre,
      descripcion: producto.descripcion,
      categoria: producto.categoria,
      precio: String(producto.precio),
      stock: String(producto.stock),
      imagen: producto.imagen,
    });

    setIdEnEdicion(producto.id);
    setMostrarFormulario(true);
    setMensaje("");
  }

  function actualizarCampo(evento) {
    const { name, value } = evento.target;
    setFormulario((actual) => ({ ...actual, [name]: value }));
    setMensaje("");
  }

  function enviarFormulario(evento) {
    evento.preventDefault();

    const datos = {
      nombre: formulario.nombre.trim(),
      descripcion: formulario.descripcion.trim(),
      categoria: formulario.categoria,
      precio: Number(formulario.precio),
      stock: Number(formulario.stock),
      imagen: formulario.imagen.trim(),
    };

    if (!datos.nombre || !datos.descripcion || !datos.imagen) {
      setMensaje("Completa el nombre, la descripción y la imagen.");
      return;
    }

    if (!Number.isFinite(datos.precio) || datos.precio <= 0) {
      setMensaje("El precio debe ser mayor a cero.");
      return;
    }

    if (!Number.isInteger(datos.stock) || datos.stock < 1) {
      setMensaje("Las existencias deben ser un número entero mayor a cero.");
      return;
    }

    if (!categorias.includes(datos.categoria)) {
      setMensaje("Selecciona una categoría activa para guardar la prenda.");
      return;
    }

    guardarProducto(datos, idEnEdicion);
    setMostrarFormulario(false);
    setMensaje(idEnEdicion === null ? "Prenda creada." : "Cambios guardados.");
  }

  return (
    <main className="pagina-admin">
      <Link to="/admin">← Volver al resumen</Link>
      <h1>Administrar productos</h1>

      <button type="button" className="cancelar-pedido" onClick={nuevaPrenda}>
        Nueva prenda
      </button>

      <p role="status">{mensaje}</p>

      {mostrarFormulario && (
        <form className="form-direccion form-producto" onSubmit={enviarFormulario}>
          <h2>{idEnEdicion === null ? "Nueva prenda" : "Editar prenda"}</h2>

          <label>
            Nombre
            <input
              name="nombre"
              value={formulario.nombre}
              onChange={actualizarCampo}
              required
            />
          </label>

          <label>
            Descripción
            <textarea
              name="descripcion"
              rows={3}
              value={formulario.descripcion}
              onChange={actualizarCampo}
              required
            />
          </label>

          <label>
            Categoría
            <select
              name="categoria"
              value={formulario.categoria}
              onChange={actualizarCampo}
              required
            >
              <option value="">Selecciona una categoría</option>
              {categorias.map((categoria) => (
                <option key={categoria} value={categoria}>{categoria}</option>
              ))}
            </select>
          </label>

          <label>
            Precio en MXN
            <input
              type="number"
              name="precio"
              min="0.01"
              step="0.01"
              value={formulario.precio}
              onChange={actualizarCampo}
              required
            />
          </label>

          <label>
            Existencias
            <input
              type="number"
              name="stock"
              min="1"
              step="1"
              value={formulario.stock}
              onChange={actualizarCampo}
              required
            />
          </label>

          <label>
            URL o ruta de la imagen
            <input
              name="imagen"
              placeholder="/prendas/falda-duna.jpg"
              value={formulario.imagen}
              onChange={actualizarCampo}
              required
            />
          </label>

          <button className="boton-agregar" type="submit">
            {idEnEdicion === null ? "Crear prenda" : "Guardar cambios"}
          </button>

          <button type="button" onClick={() => setMostrarFormulario(false)}>
            Cancelar
          </button>
        </form>
      )}

      {productos.map((producto) => (
        <article className="pedido-tarjeta" key={producto.id}>
          <div className="admin-prenda">
            <img src={producto.imagen} alt="" />
            <h2>{producto.nombre}</h2>
          </div>

          <p>{producto.categoria} · {formatoPrecio.format(producto.precio)} MXN</p>
          <p>Existencias: {producto.stock}</p>
          <p>Estado: {producto.activo === false ? "Inactiva" : "Activa"}</p>

          <div className="pedido-enlaces">
            <button
              type="button"
              className="cancelar-pedido"
              onClick={() => editarPrenda(producto)}
            >
              Editar
            </button>

            {producto.activo !== false && (
              <button
                type="button"
                className="cancelar-pedido"
                onClick={() => {
                  desactivarProducto(producto.id);
                  setMensaje(`Se desactivó ${producto.nombre}.`);
                }}
              >
                Desactivar
              </button>
            )}
          </div>
        </article>
      ))}
    </main>
  );
}