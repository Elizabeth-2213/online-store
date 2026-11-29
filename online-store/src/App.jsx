import { useEffect } from "react";
import { Navigate, Outlet, Routes, Route, useLocation,   } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import CuentaLayout from "./components/CuentaLayout";
import { useApp } from "./context/AppContext";
import Catalogo from "./pages/Catalogo";
import DetalleProducto from "./pages/DetalleProducto";
import Login from "./pages/Login";
import Registro from "./pages/Registro";
import Carrito from "./pages/Carrito";
import Checkout from "./pages/Checkout";
import MisPedidos from "./pages/MisPedidos";
import PedidoDetalle from "./pages/PedidoDetalle";
import Direcciones from "./pages/Direcciones";
import Perfil from "./pages/Perfil";
import NotFound from "./pages/NotFound";
import AdminLayout from "./pages/admin/AdminLayout";
import Resumen from "./pages/admin/Resumen";
import AdminProductos from "./pages/admin/AdminProductos";
import AdminCategorias from "./pages/admin/AdminCategorias";
import AdminPedidos from "./pages/admin/AdminPedidos";

const P = ({ children }) => (
  <ProtectedRoute>{children}</ProtectedRoute>
);

function SoloInvitados() {
  const { usuario } = useApp();
  return usuario ? <Navigate to="/perfil" replace /> : <Outlet />;
}

export default function App() {
  const { pathname } = useLocation();
  const tienda = pathname === "/" || pathname === "/catalogo";

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Header />
      <main className={tienda ? "main main-tienda" : "main"}>
        <Routes>
          <Route 
            path="/" 
            element={
              <Catalogo inicio 
              />
            } 
          />
          <Route 
            path="/catalogo" 
            element={
              <Catalogo 
              />
            } 
          />
          <Route 
            path="/producto/:id" 
            element={
              <DetalleProducto 
              />
            } 
          />
          <Route 
            element={
              <SoloInvitados 
              />
            }
          >
            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<Registro />} />
          </Route>

          <Route
            path="/carrito"
            element={
              <P>
                <Carrito />
              </P>
            }
          />
          <Route
            path="/checkout"
            element={
              <P>
                <Checkout />
              </P>
            }
          />

          <Route
            element={
              <P>
                <CuentaLayout />
              </P>
            }
          >
            <Route path="/perfil" element={<Perfil />} />
            <Route path="/direcciones" element={<Direcciones />} />
            <Route path="/pedidos" element={<MisPedidos />} />
            <Route path="/pedidos/:id" element={<PedidoDetalle />} />
          </Route>

          <Route
            path="/admin"
            element={
              <ProtectedRoute admin>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Resumen />} />
            <Route path="productos" element={<AdminProductos />} />
            <Route path="categorias" element={<AdminCategorias />} />
            <Route path="pedidos" element={<AdminPedidos />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
