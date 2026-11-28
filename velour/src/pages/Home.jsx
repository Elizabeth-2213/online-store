import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { HERO } from "../data/mock";
import ProductList from "../components/ProductList";
import Estado from "../components/Estado";
import { useCarga } from "../utils/helpers";

export default function Home() {
  const { productos } = useApp();
  const cargando = useCarga();
  const activos = productos.filter((p) => p.activo);

  return (
    <>
      <section className="hero">
        <div className="hero-txt">
          <h1>Colección<br />Verano 2024</h1>
          <p>Una oda a la elegancia natural.</p>
          <Link to="/catalogo" className="btn">Descubrir</Link>
        </div>
        <div className="hero-img"><img src={HERO} alt="Colección Verano 2024" /></div>
      </section>
      <section className="seccion">
        <h2 className="titulo-seccion">Nuestra selección</h2>
        <Estado cargando={cargando} vacio={activos.length === 0} mensajeVacio="Aún no hay productos disponibles.">
          <ProductList productos={activos} />
        </Estado>
      </section>
    </>
  );
}
