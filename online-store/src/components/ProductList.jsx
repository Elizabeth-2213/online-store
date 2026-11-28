import ProductCard from "./ProductCard";

export default function ProductList({ productos }) {
  return (
    <div className="grid">
      {productos.map((p) => <ProductCard key={p.id} producto={p} />)}
    </div>
  );
}
