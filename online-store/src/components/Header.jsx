import { Link } from "react-router-dom";

export default function Header({ totalUnidades }) {
  return (
    <header className="encabezado">
      <Link className="marca" to="/">HILVANA</Link>

      <nav className="nav-tienda" aria-label="Navegación principal">
        <Link to="/#catalogo">Catálogo</Link>
        <Link to="/mi-cuenta">Mi cuenta</Link>
        <Link to="/bolsa">Bolsa ({totalUnidades})</Link>
      </nav>
    </header>
  );
}