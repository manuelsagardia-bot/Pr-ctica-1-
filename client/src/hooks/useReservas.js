import { useCallback, useEffect, useState } from "react";
import { api } from "../api/client";

export function useReservas(filtros) {
    const [datos, setDatos] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    const clave = JSON.stringify(filtros);

    const recargar = useCallback(async () => {
        setCargando(true);
        setError(null);
        try {
            setDatos(await api.listarReservas(JSON.parse(clave)));
        } catch (err) {
            setError(err);
        } finally {
            setCargando(false);
        }
    }, [clave]);

    useEffect(() => {
        recargar();
    }, [recargar]);

    return { datos, cargando, error, recargar };
}