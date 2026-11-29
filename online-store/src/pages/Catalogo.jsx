import { useSearchParams } from "react-router-dom";
import { useApp } from "../context/AppContext";
import Portada from "../components/Portada";
import ProductCard from "../components/ProductCard";

function normalizar(texto) {
  return texto.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export default function Catalogo({ inicio = false }) {
  const { productos, categorias, cargandoCatalogo, errorCatalogo } = useApp();
  const [params, setParams] = useSearchParams();
  const busqueda = params.get("buscar") || "";
  const termino = normalizar(busqueda);
  const rebajas = params.get("rebajas") === "1";
  const categoriaId = Number(params.get("categoriaId")) || 0;
  const activas = categorias.filter((categoria) => categoria.activa);
  const filtros = [{ id: 0, nombre: "Todas" }, ...activas];
  const prendasVisibles = productos.filter((prenda) => {
    const categoria = activas.find(({ id }) => id === prenda.categoriaId);
    return prenda.activo && categoria &&
      (!categoriaId || categoria.id === categoriaId) &&
      (!rebajas || normalizar(categoria.nombre) === "rebajas") &&
      normalizar(prenda.nombre).includes(termino);
  });

  function cambiarBusqueda(valor) {
    const siguientes = new URLSearchParams(params);
    if (valor) siguientes.set("buscar", valor);
    else siguientes.delete("buscar");
    setParams(siguientes, { replace: true });
  }

  function cambiarCategoria(id) {
    const siguientes = new URLSearchParams(params);
    siguientes.delete("rebajas");
    if (id) siguientes.set("categoriaId", String(id));
    else siguientes.delete("categoriaId");
    setParams(siguientes);
  }

  return (
    <>
      {inicio && !termino && <Portada />}
      <section id="catalogo" className="catalogo" aria-labelledby="titulo-catalogo">
        <div className="catalogo-cabecera">
          <h2 id="titulo-catalogo">{rebajas ? "Rebajas" : "Catálogo"}</h2>
          <input
            className="buscador-prendas"
            type="search"
            aria-label="Buscar prenda por nombre"
            placeholder="Buscar prenda"
            value={busqueda}
            onChange={(evento) => cambiarBusqueda(evento.target.value)}
          />
        </div>

        <div className="filtros-escritorio" role="group" aria-label="Categorías">
          {filtros.map(({ id, nombre }) => (
            <button key={id} type="button" aria-pressed={!rebajas && categoriaId === id}
              onClick={() => cambiarCategoria(id)}>
              {nombre}
            </button>
          ))}
        </div>

        <label className="filtro-movil">
          Categoría
          <select value={rebajas ? "rebajas" : categoriaId}
            onChange={(evento) => cambiarCategoria(Number(evento.target.value))}>
            {rebajas && <option value="rebajas" disabled>Rebajas</option>}
            {filtros.map(({ id, nombre }) => <option key={id} value={id}>{nombre}</option>)}
          </select>
        </label>

         {cargandoCatalogo ? <p role="status">Cargando prendas…</p>
          : errorCatalogo ? <p role="alert">{errorCatalogo}</p>
          : prendasVisibles.length ? 
(
          <div className="catalogo-grid">
            {prendasVisibles.map((prenda) => (
              <ProductCard
                key={prenda.id}
                id={prenda.id}
                nombre={prenda.nombre}
                precio={prenda.precio}
                imagen={prenda.imagenUrl}
              />
            ))}
          </div>
        ) : (
          <div className="catalogo-vacio">
            <p role="status">{rebajas && !termino ? "Aún no hay prendas en rebaja." : "No encontramos prendas con esos filtros."}</p>
            <button type="button" onClick={() => setParams({})}>
              {rebajas ? "Ver todas las prendas" : "Limpiar filtros"}
            </button>
          </div>
        )}
      </section>
    </>
  );
}
