export default function Portada() {
    return (
        <section className="portada" aria-labelledby="titulo-portada">
            <div className="portada-texto">
                <h1 id="titulo-portada">Lino en movimiento</h1>
                <a className="boton-coleccion" href="#catalogo">
                    Ver colección
                </a>
            </div>

            <div className="portada-foto"/>
        </section>
    )
}