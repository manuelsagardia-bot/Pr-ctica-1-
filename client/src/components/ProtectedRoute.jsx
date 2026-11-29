import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute() {
    const { usuario, cargando } = useAuth();
    const location = useLocation();

    if (cargando) return <p className="estado">Comprobando sesion...</p>;
    if (!usuario) return <Navigate to="/login" state={{ desde: location.pathname }} replace />;

    return <Outlet />;
}