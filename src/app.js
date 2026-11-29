require("dotenv").config();

const express = require("express");
const path = require("path");

const pool = require("./db");
const logger = require("./middleware/logger");

const { createUserModel } = require("./models/userModel");
const { createReservaModel } = require("./models/reservaModel");
const { createAuthController } = require("./controllers/authController");
const { createReservasController } = require("./controllers/reservasController");
const { createAuthRouter } = require("./routes/auth");
const { createReservasRouter } = require("./routes/reservas");

const app = express();

// --- Composicion: se crean los modelos con el pool real ---
const userModel = createUserModel(pool);
const reservaModel = createReservaModel(pool);
const authController = createAuthController(userModel);
const reservasController = createReservasController(reservaModel);

// --- Middleware, antes de las rutas ---
app.use(express.json());
app.use(logger);

// --- Rutas ---
app.use("/auth", createAuthRouter(authController));
app.use("/reservas", createReservasRouter(reservasController));

// --- 404 JSON ---
app.use((req, res) => {
    res.status(404).json({ error: "Not found" });
});

// --- Manejador de errores, siempre el ultimo ---
app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed" || err instanceof SyntaxError) {
        return res.status(400).json({ error: "El cuerpo de la peticion no es JSON valido" });
    }
    console.error(err);
    res.status(500).json({ error: "Error interno del servidor" });
});