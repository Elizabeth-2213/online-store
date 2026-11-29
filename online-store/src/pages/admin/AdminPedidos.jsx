import { useState } from "react";
import { useApp } from "../../context/AppContext";
import Estado from "../../components/Estado";
import { fecha, money, useCarga } from "../../utils/helpers";

const ESTADOS = ["Pendiente", "Pagado", "Enviado", "Entregado", "Cancelado"];

export default function AdminPedidos() {
  const { pedidos, cambiarEstado } = useApp();
  const [filtro, setFiltro] = useState("");
  const cargando = useCarga();
  const lista = pedidos.filter((p) => !filtro || p.estado === filtro).sort((a, b) => b.id - a.id);

  return (
    <>
      <label className="filtro-estado">Filtrar por estado
        <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
          <option value="">Todos</option>
          {ESTADOS.map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      <Estado cargando={cargando} vacio={lista.length === 0} mensajeVacio="No hay pedidos con ese estado.">
        <div className="scroll-x">
          <table className="tabla">
            <thead><tr><th>Folio</th><th>Fecha</th><th>Total</th><th>Pago</th><th>Estado</th></tr></thead>
            <tbody>
              {lista.map((p) => (
                <tr key={p.id}>
                  <td>{p.folio}</td><td>{fecha(p.fecha)}</td><td>{money(p.total)}</td><td>{p.metodoPago}</td>
                  <td>
                    <select value={p.estado} onChange={(e) => cambiarEstado(p.id, e.target.value)}>
                      {ESTADOS.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Estado>
    </>
  );
}
