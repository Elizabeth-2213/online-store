import { Link, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import ResumenCompra from "../components/Resumen";
import Estado from "../components/Estado";
import { money, useCarga } from "../utils/helpers";

export default function Carrito() {
  const { items, subtotal, costoEnvio, total, cambiarCantidad, quitarDelCarrito } = useApp();
  const cargando = useCarga();
  const navigate = useNavigate();

  return (
    <section className="seccion">
      <h2 className="titulo-seccion">Mi carrito</h2>
      <Estado cargando={cargando} vacio={items.length === 0} mensajeVacio="Tu carrito está vacío.">
        <div className="dos-col">
          <div className="lista">
            {items.map((i) => (
              <div className="linea" key={i.productoId}>
                <img src={i.producto.imagenUrl} alt={i.producto.nombre} />
                <div className="linea-info">
                  <strong>{i.producto.nombre}</strong>
                  <span>{money(i.producto.precio)}</span>
                  <div className="cant">
                    <button className="btn claro mini" disabled={i.cantidad <= 1} onClick={() => cambiarCantidad(i.productoId, i.cantidad - 1)}>−</button>
                    <span>{i.cantidad}</span>
                    <button className="btn claro mini" disabled={i.cantidad >= i.producto.stock} onClick={() => cambiarCantidad(i.productoId, i.cantidad + 1)}>+</button>
                  </div>
                </div>
                <div className="linea-der">
                  <strong>{money(i.cantidad * i.producto.precio)}</strong>
                  <button className="link" onClick={() => quitarDelCarrito(i.productoId)}>Eliminar</button>
                </div>
              </div>
            ))}
          </div>
          <aside>
            <ResumenCompra subtotal={subtotal} costoEnvio={costoEnvio} total={total} />
            <button className="btn ancho" onClick={() => navigate("/checkout")}>Ir al checkout</button>
            <Link to="/catalogo" className="link centro">Seguir comprando</Link>
          </aside>
        </div>
      </Estado>
    </section>
  );
}
