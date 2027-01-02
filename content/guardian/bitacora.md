# Bitácora del guardián

Lo más nuevo arriba. Cada entrada: qué se arregló, qué quedó pendiente y por qué. Lo que necesita al dueño empieza con "👤 Para el dueño:".

## Guardián (2027-01-02) — sábado (nube)
- Reporte del robot (01/01): 2000 páginas, 0 problemas; 36 fuentes sin responder (turismo.buenosaires timeouts, movistararena TypeError repetido): red, no 404; no se saca nada.
- `npm run check` fallaba por un test atado a datos vivos: "teatro colom" dejó de corregirse a "Colón" porque la agenda nueva trae "colombiana" y "colom" pasó a ser palabra a medio escribir. Caso del test cambiado a "teatro colno" (`src/search/corregir.test.ts`); el corrector no cambió.
- Ortografía: "mantecol" (texto de redes, válida) sumada a `.cspell/palabras.txt`.
- Sábado UX: `visual.json` y `flujos.json` (01/01) sin problemas y guardian-ux corrió ayer; nada viejo sin atender.
- Volátiles: sin red útil desde la nube, no re-verificados; siguen al 03/12 (tope 45 días = 16/01).
- 👤 Para el dueño: antes del 16/01 alguien con red debería mirar a mano V_ONCE, The Argentine Experience (¿Gorriti o Fitz Roy?) y La Ópera (¿Bar Notable?).

## Guardián (2027-01-01) — fotos de referencia de otros países (despacho del orquestador)
- Se sacaron de los bancos las fotos cuyo nombre de Commons dice otro país y las que no eran de su categoría (musica-04 Singapur, bolos techados en aire libre, vaso vacío de Natick, glorietas, etc.). Se repuso con fotos de Argentina miradas una por una. Banco: 764 → 645. Tapa de bares temáticos: era un bar de Hamburgo, ahora Café Tortoni.
- Test nuevo `src/photos/fueraDeArgentina.test.ts`; detector en `scripts/lib/fuera-de-argentina.mjs`.
- Margen corto: /lugares en una sola pantalla pide 349 fotos de referencia y hay 374 candidatas. Cada lugar nuevo sin foto gasta una; reponer antes de llegar a 360 sin foto.
- Quedan fotos ilustrativas genéricas (instrumentos, platos, salas) sin lugar en el nombre que Commons ubica fuera del país.
- Propuesta: no hay subbanco de bar/café; un bar puede mostrar sushi o pizza. Crear `ref-bar` (tragos, café, barra) y que Bar, Café y Coctelería lo usen primero.

## Guardián (2027-01-01) — viernes (nube)
- Reporte del robot (31/12): 2000 páginas, 0 problemas; 71 fuentes sin responder (timeouts/ETIMEDOUT, movistararena TypeError repetido): red, no 404; no se saca nada.
- `npm run check` en verde sin cambios de código (peso, JSON-LD 9919 bloques, SEO, seguridad sin red).
- Viernes fotos y mapa: tests de coordenadas en verde; sin foto propia 350/871 lugares (van con referencia), agenda 812/1449 (refrescó content/fotos/cobertura.*).
- Volátiles: no re-verificados hoy; siguen al 03/12 (tope 45 días = 16/01).
- 👤 Para el dueño: antes del 16/01 alguien con red debería mirar a mano V_ONCE, The Argentine Experience (¿Gorriti o Fitz Roy?) y La Ópera (¿Bar Notable?).

## Guardián (2026-12-31) — jueves (nube)
- Reporte del robot (30/12): 2000 páginas, 0 problemas; 18 fuentes sin responder (movistararena TypeError repetido, 2 ETIMEDOUT): red, no 404; no se saca nada.
- `npm run check` fallaba por peso: JS inicial 150,2 kB (límite 150) por datos diarios de `interes.json`. `interesDePortada` (src/events/datosPortada.ts) ahora saca posts sin actividades o fuera de ventana y acorta el nombre de cuenta: 150,0 kB. Margen mínimo; si vuelve a pasar, seguir achicando datos de portada (no subir el límite). También 3 palabras válidas a `.cspell/palabras.txt` (rinconcito, screwball, invitás). Check en verde.
- Jueves llms.txt/Markdown/api: los genera el prerender dentro del check (47 Markdown, 7 archivos de datos), sin errores.
- Volátiles: probado The Argentine Experience con WebSearch (sin resultados del local); sin cambios de `verified` (tope 45 días = 16/01).
- 👤 Para el dueño: antes del 16/01 alguien con red debería mirar a mano V_ONCE, The Argentine Experience (¿Gorriti o Fitz Roy?) y La Ópera (¿Bar Notable?).

