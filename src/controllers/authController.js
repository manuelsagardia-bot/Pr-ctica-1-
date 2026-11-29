const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const COSTE_BCRYPT = 10;
const DURACION_TOKEN = "2h";

function createAuthController(userModel) {

    // POST /auth/register
    async function register(req, res, next) {
        try {
            const { email, password } = req.body;

            const existente = await userModel.findByEmail(email);
            if (existente) {
                return res.status(409).json({ error: "Ese correo ya esta registrado" });
            }

            const passwordHash = await bcrypt.hash(password, COSTE_BCRYPT);
            const usuario = await userModel.create({ email, passwordHash });

            res.status(201).json({ id: usuario.id, email: usuario.email });
        } catch (err) {
            next(err);
        }
    }

    // POST /auth/login
    async function login(req, res, next) {
        try {
            const { email, password } = req.body;

            const usuario = await userModel.findByEmail(email);

            // Mismo mensaje tanto si no existe el correo como si falla la
            // contrasena: no se revela que correos estan registrados.
            if (!usuario) {
                return res.status(401).json({ error: "Credenciales invalidas" });
            }

            const correcta = await bcrypt.compare(password, usuario.password_hash);
            if (!correcta) {
                return res.status(401).json({ error: "Credenciales invalidas" });
            }

            const token = jwt.sign(
                { sub: usuario.id, email: usuario.email, rol: usuario.rol },
                process.env.JWT_SECRET,
                { expiresIn: DURACION_TOKEN }
            );

            res.status(200).json({
                token,
                user: { id: usuario.id, email: usuario.email, rol: usuario.rol }
            });
        } catch (err) {
            next(err);
        }
    }

    return { register, login };
}

module.exports = { createAuthController };