import { Link, useNavigate, useLocation } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { money } from "../utils/helpers";

export default function ProductCard({ producto }) {
  const { agregarAlCarrito, notificar } = useApp();
  const navigate = useNavigate();
  const loc = useLocation();
  const agotado = producto.stock <= 0 || !producto.activo;

  const agregar = () => {
    const r = agregarAlCarrito(producto.id);
    if (r.login) navigate("/login", { state: { desde: loc.pathname + loc.search } });
    else if (!r.ok) notificar(r.error);
  };

  return (
    <article className="card">
      <Link to={`/producto/${producto.id}`} className="card-img">
        <img src={producto.imagenUrl} alt={producto.nombre} loading="lazy" />
      </Link>
      <h3>{producto.nombre}</h3>
      <div className="card-pie">
        <span>{money(producto.precio)}</span>
        <button className="btn mini" onClick={agregar} disabled={agotado}>{agotado ? "Agotado" : "Añadir"}</button>
      </div>
    </article>
  );
}
