import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../api/client";

const AuthContext = createContext(null);

function leerUsuarioDelToken(token) {
    try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        return { id: payload.sub, email: payload.email, rol: payload.rol };
    } catch {
        return null;
    }
}

export function AuthProvider({ children }) {
    const [usuario, setUsuario] = useState(null);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (token) setUsuario(leerUsuarioDelToken(token));
        setCargando(false);
    }, []);

    async function login(email, password) {
        const { token } = await api.login(email, password);
        localStorage.setItem("token", token);
        setUsuario(leerUsuarioDelToken(token));
    }

    function logout() {
        localStorage.removeItem("token");
        setUsuario(null);
    }

    return (
        <AuthContext.Provider value={{ usuario, cargando, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const contexto = useContext(AuthContext);
    if (!contexto) throw new Error("useAuth debe usarse dentro de AuthProvider");
    return contexto;
}