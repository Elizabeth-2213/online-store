const apiUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "");

async function solicitarAcceso(ruta, datos, signal) {
  if (!apiUrl) throw new Error("Falta configurar la URL de la API de Hilvana.");

  let respuesta;
  try {
    respuesta = await fetch(apiUrl + "/api/auth/" + ruta, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
      signal,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error("No pudimos conectar con la API. Intenta de nuevo.", { cause: error });
  }

  const contenido = await respuesta.json().catch(() => null);
  if (!respuesta.ok) {
    if (respuesta.status === 404) {
      throw new Error("El inicio de sesión aún no está disponible en esta API.");
    }
    const validacion = contenido?.errors && Object.values(contenido.errors).flat().find(Boolean);
    throw new Error(contenido?.mensaje || validacion || "No pudimos completar la solicitud. Intenta de nuevo.");
  }

  return contenido;
}

export function registrarCuenta(datos, signal) {
  return solicitarAcceso("registro", datos, signal);
}

export async function iniciarSesion(datos, signal) {
  const sesion = await solicitarAcceso("login", datos, signal);
  if (typeof sesion?.token !== "string" || !sesion.token || !sesion.usuario?.id) {
    throw new Error("La API no devolvió los datos de la sesión.");
  }
  return sesion;
}
