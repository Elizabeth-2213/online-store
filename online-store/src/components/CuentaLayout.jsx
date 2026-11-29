import { NavLink, Outlet, useMatch } from "react-router-dom";

export default function CuentaLayout() {
  const enPerfil = useMatch("/perfil");

  return (
    <div className={enPerfil ? "cuenta cuenta-perfil" : "cuenta"}>
      <nav className="menu-cuenta" aria-label="Mi cuenta">
        <NavLink to="/perfil">Perfil</NavLink>
        <NavLink to="/direcciones">Mis direcciones</NavLink>
        <NavLink to="/pedidos">Mis pedidos</NavLink>
      </nav>
      <Outlet />
    </div>
  );
}