## Guardián (2026-12-30) — miércoles (nube)
- Reporte del robot (29/12): 2000 páginas, 0 problemas; 6 fuentes sin responder (virasoro-bar timeout, 5 de movistararena TypeError repetidas): red, no 404; no se saca nada.
- `npm run check` fallaba por 4 palabras de la agenda importada (háptico, videotape, cianotipia, icónica): son palabras válidas, sumadas a `.cspell/palabras.txt`. Ahora en verde. Miércoles JSON-LD: 9327 bloques en 2756 páginas, sin errores.
- Volátiles: no se re-verificaron hoy (tiempo dedicado al check); siguen al 03/12, tope 45 días = 16/01.
- 👤 Para el dueño: igual que ayer, antes del 16/01 alguien con red debería mirar a mano V_ONCE, The Argentine Experience (¿Gorriti o Fitz Roy?) y La Ópera (¿Bar Notable?).

## Guardián (2026-12-29) — martes (nube)
- Reporte del robot (28/12): 2000 páginas, 0 problemas; 7 fuentes sin responder (virasoro-bar y chela timeout, 5 de movistararena TypeError repetidas): red, no 404; no se saca nada.
- Volátiles: sin cambios de `verified` (tope 45 días = 16/01). Probado hoy con WebSearch: V_ONCE (solo resultados de México, nada del local), The Argentine Experience (En Primeur Club dice Gorriti 4832, Trip.com dice Fitz Roy 2110: sin confirmar cuál es la actual), La Ópera (BAE 2022 + PDF del Gobierno porteño de 08/2026 la lista activa; ojo: ninguna fuente que vi confirma "Bar Notable en 2026", y BAE 2022 dice que no lo era; la nota de iProfesional 2026 es de La Academia, otro bar).
- Martes (alt de fotos nuevas): no se revisó a fondo hoy; solo bitácora, sin cambios de código, por eso no se corrió `npm run check`.
- 👤 Para el dueño: antes del 16/01 alguien con red debería mirar a mano V_ONCE, The Argentine Experience (¿Gorriti o Fitz Roy?) y si La Ópera es de verdad Bar Notable (ficha dice 2026; sin respaldo hallado).

## Guardián (2026-12-28) — lunes (nube)
- Reporte del robot (27/12): 2000 páginas, 0 problemas; 6 fuentes sin responder (museo-historico-nacional timeout, 5 de movistararena TypeError repetidas): red, no 404; no se saca nada.
- Lunes agenda: `events.json` 856 actividades, 837 con `fetchedAt` de los últimos 4 días: sana. Fotos: sin foto propia 335/855 lugares (van con referencia), agenda 537/1027 (refrescó content/fotos/cobertura.*).
- Volátil re-verificado y puesto al 28/12: Doda (Meetup de noches de juegos jueves en otoño 2026 + ficha Carta actualizada 12/07/2026; Fitz Roy 1855).
- No concluyentes (siguen al 03/12; tope 45 días = 16/01): La Ópera (WebSearch solo trae otras óperas/teatro Ópera 2026, nada de ese local), V_ONCE, The Argentine Experience y el resto del lote del 03/12 sin probar hoy.
- 👤 Para el dueño: igual que ayer, antes del 16/01 conviene que alguien con red mire a mano La Ópera y V_ONCE.
- `npm run check` en verde. Seguridad `--prod` no corrida (sin red al sitio desde acá).

## Guardián (2026-12-27) — domingo (nube)
- Reporte del robot (26/12): 2000 páginas, 0 problemas; 11 fuentes sin responder (timeouts, TypeError de movistararena repetido): red, no 404; no se saca nada.
- Volátil re-verificado y puesto al 27/12: Campo de Golf de la Ciudad (página oficial buenosaires.gob.ar: martes a domingo 8 a 16, reserva previa, Av. Tornquist 6397).
- No concluyentes (siguen al 03/12; tope 45 días = 16/01): Doda (Time Out sin fecha 2026), V_ONCE (WebSearch sin resultados), La Ópera, The Argentine Experience (dirección sin confirmar), Teatro Ciego, Museo Evita, Fortabat, Moderno (no probados hoy).
- 👤 Para el dueño: si el 10/01 siguen sin fuente de 2026, conviene que una sesión con red mire a mano Doda, V_ONCE y La Ópera antes del tope del 16/01.
- Domingo (fotos repetidas/sin crédito): cubierto por los tests de `npm run check`, en verde.

