# Agentes de IA · Practica 2

Dos agentes definidos en `.claude/agents/`. Cada uno tiene un alcance limitado
a proposito: lo que puede leer y lo que puede escribir.

## 1 · `tester-api` — pruebas de caja negra

**Que hace.** Lee el contrato de endpoints del README y genera peticiones HTTP
con `curl` contra la API en marcha.

**Que NO puede leer: `src/`, `db/` ni `client/`.** Esta es la decision de
diseno importante. Si pudiera ver el codigo escribiria pruebas que confirman lo
que el codigo hace, no lo que el contrato promete: con un validador defectuoso,
lo daria por bueno.

**Alcance de escritura.** Solo anade al final de `AI/review-log.md`.

## 2 · `ux-reservas` — revision de interfaz

**Que hace.** Revisa las vistas del cliente React contra cinco criterios: los
cuatro estados (carga, error, vacio, exito), errores junto a su campo,
accesibilidad, jerarquia de acciones y comportamiento a 360 px. Entrega la
vista reescrita en JSX.

**Que NO puede hacer: escribir en `client/`.** Propone en `AI/propuesta-ux.jsx`;
la decision de aplicarlo es del desarrollador.

## Por que dos y no uno

Cubren bordes distintos. El tester trabaja contra el contrato sin ver el
codigo; el de UX trabaja sobre el codigo del cliente sin poder tocarlo. Un
unico agente con acceso a todo perderia la independencia del primero.

Lo que propusieron y que se corrigio esta en `AI/review-log.md`.