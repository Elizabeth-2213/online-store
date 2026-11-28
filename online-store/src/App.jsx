import { useState } from "react";
import Checkout from "./pages/Checkout";
import PedidoConfirmado from "./pages/PedidoConfirmado";
import { calcularBolsa } from "./utils/calcularBolsa";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Portada from "./components/Portada";
import Catalogo from "./components/Catalogo";
import DetalleProducto from "./pages/DetalleProducto";
import MiBolsa from "./pages/MiBolsa";
import { prendasDePrueba } from "./data/prendasDePrueba";
import MisDirecciones from "./pages/MisDirecciones";
import MisPedidos from "./pages/MisPedidos";
import MiCuenta from "./pages/MiCuenta";
import Acceso from "./pages/Acceso";
import AdminResumen from "./pages/AdminResumen";
import AdminPedidos from "./pages/AdminPedidos";
import { cambiosPermitidos } from "./data/estadosPedido";
import AdminProductos from "./pages/AdminProductos";
import { categorias as nombresIniciales } from "./data/categorias";  
import AdminCategorias from "./pages/AdminCategorias"; 
import NoEncontrada from "./pages/NoEncontrada";
import useDirecciones from "./hooks/useDirecciones";
import "./App.css";

const claveSesion = "hilvana.sesion";
const perfilVacio = { nombre: "", apellidos: "", email: "", telefono: "" };

