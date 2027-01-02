# Bitácora del guardián de UX/UI

Lo último arriba. Cada entrada: "Guardián UX (fecha) · superficie", puntaje /20 (impeccable audit), qué se arregló,
qué quedó y líneas "👤 Para el dueño:" si algo lo necesita. Rol: `.claude/agents/guardian-ux.md`. Sistema: `docs/UX_UI.md`.

## Guardián UX (02/01/2027) · las dos tareas de una persona real

- Producción: sin cambios. Local: `build` ok, `qa:flujos` 22 de 22; `qa:visual` solo errores de consola 429 (servicio externo, no del sitio). Sin cambios de código hoy, no se corrió `check`.
- **como-llegar (ok, 0 toques, meta 2, 0 pantallas):** entrar a /lugares/malba → en la primera vista se ven "Todos los días", "Mandar al grupo" y "Cómo llegar". La traba del 26/12 ya no aparece.
- **bar-abierto-ahora (con trabas, 4 toques, meta 5, 0 pantallas):** Inicio → tocar "Lugares" → "Salir de noche" (182 lugares) → "Abierto ahora" → 0 lugares (son las 7 de la mañana) → "Filtros" para elegir barrio. Traba: el vacío dice solo "0 lugares con esos filtros" sin explicar que es por el horario. Un pedido ya anotado antes: al elegir San Telmo desde Filtros de Salir de noche no pasa nada raro hoy, pero no se verificó el 25/12.
- Arreglos: ninguno hoy. 👤 Para el dueño: proponemos que el vacío de "Abierto ahora" diga "Ahora no hay nada abierto: probá más tarde o sacá Abierto ahora".

## Guardián UX (01/01/2027) · las dos tareas de una persona real

- Producción (6:00): `visual.json` y `flujos.json` sin problemas. Local: `build` ok, `qa:flujos` 22 de 22. `qa:visual` marcó 4 errores de consola 429 (servicio externo que limita pedidos, no del sitio); sin cambios de código hoy, no se corrió `check`. El arreglo descartado del 31/12 (foto repetida en portada, falta liberar ~30 bytes de JS) sigue pendiente.
- **Tarea 1 · finde con un nene de 6 años y mandárselo a la pareja (meta 5): ok, 4 toques, 2 pantallas bajadas.** Pasos: "Ideas" → bajar ×2 → "En familia" → "6 años o más" → "Boom Play" → ficha con "Mandar al grupo" y "Cómo llegar". Traba: desde la portada no hay puerta a chicos (antes: 2 toques y 5 pantallas, con trabas el 24/12); se llega bien por Ideas. Respuestas de cada toque entre 57 y 95 ms.
- **Tarea 2 · salida para dos (meta 5): ok, 1 toque, 0 pantallas.** Pasos: "Armá tu salida" (ahora en el menú de arriba) → plan de 3 paradas rotuladas «Antes / El plan / Después», con "Mandar al grupo" y "Guardar en Mi lista". Queda una duda: hoy las tres paradas son comer/beber más un show; el rótulo "El plan" ya dice cuál es. 112 ms. Antes: ok, 2 toques.
- No se probó oscuro ni lento hoy. Sin arreglos.
- 👤 Para el dueño: propuesta (cambia la portada): un acceso a «Con chicos» visible arriba en la portada, sin bajar 5 pantallas.

## Guardián UX (31/12/2026) · las dos tareas de una persona real

- Producción (6:00): `visual.json` sin problemas; `flujos.json` con 1 falla real: «foto repetida en la misma pantalla» en `/` (`sala-la-rural-01.webp`). Causa: "Boom Play" salía en «Los 3 de hoy» y otra vez en «Últimos días». **Arreglo probado y descartado:** «Últimos días» sin lo que ya está en «Los 3 de hoy» (`HomePage.tsx`, una línea; con él `qa:flujos` daba 22 de 22), pero el JS inicial queda en 150.013–150.027 kB y `npm run check` frena (hoy está en 150.000 kB justos). Probé 5 variantes más cortas, ninguna entra. Queda para quien libere unos 30 bytes de JS (por ejemplo achicando `datosPortada.ts`). Mientras tanto `qa:flujos` falla en la portada cuando un plan de «Los 3 de hoy» también cierra pronto.
- **Tarea 1 · quien organiza algo quiere publicarlo (meta 4): con trabas, 1 toque pero 7 pantallas bajadas.** Pasos: portada → bajar ×7 hasta el pie → "Publicá tu evento gratis" → primer paso del formulario («Empezar»). Traba: en la portada y en el menú de arriba no hay ninguna puerta; solo está en el pie del sitio (y al final de la agenda). Antes: primera vez que se hace.
- **Tarea 2 · algo gratis hoy en Palermo (meta 5): con trabas, 4 toques.** Pasos: "Agenda" → "Solo gratis" → "Filtros" → "Toda la ciudad" (desplegable). Traba: Palermo y casi todas las zonas salen en gris con "· 0" sin decir por qué; se ve la alternativa (Recoleta · 1, Norte · 1). Misma traba que el 24/12 (hoy no hay gratis en Palermo). Sin cambios: el aviso ya existe fuera del desplegable.
- No se probó oscuro ni lento hoy.
- 👤 Para el dueño: el tope de 150 kB de JS está al límite exacto y frena un arreglo de una línea; ¿subirlo 1 kB o que el robot achique más los datos de la portada? Propuesta (cambia la portada o el menú): sumar un enlace «Publicá tu evento» visible arriba (menú o bloque de la portada), no solo en el pie.

