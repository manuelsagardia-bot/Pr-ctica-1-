import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, ApiError } from "../api/client";
import { useAuth } from "../context/AuthContext";
import SelectorPistas from "../components/SelectorPistas";

const VACIO = { socio: "", pista: "", duracion: 60, franja: "manana", pagada: false };

export default function ReservaForm() {
    const { id } = useParams();
    const editando = Boolean(id);
    const navigate = useNavigate();
    const { usuario } = useAuth();

    const [valores, setValores] = useState({ ...VACIO, socio: usuario.email });
    const [errores, setErrores] = useState({});
    const [mensaje, setMensaje] = useState(null);
    const [libres, setLibres] = useState(null);
    const [cargando, setCargando] = useState(editando);
    const [enviando, setEnviando] = useState(false);

    useEffect(() => {
        if (!editando) return;

        api.obtenerReserva(id)
            .then((r) =>
                setValores({
                    socio: r.socio,
                    pista: r.pista,
                    duracion: r.duracion,
                    franja: r.franja,
                    pagada: r.pagada,
                })
            )
            .catch((err) => setMensaje(err.message))
            .finally(() => setCargando(false));
    }, [id, editando]);

    function cambiar(evento) {
        const { name, value, type, checked } = evento.target;
        setValores((anterior) => ({ ...anterior, [name]: type === "checkbox" ? checked : value }));
    }

    async function alEnviar(evento) {
        evento.preventDefault();
        setErrores({});
        setMensaje(null);
        setLibres(null);
        setEnviando(true);

        const datos = {
            ...valores,
            pista: Number(valores.pista),
            duracion: Number(valores.duracion),
        };

        try {
            if (editando) await api.actualizarReserva(id, datos);
            else await api.crearReserva(datos);
            navigate("/reservas");
        } catch (err) {
            if (err instanceof ApiError && err.status === 400) {
                const mapa = {};
                err.errors.forEach((e) => {
                    mapa[e.field] = e.message;
                });
                setErrores(mapa);
                setMensaje("Revisa los campos marcados.");
            } else if (err instanceof ApiError && err.status === 409) {
                setMensaje(err.message);
                setLibres(err.datos?.pistasDisponibles ?? []);
            } else {
                setMensaje(err.message);
            }
        } finally {
            setEnviando(false);
        }
    }

    if (cargando) return <p className="estado">Cargando reserva...</p>;

    return (
        <section>
            <h2>{editando ? `Editar reserva #${id}` : "Nueva reserva"}</h2>

            <form onSubmit={alEnviar} className="tarjeta" noValidate>
                <label htmlFor="socio">Socio</label>
                <input
                    id="socio"
                    name="socio"
                    value={valores.socio}
                    onChange={cambiar}
                    readOnly={usuario.rol !== "admin"}
                />
                {usuario.rol !== "admin" && (
                    <span className="sutil">La reserva se crea a tu nombre.</span>
                )}
                {errores.socio && <span className="error">{errores.socio}</span>}

                <label htmlFor="franja">Franja</label>
                <select id="franja" name="franja" value={valores.franja} onChange={cambiar}>
                    <option value="manana">Manana</option>
                    <option value="tarde">Tarde</option>
                    <option value="noche">Noche</option>
                </select>
                {errores.franja && <span className="error">{errores.franja}</span>}

                <label>Pista</label>
                <SelectorPistas
                    franja={valores.franja}
                    valor={valores.pista}
                    onChange={(numero) => setValores((v) => ({ ...v, pista: numero }))}
                />
                {errores.pista && <span className="error">{errores.pista}</span>}

                <label htmlFor="duracion">Duracion (60-120 min)</label>
                <input
                    id="duracion"
                    name="duracion"
                    type="number"
                    step="30"
                    value={valores.duracion}
                    onChange={cambiar}
                />
                {errores.duracion && <span className="error">{errores.duracion}</span>}

                <label className="checkbox">
                    <input type="checkbox" name="pagada" checked={valores.pagada} onChange={cambiar} />
                    Reserva pagada
                </label>

                {mensaje && <p className="error" role="alert">{mensaje}</p>}

                {libres && (
                    <p className="aviso">
                        {libres.length > 0
                            ? `Pistas libres en esa franja: ${libres.join(", ")}`
                            : "No queda ninguna pista libre en esa franja."}
                    </p>
                )}

                <div className="acciones">
                    <button type="submit" disabled={enviando}>
                        {enviando ? "Guardando..." : editando ? "Guardar cambios" : "Crear reserva"}
                    </button>
                    <Link to="/reservas">Cancelar</Link>
                </div>
            </form>
        </section>
    );
}