function leerSesion() {
  try {
    const sesion = JSON.parse(sessionStorage.getItem(claveSesion));
    return sesion?.token && sesion.usuario ? sesion : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [sesion, setSesion] = useState(leerSesion);
  const [bolsa, setBolsa] = useState([]);
  const agendaDirecciones = useDirecciones(sesion?.token);
  const totalUnidades = bolsa.reduce((total, item) => total + item.cantidad, 0);
  const [pedidos, setPedidos] = useState([]);
  const [productos, setProductos] = useState(prendasDePrueba);
  const [categorias, setCategorias] = useState(() =>
    nombresIniciales.map((nombre, indice) => ({
      id: indice + 1,
      nombre,
      descripcion: "",
      activa: true,
    }))
  );
  const nombresCategoriasActivas = categorias
    .filter((categoria) => categoria.activa)
    .map((categoria) => categoria.nombre);
  const [perfil, setPerfil] = useState(() => sesion?.usuario ?? perfilVacio);

  function iniciarSesion(nuevaSesion) {
    sessionStorage.setItem(claveSesion, JSON.stringify(nuevaSesion));
    setSesion(nuevaSesion);
    setPerfil(nuevaSesion.usuario);
  }

  function cerrarSesion() {
    sessionStorage.removeItem(claveSesion);
    setSesion(null);
    setPerfil(perfilVacio);
    setBolsa([]);
    setPedidos([]);
  }

  function agregarABolsa(prenda, cantidad) {
    setBolsa((actual) => {
      const existente = actual.find((item) => item.id === prenda.id);
      const cantidadActual = existente?.cantidad ?? 0;
      const nuevaCantidad = Math.min(cantidadActual + cantidad, prenda.stock);

      if (nuevaCantidad <= cantidadActual) return actual;

      if (existente) {
        return actual.map((item) =>
          item.id === prenda.id ? { ...item, cantidad: nuevaCantidad } : item
        );
      }

      return [...actual, { id: prenda.id, cantidad: nuevaCantidad }];
    });
  }

  function cambiarCantidad(id, cambio) {
    const prenda = productos.find((producto) => producto.id === id);
    if (!prenda) return;

    setBolsa((actual) =>
      actual.map((item) => {
        if (item.id !== id) return item;

        const cantidad = item.cantidad + cambio;
        if (cantidad < 1 || cantidad > prenda.stock) return item;

        return { ...item, cantidad };
      })
    );
  }

  function eliminarPrenda(id) {
    setBolsa((actual) => actual.filter((item) => item.id !== id));
  }

  function confirmarPedido(direccion, metodoPago) {
    const { articulos, subtotal, envio, total } = calcularBolsa(bolsa, productos);
    const folio = `HIL-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

    const pedido = {
      folio,
      fecha: new Date().toISOString(),
      estado: "Pendiente",
      direccion: { ...direccion },
      metodoPago,
      articulos: articulos.map((prenda) => ({
        productoId: prenda.id,
        nombre: prenda.nombre,
        cantidad: prenda.cantidad,
        precioUnitario: prenda.precio,
        subtotal: prenda.precio * prenda.cantidad,
      })),
      subtotal,
      costoEnvio: envio,
      total,
    };

    setPedidos((actuales) => [pedido, ...actuales]);
    setBolsa([]);
    return folio;
  }

  function cambiarEstadoPedido(folio, nuevoEstado) {
    setPedidos((actuales) =>
      actuales.map((pedido) => {
        if (pedido.folio !== folio) return pedido;

        const opciones = cambiosPermitidos[pedido.estado];
        if (!opciones.includes(nuevoEstado)) return pedido;

        return { ...pedido, estado: nuevoEstado };
      })
    );
  }

  function cancelarPedido(folio) {
    cambiarEstadoPedido(folio, "Cancelado");
  }

  function guardarProducto(datos, idEnEdicion) {
    setProductos((actuales) => {
      if (idEnEdicion === null) {
        const nuevoId = actuales.reduce(
          (mayor, producto) => Math.max(mayor, producto.id),
          0
        ) + 1;

        return [...actuales, { ...datos, id: nuevoId, activo: true }];
      }

      return actuales.map((producto) =>
        producto.id === idEnEdicion ? { ...producto, ...datos } : producto
      );
    });

    if (idEnEdicion !== null) {
      setBolsa((actual) =>
        actual.map((item) =>
          item.id === idEnEdicion
            ? { ...item, cantidad: Math.min(item.cantidad, datos.stock) }
            : item
        )
      );
    }
  }

  function desactivarProducto(id) {
    setProductos((actuales) =>
      actuales.map((producto) =>
        producto.id === id ? { ...producto, activo: false } : producto
      )
    );

    setBolsa((actual) => actual.filter((item) => item.id !== id));
  }

  function guardarCategoria(datos, idEnEdicion) {
    if (idEnEdicion === null) {
      setCategorias((actuales) => {
        const nuevoId = actuales.reduce(
          (mayor, categoria) => Math.max(mayor, categoria.id),
          0
        ) + 1;

        return [...actuales, { ...datos, id: nuevoId, activa: true }];
      });
      return;
    }

    const anterior = categorias.find((categoria) => categoria.id === idEnEdicion);
    if (!anterior) return;

    setCategorias((actuales) =>
      actuales.map((categoria) =>
        categoria.id === idEnEdicion ? { ...categoria, ...datos } : categoria
      )
    );

    if (anterior.nombre !== datos.nombre) {
      setProductos((actuales) =>
        actuales.map((producto) =>
          producto.categoria === anterior.nombre
            ? { ...producto, categoria: datos.nombre }
            : producto
        )
      );
    }
  }

  function desactivarCategoria(id) {
    setCategorias((actuales) =>
      actuales.map((categoria) =>
        categoria.id === id ? { ...categoria, activa: false } : categoria
      )
    );
  }

  return (
    <BrowserRouter>
      <Header totalUnidades={totalUnidades} />
      <div className="contenido-tienda">
      <Routes>
        <Route
          path="/"
          element={
            <main>
              <Portada />
              <Catalogo productos={productos} categorias={nombresCategoriasActivas} />
            </main>
          }
        />
        <Route
          path="/producto/:id"
          element={
            <DetalleProducto
              productos={productos}
              bolsa={bolsa}
              agregarABolsa={agregarABolsa}
            />
          }
        />
        <Route
          path="/bolsa"
          element={
            <MiBolsa
              productos={productos}
              bolsa={bolsa}
              cambiarCantidad={cambiarCantidad}
              eliminarPrenda={eliminarPrenda}
            />
          }
        />
        <Route
          path="/direcciones"
          element={
            <MisDirecciones agenda={agendaDirecciones} />
          }
        />
        <Route
          path="/checkout"
          element={
            <Checkout
              productos={productos}
              bolsa={bolsa}
              agenda={agendaDirecciones}
              confirmarPedido={confirmarPedido}
            />
          }
        />
        <Route
          path="/pedido-confirmado/:folio"
          element={<PedidoConfirmado pedidos={pedidos} />}
        />
        <Route
          path="/mis-pedidos"
          element={<MisPedidos pedidos={pedidos} cancelarPedido={cancelarPedido} />}
        />
        <Route
          path="/mi-cuenta"
          element={
            <MiCuenta
              key={sesion?.usuario.id ?? "sin-sesion"}
              sesion={sesion}
              perfil={perfil}
              setPerfil={setPerfil}
              cerrarSesion={cerrarSesion}
            />
          }
        />
        <Route 
          path="/login" 
          element={<Acceso key="login" onInicioSesion={iniciarSesion} />}
        />
        <Route
          path="/registro"
          element={
            <Acceso
              key="registro"
              registro
              onInicioSesion={iniciarSesion}
            />
          }
        />
        <Route
          path="/admin"
          element={
          <AdminResumen 
          pedidos={pedidos}
          productos={productos}
          />
        }
        />
        <Route
          path="/admin/pedidos"
          element={
            <AdminPedidos
              pedidos={pedidos}
              cambiarEstadoPedido={cambiarEstadoPedido}
            />
          }
        />
        <Route
          path="/admin/productos"
          element={
            <AdminProductos 
              productos={productos}
              categorias={nombresCategoriasActivas}
              guardarProducto={guardarProducto}
              desactivarProducto={desactivarProducto}
            />
          }
        />
        <Route
          path="/admin/categorias"
          element={
            <AdminCategorias
              categorias={categorias}
              guardarCategoria={guardarCategoria}
              desactivarCategoria={desactivarCategoria}
            />
          }
        />
        <Route 
          path="*" 
          element={
          <NoEncontrada 
          />
        } 
        />
      </Routes>
      </div>
    </BrowserRouter>
  );
}