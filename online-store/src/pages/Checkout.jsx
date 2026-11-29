import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import ResumenCompra from "../components/Resumen";
import FormularioDireccion from "../components/FormularioDireccion";
import { money } from "../utils/helpers";

const METODOS = ["Tarjeta", "Transferencia", "Pago contra entrega"];

export default function Checkout() {
  const {
    items, subtotal, costoEnvio, total, misDirecciones, guardarDireccion, crearPedido,
    direccionesCargando, errorDirecciones, recargarDirecciones,
  } = useApp();
  const [dirId, setDirId] = useState(null);
  const [metodo, setMetodo] = useState(METODOS[0]);
  const [nueva, setNueva] = useState(false);
  const navigate = useNavigate();

  const direccionElegida = misDirecciones.find((d) => d.id === dirId)
    ?? misDirecciones.find((d) => d.predeterminada) ?? misDirecciones[0];

  if (items.length === 0)
    return (
      <section className="seccion">
        <p className="estado">Tu carrito está vacío.</p>
        <Link to="/catalogo" className="link centro">Ir al catálogo</Link>
      </section>
    );

  const confirmar = () => {
    if (!direccionElegida) return;
    const pedido = crearPedido(direccionElegida.id, metodo);
    if (pedido) navigate("/pedidos/" + pedido.id);
  };

  return (
    <section className="seccion">
      <h2 className="titulo-seccion">Checkout</h2>
      <div className="dos-col">
        <div>
          <h3 className="sub">1. Dirección de envío</h3>
          {direccionesCargando && <p role="status">Cargando direcciones…</p>}
          {errorDirecciones && (
            <>
              <p className="msg-error" role="alert">{errorDirecciones}</p>
              <button className="btn claro" type="button" onClick={recargarDirecciones}>Reintentar</button>
            </>
          )}
          {misDirecciones.map((d) => (
            <label key={d.id} className={"opcion" + (direccionElegida?.id === d.id ? " on" : "")}>
              <input type="radio" name="dir" checked={direccionElegida?.id === d.id} onChange={() => setDirId(d.id)} />
              <span>{d.calle} {d.numeroExterior}, {d.colonia}, {d.ciudad}, {d.estado} {d.codigoPostal}{d.predeterminada && " · Predeterminada"}</span>
            </label>
          ))}
          {nueva ? (
            <FormularioDireccion
              onGuardar={async (d) => {
                const creada = await guardarDireccion(d);
                setDirId(creada?.id ?? null);
                setNueva(false);
              }}
              onCancelar={() => setNueva(false)}
            />
          ) : (
            <button className="btn claro" type="button" disabled={direccionesCargando} onClick={() => setNueva(true)}>+ Nueva dirección</button>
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
          <button className="btn ancho" disabled={!direccionElegida || nueva} onClick={confirmar}>Confirmar pedido</button>
          {!direccionElegida && !direccionesCargando && !errorDirecciones && <small className="msg-error">Agrega una dirección para continuar.</small>}
        </aside>
      </div>
    </section>
  );
}