## Guardián (2026-12-26) — sábado (nube)
- Reporte del robot (25/12): 2000 páginas, 0 problemas; 2 fuentes sin responder (movistararena TypeError, repetidas): red, no 404.
- Volátiles re-verificados y puestos al 26/12: Game House y Lumiverse (La Nación 05/08/2026), VR Parque (culturageek, 4 sedes), Paracaidismo Lobos (iProfesional 20/07/2026).
- No concluyentes (siguen al 03/12; tope 45 días = 16/01): La Ópera (solo 2022), Doda (Time Out sin fecha), V_ONCE (c5n sin fecha), Campo de Golf (solo listado), The Argentine Experience (web activa 2026 pero sin dirección: Fitz Roy 2110 sin confirmar). Probado: WebSearch + páginas citadas; vrparque.com y SkyDive Lobos no cargaron.
- Sábado: no se revisó a fondo visual.json/flujos.json contra content/ux/bitacora.md. `npm run check` en verde.

## Guardián (2026-12-25) — viernes (nube)
- Reporte del robot (24/12): 2000 páginas, 0 problemas, 0 rotos, 0 fuentes caídas; 3 sin responder (virasoro-bar ETIMEDOUT, 2 de movistararena TypeError repetidas): red, no 404, no se saca nada.
- Volátiles del 03/12 (22 días): re-verificados con 2026 y puestos al 25/12: El Destello (iProfesional 2026, abre diario desde las 19), Pinbar10 (Kineticist, jun 2026), Jobs Núñez (Forbes Argentina 2026; abrió nov 2025).
- No concluyentes (WebSearch sin dato de 2026; sin tiempo de WebFetch en la oficial): La Ópera (solo notas de 2022), Doda, Game House, Lumiverse, VR Parque, V_ONCE, Campo de Golf, Paracaidismo Lobos, The Argentine Experience. Siguen al 03/12; faltan 20 días para el tope de 45 (16/01). Retomar mañana con WebFetch a la web oficial de cada uno.
- Viernes: fotos sin foto propia 329/850 lugares (van con referencia), agenda 442/894; `fotos-cobertura` refrescó content/fotos/cobertura.*. `npm run check` en verde.

## Guardián (2026-12-24, 2) — los 9 lugares del 02/12, revisados (pedido del dueño)
- Los 9 siguen existiendo. Abiertos: La Catedral, Salón Canning, Kartódromo, Laser Games, Eureka, Re-Saltar, Paloko y kayak en el Delta. Tecnópolis abre por temporadas (última: 20/7 al 2/8/2026) y no se encontraron fechas nuevas; el predio está en proceso de concesión.
- Fichas corregidas: el Kartódromo dejó la pista de 900 metros en julio y alquila en una provisoria; Eureka tiene tres sedes; Paloko no toma reservas (dos medios de 2026); Re-Saltar, dirección y punto oficiales. Fuentes viejas cambiadas por la página del lugar en 6 de los 9.
- Por qué el robot «no llegaba»: la corrida de las 06:30 probó con `curl` solo dos direcciones inventadas (una de otro lugar, un parque de ciencias) y anotó los 9 como inaccesibles. El entorno de la nube tiene internet completo. Regla nueva en `guardian-sitio.md`: buscar, abrir con WebFetch y, si no, con el lector propio; anotar qué se probó.
- El tope real para que un lugar falle el control es de 45 días (16/01); 25 días es solo cuándo empezar a mirarlo.

## Guardián (2026-12-24) — jueves (nube)
- Reporte del robot (23/12): 2000 páginas, 0 problemas, 0 links/imágenes rotas, 0 fuentes caídas. 4 sin responder (virasoro-bar ETIMEDOUT, museo-notarial timeout, 2 de movistararena TypeError repetidas varios días): red, no 404; no se saca nada.
- Jueves (llms.txt y /api): no revisado a fondo. Volátiles del 02/12 (22 días, tope 25): La Catedral, Salón Canning, Kartódromo, Laser Games, Eureka, Re-Saltar, Paloko, Kayak Delta, Tecnópolis siguen sin re-verificar: el entorno no llega a sus sitios (502 del proxy). Sin código tocado, `npm run check` no corrido. 
- 👤 Para el dueño: si mañana siguen sin poder re-verificarse, esos 9 lugares llegan a 23 días; conviene que una sesión con red los mire antes del 27/12.

## Guardián (2026-12-23, 3) — «Viernes 25, cerrado» figuraba con función el 25 (nube)
- El importador de Turismo BA contaba como fecha cualquier «día número», aunque dijera cerrado: Grand Splendid, Mirador Obelisco y Viva Frida salían en `/agenda/navidad`. Ahora esos días van a `cierra` y no cuentan; si no queda ninguno, el plan no sale. Corregidos los 3 en `events.json`.
- El «0» del filtro de precio ya no marca gratis si el enlace es una boletería y la fuente no dice «gratis» (Grand Splendid y Hot Wheels City Experience). No se pudo releer la página de Turismo BA (cortó la conexión): mirar la importación del 24/12.

