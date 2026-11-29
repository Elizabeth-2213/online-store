import { Navigate, NavLink, Outlet, useMatch } from "react-router-dom";
import { useApp } from "../context/AppContext";

export default function CuentaLayout() {
  const { usuario } = useApp();
  const esCliente = usuario?.rol === "Cliente";
  const enPerfil = useMatch("/perfil");

  if (!esCliente && !enPerfil) return <Navigate to="/perfil" replace />;

  return (
    <div className={enPerfil ? "cuenta cuenta-perfil" : "cuenta"}>
      <nav className="menu-cuenta" aria-label="Mi cuenta">
        <NavLink to="/perfil">Perfil</NavLink>
        {esCliente && (
          <>
            <NavLink to="/direcciones">Mis direcciones</NavLink>
            <NavLink to="/pedidos">Mis pedidos</NavLink>
          </>
        )}
      </nav>
      <Outlet />
    </div>
  );
}
