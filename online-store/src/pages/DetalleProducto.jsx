import { useState } from "react";
import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import { useApp } from "../context/AppContext";
import Estado from "../components/Estado";
import { money, useCarga } from "../utils/helpers";

export default function DetalleProducto() {
  const { id } = useParams();
  const { productos, categorias, agregarAlCarrito, notificar } = useApp();
  const [cant, setCant] = useState(1);
  const cargando = useCarga();
  const navigate = useNavigate();
  const loc = useLocation();
  const p = productos.find((x) => x.id === Number(id));
  const agotado = p && (p.stock <= 0 || !p.activo);

  const agregar = () => {
    const r = agregarAlCarrito(p.id, cant);
    if (r.login) navigate("/login", { state: { desde: loc.pathname } });
    else if (!r.ok) notificar(r.error);
  };

  return (
    <section className="seccion">
      <Link to="/catalogo" className="volver">← Volver al catálogo</Link>
      <Estado cargando={cargando} vacio={!p} mensajeVacio="Este producto no existe.">
        {p && (
          <div className="detalle">
            <div className="detalle-img"><img src={p.imagenUrl} alt={p.nombre} /></div>
            <div className="detalle-info">
              <small>{categorias.find((c) => c.id === p.categoriaId)?.nombre}</small>
              <h1>{p.nombre}</h1>
              <p className="precio">{money(p.precio)}</p>
              <p>{p.descripcion}</p>
              <p className="stock">{agotado ? "Producto agotado" : `${p.stock} disponibles`}</p>
              <div className="cant">
                <button className="btn claro mini" disabled={cant <= 1 || agotado} onClick={() => setCant(cant - 1)}>−</button>
                <span>{cant}</span>
                <button className="btn claro mini" disabled={cant >= p.stock || agotado} onClick={() => setCant(cant + 1)}>+</button>
              </div>
              <button className="btn" onClick={agregar} disabled={agotado}>Añadir al carrito</button>
            </div>
          </div>
        )}
      </Estado>
    </section>
  );
}
