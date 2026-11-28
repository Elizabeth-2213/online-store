import { img } from "../utils/helpers";

const FOTOS = [
  "Indy Ivers", "descarga (15)", "descarga (16)", "descarga (17)",
  "descarga (18)", "descarga (19)", "descarga (20)", "Calça Jeans Feminina Flare _ Estilo Retrô",
];
export const HERO = img(FOTOS[0]);

export const categoriasIni = [
  { id: 1, nombre: "Vestidos", descripcion: "Vestidos de temporada", activa: true },
  { id: 2, nombre: "Top & Blusas", descripcion: "Tops y blusas ligeras", activa: true },
  { id: 3, nombre: "Chaquetas", descripcion: "Chaquetas y abrigos", activa: true },
  { id: 4, nombre: "Rebajas", descripcion: "Precios especiales", activa: true },
];

const NOMBRES = [
  "Vestido Nudo Floral", "Vestido Nudo Floral", "Vestido Nudo Floral", "Vestido Largo Marfil",
  "Vestido Negro Espalda Abierta", "Vestido Halter Noche", "Calça Jeans Flare Retrô", "Blusa Lino Natural",
  "Top Satín Crema", "Chaqueta Ligera Beige", "Vestido Midi Estampado", "Vestido Camisero Lino",
];
const PRECIOS = [139, 139, 139, 139, 139, 129, 159, 89, 79, 249, 149, 119];
const CATS = [1, 1, 1, 1, 1, 1, 4, 2, 2, 3, 4, 1];
const STOCK = [12, 8, 10, 6, 15, 3, 9, 20, 0, 7, 11, 14];

export const productosIni = NOMBRES.map((nombre, i) => ({
  id: i + 1,
  nombre,
  descripcion: "Prenda de la Colección Verano 2024. Tela ligera, corte cómodo y acabado elegante.",
  precio: PRECIOS[i],
  stock: STOCK[i],
  imagenUrl: img(FOTOS[i % FOTOS.length]),
  categoriaId: CATS[i],
  activo: true,
  fechaAlta: new Date(2024, 0, i + 1).toISOString(),
}));

export const usuariosIni = [
  { id: 1, nombre: "Admin", apellidos: "Hilvana", email: "admin@hilvana.com", telefono: "4640000000", password: "admin123", rol: "Administrador", fechaRegistro: new Date().toISOString(), activo: true },
];