## Guardián UX (30/12/2026) · las dos tareas de una persona real

- Producción (6:00): `visual.json` y `flujos.json` sin problemas. Local: `build` y `qa:flujos` 22 de 22 en verde. Sin cambios de código hoy: no se corrió `check` ni `qa:visual`.
- **Tarea 1 · turista que solo lee inglés: encontrar qué hacer esta semana (meta 3): ok, 3 toques, 0 pantallas bajadas.** Pasos: "What’s on" → "Live music" → "Bruno Castiglioni" → ficha con día, hora y lugar. La lista avisa que los títulos y la ficha están en español; la ficha trae "EN, read in English" arriba. Sin trabas; probada en claro (oscuro y lento quedan para otro día).
- **Tarea 2 · empezar un juego con amigos (meta 4): con trabas, 6 toques, 0 pantallas bajadas.** Pasos: "Juegos" → "FAMOSO POR BARRIO" → "ARMAR LA PARTIDA" → "Seguir" → "Entendido, empezamos" → "Empezar ronda" → primera pregunta. Traba: tras elegir equipos hay dos pantallas de explicación seguidas («Antes de empezar» y «Ronda 1 de 6») con un botón cada una. Cada toque respondió en menos de 110 ms.
- Sin arreglos hoy: la traba cambia el flujo del juego y lo decide el dueño.
- 👤 Para el dueño: propuesta (cambia el flujo del juego): juntar «Antes de empezar» y la explicación de la ronda 1 en una sola pantalla, para llegar a la primera pregunta en 5 toques o menos.

## Guardián UX (29/12/2026) · M-2912: el feriado en /agenda/este-finde

El 1/1 es viernes feriado y la página decía solo «2 y 3 de enero»; el feriado estaba en la FAQ del pie. Ahora, bajo el
título hay un botón («El viernes 1 es feriado (Año Nuevo): planes de ese día →») que sale del calendario oficial; sin
feriado pegado al finde no aparece. El rango de fechas no cambia. A la vista a 375×667 en claro y oscuro. Un feriado que
cae en sábado (sin finde largo) no suma botón: el día ya está en la página.

## Guardián UX (29/12/2026) · las dos tareas de una persona real

- Producción (6:00): `visual.json` y `flujos.json` sin problemas. Local: `build`, `check` y `qa:flujos` (22 de 22) en verde. `qa:visual`: solo errores 429 de consola (servidor externo de mapas/fotos que limita pedidos desde la nube; 5 y luego 3 vistas, distintas cada vez), sin desbordes ni contraste.
- **Tarea 1 · ver en el mapa qué hay en Recoleta y abrir un lugar (meta 5): con trabas, 7 toques, 2 pantallas bajadas.** Pasos: "Lugares" → "Mapa" → "Filtros" → escribir "Recoleta" en "Buscar en el mapa" → "Ver" → bajar 2 → "Museo Xul Solar" (mini-ficha) → "Ver el lugar" (ficha). Trabas: el barrio es un desplegable dentro de Filtros, no se ve a primera vista y obliga a escribir; los puntos del mapa no se distinguen entre sí (solo números de grupos) y llegar a una ficha pide bajar a la lista; tocar un punto abre una mini-ficha y falta un toque más. Probado en oscuro. No se arregló hoy (cambia cómo funciona el mapa).
- **Tarea 2 · filtrar la agenda y volver sin perder los filtros (meta 8): con trabas, 3 toques hechos.** Pasos: "Solo gratis" → "Música en vivo" → atrás: vuelve a `/agenda?cuando=hoy&gratis=1`. Traba real: al tocar una categoría (Teatro) con "Solo gratis" puesto, el filtro se perdía en silencio y aparecían planes pagos.
- **Arreglo (1):** las pestañas de categoría, "Todas" y los "Ver todo" de cada sección de la agenda conservan "Solo gratis" (si la categoría tiene planes gratis hoy). Test: recorrido nuevo `categoria-conserva-gratis` en `qa-flujos.mjs`.
- 👤 Para el dueño: propuesta (cambia cómo se ve el mapa): dar nombre visible al tocar un punto y mostrar "Barrio" como botones arriba del mapa, no dentro de Filtros.

## Guardián UX (28/12/2026) · M-2812: /agenda/hoy en una fecha especial

