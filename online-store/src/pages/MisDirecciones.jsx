import { useState } from "react";

const campos = [
  { nombre: "alias", etiqueta: "Nombre de la dirección (por ejemplo, Casa)" },
  { nombre: "calle", etiqueta: "Calle" },
  { nombre: "numeroExterior", etiqueta: "Número exterior" },
  { nombre: "numeroInterior", etiqueta: "Número interior", opcional: true },
  { nombre: "colonia", etiqueta: "Colonia" },
  { nombre: "ciudad", etiqueta: "Ciudad" },
  { nombre: "estado", etiqueta: "Estado" },
  { nombre: "codigoPostal", etiqueta: "Código postal" },
  { nombre: "referencias", etiqueta: "Referencias", opcional: true },
];

const formularioVacio = Object.fromEntries(
  campos.map((campo) => [campo.nombre, ""])
);

export default function MisDirecciones({ direcciones, setDirecciones }) {
  const [formulario, setFormulario] = useState(formularioVacio);
  const [idEnEdicion, setIdEnEdicion] = useState(null);
  const [error, setError] = useState("");

  function limpiarFormulario() {
    setFormulario(formularioVacio);
    setIdEnEdicion(null);
    setError("");
  }

  function guardarDireccion(evento) {
    evento.preventDefault();

    const datos = Object.fromEntries(
      campos.map(({ nombre }) => [nombre, formulario[nombre].trim()])
    );

    const faltante = campos.find(
      (campo) => !campo.opcional && !datos[campo.nombre]
    );

    if (faltante) {
      setError(`Completa el campo «${faltante.etiqueta}».`);
      return;
    }

    if (!/^\d{5}$/.test(datos.codigoPostal)) {
      setError("El código postal debe tener 5 dígitos.");
      return;
    }

    if (idEnEdicion === null) {
      const id = crypto.randomUUID();

      setDirecciones((actuales) => [
        ...actuales,
        { ...datos, id, predeterminada: actuales.length === 0 },
      ]);
    } else {
      setDirecciones((actuales) =>
        actuales.map((direccion) =>
          direccion.id === idEnEdicion ? { ...direccion, ...datos } : direccion
        )
      );
    }

    limpiarFormulario();
  }

  function editarDireccion(direccion) {
    setFormulario(
      Object.fromEntries(campos.map(({ nombre }) => [nombre, direccion[nombre]]))
    );
    setIdEnEdicion(direccion.id);
    setError("");
  }

  function marcarPredeterminada(id) {
    setDirecciones((actuales) =>
      actuales.map((direccion) => ({
        ...direccion,
        predeterminada: direccion.id === id,
      }))
    );
  }

  function eliminarDireccion(id) {
    setDirecciones((actuales) => {
      const restantes = actuales.filter((direccion) => direccion.id !== id);

      if (restantes.length > 0 && !restantes.some((d) => d.predeterminada)) {
        return restantes.map((direccion, indice) => ({
          ...direccion,
          predeterminada: indice === 0,
        }));
      }

      return restantes;
    });

    if (id === idEnEdicion) limpiarFormulario();
  }

  return (
    <main className="pagina-bolsa">
      <h1>Mis direcciones</h1>

      <div className="bolsa-grid">
        <section aria-label="Direcciones guardadas">
          {direcciones.length === 0 && <p>Aún no tienes direcciones guardadas.</p>}

          {direcciones.map((direccion) => (
            <article key={direccion.id} className="direccion-tarjeta">
              <h2>{direccion.alias}</h2>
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
                <button type="button" onClick={() => editarDireccion(direccion)}>
                  Editar
                </button>
                <button type="button" onClick={() => eliminarDireccion(direccion.id)}>
                  Eliminar
                </button>
                {!direccion.predeterminada && (
                  <button type="button" onClick={() => marcarPredeterminada(direccion.id)}>
                    Usar como predeterminada
                  </button>
                )}
              </div>
            </article>
          ))}
        </section>

        <form className="form-direccion" onSubmit={guardarDireccion}>
          <h2>{idEnEdicion === null ? "Agregar dirección" : "Editar dirección"}</h2>

          {campos.map(({ nombre, etiqueta, opcional }) => (
            <label key={nombre}>
              {etiqueta}{opcional && " (opcional)"}
              <input
                name={nombre}
                value={formulario[nombre]}
                required={!opcional}
                inputMode={nombre === "codigoPostal" ? "numeric" : "text"}
                maxLength={nombre === "codigoPostal" ? 5 : undefined}
                onChange={(evento) => {
                  const valor = evento.target.value;
                  setFormulario((actual) => ({ ...actual, [nombre]: valor }));
                }}
              />
            </label>
          ))}

          {error && <p role="alert">{error}</p>}

          <button className="boton-agregar" type="submit">
            {idEnEdicion === null ? "Guardar dirección" : "Guardar cambios"}
          </button>

          {idEnEdicion !== null && (
            <button type="button" onClick={limpiarFormulario}>
              Cancelar edición
            </button>
          )}
        </form>
      </div>
    </main>
  );
}