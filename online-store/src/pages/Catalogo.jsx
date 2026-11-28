import { useSearchParams } from "react-router-dom";
import { useApp } from "../context/AppContext";
import ProductList from "../components/ProductList";
import Estado from "../components/Estado";
import { useCarga } from "../utils/helpers";

export default function Catalogo() {
  const { productos, categorias } = useApp();
  const [params, setParams] = useSearchParams();
  const cargando = useCarga();
  const catId = Number(params.get("categoriaId")) || 0;
  const buscar = params.get("buscar") || "";

  const cambiar = (k, v) => {
    const p = new URLSearchParams(params);
    v ? p.set(k, v) : p.delete(k);
    setParams(p);
  };
  const lista = productos.filter((p) =>
    p.activo &&
    categorias.find((c) => c.id === p.categoriaId)?.activa &&
    (!catId || p.categoriaId === catId) &&
    p.nombre.toLowerCase().includes(buscar.toLowerCase())
  );

  return (
    <section className="seccion">
      <h2 className="titulo-seccion">Catálogo</h2>
      <div className="filtros">
        <input className="input-busca" placeholder="Buscar por nombre" value={buscar} onChange={(e) => cambiar("buscar", e.target.value)} />
        <div className="chips">
          <button className={"chip" + (!catId ? " on" : "")} onClick={() => cambiar("categoriaId", "")}>Todos</button>
          {categorias.filter((c) => c.activa).map((c) => (
            <button key={c.id} className={"chip" + (catId === c.id ? " on" : "")} onClick={() => cambiar("categoriaId", c.id)}>{c.nombre}</button>
          ))}
        </div>
      </div>
      <Estado cargando={cargando} vacio={lista.length === 0} mensajeVacio="No encontramos productos con esos filtros.">
        <ProductList productos={lista} />
      </Estado>
    </section>
  );
}
