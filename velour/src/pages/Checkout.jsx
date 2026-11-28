import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import ResumenCompra from "../components/Resumen";
import FormularioDireccion from "../components/FormularioDireccion";
import { money } from "../utils/helpers";

const METODOS = ["Tarjeta", "Transferencia", "Pago contra entrega"];

export default function Checkout() {
  const { items, subtotal, costoEnvio, total, misDirecciones, guardarDireccion, crearPedido } = useApp();
  const [dirId, setDirId] = useState(null);
  const [metodo, setMetodo] = useState(METODOS[0]);
  const [nueva, setNueva] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!dirId && misDirecciones.length) setDirId((misDirecciones.find((d) => d.predeterminada) || misDirecciones[0]).id);
  }, [misDirecciones, dirId]);

  if (items.length === 0)
    return (
      <section className="seccion">
        <p className="estado">Tu carrito está vacío.</p>
        <Link to="/catalogo" className="link centro">Ir al catálogo</Link>
      </section>
    );

  const confirmar = () => {
    const p = crearPedido(dirId, metodo);
    navigate(`/pedidos/${p.id}`);
  };

  return (
    <section className="seccion">
      <h2 className="titulo-seccion">Checkout</h2>
      <div className="dos-col">
        <div>
          <h3 className="sub">1. Dirección de envío</h3>
          {misDirecciones.map((d) => (
            <label key={d.id} className={"opcion" + (dirId === d.id ? " on" : "")}>
              <input type="radio" name="dir" checked={dirId === d.id} onChange={() => setDirId(d.id)} />
              <span>{d.calle} {d.numeroExterior}, {d.colonia}, {d.ciudad}, {d.estado} {d.codigoPostal}{d.predeterminada && " · Predeterminada"}</span>
            </label>
          ))}
          {nueva ? (
            <FormularioDireccion onGuardar={(d) => { guardarDireccion(d); setNueva(false); setDirId(null); }} onCancelar={() => setNueva(false)} />
          ) : (
            <button className="btn claro" onClick={() => setNueva(true)}>+ Nueva dirección</button>
          )}
          <h3 className="sub">2. Método de pago (simulado)</h3>
          {METODOS.map((m) => (
            <label key={m} className={"opcion" + (metodo === m ? " on" : "")}>
              <input type="radio" name="pago" checked={metodo === m} onChange={() => setMetodo(m)} /><span>{m}</span>
            </label>
          ))}
        </div>
        <aside>
          <div className="resumen">
            {items.map((i) => <div key={i.productoId}><span>{i.cantidad} × {i.producto.nombre}</span><span>{money(i.cantidad * i.producto.precio)}</span></div>)}
          </div>
          <ResumenCompra subtotal={subtotal} costoEnvio={costoEnvio} total={total} />
          <button className="btn ancho" disabled={!dirId} onClick={confirmar}>Confirmar pedido</button>
          {!dirId && <small className="msg-error">Agrega una dirección para continuar.</small>}
        </aside>
      </div>
    </section>
  );
}
