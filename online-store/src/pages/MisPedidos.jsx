import { Link } from "react-router-dom";
import { formatoPrecio } from "../utils/calcularBolsa";

const formatoFecha = new Intl.DateTimeFormat("es-MX", {
  dateStyle: "long",
});

export default function MisPedidos({ pedidos, cancelarPedido }) {
  return (
    <main className="pagina-bolsa">
      <h1>Mis pedidos</h1>

      {pedidos.length === 0 && (
        <>
          <p>Aún no tienes pedidos.</p>
          <Link to="/">Explorar prendas</Link>
        </>
      )}

      {pedidos.map((pedido) => (
        <article className="pedido-tarjeta" key={pedido.folio}>
          <div className="pedido-cabecera">
            <h2>{pedido.folio}</h2>
            <span className="pedido-estado">{pedido.estado}</span>
          </div>

          <p>{formatoFecha.format(new Date(pedido.fecha))}</p>
          <p>
            Total: <strong>{formatoPrecio.format(pedido.total)} MXN</strong>
          </p>

          <details className="pedido-detalle">
            <summary>Ver detalle</summary>

            <ul>
              {pedido.articulos.map((articulo) => (
                <li key={articulo.productoId}>
                  <strong>{articulo.nombre}</strong>
                  <br />
                  {articulo.cantidad} × {formatoPrecio.format(articulo.precioUnitario)}
                  {" = "}{formatoPrecio.format(articulo.subtotal)}
                </li>
              ))}
            </ul>

            <p>Subtotal: {formatoPrecio.format(pedido.subtotal)}</p>
            <p>
              Envío:{" "}
              {pedido.costoEnvio === 0
                ? "Gratis"
                : formatoPrecio.format(pedido.costoEnvio)}
            </p>
            <p>Método de pago: {pedido.metodoPago}</p>
            <p>
              Enviar a: {pedido.direccion.alias} · {pedido.direccion.calle}{" "}
              {pedido.direccion.numeroExterior}
              {pedido.direccion.numeroInterior && `, int. ${pedido.direccion.numeroInterior}`}
              {`, ${pedido.direccion.colonia}, ${pedido.direccion.ciudad}, `}
              {pedido.direccion.estado}, C.P. {pedido.direccion.codigoPostal}
            </p>
          </details>

          {pedido.estado === "Pendiente" && (
            <button
              type="button"
              className="cancelar-pedido"
              onClick={() => cancelarPedido(pedido.folio)}
            >
              Cancelar pedido
            </button>
          )}
        </article>
      ))}
    </main>
  );
}