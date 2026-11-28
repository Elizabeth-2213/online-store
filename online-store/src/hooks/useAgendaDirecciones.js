import { useEffect, useState } from "react";
import { pedirApi } from "../services/hilvanaApi";

const ruta = "/api/direcciones";

export default function useAgendaDirecciones(token, salir) {
  const [intento, setIntento] = useState(0);
  const [resultado, setResultado] = useState(null);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();

    async function cargar() {
      try {
        const lista = await pedirApi(ruta, { token, signal: controller.signal });
        if (!Array.isArray(lista)) throw new Error("La API no devolvió tus direcciones.");
        if (!controller.signal.aborted) setResultado({ token, intento, lista });
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error.estado === 401) salir(token);
        else setResultado({ token, intento, error: error.message });
      }
    }

    cargar();
    return () => controller.abort();
  }, [token, intento, salir]);

  const consulta = resultado?.token === token && resultado?.intento === intento ? resultado : null;

  function recargarDirecciones() {
    setIntento((actual) => actual + 1);
  }

  async function cambiar(destino, metodo, datos) {
    try {
      const resultado = await pedirApi(destino, { metodo, token, datos });
      recargarDirecciones();
      return resultado;
    } catch (error) {
      if (error.estado === 401) salir(token);
      throw error;
    }
  }

  function guardarDireccion({ id, usuarioId: _propietario, ...datos }) {
    return id == null ? cambiar(ruta, "POST", datos) : cambiar(ruta + "/" + id, "PUT", datos);
  }

  function eliminarDireccion(id) {
    return cambiar(ruta + "/" + id, "DELETE");
  }

  return {
    misDirecciones: consulta?.lista ?? [],
    direccionesCargando: Boolean(token && !consulta),
    errorDirecciones: consulta?.error ?? "",
    recargarDirecciones, guardarDireccion, eliminarDireccion,
  };
}
