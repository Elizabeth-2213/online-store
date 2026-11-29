import { useEffect, useState } from "react";
import { pedirApi } from "../services/hilvanaApi";

export function useRecursoApi(ruta, token, invalidarSesion) {
  const [revision, setRevision] = useState(0);
  const [resultado, setResultado] = useState(null);
  const actual = resultado?.ruta === ruta && resultado?.token === token
    ? resultado : null;

  useEffect(() => {
    if (!ruta) return undefined;
    const control = new AbortController();
    pedirApi(ruta, { token, signal: control.signal })
      .then((dato) => {
        if (!control.signal.aborted) setResultado({ ruta, token, dato, revision });
      })
      .catch((error) => {
        if (control.signal.aborted) return;
        if (error.estado === 401) invalidarSesion(token);
        setResultado({ ruta, token, error: error.message, revision });
      });
    return () => control.abort();
  }, [ruta, token, revision, invalidarSesion]);

  return {
    dato: ruta ? actual?.dato : undefined,
    error: ruta ? actual?.error : undefined,
    cargando: Boolean(ruta && actual?.revision !== revision),
    recargar: () => setRevision((actualRevision) => actualRevision + 1),
  };
}
