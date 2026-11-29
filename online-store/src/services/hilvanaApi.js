export async function pedirApi(ruta, { metodo = "GET", token, datos, signal } = {}) {

  const headers = {};
  if (token) headers.Authorization = "Bearer " + token;
  if (datos) headers["Content-Type"] = "application/json";

  let respuesta;
  try {
    respuesta = await fetch(ruta, {
      method: metodo,
      cache: "no-store",
      headers,
      body: datos ? JSON.stringify(datos) : undefined,
      signal,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error("No pudimos conectar con la API. Intenta de nuevo.", { cause: error });
  }

  if (respuesta.status === 204) return null;
  const contenido = await respuesta.json().catch(() => null);
  if (!respuesta.ok) {
    const validacion = contenido?.errors && Object.values(contenido.errors).flat().find(Boolean);
    const error = new Error(contenido?.mensaje || validacion ||
      (respuesta.status === 401 ? "Tu sesión terminó. Vuelve a iniciar sesión." :
        "No pudimos completar la solicitud. Intenta de nuevo."));
    error.estado = respuesta.status;
    throw error;
  }
  if (contenido === null) throw new Error("La API devolvió una respuesta inesperada.");
  return contenido;
}
