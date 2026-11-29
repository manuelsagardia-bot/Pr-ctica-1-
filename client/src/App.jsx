import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import ReservaDetalle from "./pages/ReservaDetalle";
import ReservaForm from "./pages/ReservaForm";
import ReservasList from "./pages/ReservasList";

export default function App() {
    return (
        <Routes>
            <Route path="/login" element={<Login />} />

            <Route element={<ProtectedRoute />}>
                <Route element={<Layout />}>
                    <Route path="/" element={<Navigate to="/reservas" replace />} />
                    <Route path="/reservas" element={<ReservasList />} />
                    <Route path="/reservas/nueva" element={<ReservaForm />} />
                    <Route path="/reservas/:id" element={<ReservaDetalle />} />
                    <Route path="/reservas/:id/editar" element={<ReservaForm />} />
                </Route>
            </Route>

            <Route path="*" element={<NotFound />} />
        </Routes>
    );
}