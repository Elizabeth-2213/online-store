import { Link } from "react-router-dom";
import { formatoPrecio } from "../utils/calcularBolsa";

export default function AdminResumen({ pedidos, productos }) {
  const prendasConStockBajo = productos.filter(
    (prenda) => prenda.activo !== false && prenda.stock <= 5
  );

  const estadosConVenta = ["Pagado", "Enviado", "Entregado"];

  const ventasTotales = pedidos
    .filter((pedido) => estadosConVenta.includes(pedido.estado))
    .reduce((suma, pedido) => suma + pedido.total, 0);

  return (
    <main className="pagina-admin">
      <Link to="/">← Volver a la tienda</Link>
      <h1>Resumen de administración</h1>
      <nav className="pedido-enlaces" aria-label="Administración">
        <Link to="/admin/pedidos">Administrar pedidos</Link>
        <Link to="/admin/productos">Administrar productos</Link>
        <Link to="/admin/categorias">Administrar categorías</Link>
      </nav>

      <dl className="admin-indicadores">
        <div>
          <dt>Pedidos totales</dt>
          <dd>{pedidos.length}</dd>
        </div>

        <div className="indicador-ventas">
          <dt>Ventas totales</dt>
          <dd>{formatoPrecio.format(ventasTotales)}</dd>
        </div>

        <div>
          <dt>Prendas con stock bajo</dt>
          <dd>{prendasConStockBajo.length}</dd>
        </div>
      </dl>

      <h2>Prendas con stock bajo</h2>

      {prendasConStockBajo.length === 0 ? (
        <p>No hay prendas activas con stock bajo.</p>
      ) : (
        <table className="admin-tabla">
          <thead>
            <tr>
              <th scope="col">Prenda</th>
              <th scope="col">Existencias</th>
            </tr>
          </thead>

          <tbody>
            {prendasConStockBajo.map((prenda) => (
              <tr key={prenda.id}>
                <td>
                  <div className="admin-prenda">
                    <img src={prenda.imagen} alt="" />
                    <span>{prenda.nombre}</span>
                  </div>
                </td>
                <td>
                  {prenda.stock === 0 ? "Agotado (0)" : prenda.stock}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
