import { useState } from "react";
import { useApp } from "../context/AppContext";
import FormularioDireccion from "../components/FormularioDireccion";
import Estado from "../components/Estado";
import { useCarga } from "../utils/helpers";

export default function Direcciones() {
  const { misDirecciones, guardarDireccion, eliminarDireccion } = useApp();
  const [editando, setEditando] = useState(null); // null | "nueva" | dirección
  const cargando = useCarga();

  return (
    <section className="seccion">
      <h2 className="titulo-seccion">Mis direcciones</h2>
      {editando ? (
        <FormularioDireccion
          inicial={editando === "nueva" ? undefined : editando}
          onGuardar={(d) => { guardarDireccion(d); setEditando(null); }}
          onCancelar={() => setEditando(null)}
        />
      ) : (
        <>
          <button className="btn" onClick={() => setEditando("nueva")}>+ Nueva dirección</button>
          <Estado cargando={cargando} vacio={misDirecciones.length === 0} mensajeVacio="No tienes direcciones guardadas.">
            <div className="lista">
              {misDirecciones.map((d) => (
                <div className="linea" key={d.id}>
                  <div className="linea-info">
                    <strong>{d.calle} {d.numeroExterior}{d.numeroInterior && ` int. ${d.numeroInterior}`}</strong>
                    <span>{d.colonia}, {d.ciudad}, {d.estado} {d.codigoPostal}</span>
                    {d.predeterminada && <span className="estado-tag Pagado">Predeterminada</span>}
                  </div>
                  <div className="linea-der">
                    {!d.predeterminada && <button className="link" onClick={() => guardarDireccion({ ...d, predeterminada: true })}>Hacer predeterminada</button>}
                    <button className="link" onClick={() => setEditando(d)}>Editar</button>
                    <button className="link" onClick={() => eliminarDireccion(d.id)}>Eliminar</button>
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
