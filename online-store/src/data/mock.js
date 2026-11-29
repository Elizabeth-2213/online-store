import { categorias } from "./categorias";
import { prendasDePrueba } from "./prendasDePrueba";

export const categoriasIni = categorias.map((nombre, indice) => ({
  id: indice + 1,
  nombre,
  activa: true,
}));

export const productosIni = prendasDePrueba.map(({ categoria, imagen, ...prenda }) => ({
  ...prenda,
  categoriaId: categoriasIni.find(({ nombre }) => nombre === categoria).id,
  imagenUrl: imagen,
  activo: true,
}));
