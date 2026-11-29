const jwt = require("jsonwebtoken");

// Exige un token valido. Si falta o es invalido, 401.
function requireAuth(req, res, next) {
    const cabecera = req.headers.authorization;

    if (!cabecera || !cabecera.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Falta el token de autenticacion" });
    }

    const token = cabecera.slice(7);

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);

        req.user = {
            id: payload.sub,
            email: payload.email,
            rol: payload.rol
        };

        next();
    } catch (err) {
        return res.status(401).json({ error: "Token invalido o caducado" });
    }
}

// Lee el token si viene, pero no lo exige.
// Para lecturas publicas que cambian segun quien mire.
function optionalAuth(req, res, next) {
    const cabecera = req.headers.authorization;

    if (cabecera && cabecera.startsWith("Bearer ")) {
        try {
            const payload = jwt.verify(cabecera.slice(7), process.env.JWT_SECRET);
            req.user = { id: payload.sub, email: payload.email, rol: payload.rol };
        } catch (err) {
            // Token malo en una ruta opcional: se ignora y sigue como anonimo
        }
    }

    next();
}

module.exports = { requireAuth, optionalAuth };