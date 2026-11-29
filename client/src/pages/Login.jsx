import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
    const { usuario, login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const [email, setEmail] = useState("socio@padelmoncloa.es");
    const [password, setPassword] = useState("Padel2026");
    const [error, setError] = useState(null);
    const [enviando, setEnviando] = useState(false);

    if (usuario) return <Navigate to="/reservas" replace />;

    async function alEnviar(evento) {
        evento.preventDefault();
        setError(null);
        setEnviando(true);
        try {
            await login(email, password);
            navigate(location.state?.desde || "/reservas", { replace: true });
        } catch (err) {
            setError(err.message);
        } finally {
            setEnviando(false);
        }
    }

    return (
        <div className="login">
            <form onSubmit={alEnviar} className="tarjeta">
                <h1>CD Padel Moncloa</h1>
                <p className="sutil">Accede para gestionar tus reservas</p>

                <label htmlFor="email">Email</label>
                <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <label htmlFor="password">Contrasena</label>
                <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />

                {error && <p className="error" role="alert">{error}</p>}

                <button type="submit" disabled={enviando}>
                    {enviando ? "Entrando..." : "Entrar"}
                </button>
            </form>
        </div>
    );
}