## Guardián (2026-12-22, 2) — agenda en rojo (nube)
- La corrida de las 06:45 UTC falló por «Salas con datos propios: robots.txt no deja leerla». Bebop Club no lo prohíbe (su robots.txt permite todo): no contestó al robot esa noche y el importador lo informaba como prohibición. La corrida de las 14:29 UTC la leyó (30 planes).
- Arreglo: un reintento del robots.txt y mensaje propio («robots.txt no se pudo leer (…)», sigue en rojo); la prohibición real cuenta como rechazo (aviso solo si está anotada). Complejo Teatral y Entradas BA pasan a "ok"; AllAccess sigue en "bloquea" (volvió a dar 403 a las 14:36).

## Guardián (2026-12-23, 2) — ficha con tráfico en 404 (nube)
- `/agenda/cur-corporum-solidorum-cierre-nora-fisch` daba 404: se borró a mano el 10/12, antes de existir `terminadas.json`. Restaurada junto con otras 11 con visitas; las que salen redirigen (`retiradas.json`).
- Pendiente: `curador-agenda` sigue diciendo «sacá lo terminado»; lo borrado a mano redirige, pero pierde la ficha «Ya terminó».

## Guardián (2026-12-23) — miércoles (nube)
- Reporte del robot (22/12): 2000 páginas, 1 problema: fuente 404 de `barbaro-bar` (infogastronomica). Re-verificado: Bárbaro Bar (Tres Sargentos 415, Retiro) sigue abierto y es Bar Notable; fuente cambiada a fondodeolla.com. 3 sin responder (virasoro-bar ETIMEDOUT; 2 de movistararena TypeError, repetidas): red, no se saca nada.
- Volátiles: re-verificados y puestos al 23/12 Niceto Club, La Viruta, Thelonious y Temaikèn (agenda/horarios de diciembre 2026 en fuentes). Quedan del 02/12 (21 días, tope 25): La Catedral, Salón Canning, Kartódromo, Laser Games, Eureka, Re-Saltar, Paloko, Kayak Delta, Tecnópolis: sin fecha de 2026 confirmable hoy; hacerlos mañana.
- `npm run check` en verde antes del cambio (el peso de JS volvió a pasar). `qa:visual` no corrido (sin Chromium/red).

## Guardián (2026-12-22) — martes (nube)
- Reporte del robot (21/12): 1979 páginas, 0 problemas, 0 links/imágenes rotas, 0 fuentes caídas. 3 sin responder (virasoro-bar ETIMEDOUT; 2 de movistararena.com.ar TypeError, repetidas varios días): red, no 404; no se saca nada.
- ⚠️ `npm run check` en ROJO sin cambios míos, otra vez por `npm run size`: JS inicial 151,0 kB (límite 150; lint, tipos y tests pasaron). Viene de `main` (cambios al bundle de entrada: Layout/router/estilosFichas en 0a5dbb1 y App/Albus/analytics; los lugares nuevos NO están en el entrada). No toqué el tope. Descarté mis cambios y no publiqué código.
- 👤 Para el dueño: el presupuesto de JS inicial vuelve a pasarse (151,0 vs 150 kB). Decidir entre subir `BUDGET_KB.js` a 152 en `scripts/check-size.mjs` (anotarlo en DECISIONS.md) o que una sesión de código pase algo del bundle de entrada (p. ej. Albus/Compañero) a carga diferida. Mientras tanto, el robot de subida podría frenar si exige el check. **Resuelto (orquestador, 22/12 11:30): el JS inicial pesa 147,6 kB y el check de peso pasa.**
- Martes: alt de fotos nuevas, sin revisar a fondo. Volátiles: lo más viejo sigue del 02/12 (20 días, tope 25); re-verificar los 16 de esa fecha mañana. `qa:visual` no corrido (sin Chromium/red).

