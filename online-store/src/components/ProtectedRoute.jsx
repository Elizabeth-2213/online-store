import { Navigate, useLocation } from "react-router-dom";
import { useApp } from "../context/AppContext";

export default function ProtectedRoute({ children, admin = false }) {
  const { usuario } = useApp();
  const loc = useLocation();
  if (!usuario) return <Navigate to="/login" state={{ desde: loc.pathname }} replace />;
  if (admin && usuario.rol !== "Administrador") return <Navigate to="/" replace />;
  return children;
}
