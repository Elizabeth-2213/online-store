import { useState } from "react";
import { Link } from "react-router-dom";
import { cambiosPermitidos } from "../data/estadosPedido";
import { formatoPrecio } from "../utils/calcularBolsa";

const nombresAccion = {
  Pagado: "Marcar como pagado",
  Enviado: "Marcar como enviado",
  Entregado: "Marcar como entregado",
  Cancelado: "Cancelar pedido",
};

export default function AdminPedidos({ pedidos, cambiarEstadoPedido }) {
  const [filtro, setFiltro] = useState("Todos");
  const [mensaje, setMensaje] = useState("");

  const pedidosVisibles = pedidos.filter(
    (pedido) => filtro === "Todos" || pedido.estado === filtro
  );

  function actualizarPedido(pedido, nuevoEstado) {
    cambiarEstadoPedido(pedido.folio, nuevoEstado);
    setMensaje(`El pedido ${pedido.folio} cambió a ${nuevoEstado}.`);
  }

  return (
    <main className="pagina-admin">
      <Link to="/admin">← Volver al resumen</Link>
      <h1>Administrar pedidos</h1>

      <label className="admin-filtro">
        Filtrar por estado
        <select
          value={filtro}
          onChange={(evento) => {
            setFiltro(evento.target.value);
            setMensaje("");
          }}
        >
          <option value="Todos">Todos</option>
          {Object.keys(cambiosPermitidos).map((estado) => (
            <option key={estado} value={estado}>{estado}</option>
          ))}
        </select>
      </label>

      <p role="status">{mensaje}</p>

      {pedidos.length === 0 && <p>Aún no hay pedidos registrados.</p>}

      {pedidos.length > 0 && pedidosVisibles.length === 0 && (
        <p>No hay pedidos con el estado «{filtro}».</p>
      )}

      {pedidosVisibles.map((pedido) => (
        <article key={pedido.folio} className="pedido-tarjeta">
          <div className="pedido-cabecera">
            <h2>{pedido.folio}</h2>
            <span className="pedido-estado">{pedido.estado}</span>
          </div>

          <p>Método de pago: {pedido.metodoPago}</p>
          <p>Total: <strong>{formatoPrecio.format(pedido.total)} MXN</strong></p>

          <div className="pedido-enlaces">
            {cambiosPermitidos[pedido.estado].map((nuevoEstado) => (
              <button
                key={nuevoEstado}
                type="button"
                className="cancelar-pedido"
                onClick={() => actualizarPedido(pedido, nuevoEstado)}
              >
                {nombresAccion[nuevoEstado]}
              </button>
            ))}
          </div>
        </article>
      ))}
    </main>
  );
}