import { Link, useParams } from "react-router-dom";
import { prendasDePrueba } from "../data/prendasDePrueba";
import AgregarABolsa from "../components/AgregarABolsa";

export default function DetalleProducto({ bolsa, agregarABolsa }) {
  const { id } = useParams();
  const prenda = prendasDePrueba.find((item) => item.id === Number(id));

  if (!prenda) {
    return (
      <main className="pagina-detalle">
        <h1>Prenda no encontrada</h1>
        <Link to="/">Volver a la tienda</Link>
      </main>
    );
  }

  return (
    <main className="pagina-detalle">
      <Link to="/">← Volver a la tienda</Link>

      <div className="detalle-grid">
        <img
          className="detalle-foto"
          src={prenda.imagen}
          alt={prenda.nombre}
        />

        <section className="detalle-info">
          <p>{prenda.categoria}</p>
          <h1>{prenda.nombre}</h1>
          <p className="detalle-precio">${prenda.precio} MXN</p>
          <p>{prenda.descripcion}</p>
          <p>
            <strong>
              {prenda.stock > 0
                ? `Disponibles: ${prenda.stock}`
                : "Agotado"}
            </strong>
          </p>
          <AgregarABolsa
            key={prenda.id}
            prenda={prenda}
            enBolsa={bolsa.find((item) => item.id === prenda.id)?.cantidad ?? 0}
            agregarABolsa={agregarABolsa}
          />
        </section>
      </div>
    </main>
  );
}