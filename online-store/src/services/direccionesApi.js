const apiUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "");

async function solicitarDireccion(token, { metodo = "GET", id, datos, signal } = {}) {
  if (!apiUrl) throw new Error("Falta configurar la URL de la API de Hilvana.");

  const ruta = "/api/direcciones" + (id == null ? "" : "/" + id);
  const headers = { Authorization: "Bearer " + token };
  if (datos) headers["Content-Type"] = "application/json";

  let respuesta;
  try {
    respuesta = await fetch(apiUrl + ruta, {
      method: metodo,
      headers,
      body: datos ? JSON.stringify(datos) : undefined,
      signal,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error("No pudimos conectar con la API. Intenta de nuevo.", { cause: error });
  }

  if (!respuesta.ok) {
    const problema = await respuesta.json().catch(() => null);
    let mensaje = "No pudimos completar la operación con tus direcciones.";
    if (respuesta.status === 401 || respuesta.status === 403) {
      mensaje = "Inicia sesión para consultar o cambiar tus direcciones.";
    } else if (respuesta.status === 404 && id != null) {
      mensaje = "Esta dirección ya no está disponible.";
    } else if (respuesta.status === 400 && problema?.errors) {
      mensaje = Object.values(problema.errors).flat().find(Boolean) ?? mensaje;
    }
    const error = new Error(mensaje);
    error.estado = respuesta.status;
    throw error;
  }

  if (metodo === "GET") {
    const direcciones = await respuesta.json().catch(() => null);
    if (!Array.isArray(direcciones)) throw new Error("La API no devolvió una lista de direcciones.");
    return direcciones;
  }
}

export function listarDirecciones(token, signal) {
  return solicitarDireccion(token, { signal });
}

export function guardarDireccion(token, id, datos) {
  return solicitarDireccion(token, { metodo: id == null ? "POST" : "PUT", id, datos });
}

export function eliminarDireccion(token, id) {
  return solicitarDireccion(token, { metodo: "DELETE", id });
}
