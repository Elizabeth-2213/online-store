import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { categoriasIni, productosIni } from "../data/mock";
import useAgendaDirecciones from "../hooks/useAgendaDirecciones";
import { pedirApi } from "../services/hilvanaApi";

const Ctx = createContext();
export const useApp = () => useContext(Ctx);

function useLS(key, inicial) {
  const [v, setV] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? inicial; } catch { return inicial; }
  });
  useEffect(() => { localStorage.setItem(key, JSON.stringify(v)); }, [key, v]);
  return [v, setV];
}
const nextId = (lista) => Math.max(0, ...lista.map((x) => x.id)) + 1;
export const envioDe = (subtotal) => (subtotal === 0 ? 0 : subtotal < 999 ? 99 : 0);

const claveSesion = "hilvana.combinada.sesion";

function leerSesion() {
  try {
    const sesion = JSON.parse(sessionStorage.getItem(claveSesion));
    return sesion?.token && sesion.usuario?.id ? sesion : null;
  } catch {
    return null;
  }
}

export function AppProvider({ children }) {
  const [sesion, setSesion] = useState(leerSesion);
  const [productos, setProductos] = useLS("hilvana.combinada.productos", productosIni);
  const [categorias, setCategorias] = useLS("hilvana.combinada.categorias", categoriasIni);
  const [carritos, setCarritos] = useLS("hilvana.combinada.carritos", {});
  const [pedidos, setPedidos] = useLS("hilvana.combinada.pedidos", []);
  const [aviso, setAviso] = useState("");

  const notificar = (msg) => {
    setAviso(msg);
    setTimeout(() => setAviso(""), 2200);
  };

  const usuario = sesion?.usuario ?? null;
  const sesionId = usuario?.id;
  function guardarSesion(nueva) {
    sessionStorage.setItem(claveSesion, JSON.stringify(nueva));
    setSesion(nueva);
  }

  const logout = useCallback(() => {
    sessionStorage.removeItem(claveSesion);
    setSesion(null);
  }, []);
  const invalidarSesion = useCallback((tokenVencido) => {
    if (leerSesion()?.token === tokenVencido) logout();
  }, [logout]);
  const agenda = useAgendaDirecciones(sesion?.token, invalidarSesion);

  const registro = (datos) => pedirApi("/api/auth/registro", { metodo: "POST", datos });
  async function login(email, password) {
    const nueva = await pedirApi("/api/auth/login", { metodo: "POST", datos: { email, password } });
    if (typeof nueva.token !== "string" || !nueva.token || !nueva.usuario?.id) {
      throw new Error("La API no devolvió los datos de la sesión.");
    }
    guardarSesion(nueva);
    return nueva.usuario;
  }

  const actualizarPerfil = (datos) => guardarSesion({
    ...sesion, usuario: { ...usuario, ...datos },
  });

  const setCart = (fn) => setCarritos((c) => ({ ...c, [sesionId]: fn(c[sesionId] || []) }));
  const items = (usuario ? carritos[usuario.id] || [] : [])
    .map((i) => ({ ...i, producto: productos.find((p) => p.id === i.productoId) }))
    .filter((i) => i.producto);
  const cantidadTotal = items.reduce((s, i) => s + i.cantidad, 0);
  const subtotal = items.reduce((s, i) => s + i.cantidad * i.producto.precio, 0);
  const costoEnvio = envioDe(subtotal);
  const total = subtotal + costoEnvio;

  const agregarAlCarrito = (productoId, cantidad = 1) => {
    if (!usuario) return { ok: false, login: true };
    const p = productos.find((x) => x.id === productoId);
    if (!p || !p.activo || p.stock <= 0) return { ok: false, error: "Producto agotado." };
    const actual = items.find((i) => i.productoId === productoId)?.cantidad || 0;
    if (actual + cantidad > p.stock) return { ok: false, error: `Solo hay ${p.stock} en stock.` };
    setCart((l) =>
      l.some((i) => i.productoId === productoId)
        ? l.map((i) => (i.productoId === productoId ? { ...i, cantidad: i.cantidad + cantidad } : i))
        : [...l, { productoId, cantidad }]
    );
    return { ok: true };
  };
  const cambiarCantidad = (productoId, cantidad) => {
    const p = productos.find((x) => x.id === productoId);
    if (cantidad < 1 || cantidad > p.stock) return;
    setCart((l) => l.map((i) => (i.productoId === productoId ? { ...i, cantidad } : i)));
  };
  const quitarDelCarrito = (productoId) => setCart((l) => l.filter((i) => i.productoId !== productoId));

  const misPedidos = pedidos.filter((p) => p.usuarioId === sesionId).sort((a, b) => b.id - a.id);
  const crearPedido = (direccionId, metodoPago) => {
    const dir = agenda.misDirecciones.find((d) => d.id === direccionId);
    if (!usuario || !items.length || !dir) return null;
    const id = nextId(pedidos);
    const pedido = {
      id, folio: "HIL-" + String(id).padStart(4, "0"), usuarioId: sesionId, direccionId, direccion: dir,
      fecha: new Date().toISOString(), subtotal, costoEnvio, total, metodoPago, estado: "Pendiente",
      detalles: items.map((i) => ({
        productoId: i.productoId, nombre: i.producto.nombre, imagenUrl: i.producto.imagenUrl,
        cantidad: i.cantidad, precioUnitario: i.producto.precio, subtotal: i.cantidad * i.producto.precio,
      })),
    };
    setPedidos((l) => [...l, pedido]);
    setProductos((l) => l.map((p) => {
      const it = items.find((i) => i.productoId === p.id);
      return it ? { ...p, stock: p.stock - it.cantidad } : p;
    }));
    setCart(() => []);
    return pedido;
  };
  const cambiarEstado = (id, estado) => {
    const ped = pedidos.find((p) => p.id === id);
    if (!ped || ped.estado === estado) return;
    if (estado === "Cancelado")
      setProductos((l) => l.map((p) => {
        const d = ped.detalles.find((x) => x.productoId === p.id);
        return d ? { ...p, stock: p.stock + d.cantidad } : p;
      }));
    setPedidos((l) => l.map((p) => (p.id === id ? { ...p, estado } : p)));
  };

  const guardarProducto = (d) =>
    setProductos((l) => d.id ? l.map((p) => (p.id === d.id ? { ...p, ...d } : p)) : [...l, { ...d, id: nextId(l), activo: true, fechaAlta: new Date().toISOString() }]);
  const alternarProducto = (id) => setProductos((l) => l.map((p) => (p.id === id ? { ...p, activo: !p.activo } : p)));
  const guardarCategoria = (d) =>
    setCategorias((l) => d.id ? l.map((c) => (c.id === d.id ? { ...c, ...d } : c)) : [...l, { ...d, id: nextId(l), activa: true }]);
  const alternarCategoria = (id) => setCategorias((l) => l.map((c) => (c.id === id ? { ...c, activa: !c.activa } : c)));

  const value = {
    usuario, registro, login, logout, actualizarPerfil,
    productos, categorias, items, cantidadTotal, subtotal, costoEnvio, total,
    agregarAlCarrito, cambiarCantidad, quitarDelCarrito,
    ...agenda,
    pedidos, misPedidos, crearPedido, cambiarEstado,
    guardarProducto, alternarProducto, guardarCategoria, alternarCategoria,
    notificar,
  };
  return (
    <Ctx.Provider value={value}>
      {children}
      {aviso && <div className="aviso">{aviso}</div>}
    </Ctx.Provider>
  );
}