## Guardián (2026-12-21) — lunes (nube)
- Reporte del robot (20/12): 1933 páginas, 0 problemas. 4 fuentes sin responder (crobar ECONNRESET; 2 de movistararena TypeError, repetidas varios días): red del entorno, no 404; no se saca nada.
- ⚠️ `npm run check` en ROJO sin cambios míos: `npm run size` → JS inicial 150,3 kB (límite 150). Viene de `main` (últimos cambios al bundle de entrada: e4a1e0d analytics 0×0 y b562e98 llave `DESTACAR_EVENTO_ACTIVO`; hace falta recortar ~0,4 kB gzip). No toqué el límite: subirlo es decisión del dueño (DECISIONS.md). Descarté mis cambios, no publiqué código.
- Resuelto (orquestador, 21/12 11:30: JS inicial 149,6 kB en main, check de peso en verde, no hizo falta tocar el tope): el check falla por 0,3 kB de JS. Decidí entre (a) subir `BUDGET_KB.js` a 151 en `scripts/check-size.mjs` y anotarlo en DECISIONS.md, o (b) que una sesión de código mueva algo del bundle de entrada a carga diferida.
- Lunes: `events.json` 453 actividades, `fetchedAt` entre 15/12 y 21/12 (ok, >60 y con datos de hoy). Fotos: lugares sin foto propia 408/756 (van con referencia), agenda sin foto de sala 548/576, 10 fotos >80 KB. Volátiles: lo más viejo sigue siendo del 02/12 (19 días, tope 25): re-verificar los 16 de esa fecha mañana. `seguridad --prod` y `qa:visual` no corridos (sin red/Chromium).

## Guardián (2026-12-20) — domingo (nube)
- Reporte del robot (19/12): 3 problemas "dice app" = falso positivo "After Apps" (obra de Teatrina), ya excepción en `scripts/guardian.mjs` desde el 19/12; no queda nada por arreglar. 3 fuentes sin responder (virasoro-bar timeout; 2 de movistararena.com.ar TypeError, repetidas): red, no 404; no se saca nada.
- `npm run check` en verde sin cambios. Domingo: `src/photos/*.test.ts` en verde (sin fotos repetidas ni sin crédito).
- Volátiles: lo más viejo es del 02/12 (18 días, tope 25); mañana-pasado conviene re-verificar los 16 de esa fecha. `qa:visual` no corrido (sin Chromium/red).

## Guardián (2026-12-19) — sábado (nube)
- Reporte del robot (18/12): 2000 páginas, 3 problemas: "dice app" en /agenda/diciembre-2026, /agenda/teatrina-km8h1w y /planes/palermo-lluvia. Causa: falso positivo, "After Apps" es el nombre real de una obra (Teatrina, Gorriti Art Center, 23/12) importada en `content/events.json`; no es texto nuestro. Arreglo pensado: excluir "after apps" del chequeo en `scripts/guardian.mjs`. NO publicado (ver abajo).
- 28 fuentes sin responder (ETIMEDOUT / UND_ERR_CONNECT_TIMEOUT, casi todas bebopclub y ticketera): red, no 404; no se saca nada.
- `npm run check` en rojo SIN mis cambios: falla `src/events/redes-pistas.test.ts` ("si Meta niega el permiso, sigue con Firecrawl…": esperaba via 'Firecrawl', dio 'sin leer'). Viene de `main` (probable efecto de que el lector de navegador propio vaya primero desde el 19/12, commit 1b1c288). Descarté mi cambio según la regla de las tres corridas.
- Sábado: `visual.json`/`flujos.json` no revisados a fondo; `qa:visual` no corrido (sin Chromium/red).
- ✅ Resuelto (orquestador, 19/12): el test quedó hermético con la mejora diaria (25bb45f2) y "after apps" ya es excepción en `scripts/guardian.mjs` (test en `guardian.test.ts`).

## Guardián (2026-12-18) — viernes (nube)
- Reporte del robot (17/12): 1557 páginas, 0 problemas. 4 fuentes sin responder (virasoro-bar ETIMEDOUT; 3 de movistararena.com.ar TypeError): red, no 404; no se saca nada.
- `npm run check` fallaba por dos cosas de la agenda importada hoy: (1) 13 palabras fuera del diccionario (nombres propios/inglés) → sumadas a `.cspell/palabras.txt`; (2) SEO: 6 títulos/descripciones cortados con "…" y 3 títulos repetidos (bebop-club, alpogo) → `src/seo/meta.ts` ahora quita el "…" de origen y suma un título corto con la fecha como último recurso. Check en verde.
- Volátiles: lo más viejo es del 02/12 (16 días, tope 25). Viernes: fotos de lugares con `fotos-cobertura` corrido; coords en `coords.ts` sin cambios. `qa:visual` no corrido (sin Chromium/red).

## Guardián (2026-12-17) — jueves (nube)
- Reporte del robot (16/12): 1555 páginas, 0 problemas. 4 fuentes sin responder (paseo-de-la-historieta timeout; 3 de movistararena.com.ar TypeError, repetidas varios días): errores de red del entorno, no 404; no se saca nada.
- `npm run check` en verde sin cambios. Volátiles: lo más viejo es del 02/12 (15 días, tope 25); nada que re-verificar.
- Jueves: llms.txt (actualizado 17/12) y llms-full.txt generados en el build al día. `qa:visual` no corrido (sin Chromium/red).

