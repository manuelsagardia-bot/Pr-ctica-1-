# CD Padel Moncloa · API de reservas (Practica 2)

Aplicacion full-stack para la gestion de reservas de pista de un club de padel.
API REST en Express con PostgreSQL, autenticacion con JWT y cliente en React.

Practica 2 · Programacion de Aplicaciones Web (G247) · CUNEF Universidad

---

## El dominio

El club tiene **18 pistas**: las 1 a 6 son cubiertas y las 7 a 18 exteriores.
Cada dia se divide en **tres franjas** (manana, tarde y noche), asi que hay 54
huecos reservables. Una pista no puede tener dos reservas en la misma franja.

El tipo de pista **no se guarda**: se deduce del numero. Guardar ambos seria
redundante y podrian desincronizarse.

---

## Puesta en marcha

### Requisitos

Node 18 o superior y PostgreSQL 14 o superior.

### 1 · Servidor

```
npm install
```

Crea un fichero `.env` a partir de `.env.example`:

```
DATABASE_URL=postgresql://usuario:contrasena@localhost:5432/padel
JWT_SECRET=una-cadena-larga-y-aleatoria
PORT=3000
```

`.env` no se sube al repositorio. `JWT_SECRET` se puede generar con:

```
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 2 · Base de datos

```
psql -U postgres -c "CREATE DATABASE padel;"
psql -U postgres -d padel -f db/migrations/001_init.sql
psql -U postgres -d padel -f db/seed.sql
```

El esquema y las decisiones de diseno estan en `db/migration-notes.md`.

### 3 · Arrancar

```
npm start                 # API en http://localhost:3000
cd client && npm run dev  # cliente en http://localhost:5173
```

Hacen falta las dos cosas a la vez. El cliente usa el proxy de Vite para
hablar con la API sin tropezar con CORS.

### Credenciales de demostracion

| Email | Contrasena | Rol |
|---|---|---|
| `socio@padelmoncloa.es` | `Padel2026` | `user` |
| `admin@padelmoncloa.es` | `Admin2026` | `admin` |

---

## Contrato HTTP

Todas las rutas de `/reservas` exigen la cabecera `Authorization: Bearer <token>`.

### Autenticacion

| Metodo | Ruta | Cuerpo | Respuestas |
|---|---|---|---|
| POST | `/auth/register` | `{email, password}` | `201` · `400` · `409` email ya registrado |
| POST | `/auth/login` | `{email, password}` | `200 {token}` · `401` |

El token caduca a las 2 horas y lleva `sub` (id), `email` y `rol`.

### Reservas

| Metodo | Ruta | Cuerpo | Respuestas |
|---|---|---|---|
| GET | `/reservas` | — | `200 {page, limit, total, items}` · `401` |
| GET | `/reservas/stats` | — | `200` · `401` |
| GET | `/reservas/libres?franja=` | — | `200 {franja, pistasDisponibles}` · `400` · `401` |
| POST | `/reservas` | reserva completa | `201` + `Location` · `400` · `401` · `409` |
| GET | `/reservas/:id` | — | `200` · `401` · `403` · `404` |
| PUT | `/reservas/:id` | reserva completa | `200` · `400` · `401` · `403` · `404` · `409` |
| PATCH | `/reservas/:id` | campos sueltos | `200` · `400` · `401` · `403` · `404` · `409` |
| DELETE | `/reservas/:id` | — | `204` · `401` · `403` · `404` |

### Parametros de consulta de `GET /reservas`

| Parametro | Valores | Por defecto |
|---|---|---|
| `page` | entero >= 1 | `1` |
| `limit` | entero 1-100 | `10` |
| `socio` | texto, busqueda parcial sin distinguir mayusculas | — |
| `pista` | 1-18 | — |
| `franja` | `manana` · `tarde` · `noche` | — |
| `pagada` | `true` · `false` | — |
| `sort` | `id` · `socio` · `pista` · `duracion` · `franja` | `id` |
| `order` | `asc` · `desc` | `asc` |

Los parametros desconocidos **se ignoran**. `sort` se contrasta con una lista
blanca; cualquier otro valor cae a `id`.

### Cuerpo de una reserva

```json
{
  "socio": "Ana Gomez",
  "pista": 3,
  "duracion": 90,
  "franja": "manana",
  "pagada": false
}
```

| Campo | Regla |
|---|---|
| `socio` | texto, 3 a 100 caracteres |
| `pista` | entero, 1 a 18 |
| `duracion` | entero, 60 a 120 minutos |
| `franja` | `manana`, `tarde` o `noche` |
| `pagada` | booleano, por defecto `false` |

Los campos no reconocidos se descartan. `id` y `user_id` los pone el servidor.

### Formato de los errores

Validacion (`400`), con un error por campo:

```json
{
  "error": "Datos invalidos",
  "errors": [
    { "field": "pista", "message": "La pista debe estar entre 1 y 18" },
    { "field": "duracion", "message": "La duracion minima es 60 minutos" }
  ]
}
```

Conflicto de reserva (`409`), con las alternativas libres:

```json
{
  "error": "La pista 1 ya esta reservada en la franja de manana",
  "pistasDisponibles": [10, 11, 12, 13, 14, 15, 16, 17, 18]
}
```

Devolver las alternativas permite al cliente ofrecer otra pista sin una
segunda peticion.

### Permisos

| Situacion | Codigo |
|---|---|
| Sin token, o token invalido o caducado | `401` |
| La reserva no existe | `404` |
| La reserva existe pero es de otro usuario | `403` |

El `404` se comprueba **antes** que el `403`. Al reves, se podria averiguar
que ids existen comparando las dos respuestas.

Un usuario con rol `admin` accede a todas las reservas; un `user` solo a las
suyas, tanto al listar como al consultar, modificar o borrar.

---

## Estructura

```
src/
  app.js                 construye la aplicacion, no abre puerto
  server.js              llama a listen
  db.js                  pool de PostgreSQL
  models/                SQL. No sabe que existe HTTP
  controllers/           HTTP. No sabe que existe SQL
  routes/                monta rutas y middleware
  middleware/            auth, validacion, logger
  validators/            esquemas de Zod
