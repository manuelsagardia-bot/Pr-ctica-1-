import { useEffect, useState } from "react";
import { api } from "../api/client";

const INTERIORES = [1, 2, 3, 4, 5, 6];
const EXTERIORES = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18];

function Pista({ numero, estado, onChange }) {
    return (
        <button
            type="button"
            className={`pista ${estado}`}
            disabled={estado === "ocupada"}
            aria-pressed={estado === "elegida"}
            title={estado === "ocupada" ? `Pista ${numero} ocupada` : `Pista ${numero} libre`}
            onClick={() => onChange(numero)}
        >
            <svg viewBox="0 0 40 24" aria-hidden="true">
                <rect x="1" y="1" width="38" height="22" rx="2" />
                <line x1="20" y1="1" x2="20" y2="23" />
                <line x1="8" y1="1" x2="8" y2="23" />
                <line x1="32" y1="1" x2="32" y2="23" />
                <line x1="8" y1="12" x2="32" y2="12" />
            </svg>
            <span>{numero}</span>
        </button>
    );
}

function Grupo({ titulo, numeros, estadoDe, onChange }) {
    return (
        <div className="grupo-pistas">
            <h4>{titulo}</h4>
            <div className="rejilla-pistas">
                {numeros.map((n) => (
                    <Pista key={n} numero={n} estado={estadoDe(n)} onChange={onChange} />
                ))}
            </div>
        </div>
    );
}

export default function SelectorPistas({ franja, valor, onChange }) {
    const [libres, setLibres] = useState(null);

    useEffect(() => {
        let activo = true;
        setLibres(null);

        api.pistasLibres(franja)
            .then((datos) => activo && setLibres(datos.pistasDisponibles))
            .catch(() => activo && setLibres([]));

        return () => {
            activo = false;
        };
    }, [franja]);

    function estadoDe(numero) {
        if (Number(valor) === numero) return "elegida";
        if (libres === null) return "libre";
        return libres.includes(numero) ? "libre" : "ocupada";
    }

    return (
        <div className="selector-pistas">
            {libres === null && <p className="estado">Consultando disponibilidad...</p>}

            <Grupo titulo="Cubiertas (1-6)" numeros={INTERIORES} estadoDe={estadoDe} onChange={onChange} />
            <Grupo titulo="Exteriores (7-18)" numeros={EXTERIORES} estadoDe={estadoDe} onChange={onChange} />

            <p className="leyenda">
                <span className="muestra libre" /> Libre
                <span className="muestra ocupada" /> Ocupada
                <span className="muestra elegida" /> Elegida
            </p>
        </div>
    );
}