## Guardián (2026-12-16) — miércoles (nube)
- Reporte del robot (16/12): 1546 páginas, 1 problema: fuente 404 de `hacoaj-tigre-maliar` (la página del carnet diario ya no existe). Re-verificado en hacoaj.org.ar: hoy ofrece "Amigos a la pile" (invitado de socio con carnet de pileta, Tigre Maliar, 2026/27). Reescribí ficha, fuente y las menciones del blog de piletas (ya no dice "carnet diario para no socios"); `verified` 16/12.
- 14 fuentes sin responder (11 de turismo.buenosaires.gob.ar TimeoutError, 3 de movistararena.com.ar TypeError): red, no 404; no se saca nada.
- `npm run check` en verde. Volátiles: lo más viejo es del 02/12 (14 días, tope 25). Miércoles (JSON-LD): 5520 bloques en 1601 páginas, check de datos estructurados ok. `qa:visual` no corrido (sin Chromium/red).

## Guardián (2026-12-15) — martes (nube)
- Reporte del robot (15/12): 1522 páginas, 0 problemas. 4 fuentes sin responder (virasoro-bar ETIMEDOUT; 3 de movistararena.com.ar TypeError): errores de red, no 404; no se saca nada.
- `npm run check` en verde sin cambios (SEO: 0 imágenes sin alt). Volátiles: lo más viejo es del 02/12 (13 días, tope 25); nada que re-verificar.
- Martes: alts de fotos sin problemas en el control de SEO. `qa:visual` no corrido (sin Chromium/red en la sesión).

## Guardián (2026-12-14) — lunes (nube)
- Reporte del robot (14/12): 1265 páginas, 0 problemas. 6 fuentes sin responder (3 de turismo.buenosaires.gob.ar TimeoutError, virasoro-bar timeout, 3 de movistararena.com.ar TypeError): errores de red, no 404; no se saca nada.
- `npm run check` en verde sin cambios. Volátiles: lo más viejo es del 02/12 (12 días, tope 25); nada que re-verificar.
- Lunes: agenda con 72 ítems y `fetchedAt` del 13 y 14/12 (importador sano). Fotos: 137/407 lugares sin foto propia (van con referencia), 285/317 salas de agenda con referencia, 9 fotos >80 KB. `seguridad --prod` y `qa:visual` no corridos (sin red/Chromium en la sesión); el gate sin red pasó.

## Guardián (2026-12-13) — domingo (nube)
- Reporte del robot (13/12): 1246 páginas, 0 problemas. 5 fuentes sin responder (virasoro-bar ETIMEDOUT; centroculturalrecoleta.org ERR_SSL_WRONG_VERSION_NUMBER por sexto día seguido; 3 de movistararena.com.ar TypeError/ETIMEDOUT): errores de red, no 404; no se saca nada.
- `npm run check` en verde sin cambios. Volátiles: lo más viejo es del 02/12 (11 días); nada que re-verificar.
- Domingo: `src/photos/*.test.ts` 41/41 (sin fotos repetidas ni sin crédito).
- `qa:visual` y `seguridad --prod` no corridos (sin Chromium/red en la sesión).

## Guardián (2026-12-12) — sábado (nube)
- Reporte del robot (11/12): 1033 páginas, 0 problemas. 13 fuentes sin responder (9 de turismo.buenosaires.gob.ar con TimeoutError, 2 de centroculturalrecoleta.org con ERR_SSL_WRONG_VERSION_NUMBER por quinto día seguido, 2 de movistararena.com.ar con TypeError): errores de red, no 404; no se saca nada.
- `npm run check` en verde sin cambios. Volátiles: lo más viejo es del 02/12 (10 días); nada que re-verificar.
- Sábado: `visual.json` (24 páginas, 0 problemas) y `flujos.json` (11/12) sin problemas viejos pendientes; guardian-ux corrió ayer.
- `qa:visual` y `seguridad --prod` no corridos (sin Chromium/red en la sesión).

## Guardián (2026-12-11) — viernes (nube)
- Reporte del robot (10/12): 1003 páginas, 0 problemas. 6 fuentes sin responder (canal26 ECONNRESET; centroculturalrecoleta.org ERR_SSL_WRONG_VERSION_NUMBER por cuarto día seguido; movistararena.com.ar TypeError): errores de red del lado del robot o del sitio, no 404; no se saca nada.
- `npm run check` fallaba por ortografía ("inflables", agenda importada /agenda/tba-b9yr6m): sumada a `.cspell/palabras.txt`; check en verde.
- Viernes (fotos y mapa): 69/317 lugares sin foto propia (van con referencia; ayer 28/267 con otro conteo), agenda 310/346 con foto de referencia. Volátiles: lo más viejo es del 02/12 (9 días); nada que re-verificar.
- `qa:visual` y `seguridad --prod` no corridos (sin Chromium/red en la sesión).

