import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Layout() {
    const { usuario, logout } = useAuth();

    return (
        <div className="contenedor">
            <header className="cabecera">
                <h1>CD Padel Moncloa</h1>
                <nav>
                    <NavLink to="/reservas" end>Reservas</NavLink>
                    <NavLink to="/reservas/nueva">Nueva reserva</NavLink>
                </nav>
                <div className="sesion">
                    <span>{usuario.email} · {usuario.rol}</span>
                    <button className="secundario" onClick={logout}>Salir</button>
                </div>
            </header>

            <main>
                <Outlet />
            </main>

            <footer>Practica 2 · Programacion de Aplicaciones Web</footer>
        </div>
    );
}