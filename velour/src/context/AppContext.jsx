import { createContext, useContext, useEffect, useState } from "react";
import { categoriasIni, productosIni, usuariosIni } from "../data/mock";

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

export function AppProvider({ children }) {
  const [usuarios, setUsuarios] = useLS("v_usuarios", usuariosIni);
  const [sesionId, setSesionId] = useLS("v_sesion", null);
  const [productos, setProductos] = useLS("v_productos", productosIni);
  const [categorias, setCategorias] = useLS("v_categorias", categoriasIni);
  const [carritos, setCarritos] = useLS("v_carritos", {});
  const [direcciones, setDirecciones] = useLS("v_direcciones", []);
  const [pedidos, setPedidos] = useLS("v_pedidos", []);
  const [aviso, setAviso] = useState("");

  const notificar = (msg) => {
    setAviso(msg);
    setTimeout(() => setAviso(""), 2200);
  };

  const usuario = usuarios.find((u) => u.id === sesionId) || null;

  // ---------- Sesión ----------
  const registro = (d) => {
    if (usuarios.some((u) => u.email.toLowerCase() === d.email.toLowerCase()))
      return { ok: false, error: "Ese correo ya está registrado." };
    const nuevo = { ...d, id: nextId(usuarios), rol: "Cliente", fechaRegistro: new Date().toISOString(), activo: true };
    setUsuarios((l) => [...l, nuevo]);
    setSesionId(nuevo.id);
    return { ok: true };
  };
  const login = (email, password) => {
    const u = usuarios.find((x) => x.email.toLowerCase() === email.toLowerCase() && x.password === password && x.activo);
    if (!u) return { ok: false, error: "Correo o contraseña incorrectos." };
    setSesionId(u.id);
    return { ok: true, usuario: u };
  };
  const logout = () => setSesionId(null);
  const actualizarPerfil = (d) => setUsuarios((l) => l.map((u) => (u.id === sesionId ? { ...u, ...d } : u)));

  // ---------- Carrito (uno por usuario; se conserva al cerrar sesión) ----------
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
    notificar("Añadido al carrito");
    return { ok: true };
  };
  const cambiarCantidad = (productoId, cantidad) => {
    const p = productos.find((x) => x.id === productoId);
    if (cantidad < 1 || cantidad > p.stock) return;
    setCart((l) => l.map((i) => (i.productoId === productoId ? { ...i, cantidad } : i)));
  };
  const quitarDelCarrito = (productoId) => setCart((l) => l.filter((i) => i.productoId !== productoId));

  // ---------- Direcciones ----------
  const misDirecciones = direcciones.filter((d) => d.usuarioId === sesionId);
  const guardarDireccion = (d) => {
    const primera = misDirecciones.length === 0;
    setDirecciones((l) => {
      let lista = d.id ? l.map((x) => (x.id === d.id ? { ...x, ...d } : x)) : [...l, { ...d, id: nextId(l), usuarioId: sesionId }];
      const pred = d.predeterminada || primera;
      if (pred) {
        const idDest = d.id || Math.max(...lista.map((x) => x.id));
        lista = lista.map((x) => (x.usuarioId === sesionId ? { ...x, predeterminada: x.id === idDest } : x));
      }
      return lista;
    });
  };
  const eliminarDireccion = (id) => setDirecciones((l) => l.filter((d) => d.id !== id));

  // ---------- Pedidos ----------
  const misPedidos = pedidos.filter((p) => p.usuarioId === sesionId).sort((a, b) => b.id - a.id);
  const crearPedido = (direccionId, metodoPago) => {
    const dir = direcciones.find((d) => d.id === direccionId);
    const id = nextId(pedidos);
    const pedido = {
      id, folio: "VEL-" + String(id).padStart(4, "0"), usuarioId: sesionId, direccionId, direccion: dir,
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
  // Al cancelar, el stock se devuelve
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

  // ---------- Administración ----------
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
    misDirecciones, guardarDireccion, eliminarDireccion,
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
