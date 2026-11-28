import { NavLink, Outlet } from "react-router-dom";

export default function AdminLayout() {
  return (
    <section className="seccion">
      <h2 className="titulo-seccion">Panel de administración</h2>
      <div className="tabs">
        <NavLink to="/admin" end>Resumen</NavLink>
        <NavLink to="/admin/productos">Productos</NavLink>
        <NavLink to="/admin/categorias">Categorías</NavLink>
        <NavLink to="/admin/pedidos">Pedidos</NavLink>
      </div>
      <Outlet />
    </section>
  );
}
