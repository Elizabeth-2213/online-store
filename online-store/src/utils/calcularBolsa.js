import { prendasDePrueba } from "../data/prendasDePrueba";

export function calcularBolsa(bolsa) {
  const articulos = bolsa.map(({ id, cantidad }) => {
    const prenda = prendasDePrueba.find((producto) => producto.id === id);
    return { ...prenda, cantidad };
  });

  const subtotal = articulos.reduce(
    (suma, prenda) => suma + prenda.precio * prenda.cantidad,
    0
  );

  const envio = subtotal > 0 && subtotal < 999 ? 99 : 0;

  return { articulos, subtotal, envio, total: subtotal + envio };
}

export const formatoPrecio = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
});