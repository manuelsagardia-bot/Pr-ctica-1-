# Registro de revisiones con IA · Practica 2

## 29/11/2026 · `tester-api` · ejecutado contra la API en el puerto 3000

El agente genero peticiones a partir del README, sin acceso a `src/`.

### Discrepancias encontradas

| # | Caso | Esperado | Obtenido |
|---|---|---|---|
| 1 | `GET /reservas/abc` | 404 | **500** |
| 2 | `GET /reservas?pista=x` | se ignora | **500** |
| 3 | `POST /reservas` con JSON malformado | 400 | **500** |
| 4 | `GET /reservas/libres?franja=x` | 400 | 200 con las 18 pistas |
| 5 | `GET /reservas?socio=%25` | ninguna coincidencia | todas las reservas |

### Que se corrigio

**1 y 2 — los `NaN`.** `Number("abc")` da `NaN` y PostgreSQL lo rechaza, asi
que la excepcion llegaba al manejador generico. Se anadio un `router.param`
que devuelve 404 si el id no es un entero positivo, y el filtro `pista` solo
se aplica si `parseInt` da un entero. **Un 500 significa que la API se rompe;
el rechazo de una entrada invalida es 400 o 404.**

**3 — JSON malformado.** `express.json()` lanza un `SyntaxError` con
`type: "entity.parse.failed"`. El manejador de errores ahora lo distingue y
devuelve 400: el fallo es del cliente, no del servidor.

**4 — franja sin validar.** `/reservas/libres` pasaba el valor a la consulta
sin comprobarlo. Ahora se contrasta con la lista de franjas y devuelve 400 con
el campo concreto.

**5 — el comodin de LIKE.** Un `%` en la busqueda se interpretaba como comodin.
Se escapan `%`, `_` y `\` antes de montar el patron. No era inyeccion SQL —las
consultas van parametrizadas— pero si un resultado incorrecto.

### Lo que el agente no cubrio, y por que importa

No probo la caducidad real del token de 2 horas ni `pista=1` con exito, porque
sus tres franjas estan ocupadas en el seed. Senalo tambien que `PATCH {}`
devuelve 200: el README no define ese caso.

**Leccion:** el agente solo prueba lo que el contrato describe. Un hueco en el
README es un hueco en las pruebas.

## 29/11/2026 · `ux-reservas`

Agente definido en `.claude/agents/ux-reservas.md`. Queda pendiente de
ejecutar por falta de tiempo antes de la entrega.