function validate(schema) {
    return (req, res, next) => {
        const resultado = schema.safeParse(req.body);

        if (!resultado.success) {
            return res.status(400).json({
                error: "Datos invalidos",
                errors: resultado.error.issues.map((issue) => ({
                    field: issue.path.join(".") || "body",
                    message: issue.message,
                })),
            });
        }

        req.body = resultado.data;
        next();
    };
}

module.exports = { validate };