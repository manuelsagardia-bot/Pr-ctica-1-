import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/client";

export default function ReservaDetalle() {
    const { id } = useParams();
    const [reserva, setReserva] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        let activo = true;
        setCargando(true);
        setError(null);

        api.obtenerReserva(id)
            .then((datos) => activo && setReserva(datos))
            .catch((err) => activo && setError(err))
            .finally(() => activo && setCargando(false));

        return () => {
            activo = false;
        };
    }, [id]);

    if (cargando) return <p className="estado">Cargando reserva...</p>;

    if (error) {
        return (
            <section>
                <p className="error" role="alert">{error.message}</p>
                <Link to="/reservas">Volver al listado</Link>
            </section>
        );
    }

    return (
        <section className="detalle">
            <h2>Reserva #{reserva.id}</h2>

            <dl>
                <dt>Socio</dt><dd>{reserva.socio}</dd>
                <dt>Pista</dt><dd>{reserva.pista} ({reserva.pista <= 6 ? "interior" : "exterior"})</dd>
                <dt>Franja</dt><dd>{reserva.franja}</dd>
                <dt>Duracion</dt><dd>{reserva.duracion} minutos</dd>
                <dt>Estado</dt><dd>{reserva.pagada ? "Pagada" : "Pendiente de pago"}</dd>
            </dl>

            <div className="acciones">
                <Link to={`/reservas/${reserva.id}/editar`}>Editar</Link>
                <Link to="/reservas">Volver</Link>
            </div>
        </section>
    );
}