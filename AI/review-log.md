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

---

## 29/11/2026 · `ux-reservas` · revision del listado de reservas

Encontro 7 problemas de gravedad alta, 8 medios y 4 bajos, y dejo la vista
reescrita en `AI/propuesta-ux.jsx`.

### Los tres que se consideran reales y prioritarios

**Foco invisible.** El contorno de `:focus` usa un verde casi blanco sobre
fondo blanco. Quien navega con teclado no sabe donde esta. Es un fallo de
accesibilidad, no una preferencia estetica.

**Filtros sin etiqueta.** El buscador y los dos desplegables no tienen `label`
asociado: un lector de pantalla los anuncia como "cuadro de texto" sin decir
para que sirven.

**Paginacion atascada.** Al borrar el ultimo elemento de la ultima pagina, la
lista queda vacia y sin controles para volver atras. Es un callejon sin salida.

### Lo que se descarta de su propuesta

Sustituir la tabla por tarjetas en movil es razonable, pero la tabla ya se
desplaza en horizontal y el cambio reescribe la vista entera a media hora de la
entrega. **El riesgo de romper lo que funciona supera la mejora.** Queda
anotado para la siguiente iteracion.

### Que se corrigio del propio agente

Al escribir su informe **sobrescribio la entrada anterior** de `tester-api` en
lugar de anadirla al final, pese a que su definicion dice "resumes los
hallazgos". Se restauro a mano y se precisara la instruccion a "anade al final,
sin modificar las entradas existentes".

Es el fallo mas instructivo de los dos agentes: **respeto el limite importante
—no escribio en `client/`— pero se salto uno que la instruccion daba por
obvio.** Lo que no se dice de forma explicita, no se cumple.