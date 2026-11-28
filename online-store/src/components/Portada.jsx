export default function Portada() {
  return (
    <section className="portada" aria-labelledby="titulo-portada">
      <div className="portada-fondo" aria-hidden="true">
        <img src="/portada/lino-en-movimiento.jpg" alt="" fetchPriority="high" />
      </div>
      <div className="portada-contenido">
        <h1 id="titulo-portada">Lino en movimiento</h1>
        <a className="boton-coleccion" href="#catalogo">
          Ver colección
        </a>
      </div>
    </section>
  );
}
