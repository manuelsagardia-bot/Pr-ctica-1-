const FRANJAS = ["manana", "tarde", "noche"];
function createReservasController(reservaModel) {
    function puedeAcceder(req, reserva) {
        return reserva.user_id === req.user.id || req.user.rol === "admin";
    }

    async function responderConflicto(res, pista, franja) {
        const libres = await reservaModel.pistasLibres(franja);
        return res.status(409).json({
            error: `La pista ${pista} ya esta reservada en la franja de ${franja}`,
            pistasDisponibles: libres,
        });
    }

        async function list(req, res, next) {
        try {
            const page = Math.max(1, parseInt(req.query.page, 10) || 1);
            const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);

            const filtros = {
                sort: req.query.sort,
                order: req.query.order,
                limit,
                offset: (page - 1) * limit,
            };

            if (req.query.socio) filtros.socio = req.query.socio;

            const pista = Number.parseInt(req.query.pista, 10);
            if (Number.isInteger(pista)) filtros.pista = pista;

            if (FRANJAS.includes(req.query.franja)) filtros.franja = req.query.franja;

            if (req.query.pagada === "true") filtros.pagada = true;
            if (req.query.pagada === "false") filtros.pagada = false;

            if (req.user.rol !== "admin") filtros.userId = req.user.id;

            const { total, items } = await reservaModel.findAll(filtros);
            res.json({ page, limit, total, items });
        } catch (err) {
            next(err);
        }
    }

    async function getById(req, res, next) {
        try {
            const reserva = await reservaModel.findById(Number(req.params.id));
            if (!reserva) return res.status(404).json({ error: "Reserva no encontrada" });
            if (!puedeAcceder(req, reserva)) {
                return res.status(403).json({ error: "No puedes acceder a esta reserva" });
            }
            res.json(reserva);
        } catch (err) {
            next(err);
        }
    }

    async function create(req, res, next) {
        try {
            const { pista, franja } = req.body;

            const conflicto = await reservaModel.findConflicto({ pista, franja });
            if (conflicto) return responderConflicto(res, pista, franja);

            const reserva = await reservaModel.create({ ...req.body, userId: req.user.id });
            res.status(201).location(`/reservas/${reserva.id}`).json(reserva);
        } catch (err) {
            next(err);
        }
    }

    async function replace(req, res, next) {
        try {
            const id = Number(req.params.id);
            const existente = await reservaModel.findById(id);

            if (!existente) return res.status(404).json({ error: "Reserva no encontrada" });
            if (!puedeAcceder(req, existente)) {
                return res.status(403).json({ error: "No puedes modificar esta reserva" });
            }

            const { pista, franja } = req.body;
            const conflicto = await reservaModel.findConflicto({ pista, franja, excluirId: id });
            if (conflicto) return responderConflicto(res, pista, franja);

            const reserva = await reservaModel.replace(id, req.body);
            res.json(reserva);
        } catch (err) {
            next(err);
        }
    }

    async function patch(req, res, next) {
        try {
            const id = Number(req.params.id);
            const existente = await reservaModel.findById(id);

            if (!existente) return res.status(404).json({ error: "Reserva no encontrada" });
            if (!puedeAcceder(req, existente)) {
                return res.status(403).json({ error: "No puedes modificar esta reserva" });
            }

            if (req.body.pista !== undefined || req.body.franja !== undefined) {
                const pista = req.body.pista ?? existente.pista;
                const franja = req.body.franja ?? existente.franja;
                const conflicto = await reservaModel.findConflicto({ pista, franja, excluirId: id });
                if (conflicto) return responderConflicto(res, pista, franja);
            }

            const reserva = await reservaModel.patch(id, req.body);
            res.json(reserva);
        } catch (err) {
            next(err);
        }
    }

    async function remove(req, res, next) {
        try {
            const id = Number(req.params.id);
            const existente = await reservaModel.findById(id);

            if (!existente) return res.status(404).json({ error: "Reserva no encontrada" });
            if (!puedeAcceder(req, existente)) {
                return res.status(403).json({ error: "No puedes borrar esta reserva" });
            }

            await reservaModel.remove(id);
            res.status(204).end();
        } catch (err) {
            next(err);
        }
    }

    async function stats(req, res, next) {
        try {
            res.json(await reservaModel.stats());
        } catch (err) {
            next(err);
        }
    }

        async function libres(req, res, next) {
        try {
            const { franja } = req.query;

            if (!FRANJAS.includes(franja)) {
                return res.status(400).json({
                    error: "Datos invalidos",
                    errors: [{ field: "franja", message: "La franja debe ser manana, tarde o noche" }],
                });
            }

            res.json({ franja, pistasDisponibles: await reservaModel.pistasLibres(franja) });
        } catch (err) {
            next(err);
        }
    }
    

    return { list, getById, create, replace, patch, remove, stats, libres };
}

module.exports = { createReservasController };