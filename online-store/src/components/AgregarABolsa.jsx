import { useState } from "react";

export default function AgregarABolsa({ prenda, enBolsa, agregarABolsa }) {
  const [cantidad, setCantidad] = useState(1);
  const [mensaje, setMensaje] = useState("");

  const disponibles = Math.max(0, prenda.stock - enBolsa);
  const seleccion = Math.min(cantidad, disponibles);

  const [enviando, setEnviando] = useState(false);

  async function agregar() {
    if (seleccion < 1 || enviando) return;

    setEnviando(true);
    const resultado = await agregarABolsa(prenda, seleccion);
    setEnviando(false);
    if (!resultado.ok) {
      if (!resultado.login) setMensaje(resultado.error);
      return;
    }
    setMensaje(`Agregaste ${seleccion} a la bolsa.`);
    setCantidad(1);
  }

  return (
    <div className="compra-prenda">
      <p>En tu bolsa: {enBolsa}</p>

      <div className="selector-cantidad">
        <span>Cantidad</span>

        <button
          type="button"
          aria-label="Disminuir cantidad"
          disabled={seleccion <= 1}
          onClick={() => setCantidad(seleccion - 1)}
        >
          −
        </button>

        <span>{seleccion}</span>

        <button
          type="button"
          aria-label="Aumentar cantidad"
          disabled={seleccion >= disponibles}
          onClick={() => setCantidad(seleccion + 1)}
        >
          +
        </button>
      </div>

      <button
        type="button"
        className="boton-agregar"
        disabled={disponibles === 0 || enviando}
        onClick={agregar}
      >
        {prenda.stock === 0
          ? "Agotado"
          : disponibles === 0
            ? "Ya tienes todas las unidades disponibles"
            : "Agregar a la bolsa"}
      </button>

      <p role="status">{mensaje}</p>
    </div>
  );
}