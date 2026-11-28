import { Link, useParams } from "react-router-dom";
import { formatoPrecio } from "../utils/calcularBolsa";

export default function PedidoConfirmado({ pedidos }) {
  const { folio } = useParams();
  const pedido = pedidos.find((item) => item.folio === folio);

  if (!pedido) {
    return (
      <main className="pagina-bolsa">
        <h1>Pedido no disponible</h1>
        <p>Este pedido de prueba ya no está en la sesión actual.</p>
        <div className="pedido-enlaces">
          <Link to="/mis-pedidos">Ver mis pedidos</Link>
          <Link to="/admin">Ver resumen de prueba</Link>
          <Link to="/">Seguir comprando</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="pagina-bolsa">
      <h1>Pedido confirmado</h1>
      <p>Tu folio es <strong>{pedido.folio}</strong>.</p>
      <p>Estado del pedido: {pedido.estado}</p>
      <p>Dirección de envío: {pedido.direccion.alias}</p>
      <p>Método de pago: {pedido.metodoPago}</p>
      <p>Total: <strong>{formatoPrecio.format(pedido.total)} MXN</strong></p>
      <Link to="/">Seguir comprando</Link>
    </main>
  );
}