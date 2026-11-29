import { Link } from "react-router-dom";

export default function NotFound() {
    return (
        <div className="contenedor">
            <main className="estado">
                <h1>404</h1>
                <p>Esta pagina no existe.</p>
                <Link to="/reservas">Volver a las reservas</Link>
            </main>
        </div>
    );
}