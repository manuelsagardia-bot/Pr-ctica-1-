function createUserModel(db) {

    async function findByEmail(email) {
        const { rows } = await db.query(
            "SELECT * FROM users WHERE email = $1",
            [email]
        );
        return rows[0] ?? null;
    }

    async function findById(id) {
        const { rows } = await db.query(
            "SELECT id, email, rol, created_at FROM users WHERE id = $1",
            [id]
        );
        return rows[0] ?? null;
    }

    async function create({ email, passwordHash }) {
        const { rows } = await db.query(
            `INSERT INTO users (email, password_hash, rol)
             VALUES ($1, $2, 'user')
             RETURNING id, email, rol, created_at`,
            [email, passwordHash]
        );
        return rows[0];
    }

    return { findByEmail, findById, create };
}

module.exports = { createUserModel };