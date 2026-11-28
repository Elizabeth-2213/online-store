import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";

const Ico = ({ d, children }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{children}</svg>
);

export default function Header() {
  const { usuario, logout, cantidadTotal, categorias } = useApp();
  const [menu, setMenu] = useState(false);
  const [buscando, setBuscando] = useState(false);
  const [texto, setTexto] = useState("");
  const [userMenu, setUserMenu] = useState(false);
  const navigate = useNavigate();

  const cerrar = () => { setMenu(false); setUserMenu(false); };
  const buscar = (e) => {
    e.preventDefault();
    navigate(`/catalogo?buscar=${encodeURIComponent(texto)}`);
    setBuscando(false); setTexto(""); cerrar();
  };
  const salir = () => { logout(); cerrar(); navigate("/"); };
  const cat = (nombre) => categorias.find((c) => c.nombre === nombre && c.activa);

  return (
    <header className="header">
      <div className="header-in">
        <button className="icon-btn hamb" onClick={() => setMenu(!menu)} aria-label="Menú">
          <Ico><path d="M3 6h18M3 12h18M3 18h18" /></Ico>
        </button>
        <Link to="/" className="logo" onClick={cerrar}>HILVANA</Link>

        <nav className={"nav" + (menu ? " abierto" : "")}>
          <NavLink to="/catalogo" end onClick={cerrar}>Novedades</NavLink>
          {cat("Vestidos") && <Link to={`/catalogo?categoriaId=${cat("Vestidos").id}`} onClick={cerrar}>Vestidos</Link>}
          {cat("Top & Blusas") && <Link to={`/catalogo?categoriaId=${cat("Top & Blusas").id}`} onClick={cerrar}>Top & Blusas</Link>}
          {cat("Chaquetas") && <Link to={`/catalogo?categoriaId=${cat("Chaquetas").id}`} onClick={cerrar}>Chaquetas</Link>}
          {cat("Rebajas") && <Link to={`/catalogo?categoriaId=${cat("Rebajas").id}`} onClick={cerrar}>Rebajas</Link>}
        </nav>

        <div className="acciones">
          {buscando && (
            <form onSubmit={buscar} className="buscador">
              <input autoFocus value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Buscar producto" />
            </form>
          )}
          <button className="icon-btn" onClick={() => setBuscando(!buscando)} aria-label="Buscar">
            <Ico><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></Ico>
          </button>
          <div className="user-wrap">
            <button className="icon-btn" aria-label="Cuenta" onClick={() => (usuario ? setUserMenu(!userMenu) : (cerrar(), navigate("/login")))}>
              <Ico><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></Ico>
            </button>
            {userMenu && usuario && (
              <div className="user-menu">
                <small>Hola, {usuario.nombre}</small>
                <Link to="/perfil" onClick={cerrar}>Mi perfil</Link>
                <Link to="/pedidos" onClick={cerrar}>Mis pedidos</Link>
                <Link to="/direcciones" onClick={cerrar}>Direcciones</Link>
                {usuario.rol === "Administrador" && <Link to="/admin" onClick={cerrar}>Panel admin</Link>}
                <button onClick={salir}>Cerrar sesión</button>
              </div>
            )}
          </div>
          <Link to="/carrito" className="icon-btn carrito" aria-label="Carrito" onClick={cerrar}>
            <Ico><path d="M6 7h12l-1 13H7L6 7z" /><path d="M9 7a3 3 0 016 0" /></Ico>
            {cantidadTotal > 0 && <span className="badge">{cantidadTotal}</span>}
          </Link>
        </div>
      </div>
    </header>
  );
}