Encargo del orquestador (sin las dos tareas del día). Quien llegaba a `/agenda/hoy` el 31/12 o el 1/1 tenía la página de la fecha
solo como una ficha más en la fila de fechas. Ahora, si hoy es una fecha especial, hay un botón arriba de todo ("Hoy es 31 de
diciembre: qué abre, fuegos y cómo volver →"), visible a 375×667 en claro y oscuro. `/hoy` usa otro componente: no se tocó.

## Guardián UX (28/12/2026) · las dos tareas de una persona real

- Producción (6:00): `visual.json` y `flujos.json` sin problemas. Local: `build` y `qa:flujos` 21 de 21 en verde. Sin cambios de código hoy: no se corrió `check` ni `qa:visual`.
- **Tarea 1 · guardar dos planes y volver a encontrarlos en Mi lista (meta 6): con trabas, 6 toques, 3 pantallas bajadas.** Pasos: "Todo lo de hoy" → "Visita Cementerio de la Recoleta" → bajar → "Agregar a mi lista" → volver → "Feria de libros del Parque Rivadavia" → bajar 2 → "Agregar a mi lista" → "Mi lista" (panel con los dos planes). Traba repetida de ayer: las tarjetas de /agenda/hoy no tienen botón de agregar; hay que abrir cada plan y bajar.
- **Tarea 2 · escapada para ir y volver en el día (meta 4): ok, 3 toques, 0 pantallas.** Pasos: "Escapadas" → "Para el día" (34) → "San Isidro y su casco histórico" → ficha con "en auto" a la vista. Sin trabas.
- Sin arreglos hoy: la traba de la tarea 1 cambia las tarjetas de la agenda y está propuesta al dueño desde ayer.
- 👤 Para el dueño: sigue pendiente la propuesta de sumar un botón "+" de Mi lista en cada tarjeta de la agenda.

## Guardián UX (27/12/2026) · mejora M-2712: /agenda/ano-nuevo

- Qué pasaba: 10 vistas en 28 días contra 66 de fin de año; el 1/1 no tenía «qué abre» ni accesos bajo el título.
- Arreglo: dos accesos (Qué abre el 1 de enero, Planes del 1 de enero) a la vista a 375×667 en claro y oscuro, y bloque con 4 datos leídos hoy en la fuente (Subte, MALBA, Bellas Artes, Teatro Colón). Sin tercer acceso: no hay dato confirmado. Fin de año ya enlazaba a Año Nuevo («Otras fechas que vienen»).
- Controles: tests de `src/events` y `src/components`, typecheck y `size` en verde. `check` y `qa:flujos` quedan para el orquestador.

## Guardián UX (27/12/2026) · las dos tareas de una persona real

- Producción (6:00): `visual.json` sin problemas y `flujos.json` sin fallas. Local: `build` y `qa:flujos` 21 de 21 en verde. Sin cambios de código hoy: no se corrió `check` ni `qa:visual`.
- **Tarea 1 · buscar "qué hago el domingo si llueve" y abrir un plan bajo techo (meta 4): ok, 3 toques, 0 pantallas.** Pasos: tocar "Buscar en el sitio" → escribir "qué hago el domingo si llueve" (el sitio entiende "Domingo" y "Bajo techo" como filtros, 885 resultados) → tocar "#BRAZIL: un viaje musical por Brasil" (Bebop Club, dom 27 dic 13 h, con "Mandar al grupo" y "Cómo llegar" a la vista). Celular claro. Sin trabas.
- **Tarea 2 · guardar dos planes y volver a encontrarlos en Mi lista (meta 6): con trabas, 6 toques, 2 pantallas bajadas.** Pasos: "Todo lo de hoy" → "Visita Cementerio de la Recoleta" → bajar una vez → "Agregar a mi lista" → volver → "Feria de libros del Parque Rivadavia" → bajar → "Agregar a mi lista" → "Mi lista" (panel con los dos planes). Traba: las tarjetas de /agenda/hoy no tienen botón de agregar; hay que abrir cada plan y bajar una pantalla para encontrarlo.
- Sin arreglos hoy: lo de la tarea 2 cambia las tarjetas de la agenda (decisión de diseño). No se repitieron en oscuro/lento.
- 👤 Para el dueño: proponemos sumar un botón "+" de Mi lista en cada tarjeta de la agenda (hoy hay que abrir el plan y bajar).

## Sesión con el dueño (27/12/2026) · hoy, este finde, fichas y lugares

- Fichas de lugares: la página quedaba trabada 2,2 s al abrir (se limpiaba el nombre de la sala cientos de veces). Ahora la tarea más
  larga dura 0,2 s en local y la barra fija aparece a 1 s. Test: 2.000 salas en menos de 1,5 s (`lugarDeSala.test.ts`).
- `/agenda/hoy` y `/agenda/este-finde`: planes primero, elegidos con foto, plan B por lluvia o calor. "Avisanos" en cada ficha.
- Quedó sin tocar la portada y "Armá tu salida": se miden primero (07/01).

## Guardián UX (26/12/2026, mediodía) · mejora M-2612: /agenda/fin-de-ano

- Qué pasaba: qué abre y qué cierra, cómo volver y fuegos artificiales estaban solo al final (unas 8.000 px abajo en 375).
- Arreglo: tres accesos (chips) bajo el título, a la vista en la primera pantalla a 375×667 en claro y oscuro; un toque baja a la respuesta. Salen de los datos con fuente de `queAbre31.ts`: una fecha sin datos no muestra nada. Sin texto nuevo de contenido.
- Controles: `ResumenLanding.test.tsx` (cada acceso apunta a una respuesta existente), `check` y `qa:flujos` 21 de 21 en verde sobre `origin/main` + este cambio (en copia aparte: el árbol compartido tenía `escapadas.ts` a medio editar por otra sesión).
- Meta: rebote ≤ 15 % del 27/12 al 01/01 con 60 sesiones o más (antes 26 % en 27).

## Guardián UX (26/12/2026) · las dos tareas de una persona real

- Producción (6:00): `visual.json` y `flujos.json` sin fallas. Local: `build` y `qa:flujos` 21 de 21 en verde. `qa:visual` repite el 429 de un recurso externo (/, /lugares, /lugares?tipo=comer; límite de la nube, no del sitio). Sin cambios de código hoy: no se corrió `check`.
- **Tarea 1 · cómo llegar y a qué hora desde un plan por WhatsApp (meta 2 toques): con trabas, 0 toques y 1 pantalla bajada.** Pasos: abrir /lugares/malba → bajar una vez → "Horario CERRADO AHORA" y botón "Cómo llegar" (se abre en otra pestaña). Traba: en la primera pantalla de la ficha no se ve ni el horario ni "Cómo llegar"; hay que bajar. Celular claro.
- **Tarea 2 · buscar "teatro colom" (mal escrito) y llegar a su ficha (meta 3): ok, 3 toques, 0 pantallas.** Pasos: tocar "Buscar en el sitio" → escribir "teatro colom" (el sitio corrige solo: "Mostramos resultados de 'teatro Colón'", 3 resultados) → tocar "Teatro Colón" → /lugares/teatro-colon. Sin trabas (la captura salió con "Cargando…" por un instante, 88 ms).
- Sin arreglos hoy: lo de la tarea 1 cambia el orden de la ficha (mejor decidirlo).
- 👤 Para el dueño: proponemos mostrar "Cómo llegar" y el horario en la primera pantalla de la ficha en el celular (hoy hay que bajar una vez).

## Guardián UX (25/12/2026) · las dos tareas de una persona real

- Producción (6:00): `visual.json` y `flujos.json` sin fallas. Local: `build` y `qa:flujos` 21 de 21 en verde. No se corrió `qa:visual` ni `check`: sin cambios de código hoy.
- **Tarea 1 · cena y show para dos (meta 5): ok, 2 toques, 1 pantalla bajada.** Pasos: portada → tocar "Ideas" → tocar "Armá tu salida" (hoy a la noche, en pareja, 3 opciones) → bajar: paradas Sifón Sodería, A las Brasas y El Imperio de la Pizza, con "Mandar al grupo". Trabas menores: "Armá tu salida" no está a la vista en la portada (6 bajadas sin verlo) y se llega por Ideas; las paradas no dicen cuál es el show y cuál la comida. Mirada en celular claro.
- **Tarea 2 · bar abierto cerca de San Telmo (meta 5): lograda con trabas, 5 toques y 2 pantallas.** Pasos: "Lugares" → "Salir de noche" → "Filtros" → "San Telmo" (lleva a /barrios/san-telmo) → bajar ×2 → subir un poco → "Bar El Federal" (ficha). Trabas: (a) en Comer y beber, San Telmo está dentro del desplegable "Todos los barrios" y no se ve; (b) en Salir de noche el chip del barrio saca de /lugares y se pierde el filtro; (c) en la página del barrio no hay "Abierto ahora" y los bares se mezclan con parque y museos; el botón "Abierto ahora" quedó sin usar. Mirada en celular oscuro (5 toques también).
- Sin arreglos hoy: lo de la tarea 2 cambia cómo funcionan los filtros (mejor decidirlo antes). Nota del helper: `ux-tarea.mjs` no elige en desplegables (`select`).
- 👤 Para el dueño: proponemos que el barrio del filtro de Lugares no saque de la lista (que sume el barrio y conserve "Salir de noche" y "Abierto ahora"), y poner "Armá tu salida" a la vista en la portada.

## Guardián UX (24/12/2026) · las dos tareas de una persona real

- Producción (6:00): `visual.json` y `flujos.json` sin fallas. Local: `npm run check` en verde, `qa:flujos` 21 de 21 (suma `agenda-gratis-sin-planes`). `qa:visual` no corre en esta nube hoy (`Target.createTarget: Not supported` al abrir página), no es del sitio; sin Lighthouse.
- **Tarea 1 · gratis hoy en Palermo (meta 5 toques): con trabas, 3 toques y 1 pantalla.** Pasos: tocar "Todo lo de hoy" (/agenda/hoy) → bajar → tocar "Solo gratis" (4 planes) → tocar "Filtros" → la zona es un desplegable donde "Palermo · 0" sale deshabilitado. Hoy Palermo no tiene gratis (la meta admite aviso claro con alternativas). Traba: con Palermo elegido, el interruptor "Gratis 0" quedaba apagado sin decir por qué. **Arreglado:** aviso "Con estos filtros no hay planes gratis. Tocá "Limpiar filtros"…" (`results-nota` en `AgendaPage.tsx`) + recorrido nuevo en `qa-flujos.mjs`. Mirado en celular oscuro.
- **Tarea 2 · finde con un nene de 6 años y mandarlo (meta 5): con trabas, 2 toques pero 5 pantallas bajadas.** Pasos: portada → bajar ×5 → "Con chicos" (/familia) → "6 años o más" (/familia/6-o-mas): fichas con "WhatsApp: mandar…" a la vista. Trabas: "Con chicos" recién aparece tras 5 bajadas en la portada; en la lista por edad salen primero planes caseros (pizza, carpa) y lo de la agenda para chicos queda al final (otra bajada); "En familia" en Ideas devuelve solo planes caseros, sin finde. El helper `ux-tarea.mjs` no lista las opciones de ¿Quiénes van? (radios), usé un guion propio.
- Quedó: subir "Con chicos" en la portada y mostrar planes del finde en /familia (cambia mucho cómo se ve).
- 👤 Para el dueño: proponemos poner "Con chicos" arriba en la portada y, en /familia, un bloque "Este finde para chicos" antes de los planes caseros.

## Guardián UX (22/12/2026) · agenda y sus filtros + accesibilidad (martes)

Puntaje 18/20: accesibilidad 4, rendimiento 3, tema claro/oscuro 4, adaptación 4, integridad 3.

- Producción (6:00): `visual.json` (28 páginas) y `flujos.json` sin fallas. Local: `build` y `qa:flujos` (17 de 17) en verde; `src/test/a11y.test.tsx` 14 de 14. `qa:visual` local repite el 429 de un recurso externo (/, /lugares, /lugares?tipo=comer; no sale en producción, es el límite de la nube).
- Mirado en celular oscuro (375): título con conteos, chips Hoy/Mañana/Este finde con cantidad, fechas especiales, categorías, Filtros + Gratis (17), destacado y "Empieza pronto". Sin textos cortados ni encimados; la barra inferior tapa algo solo en la captura de página entera. Compu y modo claro no se miraron al detalle.
- Sin arreglos hoy (mejor menos y bien); sin cambios de código, no se corrió `npm run check`. Lighthouse no se midió desde la nube.

## Guardián UX (21/12/2026) · portada (lunes)

Puntaje 18/20: accesibilidad 4, rendimiento 3, tema claro/oscuro 4, adaptación 4, integridad 3.

- Producción (6:00): `visual.json` y `flujos.json` sin fallas. Local: `npm ci`, `build` y `qa:flujos` (17 de 17) en verde. `qa:visual` local repite el 429 de un recurso externo (8 vistas: /, /lugares, /lugares?tipo=comer, /arma-tu-salida); no sale en producción, es el límite de la nube.
- Mirado de cerca en celular oscuro (375×812) y compu clara: titular y contadores a la vista, "Los 3 de hoy" con foto, Armá tu salida con las 4 opciones de "¿Con quién salís?" sin scrollear mucho, chips de "Esta semana" con scroll lateral. Sin textos cortados ni encimados; contadores con buen contraste. La barra inferior tapa un poco de texto solo en la captura.
- Velocidad (Lighthouse): no se pudo medir desde la nube hoy; queda pendiente mirar el último CI.
- Sin arreglos hoy (mejor menos y bien); sin cambios de código, no se corrió `npm run check`.

## Guardián UX (20/12/2026) · blog, páginas en inglés y 404 (domingo)

Puntaje 18/20: accesibilidad 4, rendimiento 3, tema claro/oscuro 4, adaptación 4, integridad 3.

- Producción (6:00): `visual.json` y `flujos.json` sin fallas. Local: `npm ci`, `build` y `qa:flujos` (17 de 17) en verde. `qa:visual` local repite el 429 de un recurso externo en /, /lugares, /lugares?tipo=comer y /arma-tu-salida (no sale en producción; mismo artefacto de la nube que ayer).
- Mirado en celular oscuro: /blog (21 guías, chips Todas/Gratis/En pareja, tarjetas parejas con foto), /en y una guía en inglés ("3 days in Buenos Aires"). Estructura ordenada y sin desbordes visibles; las capturas de página entera salen muy reducidas (375×5779 a 375×12139), así que no se vio texto fino ni claro/compu al detalle.
- La 404 no tiene captura en `qa-capturas/`: no se pudo mirar hoy. Pendiente: sumarla a `qa-visual.mjs`.
- Sin arreglos hoy (mejor menos y bien); no se corrió `npm run check` porque no hubo cambios de código.

## Guardián UX (19/12/2026) · fotos repetidas en guías del blog

- Causa: el mismo plan aparecía en dos bloques de la guía "con chicos" y `useCardImage` lo memorizaba por `mission.id`, así que repetía foto. Antes: 4 repetidas en esa guía y 1 en `que-hacer-en-buenos-aires-de-noche`; después: 0 en todas las guías.
- Arreglo: `MissionCard` pide la foto con `idPrefix + id` (`src/components/MissionCard.tsx`). Test `src/blog/fotosSinRepetir.test.tsx` (todas las guías) y la guía sumada a `fotos-sin-repetir` en `scripts/qa-flujos.mjs`.

## Guardián UX (19/12/2026) · fichas de actividad y de plan, búsqueda del sitio (sábado)

Puntaje 18/20: accesibilidad 4, rendimiento 3, tema claro/oscuro 4, adaptación 4, integridad 3.

- Producción (6:00): `visual.json` y `flujos.json` sin fallas. Local: `npm ci`, `build` y `qa:flujos` (17 de 17) en verde. `qa:visual` local repite los errores de consola "429 Too Many Requests" en vistas distintas (/lugares, /lugares?tipo=comer, /, /arma-tu-salida), que no salen en producción: límite de un recurso externo desde la nube, no un bug del sitio.
- Mirado en celular oscuro: ficha de actividad (Geese: foto ilustrativa rotulada, chips, fecha, Mandar al grupo → Cómo llegar, preguntas frecuentes y fuente) y búsqueda "tango" (68 resultados, filtros de barrio y tipo con activo claro, secciones Lugares/Guías/Agenda con "Ver los 31 lugares"). Sin textos cortados. La barra inferior encimada es artefacto de la captura de página entera.
- Sin arreglos hoy: nada visible lo justifica (mejor menos y bien). No se corrió `npm run check` porque no hubo cambios de código. No se vio compu ni claro al detalle.
- Pendiente: identificar qué recurso externo da el 429 si aparece en `qa:visual` de CI.

## Guardián UX (18/12/2026) · Armá tu salida, Planes, test y Guardadas (viernes)

Puntaje 18/20: accesibilidad 4, rendimiento 3, tema claro/oscuro 4, adaptación 4, integridad 3.

- Producción (6:00): `visual.json` y `flujos.json` sin fallas. Local: `npm ci`, `build`, `qa:visual` (120 vistas, sin problemas) y `qa:flujos` (16 de 16) en verde.
- Mirado en celular oscuro: /arma-tu-salida (chips Cuándo/Con quién/Por dónde con estado activo claro, "Solo planes gratis", 3 salidas con "Primero/Después" y WhatsApp), /guardadas (Mi lista vacía: explica por qué, "Armá tu salida" e ideas como salida; borrar datos a la vista) y el test "¿Qué plan va con vos?" (progreso 1 de 4, opciones grandes, los 8 planes debajo como contenido). Sin textos cortados. La barra inferior encimada es artefacto de la captura de página entera.
- Sin arreglos hoy: nada visible lo justifica (mejor menos y bien); no se corrió `npm run check` porque no hubo cambios de código. No se vio compu ni claro al detalle.

## Guardián UX (17/12/2026) · escapadas y mapa (jueves)

Puntaje 18/20: accesibilidad 4, rendimiento 3, tema claro/oscuro 4, adaptación 4, integridad 3.

- Producción (reportes de las 6:00): `visual.json` sin problemas y `flujos.json` 16 de 16 en verde. Local: `build`, `qa:flujos` (16 recorridos) en verde.
- `qa:visual` local (120 vistas) marcó 3 a 5 errores de consola "429 Too Many Requests" distintos en cada corrida (/, /lugares, /lugares?tipo=comer). No se reproducen al abrir las páginas a mano y no salen en producción: es un límite de pedidos de un recurso externo desde el entorno de la nube, no un bug del sitio. Sin cambios.
- Mirado en celular oscuro: /escapadas (pestañas En auto/En avión, filtros, tarjetas con "X minutos en auto" sobre la foto, foto de referencia rotulada, Mi lista y compartir) y /mapa (clusters, Filtros/Gratis/Lugares, Pantalla completa, "Cerca mío", lista debajo con barrio y tipo). Todo claro, sin textos cortados. La barra inferior encimada en las capturas de página entera es un artefacto de la captura, no del sitio.
- Sin arreglos hoy: nada visible que justifique un cambio (mejor menos y bien). No se vio compu ni claro al detalle.
- Pendiente: si el 429 aparece también en `qa:visual` de CI, identificar qué recurso externo lo causa.

## Guardián UX (16/12/2026) · lugares, barrios y ficha (miércoles)

Puntaje 17/20: accesibilidad 4, rendimiento 3, tema claro/oscuro 4, adaptación 3, integridad 3.

- **Arreglo:** 2 recorridos de `qa-flujos` fallaban (también en el reporte de producción de las 6:00) porque seguían buscando "Mandar a votar" y "Armar la salida", que el dueño sacó el 16/12 (Mi lista sin votación). No era un bug del sitio: se actualizaron `mi-salida` (WhatsApp de la lista con links, sin votar) y `hoy-y-salida-armada` (portada: "Mandarla por WhatsApp"). 16 de 16 en verde.
- Local: `npm ci`, `build`, `qa:visual` (120 vistas, sin problemas), `qa:flujos` y `npm run check` en verde.
- Mirado en celular oscuro: /lugares, /lugares/malba y /barrios/palermo. Fotos de referencia en todas las tarjetas, "Mi lista" y barrio/GRATIS a la vista, sin textos cortados. Las capturas de página entera salen muy chicas: no se vio compu ni claro al detalle.

## Guardián UX (15/12/2026) · control del orquestador: fechas especiales (/agenda/nochebuena)

- **Redundancia confirmada:** "Mandar al grupo" (pedido y aprobado por el dueño, DECISIONS 09/12 #18 y 11/12) y "Mandar por WhatsApp" (de `ShareGuide`) mandaban a WhatsApp. Se queda "Mandar al grupo" (no se saca); el otro WhatsApp se esconde por CSS solo cuando "Mandar al grupo" está (si no hay planes o la fecha pasó, vuelve). Los eventos de GA4 no cambian: `share` con `data-ev-label="whatsapp"` en "Mandar al grupo" y `share` del menú Compartir.
- **Fila compacta:** `.acciones-fila` (flex, 44 px de alto) junta Mandar al grupo + mapa + Compartir; antes eran 4 botones apilados de anchos distintos.
- **Scroll automático (bug):** la página abría bajada porque el efecto de la tira de días usaba `scrollIntoView({block:'nearest'})`, que también baja la página. Ahora mueve solo la tira de costado (`scrollLeft`).
- Tests: `ResumenLanding.test.tsx` (clase `share-grupo`) y recorrido nuevo `fecha-especial-acciones` en `scripts/qa-flujos.mjs` (scrollY<40, ≤3 botones, un solo WhatsApp a la vista). Puntaje de la superficie no reevaluado (control puntual).
- Pendiente: mirar la captura en celular claro/oscuro con `qa:visual` (no corrió acá).

## Guardián UX (15/12/2026) · agenda y filtros (martes)

Puntaje 17/20: accesibilidad 4, rendimiento 3, tema claro/oscuro 4, adaptación 3, integridad 3.

- Local: `npm ci`, `build`, `qa:flujos` (15 recorridos) y `src/test/a11y.test.tsx` (14 tests) en verde. `qa:visual`: solo avisos 429 del pedido de clima externo (open-meteo) desde la nube. `visual.json` y `flujos.json` de producción sin problemas. No se corrió `npm run check` (sin cambios de código).
- Mirado en celular oscuro: /agenda (título, chips de fechas especiales, selector de días con HOY activo, pestañas de categoría, Filtros y Gratis con contador, "Empieza pronto", carruseles). Sin textos cortados ni encimados; la barra inferior sobre el contenido es artefacto de captura. No se probó a mano el teclado de punta a punta ni la compu al detalle. Sin arreglos hoy.

## Guardián UX (14/12/2026) · portada (lunes)

Puntaje 17/20: accesibilidad 4, rendimiento 3, tema claro/oscuro 4, adaptación 3, integridad 3.

- Local: `npm ci`, `build`, `qa:flujos` (15 recorridos) en verde. `qa:visual`: solo avisos 429 del pedido de clima externo (open-meteo) desde la nube. `visual.json` y `flujos.json` de producción sin problemas. No se corrió `npm run check` ni Lighthouse (sin cambios de código).
- Mirado en celular oscuro: título, 3 contadores, "¿Con quién salís?" con 4 opciones táctiles, chips de la semana. Se entiende en 3 s y se elige un plan sin scrollear. Pendiente de verificar a mano: que los contadores (48 / 215 / 724) sean enlaces. No se vio la compu al detalle. Sin arreglos hoy.

## Guardián UX (13/12/2026) · blog, páginas en inglés y 404 (domingo)

Puntaje 17/20: accesibilidad 4, rendimiento 3, tema claro/oscuro 4, adaptación 3, integridad 3.

- Local: `npm ci`, `build`, `qa:visual` (120 vistas, sin avisos) y `qa:flujos` (15 recorridos) en verde. `visual.json` y `flujos.json` de producción sin problemas.
- Mirado en celular oscuro: /blog (filtros con contador, tarjetas parejas con foto y acciones) y /en (título, guías, barra inferior en inglés). Sin textos cortados ni encimados; la barra inferior sobre el contenido es artefacto de captura de página entera. No se vio la 404 en capturas (no está en las vistas de qa:visual) ni la compu al detalle. Sin arreglos hoy: nada visible lo justificaba.

## Guardián UX (12/12/2026) · fichas de actividad y de plan, búsqueda (sábado)

Puntaje 17/20: accesibilidad 4, rendimiento 3, tema claro/oscuro 4, adaptación 3, integridad 3.

- Local: `npm ci`, `build`, `qa:flujos` (14 recorridos) y `npm run check` en verde. `qa:visual`: solo 5 avisos 429 del pedido de clima externo (open-meteo) desde la nube. `visual.json` y `flujos.json` de producción sin problemas.
- Mirado en celular oscuro: /agenda/ano-nuevo (acciones, carruseles por categoría, preguntas frecuentes) y ficha de Teatro Colón (datos clave, acciones en orden, relacionadas con foto). Sin textos cortados ni encimados. No se revisó la búsqueda del sitio con interacción ni la compu al detalle. Sin arreglos hoy: nada visible lo justificaba.

## Guardián UX (11/12/2026) · Armá tu salida, Ideas y test (viernes)

Puntaje 17/20: accesibilidad 4, rendimiento 3, tema claro/oscuro 4, adaptación 3, integridad 3.

- Local: `npm ci`, `build`, `qa:flujos` (14 recorridos) y `npm run check` en verde. `qa:visual`: solo avisos 429 del pedido de clima externo (open-meteo) desde la nube, la portada y /lugares caen al estado sin clima. `visual.json` y `flujos.json` de producción sin problemas.
- Mirado en celular oscuro: /arma-tu-salida (chips con selección clara, 3 salidas con Primero/Después, "Mandar por WhatsApp", FAQ) y /que-plan-va-con-vos (progreso 1 de 4, opciones grandes, lista de los 8 planes). Sin textos cortados ni encimados; la barra inferior sobre el contenido es artefacto de captura de página entera. No se revisó Guardadas ni la compu al detalle. Sin arreglos hoy: nada visible lo justificaba.

## Guardián UX (10/12/2026) · escapadas y mapa (jueves)

Puntaje 17/20: accesibilidad 4, rendimiento 3, tema claro/oscuro 4, adaptación 3, integridad 3.

- Local: `npm ci`, `build`, `qa:visual` (92 vistas, sin avisos) y `qa:flujos` (14 recorridos) en verde. `visual.json` (sin problemas) y `flujos.json` de producción (09/12) todo ok.
- Mirado en celular oscuro: /escapadas (resumen, filtros con contador y scroll horizontal, tarjetas con tiempo en auto sobre la foto), /escapadas/chascomus (datos clave, acciones en orden, tabla comparativa, relacionadas con "Foto ilustrativa") y /mapa (clusters, Filtros, Gratis, Lugares, "Pantalla completa", "Cerca mío", lista debajo). Sin textos cortados ni tarjetas desparejas; la barra inferior encimada es un artefacto de captura de página entera. Sin arreglos hoy: nada visible lo justificaba. No se midió la compu al detalle (capturas reducidas).

## Guardián UX (09/12/2026) · lugares, barrios, tipos y ficha (miércoles)

Puntaje 17/20: accesibilidad 4, rendimiento 3, tema claro/oscuro 4, adaptación 3, integridad 3.

- Local: `npm ci`, `build`, `qa:visual` (92 vistas, sin avisos hoy) y `qa:flujos` (14 recorridos) en verde. `flujos.json` de producción (08/12) todo ok.
- Mirado en celular oscuro: /lugares (zonas con "Ver los N", filtros, "Mostrar más"), barrio Palermo, ficha MALBA. Tarjetas parejas, todas con foto (referencia con "Foto ilustrativa"), barrio y GRATIS a la vista, estado de horario en la ficha, acciones en orden. La barra fija aparece encimada en las capturas de página entera por ser un artefacto de captura, no un bug (el recorrido `barra-fija` lo cubre).
- Las capturas salen reducidas, así que no se juzgó el detalle fino de textos ni la compu. Sin arreglos hoy: nada visible lo justificaba.
- `content/guardian/visual.json` sigue sin existir en el repo (para el guardián del sitio).
- 👤 Para el dueño: el robot de las 6:00 sigue sin dejar `visual.json`; conviene revisar ese workflow.

## Guardián UX (08/12/2026) · agenda y filtros (martes)

Puntaje 17/20: accesibilidad 4, rendimiento 3, tema claro/oscuro 4, adaptación 3, integridad 3.

- Local: `npm ci`, `build`, `qa:flujos` (14 recorridos) y `src/test/a11y.test.tsx` (13 tests) en verde. `qa:visual`: 1 aviso en 92 vistas, el 429 del pedido de clima a open-meteo desde la nube (externo, la portada cae al estado sin clima).
- Agenda mirada en celular claro y oscuro: secciones por categoría con contador, tarjetas parejas, foto de referencia con "Foto ilustrativa", barrio y cuándo a la vista, filtros con "Gratis" visible. Las capturas de página entera se vieron reducidas, así que no se pudo juzgar el detalle fino de textos. Sin arreglos hoy: nada visible lo justificaba.
- No se midieron la compu ni el teclado a mano más allá de los tests automáticos; `visual.json` sigue sin existir en el repo (ver entrada del 07/12).
- 👤 Para el dueño: el robot de las 6:00 sigue sin dejar `visual.json`; conviene revisar ese workflow.

## Guardián UX (07/12/2026) · portada (lunes)

Puntaje 18/20: accesibilidad 4, rendimiento 3, tema claro/oscuro 4, adaptación 4, integridad 3.

- Local: `npm run build`, `qa:flujos` (12 recorridos) en verde. `qa:visual`: 4 avisos, todos el mismo: el pedido de clima a
  open-meteo devolvió 429 desde el entorno de la nube (límite de pedidos externo, no un bug del sitio; la portada
  cae bien al estado sin clima).
- Portada mirada en celular claro y oscuro: se entiende en 3 s (título, tres contadores con link a agenda/mapa, "¿Con quién
  salís?" con cuatro opciones). Sin textos cortados ni tarjetas desparejas. Sin arreglos hoy: nada visible lo justificaba.
- Velocidad: no se pudo medir Lighthouse (sin CI ni red a Lighthouse CI en este entorno); queda para la próxima corrida con CI.
- `content/guardian/visual.json` no existe en el repo (el robot de las 6:00 no lo dejó); solo estaba `flujos.json`.
  Para el guardián del sitio.
- 👤 Para el dueño: el robot de las 6:00 no está dejando `visual.json`; conviene revisar ese workflow.

## Auditoría inicial (06/12/2026) · todo el sitio

Puntaje 16/20 (bueno): accesibilidad 4, rendimiento 2, tema 4, adaptación 3, integridad 3.

- Arreglado: "← Volver" y Atrás perdían filtros y scroll; Escapadas sin filtro en la dirección; agenda y lugares
  sin resultados quedaban en blanco; acciones de la ficha al final y "Cómo llegar" escondido; `--surface-muted` faltaba
  en modo oscuro; contraste AA del número del filtro activo de Escapadas; avisos con barra lateral; dato falso "la agenda
  se actualiza lunes, miércoles y viernes"; barra fija "Mandar al grupo / Cómo llegar" en el celular.
- Automatizado: `npm run qa:flujos` (8 recorridos) en CI y en el robot de producción de las 6:00.
- Quedó: velocidad de Lighthouse 65–82 en local (mirar CI; candidato `/lugares` con 260+ tarjetas en la carga
  inicial).
- 👤 Para el dueño: ¿sacamos la etiqueta chica "Planes en Buenos Aires" arriba del título de la portada?
