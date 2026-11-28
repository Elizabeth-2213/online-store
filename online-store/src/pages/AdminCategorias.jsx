import { useState } from "react";
import { Link } from "react-router-dom";

export default function AdminCategorias({
  categorias,
  guardarCategoria,
  desactivarCategoria,
}) {
  const [idEnEdicion, setIdEnEdicion] = useState(null);
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [mensaje, setMensaje] = useState("");

  function limpiarFormulario() {
    setIdEnEdicion(null);
    setNombre("");
    setDescripcion("");
  }

  function editar(categoria) {
    setIdEnEdicion(categoria.id);
    setNombre(categoria.nombre);
    setDescripcion(categoria.descripcion);
    setMensaje("");
  }

  function guardar(evento) {
    evento.preventDefault();
    const nombreLimpio = nombre.trim();

    if (!nombreLimpio) {
      setMensaje("Escribe el nombre de la categoría.");
      return;
    }

    if (nombreLimpio.toLowerCase() === "todas") {
      setMensaje("Elige otro nombre. «Todas» ya se usa para mostrar el catálogo completo.");
      return;
    }

    const repetida = categorias.some(
      (categoria) =>
        categoria.id !== idEnEdicion &&
        categoria.nombre.toLowerCase() === nombreLimpio.toLowerCase()
    );

    if (repetida) {
      setMensaje("Ya existe una categoría con ese nombre.");
      return;
    }

    guardarCategoria(
      { nombre: nombreLimpio, descripcion: descripcion.trim() },
      idEnEdicion
    );

    setMensaje(idEnEdicion === null ? "Categoría creada." : "Cambios guardados.");
    limpiarFormulario();
  }

  return (
    <main className="pagina-admin">
      <Link to="/admin">← Volver al resumen</Link>
      <h1>Administrar categorías</h1>

      <div className="bolsa-grid">
        <section aria-label="Categorías registradas">
          {categorias.map((categoria) => (
            <article className="pedido-tarjeta" key={categoria.id}>
              <div className="pedido-cabecera">
                <h2>{categoria.nombre}</h2>
                <span className="pedido-estado">
                  {categoria.activa ? "Activa" : "Inactiva"}
                </span>
              </div>

              {categoria.descripcion && <p>{categoria.descripcion}</p>}

              <div className="pedido-enlaces">
                <button
                  type="button"
                  className="cancelar-pedido"
                  onClick={() => editar(categoria)}
                >
                  Editar
                </button>

                {categoria.activa && (
                  <button
                    type="button"
                    className="cancelar-pedido"
                    onClick={() => {
                      desactivarCategoria(categoria.id);
                      setMensaje(`Se desactivó ${categoria.nombre}.`);
                    }}
                  >
                    Desactivar
                  </button>
                )}
              </div>
            </article>
          ))}
        </section>

        <form className="form-direccion" onSubmit={guardar}>
          <h2>{idEnEdicion === null ? "Nueva categoría" : "Editar categoría"}</h2>

          <label>
            Nombre
            <input
              value={nombre}
              onChange={(evento) => setNombre(evento.target.value)}
              required
            />
          </label>

          <label>
            Descripción
            <input
              value={descripcion}
              onChange={(evento) => setDescripcion(evento.target.value)}
            />
          </label>

          <button className="boton-agregar" type="submit">
            {idEnEdicion === null ? "Crear categoría" : "Guardar cambios"}
          </button>

          {idEnEdicion !== null && (
            <button type="button" onClick={limpiarFormulario}>
              Cancelar edición
            </button>
          )}

          <p role="status">{mensaje}</p>
        </form>
      </div>
    </main>
  );
}