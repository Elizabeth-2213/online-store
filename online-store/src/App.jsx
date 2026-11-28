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
import "./App.css";

export default function App() {
  const [bolsa, setBolsa] = useState([]);
  const [direcciones, setDirecciones] = useState([]);
  const totalUnidades = bolsa.reduce((total, item) => total + item.cantidad, 0);
  const [pedidos, setPedidos] = useState([]);
  const [perfil, setPerfil] = useState({
    nombre: "",
    apellidos: "",
    email: "",
    telefono: "",
  });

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
    const prenda = prendasDePrueba.find((producto) => producto.id === id);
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
    const { articulos, subtotal, envio, total } = calcularBolsa(bolsa);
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

  function cancelarPedido(folio) {
    setPedidos((actuales) =>
      actuales.map((pedido) => {
        if (pedido.folio === folio && pedido.estado === "Pendiente") {
          return { ...pedido, estado: "Cancelado" };
        }

        return pedido;
      })
    );
  }

  return (
    <BrowserRouter>
      <Header totalUnidades={totalUnidades} />

      <Routes>
        <Route
          path="/"
          element={
            <main>
              <Portada />
              <Catalogo />
            </main>
          }
        />
        <Route
          path="/producto/:id"
          element={<DetalleProducto bolsa={bolsa} agregarABolsa={agregarABolsa} />}
        />
        <Route
          path="/bolsa"
          element={
            <MiBolsa
              bolsa={bolsa}
              cambiarCantidad={cambiarCantidad}
              eliminarPrenda={eliminarPrenda}
            />
          }
        />
        <Route
          path="/direcciones"
          element={
            <MisDirecciones
              direcciones={direcciones}
              setDirecciones={setDirecciones}
            />
          }
        />
        <Route
          path="/checkout"
          element={
            <Checkout
              bolsa={bolsa}
              direcciones={direcciones}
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
          element={<MiCuenta perfil={perfil} setPerfil={setPerfil} />}
        />
        <Route 
          path="/login" 
          element={<Acceso key="login" />} 
        />
        <Route 
          path="/registro" 
          element={<Acceso key="registro" registro />} 
        />
      </Routes>
    </BrowserRouter>
  );
}