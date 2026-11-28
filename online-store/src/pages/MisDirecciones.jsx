import { useState } from "react";
import { Link } from "react-router-dom";

const campos = [
  { nombre: "alias", etiqueta: "Nombre de la dirección (por ejemplo, Casa)", maximo: 80 },
  { nombre: "calle", etiqueta: "Calle", maximo: 150 },
  { nombre: "numeroExterior", etiqueta: "Número exterior", maximo: 20 },
  { nombre: "numeroInterior", etiqueta: "Número interior", maximo: 20, opcional: true },
  { nombre: "colonia", etiqueta: "Colonia", maximo: 100 },
  { nombre: "ciudad", etiqueta: "Ciudad", maximo: 100 },
  { nombre: "estado", etiqueta: "Estado", maximo: 100 },
  { nombre: "codigoPostal", etiqueta: "Código postal", maximo: 5 },
  { nombre: "referencias", etiqueta: "Referencias", maximo: 300, opcional: true },
];

function datosDe(direccion) {
  return Object.fromEntries(campos.map(({ nombre }) => [nombre, direccion[nombre]?.trim() ?? ""]));
}

const formularioVacio = datosDe({});

export default function MisDirecciones({ agenda }) {
  const { direcciones, estado, error: errorConsulta, recargar, guardar, eliminar } = agenda;
  const [formulario, setFormulario] = useState(formularioVacio);
  const [idEnEdicion, setIdEnEdicion] = useState(null);
  const [error, setError] = useState(null);
  const [guardando, setGuardando] = useState(false);

  function limpiarFormulario() {
    setFormulario(formularioVacio);
    setIdEnEdicion(null);
    setError(null);
  }

  async function aplicarCambio(cambio) {
    if (guardando) return false;
    setGuardando(true);
    setError(null);
    try {
      await cambio();
      return true;
    } catch (error) {
      setError(error);
      return false;
    } finally {
      setGuardando(false);
    }
  }

  async function guardarDireccion(evento) {
    evento.preventDefault();
    const datos = datosDe(formulario);
    const faltante = campos.find((campo) => !campo.opcional && !datos[campo.nombre]);
    if (faltante) {
      setError(new Error("Completa el campo «" + faltante.etiqueta + "»."));
      return;
    }
    if (!/^\d{5}$/.test(datos.codigoPostal)) {
      setError(new Error("El código postal debe tener 5 dígitos."));
      return;
    }

    if (await aplicarCambio(() => guardar(idEnEdicion, datos))) limpiarFormulario();
  }

  function editarDireccion(direccion) {
    setFormulario(datosDe(direccion));
    setIdEnEdicion(direccion.id);
    setError(null);
  }

  function marcarPredeterminada(direccion) {
    return aplicarCambio(() => guardar(direccion.id, {
      ...datosDe(direccion),
      predeterminada: true,
    }));
  }

  async function eliminarDireccion(id) {
    if (await aplicarCambio(() => eliminar(id)) && id === idEnEdicion) limpiarFormulario();
  }

  return (
    <main className="pagina-bolsa" aria-busy={estado === "cargando" || guardando}>
      <h1>Mis direcciones</h1>

      {estado === "sin-sesion" && (
        <p><Link to="/login" state={{ destino: "/direcciones" }}>Inicia sesión</Link> para ver tus direcciones guardadas.</p>
      )}
      {estado === "cargando" && <p role="status">Cargando direcciones…</p>}
      {estado === "error" && (
        <div>
          <p role="alert">{errorConsulta.message}</p>
          <button type="button" className="boton-agregar" onClick={recargar}>Reintentar</button>
        </div>
      )}
      {guardando && <p role="status">Guardando cambios…</p>}
      {error && estado === "listo" && (
        <p role="alert">
          {error.message}
          {(error.estado === 401 || error.estado === 403) && <> <Link to="/login" state={{ destino: "/direcciones" }}>Ir a iniciar sesión</Link></>}
        </p>
      )}

      {estado === "listo" && (
        <div className="bolsa-grid">
          <section aria-label="Direcciones guardadas">
            {direcciones.length === 0 && <p>Aún no tienes direcciones guardadas.</p>}
            {direcciones.map((direccion) => (
              <article key={direccion.id} className="direccion-tarjeta">
                <h2>{direccion.alias || direccion.calle}</h2>
                {direccion.predeterminada && <strong>Predeterminada</strong>}

                <p>
                  {direccion.calle} {direccion.numeroExterior}
                  {direccion.numeroInterior && `, int. ${direccion.numeroInterior}`}
                  <br />
                  Col. {direccion.colonia}, {direccion.ciudad}, {direccion.estado}
                  <br />
                  C.P. {direccion.codigoPostal}
                </p>

                {direccion.referencias && <p>{direccion.referencias}</p>}

                <div className="direccion-acciones">
                  <button type="button" disabled={guardando} onClick={() => editarDireccion(direccion)}>
                    Editar
                  </button>
                  <button type="button" disabled={guardando} onClick={() => eliminarDireccion(direccion.id)}>
                    Eliminar
                  </button>
                  {!direccion.predeterminada && (
                    <button type="button" disabled={guardando} onClick={() => marcarPredeterminada(direccion)}>
                      Usar como predeterminada
                    </button>
                  )}
                </div>
              </article>
            ))}
          </section>

          <form className="form-direccion" onSubmit={guardarDireccion}>
            <h2>{idEnEdicion === null ? "Agregar dirección" : "Editar dirección"}</h2>

            {campos.map(({ nombre, etiqueta, opcional, maximo }) => (
              <label key={nombre}>
                {etiqueta}{opcional && " (opcional)"}
                <input
                  name={nombre}
                  value={formulario[nombre]}
                  required={!opcional}
                  disabled={guardando}
                  inputMode={nombre === "codigoPostal" ? "numeric" : undefined}
                  maxLength={maximo}
                  onChange={(evento) => {
                    const valor = evento.target.value;
                    setFormulario((actual) => ({ ...actual, [nombre]: valor }));
                  }}
                />
              </label>
            ))}

            <button type="submit" className="boton-agregar" disabled={guardando}>
              {idEnEdicion === null ? "Guardar dirección" : "Guardar cambios"}
            </button>

            {idEnEdicion !== null && (
              <button type="button" disabled={guardando} onClick={limpiarFormulario}>
                Cancelar edición
              </button>
            )}
          </form>
        </div>
      )}
    </main>
  );
}