db/
  migrations/001_init.sql
  seed.sql
  migration-notes.md
client/
  src/api/client.js      unico punto que llama a fetch
  src/context/           AuthContext
  src/hooks/             useReservas
  src/components/        Layout, ProtectedRoute, SelectorPistas
  src/pages/             Login, listado, detalle, formulario, 404
AI/
  agents.md              los dos agentes y su alcance
  review-log.md          lo que propusieron y que se corrigio
```

Los modelos reciben la conexion por parametro (`createReservaModel(db)`), asi
que en pruebas se les puede pasar un doble sin tocar PostgreSQL.

---

## Que cambio respecto a la Practica 1

| P1 | P2 |
|---|---|
| Array en memoria; los datos se perdian al reiniciar | PostgreSQL con `users` y `reservas` |
| Sin usuarios | Registro y login con bcrypt (coste 10) y JWT |
| Cualquiera podia ver y editar todo | Cada socio ve lo suyo; el admin lo ve todo (`401` / `403`) |
| Validacion escrita a mano, campo por campo | Esquemas de Zod; `.partial()` resuelve el PATCH |
| `sanitizeReserva` con lista blanca manual | Zod descarta los campos desconocidos |
| `limit` y `offset` sueltos | `{page, limit, total, items}` |
| Cliente en HTML y JS plano, una vista | React con Vite: cinco rutas, contexto y rutas protegidas |
| Filtrado y conflicto recorriendo el array | `WHERE` dinamico con parametros `$n`; `generate_series` para las pistas libres |
| Un agente de IA | Dos: pruebas de caja negra y revision de interfaz |

La regla del `409` con `pistasDisponibles` se mantuvo porque fue la aportacion
propia de P1; ahora se calcula en SQL en vez de en JavaScript, y ademas alimenta
el selector visual de pistas del formulario.

---

## Seguridad

- Las contrasenas se guardan como hash **bcrypt** con coste 10. La sal va
  dentro del propio hash y el proceso no es reversible.
- `/auth/login` devuelve **el mismo mensaje** tanto si el email no existe como
  si la contrasena falla, para no revelar que cuentas estan registradas.
- Todas las consultas usan **parametros `$1, $2...`**. Nunca se concatena
  entrada del usuario en el SQL.
- El JWT va **firmado, no cifrado**: su contenido es legible por cualquiera,
  asi que no lleva nada secreto. Lo que protege la firma es que no se pueda
  fabricar uno nuevo ni cambiarle el rol.
- `.env` esta en `.gitignore`. El repositorio solo incluye `.env.example`.
- El manejador de errores no envia la traza al cliente.

---

## Limitaciones conocidas

**No hay fecha.** El modelo representa un dia generico. Para un calendario real
haria falta un campo `fecha` y la unicidad pasaria a ser pista + franja + fecha.

**`socio` es texto libre.** No hay tabla de socios contra la que contrastar. La
identidad real es `user_id`, que sale del token; el formulario rellena `socio`
con el email del usuario y solo el admin puede cambiarlo. Lo correcto seria una
tabla `socios` con su clave ajena.

**El token se guarda en `localStorage`.** Es comodo y sobrevive a la recarga,
pero es accesible desde JavaScript. Una cookie `httpOnly` seria mas segura.

**Sin refresco de token.** Al caducar a las 2 horas hay que volver a entrar.