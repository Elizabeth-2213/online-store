import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import Estado from "../components/Estado";
import { fecha, money, useCarga } from "../utils/helpers";

export default function MisPedidos() {
  const { misPedidos, cambiarEstado } = useApp();
  const cargando = useCarga();
  return (
    <section className="seccion">
      <h2 className="titulo-seccion">Mis pedidos</h2>
      <Estado cargando={cargando} vacio={misPedidos.length === 0} mensajeVacio="Aún no tienes pedidos.">
        <div className="lista">
          {misPedidos.map((p) => (
            <div className="linea pedido" key={p.id}>
              <div className="linea-info">
                <strong>{p.folio}</strong>
                <span>{fecha(p.fecha)} · {p.metodoPago}</span>
                <span className={"estado-tag " + p.estado}>{p.estado}</span>
              </div>
              <div className="linea-der">
                <strong>{money(p.total)}</strong>
                <Link to={`/pedidos/${p.id}`} className="link">Ver detalle</Link>
                {p.estado === "Pendiente" && <button className="link" onClick={() => cambiarEstado(p.id, "Cancelado")}>Cancelar</button>}
              </div>
            </div>
          ))}
        </div>
      </Estado>
    </section>
  );
}
