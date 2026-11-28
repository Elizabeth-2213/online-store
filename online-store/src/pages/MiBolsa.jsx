import { Link } from "react-router-dom";
import { calcularBolsa, formatoPrecio } from "../utils/calcularBolsa";

export default function MiBolsa({ productos, bolsa, cambiarCantidad, eliminarPrenda }) {
  if (bolsa.length === 0) {
    return (
      <main className="pagina-bolsa">
        <h1>Mi bolsa</h1>
        <p>Tu bolsa está vacía.</p>
        <Link to="/">Explorar prendas</Link>
      </main>
    );
  }

  const { articulos, subtotal, envio, total } = calcularBolsa(bolsa, productos);

  return (
    <main className="pagina-bolsa">
      <h1>Mi bolsa</h1>

      <div className="bolsa-grid">
        <section aria-label="Prendas en tu bolsa">
          {articulos.map((prenda) => (
            <article key={prenda.id} className="bolsa-articulo">
              <img src={prenda.imagen} alt={prenda.nombre} />

              <div>
                <h2>
                  <Link to={`/producto/${prenda.id}`}>{prenda.nombre}</Link>
                </h2>
                <p>{formatoPrecio.format(prenda.precio)} por unidad</p>

                <div className="selector-cantidad">
                  <button
                    type="button"
                    aria-label={`Quitar una unidad de ${prenda.nombre}`}
                    disabled={prenda.cantidad <= 1}
                    onClick={() => cambiarCantidad(prenda.id, -1)}
                  >
                    −
                  </button>

                  <span>{prenda.cantidad}</span>

                  <button
                    type="button"
                    aria-label={`Agregar una unidad de ${prenda.nombre}`}
                    disabled={prenda.cantidad >= prenda.stock}
                    onClick={() => cambiarCantidad(prenda.id, 1)}
                  >
                    +
                  </button>
                </div>

                <p>
                  Importe: {formatoPrecio.format(prenda.precio * prenda.cantidad)}
                </p>

                <button
                  type="button"
                  className="eliminar-prenda"
                  onClick={() => eliminarPrenda(prenda.id)}
                >
                  Eliminar
                </button>
              </div>
            </article>
          ))}
        </section>

        <aside className="resumen-bolsa">
          <h2>Resumen de compra</h2>
          <dl>
            <div>
              <dt>Subtotal</dt>
              <dd>{formatoPrecio.format(subtotal)}</dd>
            </div>
            <div>
              <dt>Envío</dt>
              <dd>{envio === 0 ? "Gratis" : formatoPrecio.format(envio)}</dd>
            </div>
            <div className="total-bolsa">
              <dt>Total</dt>
              <dd>{formatoPrecio.format(total)} MXN</dd>
            </div>
          </dl>
          <Link className="enlace-checkout" to="/checkout">
            Continuar al pago
          </Link>
          <Link to="/">Seguir comprando</Link>
        </aside>
      </div>
    </main>
  );
}
