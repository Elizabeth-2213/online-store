import { money } from "../utils/helpers";

export default function ResumenCompra({ subtotal, costoEnvio, total }) {
  return (
    <div className="resumen">
      <div><span>Subtotal</span><span>{money(subtotal)}</span></div>
      <div><span>Envío</span><span>{costoEnvio === 0 ? "Gratis" : money(costoEnvio)}</span></div>
      <div className="total"><span>Total</span><span>{money(total)}</span></div>
      <small>Envío gratis desde $999.00</small>
    </div>
  );
}
