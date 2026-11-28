import { Link } from "react-router-dom";

export default function NoEncontrada() {
  return (
    <main className="pagina-acceso">
      <p>Error 404</p>
      <h1>Página no encontrada</h1>
      <p>Revisa la dirección o vuelve a la tienda para explorar las prendas.</p>

      <Link className="enlace-checkout" to="/">
        Volver a la tienda
      </Link>
    </main>
  );
}