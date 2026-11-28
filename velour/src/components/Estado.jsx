export default function Estado({ cargando, error, vacio, mensajeVacio = "No hay datos para mostrar.", children }) {
  if (cargando) return <p className="estado">Cargando…</p>;
  if (error) return <p className="estado error">{error}</p>;
  if (vacio) return <p className="estado">{mensajeVacio}</p>;
  return children;
}
