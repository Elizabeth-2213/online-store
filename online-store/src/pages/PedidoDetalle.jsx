import { Link, useParams } from "react-router-dom";
import { useApp } from "../context/AppContext";
import ResumenCompra from "../components/Resumen";
import Estado from "../components/Estado";
import { fecha, money, useCarga } from "../utils/helpers";

export default function PedidoDetalle() {
  const { id } = useParams();
  const { misPedidos, cambiarEstado } = useApp();
  const cargando = useCarga();
  const p = misPedidos.find((x) => x.id === Number(id));

  return (
    <section className="seccion">
      <Link to="/pedidos" className="volver">← Mis pedidos</Link>
      <Estado cargando={cargando} vacio={!p} mensajeVacio="No encontramos este pedido.">
        {p && (
          <>
            <h2 className="titulo-seccion">{p.folio}</h2>
            <p>{fecha(p.fecha)} · {p.metodoPago} · <span className={"estado-tag " + p.estado}>{p.estado}</span></p>
            <p>Envío a: {p.direccion.calle} {p.direccion.numeroExterior}, {p.direccion.colonia}, {p.direccion.ciudad}, {p.direccion.estado} {p.direccion.codigoPostal}</p>
            <div className="dos-col">
              <div className="lista">
                {p.detalles.map((d) => (
                  <div className="linea" key={d.productoId}>
                    <img src={d.imagenUrl} alt={d.nombre} />
                    <div className="linea-info"><strong>{d.nombre}</strong><span>{d.cantidad} × {money(d.precioUnitario)}</span></div>
                    <div className="linea-der"><strong>{money(d.subtotal)}</strong></div>
                  </div>
                ))}
              </div>
              <aside>
                <ResumenCompra subtotal={p.subtotal} costoEnvio={p.costoEnvio} total={p.total} />
                {p.estado === "Pendiente" && <button className="btn claro ancho" onClick={() => cambiarEstado(p.id, "Cancelado")}>Cancelar pedido</button>}
              </aside>
            </div>
          </>
        )}
      </Estado>
    </section>
  );
}
