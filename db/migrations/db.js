require("dotenv").config();

const { Pool } = require("pg");

if (!process.env.DATABASE_URL) {
    throw new Error("Falta la variable DATABASE_URL. Copia .env.example a .env y completalo.");
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

module.exports = pool;