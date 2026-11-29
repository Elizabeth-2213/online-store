import { createContext, useCallback, useContext, useEffect, useState } from "react";
import useAgendaDirecciones from "../hooks/useAgendaDirecciones";
import { useRecursoApi } from "../hooks/useRecursoApi";
import { pedirApi } from "../services/hilvanaApi";

const Ctx = createContext();
export const useApp = () => useContext(Ctx);
const clave = "hilvana.combinada.sesion";

function leerSesion() {
  try {
    const sesion = JSON.parse(sessionStorage.getItem(clave));
    return sesion?.token && sesion.usuario?.id ? sesion : null;
  } catch {
    return null;
  }
}

export function AppProvider({ children }) {
  const [sesion, setSesion] = useState(leerSesion);
  const [aviso, setAviso] = useState("");
  const usuario = sesion?.usuario ?? null;
  const token = sesion?.token;
  const esAdmin = usuario?.rol === "Administrador";
  const esCliente = usuario?.rol === "Cliente";

  const guardarSesion = (nueva) => {
    sessionStorage.setItem(clave, JSON.stringify(nueva));
    setSesion(nueva);
  };

  const logout = useCallback(() => {
    sessionStorage.removeItem(clave);
    setSesion(null);
  }, []);

  const invalidarSesion = useCallback((vencido) => {
    if (vencido && leerSesion()?.token === vencido) logout();
  }, [logout]);

  const agenda = useAgendaDirecciones(esCliente ? token : undefined, invalidarSesion);
  const catalogoToken = esAdmin ? token : undefined;
  const sufijoAdmin = esAdmin ? "/administracion" : "";
  const productos = useRecursoApi("/api/productos" + sufijoAdmin, catalogoToken, invalidarSesion);
  const categorias = useRecursoApi("/api/categorias" + sufijoAdmin, catalogoToken, invalidarSesion);
  const carrito = useRecursoApi(esCliente ? "/api/carrito" : null, token, invalidarSesion);
  const propios = useRecursoApi(esCliente ? "/api/pedidos" : null, token, invalidarSesion);
  const pedidos = useRecursoApi(esAdmin ? "/api/admin/pedidos" : null, token, invalidarSesion);
  const resumen = useRecursoApi(esAdmin ? "/api/admin/resumen" : null, token, invalidarSesion);

  useEffect(() => {
    if (!aviso) return undefined;
    const timer = setTimeout(() => setAviso(""), 3000);
    return () => clearTimeout(timer);
  }, [aviso]);

  async function solicitar(ruta, opciones) {
    try {
      return await pedirApi(ruta, { ...opciones, token });
    } catch (error) {
      if (error.estado === 401) invalidarSesion(token);
      throw error;
    }
  }

  const registro = (datos) => pedirApi("/api/auth/registro", { metodo: "POST", datos });

  async function login(email, password) {
    const nueva = await pedirApi("/api/auth/login", {
      metodo: "POST", datos: { email, password },
    });
    if (!nueva?.token || !nueva.usuario?.id) throw new Error("Respuesta de sesión inválida.");
    guardarSesion(nueva);
    return nueva.usuario;
  }

  const leerPerfil = useCallback((signal) =>
    pedirApi("/api/auth/perfil", { token, signal }), [token]);

  async function actualizarPerfil(datos) {
    const actualizado = await solicitar("/api/auth/perfil", { metodo: "PUT", datos });
    if (leerSesion()?.token === token) guardarSesion({ token, usuario: actualizado });
    return actualizado;
  }

  async function guardarCatalogo(ruta, datos, recargar) {
    try {
      const destino = datos.id ? ruta + "/" + datos.id : ruta;
      await solicitar(destino, { metodo: datos.id ? "PUT" : "POST", datos });
      recargar();
      return true;
    } catch (error) {
      setAviso(error.message);
      return false;
    }
  }

  const guardarProducto = (datos) =>
    guardarCatalogo("/api/productos", datos, productos.recargar);
  const guardarCategoria = (datos) =>
    guardarCatalogo("/api/categorias", datos, categorias.recargar);

  function alternarProducto(id) {
    const p = productos.dato?.find((item) => item.id === id);
    if (p) return guardarProducto({ ...p, activo: !p.activo });
  }

  function alternarCategoria(id) {
    const c = categorias.dato?.find((item) => item.id === id);
    if (c) return guardarCategoria({ ...c, activa: !c.activa });
  }

  const items = (carrito.dato?.detalles ?? []).map((d) => ({
    productoId: d.productoId,
    cantidad: d.cantidad,
    producto: {
      id: d.productoId,
      nombre: d.nombre,
      imagenUrl: d.imagenUrl,
      precio: d.precioUnitario,
      stock: d.stock,
      activo: d.disponible,
    },
  }));

  async function cambiarCarrito(ruta, metodo, datos) {
    try {
      await solicitar(ruta, { metodo, datos });
      carrito.recargar();
      return { ok: true };
    } catch (error) {
      setAviso(error.message);
      return { ok: false, error: error.message };
    }
  }

  function agregarAlCarrito(productoId, cantidad = 1) {
    if (!esCliente) return { ok: false, login: !usuario, error: "Solo los clientes pueden comprar." };
    return cambiarCarrito("/api/carrito/items", "POST", { productoId, cantidad });
  }

  const cambiarCantidad = (id, cantidad) =>
    cambiarCarrito("/api/carrito/items/" + id, "PUT", { cantidad });
  const quitarDelCarrito = (id) => cambiarCarrito("/api/carrito/items/" + id, "DELETE");

  async function crearPedido(direccionId, metodoPago) {
    const pedido = await solicitar("/api/pedidos", {
      metodo: "POST", datos: { direccionId, metodoPago },
    });
    carrito.recargar();
    propios.recargar();
    productos.recargar();
    return pedido;
  }

  async function cambiarEstado(id, estado) {
    try {
      const ruta = esAdmin ? "/api/admin/pedidos/" + id + "/estado"
        : "/api/pedidos/" + id + "/cancelar";
      await solicitar(ruta, { metodo: "PUT", datos: esAdmin ? { estado } : undefined });
      propios.recargar();
      pedidos.recargar();
      resumen.recargar();
      productos.recargar();
    } catch (error) {
      setAviso(error.message);
    }
  }

  const value = {
    usuario, registro, login, logout, leerPerfil, actualizarPerfil,
    productos: productos.dato ?? [], categorias: categorias.dato ?? [],
    cargandoCatalogo: productos.cargando || categorias.cargando,
    errorCatalogo: productos.error || categorias.error,
    items, cantidadTotal: carrito.dato?.cantidadTotal ?? 0,
    subtotal: carrito.dato?.subtotal ?? 0, costoEnvio: carrito.dato?.costoEnvio ?? 0,
    total: carrito.dato?.total ?? 0, carritoCargando: carrito.cargando,
    errorCarrito: carrito.error, agregarAlCarrito, cambiarCantidad, quitarDelCarrito,
    ...agenda,
    pedidos: pedidos.dato ?? [], misPedidos: propios.dato ?? [],
    pedidosCargando: esAdmin ? pedidos.cargando : propios.cargando,
    errorPedidos: esAdmin ? pedidos.error : propios.error,
    resumenAdmin: resumen.dato, resumenCargando: resumen.cargando,
    errorResumen: resumen.error, crearPedido, cambiarEstado,
    guardarProducto, alternarProducto, guardarCategoria, alternarCategoria,
    notificar: setAviso,
  };

  return (
    <Ctx.Provider value={value}>
      {children}
      {aviso && <div className="aviso" role="status">{aviso}</div>}
    </Ctx.Provider>
  );
}
