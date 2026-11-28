import { useState } from "react";
import ProductCard from "./ProductCard";
import { prendasDePrueba } from "../data/prendasDePrueba";

const categorias = ["Todas", "Vestidos", "Blusas", "Pantalones", "Sacos"];

function normalizar(texto) {
  return texto.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export default function Catalogo() {
  const [busqueda, setBusqueda] = useState("");
  const [categoria, setCategoria] = useState("Todas");

  const prendasVisibles = prendasDePrueba.filter((prenda) => {
    const coincideCategoria = categoria === "Todas" || prenda.categoria === categoria;
    const coincideNombre = normalizar(prenda.nombre).includes(normalizar(busqueda));

    return coincideCategoria && coincideNombre;
  });

  function limpiarFiltros() {
    setBusqueda("");
    setCategoria("Todas");
  }

  return (
    <section id="catalogo" className="catalogo">
      <div className="catalogo-cabecera">
        <h2>Catálogo</h2>

        <input
          className="buscador-prendas"
          type="search"
          aria-label="Buscar prenda por nombre"
          placeholder="Buscar prenda"
          value={busqueda}
          onChange={(evento) => setBusqueda(evento.target.value)}
        />
      </div>

      <div className="filtros-escritorio" role="group" aria-label="Categorías">
        {categorias.map((opcion) => (
          <button
            key={opcion}
            type="button"
            aria-pressed={categoria === opcion}
            onClick={() => setCategoria(opcion)}
          >
            {opcion}
          </button>
        ))}
      </div>

      <label className="filtro-movil">
        Categoría
        <select
          value={categoria}
          onChange={(evento) => setCategoria(evento.target.value)}
        >
          {categorias.map((opcion) => (
            <option key={opcion} value={opcion}>{opcion}</option>
          ))}
        </select>
      </label>

      {prendasVisibles.length > 0 ? (
        <div className="catalogo-grid">
          {prendasVisibles.map((prenda) => (
            <ProductCard
              key={prenda.id}
              id={prenda.id}
              nombre={prenda.nombre}
              precio={prenda.precio}
              imagen={prenda.imagen}
            />
          ))}
        </div>
      ) : (
        <div className="catalogo-vacio">
          <p role="status">No encontramos prendas con esos filtros.</p>
          <button type="button" onClick={limpiarFiltros}>
            Limpiar filtros
          </button>
        </div>
      )}
    </section>
  );
}