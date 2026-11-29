import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { useReservas } from "../hooks/useReservas";

const LIMITE = 10;

export default function ReservasList() {
    const [socio, setSocio] = useState("");
    const [franja, setFranja] = useState("");
    const [pagada, setPagada] = useState("");
    const [page, setPage] = useState(1);
    const [aviso, setAviso] = useState(null);

    const filtros = { page, limit: LIMITE };
    if (socio) filtros.socio = socio;
    if (franja) filtros.franja = franja;
    if (pagada) filtros.pagada = pagada;

    const { datos, cargando, error, recargar } = useReservas(filtros);

    async function borrar(id) {
        if (!window.confirm(`Borrar la reserva ${id}? No se puede deshacer.`)) return;
        try {
            await api.borrarReserva(id);
            setAviso(`Reserva ${id} borrada.`);
            recargar();
        } catch (err) {
            setAviso(err.message);
        }
    }

    function cambiarFiltro(asignar) {
        return (evento) => {
            asignar(evento.target.value);
            setPage(1);
        };
    }

    const totalPaginas = datos ? Math.max(1, Math.ceil(datos.total / LIMITE)) : 1;

    return (
        <section>
            <h2>Reservas</h2>

            <div className="filtros">
                <input
                    placeholder="Buscar por socio"
                    value={socio}
                    onChange={cambiarFiltro(setSocio)}
                />
                <select value={franja} onChange={cambiarFiltro(setFranja)}>
                    <option value="">Todas las franjas</option>
                    <option value="manana">Manana</option>
                    <option value="tarde">Tarde</option>
                    <option value="noche">Noche</option>
                </select>
                <select value={pagada} onChange={cambiarFiltro(setPagada)}>
                    <option value="">Pagadas y pendientes</option>
                    <option value="true">Solo pagadas</option>
                    <option value="false">Solo pendientes</option>
                </select>
            </div>

            {aviso && <p className="aviso" role="status">{aviso}</p>}

            {cargando && <p className="estado">Cargando reservas...</p>}

            {error && (
                <p className="error" role="alert">
                    No se han podido cargar las reservas: {error.message}
                </p>
            )}

            {!cargando && !error && datos.items.length === 0 && (
                <p className="estado">
                    No hay reservas que coincidan. <Link to="/reservas/nueva">Crea la primera</Link>.
                </p>
            )}

            {!cargando && !error && datos.items.length > 0 && (
                <>
                    <table>
                        <thead>
                            <tr>
                                <th>Id</th>
                                <th>Socio</th>
                                <th>Pista</th>
                                <th>Tipo</th>
                                <th>Franja</th>
                                <th>Duracion</th>
                                <th>Pago</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {datos.items.map((reserva) => (
                                <tr key={reserva.id}>
                                    <td>{reserva.id}</td>
                                    <td>
                                        <Link to={`/reservas/${reserva.id}`}>{reserva.socio}</Link>
                                    </td>
                                    <td>{reserva.pista}</td>
                                    <td>{reserva.pista <= 6 ? "Interior" : "Exterior"}</td>
                                    <td>{reserva.franja}</td>
                                    <td>{reserva.duracion} min</td>
                                    <td>{reserva.pagada ? "Pagada" : "Pendiente"}</td>
                                    <td className="acciones">
                                        <Link to={`/reservas/${reserva.id}/editar`}>Editar</Link>
                                        <button className="peligro" onClick={() => borrar(reserva.id)}>
                                            Borrar
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <div className="paginacion">
                        <button disabled={page <= 1} onClick={() => setPage(page - 1)}>
                            Anterior
                        </button>
                        <span>
                            Pagina {datos.page} de {totalPaginas} · {datos.total} reservas
                        </span>
                        <button disabled={page >= totalPaginas} onClick={() => setPage(page + 1)}>
                            Siguiente
                        </button>
                    </div>
                </>
            )}
        </section>
    );
}