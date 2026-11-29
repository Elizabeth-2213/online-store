import { useState } from "react";
import { useApp } from "../context/AppContext";
import FormularioDireccion from "../components/FormularioDireccion";
import Estado from "../components/Estado";

export default function Direcciones() {
  const {
    misDirecciones, direccionesCargando, errorDirecciones, recargarDirecciones,
    guardarDireccion, eliminarDireccion,
  } = useApp();
  const [editando, setEditando] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");

  async function cambiar(operacion) {
    if (enviando) return;
    setError("");
    setEnviando(true);
    try {
      await operacion();
    } catch (error) {
      setError(error.message);
    } finally {
      setEnviando(false);
    }
  }

  async function guardar(direccion) {
    await guardarDireccion(direccion);
    setEditando(null);
  }

  return (
    <section className="seccion">
      <h2 className="titulo-seccion">Mis direcciones</h2>
      {editando ? (
        <FormularioDireccion
          inicial={editando === "nueva" ? undefined : editando}
          onGuardar={guardar}
          onCancelar={() => setEditando(null)}
        />
      ) : (
        <>
          <button className="btn" type="button" disabled={enviando || direccionesCargando} onClick={() => setEditando("nueva")}>+ Nueva dirección</button>
          {error && <p className="msg-error" role="alert">{error}</p>}
          {errorDirecciones && <button className="btn claro" type="button" onClick={recargarDirecciones}>Reintentar</button>}
          <Estado cargando={direccionesCargando} error={errorDirecciones}
            vacio={misDirecciones.length === 0} mensajeVacio="No tienes direcciones guardadas.">
            <div className="lista">
              {misDirecciones.map((d) => (
                <div className="linea" key={d.id}>
                  <div className="linea-info">
                    {d.alias && <strong>{d.alias}</strong>}
                    <span>{d.calle} {d.numeroExterior}{d.numeroInterior && (" int. " + d.numeroInterior)}</span>
                    <span>{d.colonia}, {d.ciudad}, {d.estado} {d.codigoPostal}</span>
                    {d.predeterminada && <span className="estado-tag Pagado">Predeterminada</span>}
                  </div>
                  <div className="linea-der">
                    {!d.predeterminada && <button className="link" type="button" disabled={enviando} onClick={() => cambiar(() => guardarDireccion({ ...d, predeterminada: true }))}>Hacer predeterminada</button>}
                    <button className="link" type="button" disabled={enviando} onClick={() => setEditando(d)}>Editar</button>
                    <button className="link" type="button" disabled={enviando} onClick={() => cambiar(() => eliminarDireccion(d.id))}>Eliminar</button>
                  </div>
                </div>
              ))}
            </div>
          </Estado>
        </>
      )}
    </section>
  );
}
