# Bitácora del orquestador

Lo más nuevo arriba. Cada entrada: estado general, qué se despachó a quién, qué se verificó (con el número), la
mejora del día y lo que queda a verificar. Rol: `.claude/agents/orquestador.md`.

## Orquestador (08/12/2026 23:30) · corrida de cierre

**Estado: 🟡** (el rojo del parte es de turnos ya vencidos; no hay nada por salir en riesgo).

- **Turnos de hoy:** los 8 salieron. Tarde: 08:00 (6 min) y 15:30 (88 min). Sin Threads: 10:30 y 15:30 (los otros 6
  turnos sí tienen Threads). Es historia: no se republica fuera de su ventana.
- **Cola de mañana:** `cobertura.mjs --horas 24` → "Cola completa para las próximas 24 h"; el parte la marca 🟢.
- **Agenda de mañana:** robot y curadores al día; 241 planes vigentes (🟡 por debajo del mínimo en Fiesta, Feria,
  Gastronomía y stand-up; el curador lo retoma).
- **Aviso:** en feriados hubo solo 1 reserva válida (`content/social/reserva/`); faltan reservas al aire libre o con
  "abreFeriado".
- **A verificar mañana (11:30):** por qué 10:30 y 15:30 no llevaron Threads (¿regla de 4 h o falla de publicación?) y
  el retraso de 88 min del turno de las 15:30; sumar reservas de feriado.

## Orquestador (08/12/2026 17:15) · primera corrida (a pedido del dueño)

**Estado al empezar: 🔴** (4 en rojo). Resuelto en esta corrida:

- **Agenda frenada desde el 04/12** (`content/events.json` sin publicar 103 h). Causa real (no la ortografía, como
  anotaba el guardián): `src/social/cola.test.ts` exigía que las actividades citadas por piezas de redes **ya
  publicadas** siguieran en la agenda; el Quality Gate saca lo terminado y el test frenaba el robot entero (runs
  47778495522, 47927083343, 48014667418). Arreglo: el chequeo de existencia corre solo para piezas que todavía no
  salieron; las viejas se controlan en su forma. Importador corrido en real: 105 de fuentes abiertas, 136 curadas,
  16 descartadas (terminadas o duplicadas). Blindaje: el parte marca rojo si una pieza por salir apunta a una
  actividad que ya no está. (Sacar ese test del workflow quedó descartado: aflojaba un control.)
- **`visual.json` nunca se generó** (revisión visual del robot de las 06:00). Dos causas en `scripts/qa-visual.mjs`:
  en producción no hay `dist/` y se caía al buscar páginas de ejemplo; y la CSP del sitio bloqueaba el axe inyectado.
  Arreglo: sin `dist/` sigue con la lista fija; `bypassCSP` solo en el navegador de pruebas. Probado contra
  producción: 84 vistas, reporte escrito. Los 3 "500" que vio fueron cortes momentáneos de Cloudflare al robot (las
  3 páginas dan 200 en 3 pedidos seguidos).
- **Informe de datos de redes de 35 h.** Desde el cambio a 24 h (07/12) la rutina de redes no llamaba a `redes-datos`.
  Despachado `redes-datos`: informe del 08/12 escrito (ganó "planes gratis con fecha" en las 3 redes; museos perdió
  en las 3). Arreglo: `social-8x4.md` §1 bis vuelve a llamarlo en la corrida de las 06:00.
- **Curadores "sin bitácora"**: falso positivo del parte. Escriben a diario pero agregan al final; el parte ahora lee
  la entrada con la fecha más nueva.
- Turno de redes de las 15:30 sin salir: ya lo había arreglado otra sesión (placas que faltaban, blindaje en `redes.yml`).

**Mejora del día:** medir redes → sitio por pieza (asignada en `mejoras.md`, revisión 15/12). Hoy no se puede saber qué pieza trae gente: solo Facebook y las historias de IG llevan UTM, sin la pieza, y las
redes traen 3 de 166 sesiones desde Argentina (2 %). Ver `mejoras.md`.

**A verificar mañana (11:30):** que `agenda-diaria` 03:30 publique en verde; que `content/guardian/visual.json`
llegue del robot de las 06:00; que `informe.md` tenga fecha 09/12; que el tráfico por fuente (`traffic`) aparezca en
`latest.json`; que el 12:30 de hoy (salió 3 h tarde) no se repita.
