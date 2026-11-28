import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { calcularBolsa, formatoPrecio } from "../utils/calcularBolsa";

const metodosPago = ["Tarjeta", "Transferencia", "Pago contra entrega"];

export default function Checkout({ productos, bolsa, direcciones, confirmarPedido }) {
  const navigate = useNavigate();
  const predeterminada = direcciones.find((direccion) => direccion.predeterminada);

  const [direccionId, setDireccionId] = useState(predeterminada?.id ?? "");
  const [metodoPago, setMetodoPago] = useState("");

  if (bolsa.length === 0) {
    return (
      <main className="pagina-bolsa">
        <h1>Confirmar compra</h1>
        <p>Tu bolsa está vacía.</p>
        <Link to="/">Explorar prendas</Link>
      </main>
    );
  }

  const { subtotal, envio, total } = calcularBolsa(bolsa, productos);
  const direccionElegida = direcciones.find((direccion) => direccion.id === direccionId);

  function enviarPedido(evento) {
    evento.preventDefault();
    if (!direccionElegida || !metodoPago) return;

    const folio = confirmarPedido(direccionElegida, metodoPago);
    navigate(`/pedido-confirmado/${folio}`, { replace: true });
  }

  return (
    <main className="pagina-bolsa">
      <Link to="/bolsa">← Volver a mi bolsa</Link>
      <h1>Confirmar compra</h1>

      <form className="bolsa-grid" onSubmit={enviarPedido}>
        <div className="checkout-opciones">
          <fieldset>
            <legend>Dirección de envío</legend>

            {direcciones.length === 0 && (
              <p>Agrega una dirección para poder confirmar tu pedido.</p>
            )}

            {direcciones.map((direccion) => (
              <label className="opcion-checkout" key={direccion.id}>
                <input
                  type="radio"
                  name="direccion"
                  value={direccion.id}
                  checked={direccionId === direccion.id}
                  onChange={() => setDireccionId(direccion.id)}
                  required
                />
                <span>
                  <strong>{direccion.alias}</strong>
                  {direccion.predeterminada && " · Predeterminada"}
                  <br />
                  {direccion.calle} {direccion.numeroExterior}
                  {direccion.numeroInterior && `, int. ${direccion.numeroInterior}`}
                  <br />
                  {direccion.colonia}, {direccion.ciudad}, {direccion.estado},
                  {" "}C.P. {direccion.codigoPostal}
                </span>
              </label>
            ))}

            <Link to="/direcciones">
              {direcciones.length === 0 ? "Agregar dirección" : "Administrar direcciones"}
            </Link>
          </fieldset>

          <fieldset>
            <legend>Método de pago simulado</legend>

            {metodosPago.map((metodo) => (
              <label className="opcion-checkout" key={metodo}>
                <input
                  type="radio"
                  name="metodoPago"
                  value={metodo}
                  checked={metodoPago === metodo}
                  onChange={() => setMetodoPago(metodo)}
                  required
                />
                {metodo}
              </label>
            ))}
          </fieldset>
        </div>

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

          <button
            type="submit"
            className="boton-agregar"
            disabled={!direccionElegida || !metodoPago}
          >
            Confirmar pedido
          </button>
        </aside>
      </form>
    </main>
  );
}
