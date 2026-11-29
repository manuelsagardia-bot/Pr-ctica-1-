const COLUMNAS_ORDENABLES = ["id", "socio", "pista", "duracion", "franja"];
const TOTAL_PISTAS = 18;

function createReservaModel(db) {
    function construirFiltros({ socio, pista, franja, pagada, userId }) {
        const condiciones = [];
        const valores = [];

         if (socio !== undefined) {
            // % y _ son comodines de LIKE: hay que escaparlos para que se
            // busquen como caracteres normales.
            const termino = String(socio).replace(/[\\%_]/g, "\\$&");
            valores.push(`%${termino}%`);
            condiciones.push(`socio ILIKE $${valores.length}`);
        }
        if (pista !== undefined) {
            valores.push(pista);
            condiciones.push(`pista = $${valores.length}`);
        }
        if (franja !== undefined) {
            valores.push(franja);
            condiciones.push(`franja = $${valores.length}`);
        }
        if (pagada !== undefined) {
            valores.push(pagada);
            condiciones.push(`pagada = $${valores.length}`);
        }
        if (userId !== undefined) {
            valores.push(userId);
            condiciones.push(`user_id = $${valores.length}`);
        }

        const where = condiciones.length > 0 ? `WHERE ${condiciones.join(" AND ")}` : "";
        return { where, valores };
    }

    async function findAll(opciones = {}) {
        const { where, valores } = construirFiltros(opciones);

        const conteo = await db.query(
            `SELECT COUNT(*)::int AS total FROM reservas ${where}`,
            valores
        );
        const total = conteo.rows[0].total;

        const columna = COLUMNAS_ORDENABLES.includes(opciones.sort) ? opciones.sort : "id";
        const direccion = String(opciones.order).toLowerCase() === "desc" ? "DESC" : "ASC";

        const limit = opciones.limit ?? 10;
        const offset = opciones.offset ?? 0;
        const valoresPagina = [...valores, limit, offset];

        const { rows } = await db.query(
            `SELECT * FROM reservas
             ${where}
             ORDER BY ${columna} ${direccion}
             LIMIT $${valoresPagina.length - 1} OFFSET $${valoresPagina.length}`,
            valoresPagina
        );

        return { total, items: rows };
    }

    async function findById(id) {
        const { rows } = await db.query("SELECT * FROM reservas WHERE id = $1", [id]);
        return rows[0] || null;
    }

    async function create({ socio, pista, duracion, pagada, franja, userId }) {
        const { rows } = await db.query(
            `INSERT INTO reservas (user_id, socio, pista, duracion, pagada, franja)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING *`,
            [userId, socio, pista, duracion, pagada ?? false, franja]
        );
        return rows[0];
    }

    async function replace(id, { socio, pista, duracion, pagada, franja }) {
        const { rows } = await db.query(
            `UPDATE reservas
             SET socio = $1, pista = $2, duracion = $3, pagada = $4, franja = $5
             WHERE id = $6
             RETURNING *`,
            [socio, pista, duracion, pagada ?? false, franja, id]
        );
        return rows[0] || null;
    }

    async function patch(id, datos) {
        const { rows } = await db.query(
            `UPDATE reservas
             SET socio    = COALESCE($1, socio),
                 pista    = COALESCE($2, pista),
                 duracion = COALESCE($3, duracion),
                 pagada   = COALESCE($4, pagada),
                 franja   = COALESCE($5, franja)
             WHERE id = $6
             RETURNING *`,
            [
                datos.socio ?? null,
                datos.pista ?? null,
                datos.duracion ?? null,
                datos.pagada ?? null,
                datos.franja ?? null,
                id,
            ]
        );
        return rows[0] || null;
    }

    async function remove(id) {
        const { rowCount } = await db.query("DELETE FROM reservas WHERE id = $1", [id]);
        return rowCount > 0;
    }

    async function findConflicto({ pista, franja, excluirId }) {
        const valores = [pista, franja];
        let sql = "SELECT * FROM reservas WHERE pista = $1 AND franja = $2";

        if (excluirId !== undefined) {
            valores.push(excluirId);
            sql += ` AND id <> $${valores.length}`;
        }

        const { rows } = await db.query(sql, valores);
        return rows[0] || null;
    }

    async function pistasLibres(franja) {
        const { rows } = await db.query(
            `SELECT g.n AS pista
             FROM generate_series(1, $1) AS g(n)
             WHERE NOT EXISTS (
                 SELECT 1 FROM reservas r
                 WHERE r.pista = g.n AND r.franja = $2
             )
             ORDER BY g.n`,
            [TOTAL_PISTAS, franja]
        );
        return rows.map((fila) => fila.pista);
    }

    async function stats() {
        const { rows } = await db.query(
            `SELECT
                 COUNT(*)::int                           AS total,
                 COUNT(*) FILTER (WHERE pagada)::int     AS pagadas,
                 COUNT(*) FILTER (WHERE NOT pagada)::int AS pendientes,
                 COUNT(*) FILTER (WHERE pista <= 6)::int AS interiores,
                 COUNT(*) FILTER (WHERE pista > 6)::int  AS exteriores,
                 COALESCE(ROUND(AVG(duracion)), 0)::int  AS "duracionMedia"
             FROM reservas`
        );
        return rows[0];
    }

    return {
        findAll,
        findById,
        create,
        replace,
        patch,
        remove,
        findConflicto,
        pistasLibres,
        stats,
    };
}

module.exports = { createReservaModel, TOTAL_PISTAS, COLUMNAS_ORDENABLES };