## Guardián (2026-12-10) — jueves (nube)
- Reporte del robot (09/12): 893 páginas, 0 problemas; 4 fuentes sin responder (centroculturalrecoleta.org con ERR_SSL_WRONG_VERSION_NUMBER por tercer día seguido, movistararena.com.ar con TypeError): del lado del robot/sitio, no son 404; se re-verifican a mano si siguen mañana.
- `npm run check` fallaba: (1) ortografía, 10 palabras válidas de la agenda importada (pogo, youtuber, ochentosa, folk escocés…) sumadas a `.cspell/palabras.txt`; (2) SEO, título repetido entre `cur-fiesta-back-to-the-80s-vorterix` y `tba-krze3v` (mismo plan, el título curado suma "en <sala>"). `mismoPlan` ahora los junta (mismo lugar y día, un título es el otro + "en …"), con test; queda visible la copia que dura más y la otra oculta sin borrarse.
- Volátiles: sin cambios en lo más viejo (≈8 días); nada que re-verificar. Jueves (llms.txt, /api): cubierto por el check (prerender los genera).
- `qa:visual` y `seguridad --prod` no corridos (sin Chromium/red en la sesión).

## Guardián (2026-12-09) — miércoles (nube)
- Reporte del robot (08/12): 800 páginas, 1 problema: fuente 404 de `cur-biarritz-semana-cine-lugones-2026`; ese ítem ya no está en `curated-events.json` (lo sacó el Quality Gate), nada que arreglar. 2 fuentes de centroculturalrecoleta.org con ERR_SSL_WRONG_VERSION_NUMBER por segundo día seguido: se re-verifican mañana si se repite (el robot las ve desde Actions; puede ser del lado del sitio).
- `events.json` ya tiene `fetchedAt` del 09/12: el importador volvió a correr. Cierro el pendiente de ayer.
- Volátiles: lo más viejo es del 02/12 (7 días); ninguno cerca de 25. Nada que re-verificar.
- Miércoles (schema.org): `npm run check` en verde, 3232 bloques JSON-LD en 907 páginas (Event, FAQPage, BlogPosting, TouristAttraction) sin errores.
- `qa:visual` y `seguridad --prod` no corridos (sin Chromium/red en la sesión).

## Guardián (2026-12-08) — martes (nube)
- Reporte del robot (07/12): 744 páginas, 0 problemas; 2 fuentes sin responder (centroculturalrecoleta.org, ERR_SSL_WRONG_VERSION_NUMBER, 2 eventos de la agenda): se miran solo si se repite.
- `agenda-diaria` volvió a fallar hoy (07:54 UTC) en "Verificar (pruebas y build)": otra vez ortografía de /redes/p/textos (palermo, laboca, guardalo, chacarita, laburo). Sumadas a `.cspell/palabras.txt`; `npm run check` en verde. `events.json` sigue con `fetchedAt` del 04/12 (118 ítems): confirmar mañana que el importador corra.
- Volátiles: ninguno pasa de 25 días. Martes (alt de fotos nuevas), `qa:visual` y `seguridad --prod` no corridos (sin Chromium/red).
- 👤 Para el dueño: el importador de agenda lleva 4 días frenado por el control de ortografía de los textos de redes. Conviene que `check-ortografia.mjs` no frene por /redes/p/textos (o que redes sume sus palabras antes de publicar).


