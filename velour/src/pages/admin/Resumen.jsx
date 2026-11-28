import { useApp } from "../../context/AppContext";
import Estado from "../../components/Estado";
import { money, useCarga } from "../../utils/helpers";

export default function Resumen() {
  const { pedidos, productos } = useApp();
  const cargando = useCarga();
  const ventas = pedidos.filter((p) => p.estado !== "Cancelado").reduce((s, p) => s + p.total, 0);
  const bajos = productos.filter((p) => p.activo && p.stock <= 5);

  return (
    <Estado cargando={cargando}>
      <div className="kpis">
        <div className="kpi"><span>Total de pedidos</span><strong>{pedidos.length}</strong></div>
        <div className="kpi"><span>Ventas totales</span><strong>{money(ventas)}</strong></div>
        <div className="kpi"><span>Stock bajo (5 o menos)</span><strong>{bajos.length}</strong></div>
      </div>
      <h3 className="sub">Productos con stock bajo</h3>
      <Estado vacio={bajos.length === 0} mensajeVacio="No hay productos con stock bajo.">
        <table className="tabla">
          <thead><tr><th>Producto</th><th>Stock</th></tr></thead>
          <tbody>{bajos.map((p) => <tr key={p.id}><td>{p.nombre}</td><td>{p.stock}</td></tr>)}</tbody>
        </table>
      </Estado>
    </Estado>
  );
}
