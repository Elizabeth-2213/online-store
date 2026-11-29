import { Link } from "react-router-dom";

export default function ProductCard({ id, nombre, precio, imagen }) {
  return (
    <article className="tarjeta-prenda">
      <Link className="enlace-prenda" to={`/producto/${id}`}>
        <img src={imagen} alt={nombre} />
        <h3>{nombre}</h3>
        <p>${precio} MXN</p>
      </Link>
    </article>
  );
}