import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import AgregarABolsa from "../components/AgregarABolsa";
import { useApp } from "../context/AppContext";

export default function DetalleProducto() {
  const { id } = useParams();
  const {
    productos, categorias, items, agregarAlCarrito, cargandoCatalogo, errorCatalogo,
  } = useApp();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const prenda = productos.find((item) => item.id === Number(id) && item.activo);
  const categoria = categorias.find((item) => item.id === prenda?.categoriaId && item.activa);


  if (cargandoCatalogo) return <p className="estado" role="status">Cargando prenda…</p>;
  if (errorCatalogo) return <p className="estado error" role="alert">{errorCatalogo}</p>;

  if (!prenda || !categoria) {
    return (
      <section className="pagina-detalle">
        <h1>Prenda no encontrada</h1>
        <Link className="volver" to="/catalogo">Volver a la tienda</Link>
      </section>
    );
  }

  async function agregarABolsa(item, cantidad) {
    const resultado = await agregarAlCarrito(item.id, cantidad);
    if (resultado.login) navigate("/login", { state: { desde: pathname } });
    return resultado;
  }

  return (
    <section className="pagina-detalle">
      <Link className="volver" to="/catalogo">← Volver a la tienda</Link>

      <div className="detalle-grid">
        <img className="detalle-foto" src={prenda.imagenUrl} alt={prenda.nombre} />

        <section className="detalle-info">
          <p>{categoria.nombre}</p>
          <h1>{prenda.nombre}</h1>
          <p className="detalle-precio">${prenda.precio} MXN</p>
          <p>{prenda.descripcion}</p>
          <p><strong>{prenda.stock > 0 ? `Disponibles: ${prenda.stock}` : "Agotado"}</strong></p>

          <AgregarABolsa
            key={prenda.id}
            prenda={prenda}
            enBolsa={items.find((item) => item.productoId === prenda.id)?.cantidad ?? 0}
            agregarABolsa={agregarABolsa}
          />
        </section>
      </div>
    </section>
  );
}
