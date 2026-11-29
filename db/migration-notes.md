# Notas de migracion · de memoria a PostgreSQL

Documenta el paso del almacenamiento en memoria de la Practica 1 al esquema
relacional de la Practica 2.

## Correspondencia de campos

| P1 (objeto en el array) | P2 (columna) | Tipo | Cambio |
|---|---|---|---|
| `id` | `id` | `SERIAL PRIMARY KEY` | lo asignaba un contador en JS; ahora lo genera la secuencia |
| `socio` | `socio` | `TEXT NOT NULL` | igual |
| `pista` | `pista` | `INT NOT NULL` | validado tambien en la base con `CHECK (pista BETWEEN 1 AND 18)` |
| `duracion` | `duracion` | `INT NOT NULL` | `CHECK (duracion BETWEEN 60 AND 120)` |
| `pagada` | `pagada` | `BOOLEAN NOT NULL DEFAULT FALSE` | antes podia faltar; ahora tiene valor por defecto |
| `franja` | `franja` | `TEXT NOT NULL` | `CHECK (franja IN ('manana','tarde','noche'))` |
| — | `user_id` | `INT NOT NULL REFERENCES users(id)` | **nuevo**: no existia porque no habia usuarios |

## Decisiones

**`TEXT` y no `VARCHAR(n)`.** En PostgreSQL son el mismo tipo por dentro y
`TEXT` no rinde peor. Poner un limite arbitrario obliga a una migracion el dia
que un nombre lo supere.

**La validacion esta duplicada a proposito.** Zod rechaza en el borde de la API
y devuelve un 400 util con el campo concreto; los `CHECK` protegen la base de
cualquier otra via de entrada (un `psql` a mano, un script, otro servicio). La
primera da buenos mensajes; la segunda da garantias.

**`UNIQUE (pista, franja)`.** La regla de negocio de P1 —una pista no puede
tener dos reservas en la misma franja— se comprobaba en JS recorriendo el
array. Ahora es una restriccion de la base. El codigo sigue comprobandola
antes para poder devolver un 409 con las pistas alternativas, pero si dos
peticiones simultaneas se cruzan, la base lo impide igualmente.

**`ON DELETE CASCADE` en `user_id`.** Al borrar un usuario desaparecen sus
reservas. La alternativa, `RESTRICT`, obligaria a vaciarlas a mano antes.

**Indices en `user_id` y `franja`.** Son las dos columnas por las que se filtra
en cada listado: `user_id` porque un socio solo ve lo suyo, `franja` porque es
el filtro mas usado. La clave primaria ya trae su indice.

## Lo que no se migro

Las cinco reservas de ejemplo de P1 estaban escritas en el codigo. En P2 el
juego de datos vive en `db/seed.sql`: dos usuarios y 25 reservas repartidas
entre ambos, con hashes bcrypt reales para que el login funcione.

## Como reconstruir la base desde cero

    psql -U postgres -d padel -f db/migrations/001_init.sql
    psql -U postgres -d padel -f db/seed.sql

El script de migracion empieza con `DROP TABLE IF EXISTS`, asi que es
idempotente: se puede lanzar las veces que haga falta.