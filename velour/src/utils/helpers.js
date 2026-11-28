import { useEffect, useState } from "react";

export const money = (n) => "$" + Number(n).toFixed(2);
export const img = (n) => `/images/${encodeURIComponent(n)}.jpg`;
export const fecha = (iso) => new Date(iso).toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric" });
export const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

// Pequeña pausa para mostrar el estado "Cargando…" en cada pantalla
export function useCarga(ms = 300) {
  const [cargando, setCargando] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setCargando(false), ms);
    return () => clearTimeout(t);
  }, [ms]);
  return cargando;
}
