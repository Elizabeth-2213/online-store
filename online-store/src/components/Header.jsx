import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";

function Icono({ children }) {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

const enlaces = [
  { categoria: "Vestidos", etiqueta: "Vestidos" },
  { categoria: "Blusas", etiqueta: "Top & Blusas" },
  { categoria: "Sacos", etiqueta: "Chaquetas" },
];

export default function Header() {
  const { usuario, logout, cantidadTotal, categorias } = useApp();
  const [panel, setPanel] = useState("");
  const [texto, setTexto] = useState("");
  const navigate = useNavigate();
  const buscando = panel === "buscar";

  function alternar(nombre) {
    setPanel((actual) => actual === nombre ? "" : nombre);
  }

  function cerrar() {
    setPanel("");
  }

  function buscar(evento) {
    evento.preventDefault();
    const termino = texto.trim();
    navigate(termino ? "/catalogo?" + new URLSearchParams({ buscar: termino }) : "/catalogo");
    setTexto("");
    cerrar();
  }

  function salir() {
    logout();
    cerrar();
    navigate("/");
  }

  return (
    <header className="header" onKeyDown={(evento) => { if (evento.key === "Escape") cerrar(); }}>
      <div className="header-in">
        <button type="button" className="icon-btn hamb" aria-label="Menú"
          aria-expanded={panel === "menu"} aria-controls="navegacion-tienda" onClick={() => alternar("menu")}>
          <Icono><path d="M3 6h18M3 12h18M3 18h18" /></Icono>
        </button>
        <Link to="/" className="logo" onClick={cerrar}>HILVANA</Link>

        <nav id="navegacion-tienda" aria-label="Tienda" className={panel === "menu" ? "nav abierto" : "nav"}>
          <NavLink to="/catalogo" end onClick={cerrar}>Novedades</NavLink>
          {enlaces.map(({ categoria, etiqueta }) => {
            const activa = categorias.find((item) => item.nombre === categoria && item.activa);
            return activa && <Link key={categoria} to={"/catalogo?categoriaId=" + activa.id} onClick={cerrar}>{etiqueta}</Link>;
          })}
          <Link to="/catalogo?rebajas=1" onClick={cerrar}>Rebajas</Link>
        </nav>

        <div className="acciones">
          {buscando && (
            <form onSubmit={buscar} className="buscador" role="search">
              <input className="buscador-prendas" type="search" autoFocus aria-label="Buscar producto"
                value={texto} onChange={(evento) => setTexto(evento.target.value)} placeholder="Buscar producto" />
            </form>
          )}
          <button type="button" className="icon-btn" aria-label={buscando ? "Enviar búsqueda" : "Buscar"}
            onClick={buscando ? buscar : () => alternar("buscar")}>
            <Icono><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></Icono>
          </button>
          <div className="user-wrap">
            <button type="button" className="icon-btn" aria-label="Cuenta" aria-expanded={panel === "cuenta"}
              onClick={() => {
                if (usuario) alternar("cuenta");
                else { cerrar(); navigate("/login"); }
              }}>
              <Icono><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-7 8-7s8 3 8 7" /></Icono>
            </button>
            {panel === "cuenta" && usuario && (
              <div className="user-menu">
                <small>Hola, {usuario.nombre}</small>
                <Link to="/perfil" onClick={cerrar}>Mi perfil</Link>
                {usuario.rol === "Cliente" && (
                  <>
                    <Link to="/pedidos" onClick={cerrar}>Mis pedidos</Link>
                    <Link to="/direcciones" onClick={cerrar}>Direcciones</Link>
                  </>
                )}
                {usuario.rol === "Administrador" && <Link to="/admin" onClick={cerrar}>Panel admin</Link>}
                <button type="button" onClick={salir}>Cerrar sesión</button>
              </div>
            )}
          </div>
          <Link to="/carrito" className="icon-btn carrito" aria-label="Carrito" onClick={cerrar}>
            <Icono><path d="M6 7h12l-1 13H7L6 7z" /><path d="M9 7a3 3 0 016 0" /></Icono>
            {cantidadTotal > 0 && <span className="badge">{cantidadTotal}</span>}
          </Link>
        </div>
      </div>
    </header>
  );
}