## Guardián (2026-12-07) — lunes (nube)
- Reporte del robot: `latest.json` sigue siendo del 05/12 (no subió uno nuevo a las 6:00); lo de los 429 no se pudo confirmar. Sin cambios en el robot.
- Causa probable de que la agenda no se actualice: el workflow `agenda-diaria` falló hoy (08:14 UTC) en "Verificar (pruebas y build)"; el check fallaba por ortografía en textos de redes (zonanorte, cerrás, probás, #planesdehoy, #lunesdenoche, #planesdistintos). Sumadas 6 palabras a `.cspell/palabras.txt` sin tocar content/social/; `npm run check` en verde. `events.json` tiene 92 vigentes pero `fetchedAt` del 04/12: confirmar mañana que el importador vuelva a correr.
- Volátiles: el más viejo es del 02/12 (5 días); nada que re-verificar. Fotos: 28/267 lugares sin foto propia (van con referencia).
- `qa:visual` y `seguridad --prod` no corridos (sin red/Chromium en la sesión).
- 👤 Para el dueño: el ortografía del check frena el importador cada vez que redes suma palabras nuevas; conviene que redes agregue sus hashtags a `.cspell/palabras.txt`, o que el check excluya `content/social/`.


## Guardián (2026-12-06) — domingo (nube)
- Reporte del robot (05/12): 672 páginas, 536 "problemas": 368 páginas, 2 links y 164 imágenes con status 429 (Cloudflare frenó al robot por pedir muy rápido; no son páginas rotas) + 1 título largo (prez-jazz-club, ya arreglado ayer). Arreglo: `scripts/guardian.mjs` ahora reintenta los 429 con espera y baja la concurrencia de 6/8 a 3. Se confirma mañana con el reporte de las 6:00.
- Fuentes: xulsolar ya reemplazada ayer; Virasoro no se repite en el reporte nuevo que haya (mirar mañana).
- Volátiles: el más viejo es del 02/12 (4 días); nada que re-verificar.
- Domingo (fotos repetidas o sin crédito): `src/photos` en verde.
- `npm run check` en verde; sumadas 6 palabras de redes a `.cspell/palabras.txt` (arrancás, escapás, hashtags pegados) sin tocar content/social/. `qa:visual` no corrido (sin Chromium en la sesión).
- 👤 Para el dueño: si los 429 siguen aunque el robot espere, revisar la regla de rate limiting de Cloudflare para el User-Agent del guardián.

## Guardián (2026-12-05) — sábado (nube)
- Reporte del robot (04/12): 634 páginas, 2 problemas. Arreglado: el título de /lugares/prez-jazz-club medía 74 caracteres porque el "&" se escapa como `&amp;` en el HTML; `seoTitle` ahora cuenta el "&" como 5 (con test) y ese título quedó en 56.
- Fuente caída: museo-xul-solar (PDF de prensa 404) → reemplazada por la home oficial xulsolar.org.ar (responde 200). Virasoro Bar no respondió (timeout): se mira solo si se repite.
- Lugares volátiles: ninguno pasa de 25 días (los más viejos son del 02/12). Nada que re-verificar.
- `npm run check` fallaba por ortografía en los textos de redes (hashtags y usuarios como #cafes, #standup, @cafesdebuenosaires, "animás"): sumadas a `.cspell/palabras.txt` sin tocar content/social/. Después, check en verde.
- Control del sábado (capturas del celular): no se pudo; `qa:visual` no corre en esta sesión (Chromium de Playwright no instalado y sin descarga). Queda para la próxima.

## Guardián (2026-12-04) — viernes (nube)
- Reporte del robot (03/12): 370 páginas, 0 problemas de página, 0 links rotos, 0 imágenes rotas, 0 fuentes caídas, 0 lentas. Nada para arreglar.
- Lugares volátiles: los 158 con fecha `verified` son del 02 o 03/12; ninguno llega a 25 días, no hay nada que re-verificar todavía.
- Control del viernes (fotos y mapa): 206 lugares, 206 con coordenadas (0 sin mapa); 104 siguen sin foto (se suman solo con Wikimedia Commons con licencia libre).
- `npm run check` en verde (JS 130,7 kB de 150). No corrí `qa:visual` (sin navegador de pruebas verificado en esta sesión).

## Guardián (2026-12-03) — segunda pasada (jueves, nube)
- Reporte del robot (03:49 UTC): 67 títulos largos, 0 links rotos, 0 imágenes rotas, 0 fuentes caídas, 0 lentas. Los 67 títulos ya están corregidos en el código (commit 67113ee, salió después del robot): el build local tiene 0 títulos de más de 70 caracteres en las 363 páginas. Se van a ver resueltos cuando se despliegue y corra el robot de mañana; no hizo falta tocar nada.
- Control del jueves OK: llms.txt (98 enlaces) y llms-full.txt incluyen las 19 guías, cada una con su .md; /api al día (19 guías, 75 lugares, 47 planes, 165 actividades de agenda); sin "app" en llms.
- `npm run check` en verde (tamaño JS 123,8 kB de 150).
- Pendiente: confirmar mañana que el reporte baja de 67 a 0 problemas de título.

## Guardián (2026-12-03) — primera pasada (Claude, sesión local)
- El robot recorrió 316 páginas en 54 s: 67 títulos de más de 70 caracteres, 15 páginas que decían "app" y una fuente que no respondió (Turismo BA, bares notables; puede ser pasajero).
- Arreglado: los planes decían "la app no verifica…" → "Che, hagamos no verifica…" (14 textos), y un test nuevo lo impide (src/content/content.test.ts). La guía nightlife decía "ride-hailing apps" → "services".
- Arreglado: el robot ya no cuenta como link roto la protección de emails de Cloudflare (/cdn-cgi/).
- Pendiente para el próximo turno: acortar los títulos largos en el generador (lugares, barrios, agenda y blog).
