const { z } = require("zod");

const FRANJAS = ["manana", "tarde", "noche"];

const reservaSchema = z.object({
    socio: z
        .string("El socio es obligatorio")
        .trim()
        .min(3, "El socio debe tener al menos 3 caracteres")
        .max(100, "El socio no puede superar 100 caracteres"),

    pista: z.coerce
        .number()
        .int("La pista debe ser un numero entero")
        .min(1, "La pista debe estar entre 1 y 18")
        .max(18, "La pista debe estar entre 1 y 18"),

    duracion: z.coerce
        .number()
        .int("La duracion debe ser un numero entero")
        .min(60, "La duracion minima es 60 minutos")
        .max(120, "La duracion maxima es 120 minutos"),

    franja: z
        .string()
        .refine((v) => FRANJAS.includes(v), "La franja debe ser manana, tarde o noche"),

    pagada: z.boolean().optional().default(false),
});

const reservaPatchSchema = reservaSchema
    .partial()
    .refine(
        (datos) => Object.keys(datos).length > 0,
        "Debes enviar al menos un campo para modificar"
    );

module.exports = { reservaSchema, reservaPatchSchema, FRANJAS };