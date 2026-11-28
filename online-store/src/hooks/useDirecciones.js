import { useEffect, useState } from "react";
import { eliminarDireccion, guardarDireccion, listarDirecciones } from "../services/direccionesApi";

export default function useDirecciones(token) {
  const [intento, setIntento] = useState(0);
  const [resultado, setResultado] = useState(null);

  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();
    listarDirecciones(token, controller.signal).then(
      (direcciones) => {
        if (!controller.signal.aborted) setResultado({ token, intento, direcciones });
      },
      (error) => {
        if (!controller.signal.aborted) setResultado({ token, intento, error });
      }
    );

    return () => controller.abort();
  }, [token, intento]);

  const consulta = resultado?.token === token && resultado?.intento === intento ? resultado : null;
  const error = consulta?.error;
  const sinSesion = !token || error?.estado === 401 || error?.estado === 403;
  const estado = sinSesion ? "sin-sesion" : !consulta ? "cargando" : error ? "error" : "listo";

  function recargar() {
    setIntento((actual) => actual + 1);
  }

  async function guardar(id, datos) {
    await guardarDireccion(token, id, datos);
    recargar();
  }

  async function eliminar(id) {
    await eliminarDireccion(token, id);
    recargar();
  }

  return { direcciones: consulta?.direcciones ?? [], estado, error, recargar, guardar, eliminar };
}
