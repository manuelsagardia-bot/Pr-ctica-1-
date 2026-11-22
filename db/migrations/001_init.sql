-- Migracion 001: esquema inicial
-- Practica 2 · API de reservas con usuarios y autenticacion

DROP TABLE IF EXISTS reservas;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  rol           TEXT NOT NULL DEFAULT 'user',
  created_at    TIMESTAMP NOT NULL DEFAULT NOW(),

  CONSTRAINT rol_valido CHECK (rol IN ('user', 'admin'))
);

CREATE TABLE reservas (
  id       SERIAL PRIMARY KEY,
  user_id  INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  socio    TEXT NOT NULL,
  pista    INT NOT NULL,
  duracion INT NOT NULL,
  pagada   BOOLEAN NOT NULL DEFAULT FALSE,
  franja   TEXT NOT NULL,

  CONSTRAINT pista_valida    CHECK (pista BETWEEN 1 AND 18),
  CONSTRAINT duracion_valida CHECK (duracion BETWEEN 60 AND 120),
  CONSTRAINT franja_valida   CHECK (franja IN ('manana', 'tarde', 'noche')),
  CONSTRAINT pista_franja_unica UNIQUE (pista, franja)
);

CREATE INDEX idx_reservas_user_id ON reservas(user_id);
CREATE INDEX idx_reservas_franja  ON reservas(franja);