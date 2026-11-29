const express = require("express");
const { requireAuth } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const { reservaSchema, reservaPatchSchema } = require("../validators/reservaSchemas");

function createReservasRouter(reservasController) {
    const router = express.Router();

    router.use(requireAuth);

    // Un id que no es un entero positivo no puede existir: 404, no 500.
    router.param("id", (req, res, next, valor) => {
        const id = Number(valor);
        if (!Number.isInteger(id) || id < 1) {
            return res.status(404).json({ error: "Reserva no encontrada" });
        }
        next();
    });

    router.get("/stats", reservasController.stats);
    router.get("/libres", reservasController.libres);

    router.get("/", reservasController.list);
    router.post("/", validate(reservaSchema), reservasController.create);

    router.get("/:id", reservasController.getById);
    router.put("/:id", validate(reservaSchema), reservasController.replace);
    router.patch("/:id", validate(reservaPatchSchema), reservasController.patch);
    router.delete("/:id", reservasController.remove);

    return router;
}

module.exports = { createReservasRouter };