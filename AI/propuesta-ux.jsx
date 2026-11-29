// PROPUESTA UX para client/src/pages/ReservasList.jsx
// Vista completa reescrita. No sustituye al original: el desarrollador decide.
// Si se adopta, copiar a client/src/pages/ReservasList.jsx y anadir el CSS del final.

import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { useReservas } from "../hooks/useReservas";

const LIMITE = 10;
const FRANJAS = { manana: "Mañana", tarde: "Tarde", noche: "Noche" };

function useRetardo(valor, ms = 300) {
    const [retardado, setRetardado] = useState(valor);
    useEffect(() => {
        const t = setTimeout(() => setRetardado(valor), ms);
        return () => clearTimeout(t);
    }, [valor, ms]);
    return retardado;
}

export default function ReservasList() {
    const [socio, setSocio] = useState("");
    const [franja, setFranja] = useState("");
    const [pagada, setPagada] = useState("");
    const [page, setPage] = useState(1);
    const [aviso, setAviso] = useState(null); // { tipo: "ok" | "error", texto }
    const [confirmando, setConfirmando] = useState(null); // id en confirmacion
    const [borrando, setBorrando] = useState(null);
    const avisoRef = useRef(null);
    const botonBorrarRef = useRef({});

    const socioBusqueda = useRetardo(socio.trim());

    const filtros = { page, limit: LIMITE };
    if (socioBusqueda) filtros.socio = socioBusqueda;
    if (franja) filtros.franja = franja;
    if (pagada) filtros.pagada = pagada;
    const hayFiltros = Boolean(socio || franja || pagada);

    const { datos, cargando, error, recargar } = useReservas(filtros);

    const total = datos?.total ?? 0;
    const totalPaginas = Math.max(1, Math.ceil(total / LIMITE));
    const items = datos?.items ?? [];

    // Si al borrar desaparece la ultima pagina, volver a la ultima valida
    // (en el original quedaba una pagina vacia sin controles: callejon).
    useEffect(() => {
        if (datos && page > totalPaginas) setPage(totalPaginas);
    }, [datos, page, totalPaginas]);

    // Mover el foco al aviso para que lectores de pantalla y teclado sepan que paso.
    useEffect(() => {
        if (aviso) avisoRef.current?.focus();
    }, [aviso]);

    async function borrar(reserva) {
        setBorrando(reserva.id);
        try {
            await api.borrarReserva(reserva.id);
            setAviso({ tipo: "ok", texto: `Reserva ${reserva.id} de ${reserva.socio} borrada.` });
            setConfirmando(null);
            recargar();
        } catch (err) {
            setAviso({ tipo: "error", texto: `No se pudo borrar la reserva ${reserva.id}: ${err.message}` });
        } finally {
            setBorrando(null);
        }
    }

    function cancelarBorrado(id) {
        setConfirmando(null);
        // devolver el foco al boton que abrio la confirmacion
        requestAnimationFrame(() => botonBorrarRef.current[id]?.focus());
    }

    function cambiarFiltro(asignar) {
        return (evento) => {
            asignar(evento.target.value);
            setPage(1);
        };
    }

    function limpiarFiltros() {
        setSocio("");
        setFranja("");
        setPagada("");
        setPage(1);
    }

    const primeraCarga = cargando && !datos;

    return (
        <section aria-labelledby="titulo-reservas">
            <div className="barra-titulo">
                <h2 id="titulo-reservas">Reservas</h2>
                {/* Accion principal de la pantalla */}
                <Link to="/reservas/nueva" className="boton-principal">
                    Nueva reserva
                </Link>
            </div>

            <form className="filtros" role="search" aria-label="Filtrar reservas" onSubmit={(e) => e.preventDefault()}>
                <div className="campo">
                    <label htmlFor="filtro-socio">Socio</label>
                    <input
                        id="filtro-socio"
                        type="search"
                        placeholder="Nombre del socio"
                        autoComplete="off"
                        value={socio}
                        onChange={cambiarFiltro(setSocio)}
                    />
                </div>
                <div className="campo">
                    <label htmlFor="filtro-franja">Franja</label>
                    <select id="filtro-franja" value={franja} onChange={cambiarFiltro(setFranja)}>
                        <option value="">Todas</option>
                        <option value="manana">Mañana</option>
                        <option value="tarde">Tarde</option>
                        <option value="noche">Noche</option>
                    </select>
                </div>
                <div className="campo">
                    <label htmlFor="filtro-pago">Pago</label>
                    <select id="filtro-pago" value={pagada} onChange={cambiarFiltro(setPagada)}>
                        <option value="">Pagadas y pendientes</option>
                        <option value="true">Solo pagadas</option>
                        <option value="false">Solo pendientes</option>
                    </select>
                </div>
                {hayFiltros && (
                    <button type="button" className="secundario" onClick={limpiarFiltros}>
                        Limpiar filtros
                    </button>
                )}
            </form>

            {/* Region viva: se anuncia el resultado sin mover el foco del filtro */}
            <p className="sutil" role="status" aria-live="polite">
                {datos && !error
                    ? `${total} ${total === 1 ? "reserva" : "reservas"}${hayFiltros ? " con estos filtros" : ""}.`
                    : ""}
            </p>

            {aviso && (
                <p
                    ref={avisoRef}
                    tabIndex={-1}
                    className={aviso.tipo === "ok" ? "aviso" : "error caja-error"}
                    role={aviso.tipo === "ok" ? "status" : "alert"}
                >
                    {aviso.texto}{" "}
                    <button type="button" className="enlace" onClick={() => setAviso(null)}>
                        Cerrar aviso
                    </button>
                </p>
            )}

            {/* CARGA */}
            {primeraCarga && (
                <p className="estado" role="status">
                    Cargando reservas…
                </p>
            )}

            {/* ERROR: con salida (reintentar) */}
            {error && !cargando && (
                <div className="caja-error" role="alert">
                    <p>No se han podido cargar las reservas: {error.message}</p>
                    <button type="button" onClick={recargar}>
                        Reintentar
                    </button>
                </div>
            )}

            {/* VACIO: distingue "no hay ninguna" de "el filtro no coincide" */}
            {datos && !error && items.length === 0 && !cargando && (
                <div className="estado vacio">
                    {hayFiltros ? (
                        <>
                            <p>Ninguna reserva coincide con los filtros.</p>
                            <button type="button" onClick={limpiarFiltros}>
                                Limpiar filtros
                            </button>
                        </>
                    ) : (
                        <>
                            <p>Todavía no hay reservas.</p>
                            <Link to="/reservas/nueva" className="boton-principal">
                                Crear la primera reserva
                            </Link>
                        </>
                    )}
                </div>
            )}

            {/* EXITO. Durante una recarga se mantiene la tabla con aria-busy
                para evitar parpadeo y perdida de foco. */}
            {datos && !error && items.length > 0 && (
                <div aria-busy={cargando}>
                    {/* tabIndex=0 + region: permite desplazar la tabla con teclado en movil */}
                    <div className="tabla-scroll" role="region" aria-labelledby="titulo-reservas" tabIndex={0}>
                        <table className="tabla-responsive">
                            <caption className="solo-lectores">
                                Listado de reservas, página {datos.page} de {totalPaginas}
                            </caption>
                            <thead>
                                <tr>
                                    <th scope="col">Id</th>
                                    <th scope="col">Socio</th>
                                    <th scope="col">Pista</th>
                                    <th scope="col">Tipo</th>
                                    <th scope="col">Franja</th>
                                    <th scope="col">Duración</th>
                                    <th scope="col">Pago</th>
                                    <th scope="col">
                                        <span className="solo-lectores">Acciones</span>
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {items.map((reserva) => {
                                    const enConfirmacion = confirmando === reserva.id;
                                    return (
                                        <tr key={reserva.id}>
                                            <td data-etiqueta="Id">{reserva.id}</td>
                                            <th scope="row" data-etiqueta="Socio">
                                                <Link to={`/reservas/${reserva.id}`}>{reserva.socio}</Link>
                                            </th>
                                            <td data-etiqueta="Pista">{reserva.pista}</td>
                                            <td data-etiqueta="Tipo">{reserva.pista <= 6 ? "Cubierta" : "Exterior"}</td>
                                            <td data-etiqueta="Franja">{FRANJAS[reserva.franja] ?? reserva.franja}</td>
                                            <td data-etiqueta="Duración">{reserva.duracion} min</td>
                                            <td data-etiqueta="Pago">
                                                {/* Icono + texto: no depende solo del color */}
                                                <span className={`etiqueta ${reserva.pagada ? "pagada" : "pendiente"}`}>
                                                    <span aria-hidden="true">{reserva.pagada ? "✓ " : "● "}</span>
                                                    {reserva.pagada ? "Pagada" : "Pendiente"}
                                                </span>
                                            </td>
                                            <td className="acciones" data-etiqueta="Acciones">
                                                {enConfirmacion ? (
                                                    <span role="group" aria-label={`Confirmar borrado de la reserva ${reserva.id}`}>
                                                        <span className="sutil">¿Borrar? No se puede deshacer.</span>{" "}
                                                        <button
                                                            type="button"
                                                            className="peligro"
                                                            disabled={borrando === reserva.id}
                                                            onClick={() => borrar(reserva)}
                                                            autoFocus
                                                        >
                                                            {borrando === reserva.id ? "Borrando…" : "Sí, borrar"}
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="secundario"
                                                            onClick={() => cancelarBorrado(reserva.id)}
                                                        >
                                                            Cancelar
                                                        </button>
                                                    </span>
                                                ) : (
                                                    <>
                                                        <Link to={`/reservas/${reserva.id}/editar`}>
                                                            Editar<span className="solo-lectores"> reserva {reserva.id} de {reserva.socio}</span>
                                                        </Link>
                                                        <button
                                                            type="button"
                                                            className="peligro"
                                                            ref={(el) => (botonBorrarRef.current[reserva.id] = el)}
                                                            onClick={() => setConfirmando(reserva.id)}
                                                        >
                                                            Borrar<span className="solo-lectores"> reserva {reserva.id} de {reserva.socio}</span>
                                                        </button>
                                                    </>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    <nav className="paginacion" aria-label="Paginación de reservas">
                        <button type="button" className="secundario" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                            Anterior
                        </button>
                        <span aria-live="polite">
                            Página {datos.page} de {totalPaginas}
                        </span>
                        <button
                            type="button"
                            className="secundario"
                            disabled={page >= totalPaginas}
                            onClick={() => setPage(page + 1)}
                        >
                            Siguiente
                        </button>
                    </nav>
                </div>
            )}
        </section>
    );
}

/* CSS A ANADIR en client/src/index.css (propuesta)

.solo-lectores { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

/* Foco visible: el actual (#e8f5e9 sobre blanco) es practicamente invisible. *\/
:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; }
input:focus, select:focus, button:focus { outline: none; }
input:focus-visible, select:focus-visible, button:focus-visible, a:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; }

.barra-titulo { display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap; }
.boton-principal { display: inline-block; padding: .55rem 1rem; background: var(--verde); color: #fff; border-radius: 4px; text-decoration: none; }
.filtros { align-items: flex-end; }
.filtros .campo { display: flex; flex-direction: column; flex: 1 1 180px; }
.filtros .campo label { margin-top: 0; margin-bottom: .2rem; }
.filtros button { margin-top: 0; }
button.enlace { background: none; color: var(--verde); text-decoration: underline; padding: 0; margin: 0 0 0 .5rem; }
.caja-error { border: 1px solid var(--rojo); background: #fdecea; padding: .6rem .8rem; border-radius: 4px; }
.vacio { text-align: center; }
.etiqueta { padding: .1rem .5rem; border-radius: 999px; font-size: .8rem; border: 1px solid currentColor; white-space: nowrap; }
.etiqueta.pagada { color: #1b5e20; background: #e8f5e9; }
.etiqueta.pendiente { color: #8a4b00; background: #fff4e0; }
button:disabled { opacity: 1; background: #767676; color: #fff; cursor: not-allowed; } /* contraste legible */
button.secundario { color: #444; }
.tabla-scroll { overflow-x: auto; }

@media (max-width: 600px) {
  /* A 360 px: cada fila pasa a tarjeta, sin scroll horizontal. Sustituye a "table { display:block; overflow-x:auto }" *\/
  .tabla-responsive thead { position: absolute; left: -9999px; }
  .tabla-responsive, .tabla-responsive tbody, .tabla-responsive tr, .tabla-responsive td, .tabla-responsive tbody th { display: block; width: 100%; }
  .tabla-responsive tr { background: #fff; border: 1px solid var(--borde); border-radius: 8px; margin-bottom: .75rem; padding: .25rem 0; }
  .tabla-responsive td, .tabla-responsive tbody th { display: flex; justify-content: space-between; gap: 1rem; border: 0; padding: .35rem .75rem; text-align: right; }
  .tabla-responsive td::before, .tabla-responsive tbody th::before { content: attr(data-etiqueta); font-weight: 600; color: var(--gris); text-align: left; }
  .acciones { flex-wrap: wrap; justify-content: flex-end; }
  .paginacion { justify-content: space-between; }
}
*/
