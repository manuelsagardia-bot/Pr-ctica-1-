export class ApiError extends Error {
    constructor(status, datos) {
        super(datos?.error || `Error ${status}`);
        this.status = status;
        this.errors = datos?.errors || [];
        this.datos = datos;
    }
}

function leerToken() {
    try {
        return localStorage.getItem("token");
    } catch {
        return null;
    }
}

async function peticion(ruta, { method = "GET", body, auth = true } = {}) {
    const headers = {};
    if (body !== undefined) headers["Content-Type"] = "application/json";

    const token = auth ? leerToken() : null;
    if (token) headers.Authorization = `Bearer ${token}`;

    const respuesta = await fetch(ruta, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
    });

    if (respuesta.status === 204) return null;

    const texto = await respuesta.text();
    const datos = texto ? JSON.parse(texto) : null;

    if (!respuesta.ok) throw new ApiError(respuesta.status, datos);
    return datos;
}

export const api = {
    login: (email, password) =>
        peticion("/auth/login", { method: "POST", body: { email, password }, auth: false }),

    registrar: (email, password) =>
        peticion("/auth/register", { method: "POST", body: { email, password }, auth: false }),

    listarReservas: (params) => peticion(`/reservas?${new URLSearchParams(params)}`),

    obtenerReserva: (id) => peticion(`/reservas/${id}`),

    crearReserva: (datos) => peticion("/reservas", { method: "POST", body: datos }),

    actualizarReserva: (id, datos) => peticion(`/reservas/${id}`, { method: "PUT", body: datos }),

    borrarReserva: (id) => peticion(`/reservas/${id}`, { method: "DELETE" }),

    pistasLibres: (franja) => peticion(`/reservas/libres?franja=${franja}`),
};