# ESTADO — Che, hagamos

Foto viva del proyecto. Se actualiza al final de cada tarea (protocolo de auto-memoria en `CLAUDE.md`).
Máximo ~120 líneas: reemplazar lo viejo, no apilar. Última actualización: **11/12/2026**.

## Corre solo (100% automático)

Horas de Buenos Aires (UTC−3).

| Hora | Qué | Dónde | Deja rastro en |
|---|---|---|---|
| 01:00 | Curador de la agenda (publica solo si pasa el Quality Gate) | Rutina nube `trig_019HZoSK6NDm3bzkRHkDRW5t` | `content/curated-events.json`, `content/agenda/bitacora.md` |
| 01:00 | Curador de escapadas | Rutina nube `trig_012wybdKFjxkCaNN2uPhX1Mu` | `src/escapadas/escapadas.ts` |
| 03:30 | Agenda + Quality Gate: importa fuentes abiertas, descarta solo lo terminado, con fuente caída o >4 h (lo repetido se ve una vez, sin borrarse; lo demás sale con aviso), corre solo `npm run test:agenda` + build, deploy e IndexNow; una fuente que le rechaza el acceso (403) y figura `bloquea` en `content/fuentes-curaduria.json` es aviso, no rojo (11/12) | Actions `agenda-diaria.yml` | `content/events.json`, `content/curaduria/descartes.md`, bloque "Planes repetidos" de `content/agenda/bitacora.md` |
| 04:30 | Analytics diario (desde el 10/12, las visitas desde redes traen `utm_content` y país) | Actions `analytics-diario.yml` | `content/analytics/` |
| 06:00 | Social Media Manager + equipo (arma la cola del día) | Rutina nube `trig_01UVC7AjynJQFc7zD8p43qXM` | `content/social/cola/` |
| 06:00 | Robot guardián (recorre producción) | Actions `guardian.yml` | `content/guardian/` (+ `visual.json`, `flujos.json`) |
| 06:30 | Agente guardián (arregla lo roto) | Rutina nube `trig_01FbqQKzyR4YvgwYDAL3GqXv` | `content/guardian/bitacora.md` |
| 07:15 | Guardián de UX/UI (`guardian-ux`): revisión visual y flujos de producción, una superficie por día, arreglos con test | Rutina nube (ver `docs/AGENTES.md`) | `content/ux/bitacora.md` |
| 08:00 | Reporte diario (pasa al repo privado `hagamos-operacion` cuando el dueño lo cree: `infra/operacion/`) | Actions `reporte-diario.yml` | aviso (issue) |
| Cada 15 min (prendida el 09/12; avisos a chehagamos@gmail.com) | **Alarma de robots**: un aviso por robot caído (sin números; Redes, CI, Voces y videos con 2 rojos seguidos), mail al dueño y lo despacha el orquestador; se cierra solo | Actions `alarma.yml` (`scripts/lib/alarma.mjs`) | avisos con etiqueta `alarma` |
| 08:30 | Contactos comerciales: lee el Gmail del proyecto (solo lectura), suma los nuevos a la planilla privada de Drive e informa | Tarea programada **local** de la app de escritorio (`che-hagamos-contactos-comerciales`; corre solo con la compu prendida y la app abierta) | Planilla "Che, hagamos — Contactos comerciales" (Drive del dueño, nunca el repo) |
| 09:00 | Propuestas de difusión: lee el Gmail del proyecto, publica en la agenda lo que trae imagen + datos claros + fuente pública que lo confirme, manda el pedido formal (foto, nombre, horario, link) cuando falta algo y, ya publicada, el link a la actividad; firma "ClaudiA · Asistente de IA de Che, hagamos" con logo (desde el 10/12) | Tarea programada **local** (`che-hagamos-propuestas-difusion`; app abierta) | Agenda curada; registro privado en la carpeta de la tarea; criterio `docs/PROPUESTAS_DIFUSION.md` |
| 09:00 | Mejora diaria: lugares (todas las categorías, todos los barrios; comer y beber con `docs/PLAN_GASTRONOMIA.md` si no corrió el curador gastronómico), fotos, revisión de diseño UX/UI, blog, 3 propuestas | Rutina nube `trig_01N918exM2aYCrsZiMxYGNNM` | `DECISIONS.md`, `context/product-roadmap-log.md` |
| 10:00 diario | Analista SEO/GEO: auditoría técnica (`check-seo.mjs --reporte`), quick wins, `/planes`, GEO; mejora y publica solo | Rutina nube `trig_0198rWHC3DmnDLxdpXJL9WSo` | `content/seo/prioridades.md`, `content/seo/auditoria.md` |
| Cada build (mín. 03:30 diario) | Landings `/planes/<barrio>-<intención>` (4+ planes), fecha real en hoy/finde/gratis, `llms.txt`, sitemap | `agenda-diaria.yml` (publica aunque no haya cambios) | `dist/` |
| 11:30 y 23:30 | **Orquestador / COO**: parte con semáforo (`scripts/orquestador.mjs`; desde el 10/12 también la puntualidad de la semana por red), despacha y verifica, control de calidad del día, una mejora medible, 👤 para el dueño | Rutinas nube `trig_01QtiEXT7aiEsLT9WwvieiR6` y `trig_01KdVxuxq7giM4YksDwSk6fT` | `content/orquestador/` |
| Cada subida | Avisar a IndexNow solo lo que cambió (desde el 10/12; antes, todo el sitemap a las 10:30) | Actions `subida-cloudflare.yml` | — |
| 15:00 | Curador gastronómico: tanda de comer y beber (sellos abiertos, dos fuentes, cupo por barrio, sin Maps) | Rutina nube `trig_01RJgrsxNu6q9VZd7CPSvSKM` | `src/places/`, `content/gastronomia/bitacora.md` |
| 08:00, 12:30, 15:30, 18:30, 20:30, 22:00 (6 por día desde el 10/12; 4 desde el 30/01) | Publicar en IG, FB, TikTok, YouTube y Threads (Threads: texto + link, solo la pieza de su turno) | Actions `redes.yml` (cron + Worker `infra/reloj-redes`) | `content/social/publicado/`, `datos/` |
| Lunes 18:00 | Segunda pasada de la agenda (Turismo BA publica su semana tarde) | Actions `agenda-diaria.yml` | `content/events.json` |
| Lunes | Resumen semanal, reporte semanal, banco sin créditos | Actions `semanal.yml`, `reporte-semanal.yml`, `banco-libre.yml` | `content/semanal/` |
| Cada push a main | CI completo (Cloudflare ya no construye: el dueño lo apagó el 10/12) | `ci.yml` | — |
| Cada push, aviso de robot y cada 30 min | **Subida a producción desde GitHub** (arma `main` y lo sube con Wrangler, sin el tope de 500). Si cambió código del sitio desde lo que está en el aire, lint y tests antes del build (10/12, ING-02): en rojo no sube y queda la versión anterior; lo de los robots sale sin esperar | Actions `subida-cloudflare.yml` (`scripts/subida/cloudflare.mjs`; los robots avisan con `avisar`) | `www.chehagamos.com/version.json` |

## Cambios recientes (lo último arriba)

- **11/12 — CI de `main` en rojo en `qa:flujos` desde las 11:16:** dos pruebas seguían con los botones de antes de
  PRO-03 ("+ Sumar a mi salida" en las tarjetas de lugares y "Seguir con tu salida" en la portada). Arreglo en la rama
  `fix/flujos-guardadas`, sin sumar: espera el sí del dueño (`DECISIONS.md`).

- **11/12 — Canónicas duplicadas (Search Console, aviso del 09/12):** el mismo plan con títulos parecidos de dos fuentes
  ya no tiene dos fichas (`mismoPlan`, 8 casos en la agenda de hoy; la otra hace 301). Publicado el 11/12
  con el sí del dueño (PR #11). 👤 Falta: "Validar corrección" en Search Console.
- **11/12 — Famoso por barrio con "jugo" estilo Duolingo** (dueño: "le falta esa cuota de gamification"): botones 3D, festejo con +N y confeti, error que sacude, marcador que suma contando, cartas que se dan vuelta, reloj que late, rachas, intro de ronda y podio animados, ding/bup si la música está prendida (`src/juegos/festejo.tsx`). Falta: que la opción correcta se vea verde antes del resultado.
- **11/12 — Famoso por barrio, pantalla de armado más corta** (dueño: "la pantalla al inicio queda muy larga"): video chico al lado del título con botón de play a pantalla completa, consejo en una línea, color del equipo en una fila, sin notas de más; en el celular "Seguir" pasa de 2092 a ~1380 px.
- **11/12 — Propuestas #8, #22, #23 y #24 publicadas** (aprobadas por el dueño): guía de piletas verificada con tabla,
  FAQ y enlaces; cuenta regresiva en la portada hasta el 1/1 (solo en el navegador, sin HTML prerenderizado);
  "Mandar al grupo" por WhatsApp en todas las páginas de fechas (`mensajeFecha`, evento `share` tipo `fecha`);
  findes de enero `/agenda/finde-<d>-y-<d>-de-enero`, indexables con ≥8 planes y a ≤45 días. CSS en el tope (11 kB):
  no sumar CSS sin sacar otro. Medir en Search Console el 25/12.

- **11/12 — Scorecard de producto** (`context/scorecard.md`): 12 aspectos de 1 a 10 con qué es un 10, promedio 4,5.
  La Mejora diaria lo actualiza con datos y propone para la nota más baja + dos por rotación (los 12 en 6 días).
  De las 18 propuestas pendientes, 5 ya estaban resueltas por otra vía y la #12 se unió a la #21: quedan 12 para el dueño.
- **11/12 — Herramientas de Claude**: inventario de skills y conectores; ya instalado alcanza para diseño y redes;
  descartados los de terceros pagos o que leen DMs (detalle y criterio en `DECISIONS.md`).

- **11/12 — Poda de medios (ING-03, dueño)**: placas, portadas, historias y videos publicados hace más de 3 días se
  borran de `public/redes` (quedan los JSON y subtítulos); la corrida de las 22:00 la hace sola (`podar-medios.mjs`).
- **11/12 — Famoso por barrio, feedback del dueño**: 1 vs 1 sin el +2 del más cercano; ronda 2 con el doble de
  preguntas (partida por defecto ≈35 min); ronda 3 en cadena (el que nació primero se queda); "¿Quién soy?" con
  barrio + año y después 4 hitos reales (Wikipedia, `src/juegos/hitos.ts`, 146 famosos), sin mes ni iniciales;
  consejo de equipos mezclados (deportes, chimentos, artes, historia); diseño de "caja de juego" (bordes de tinta,
  cartas numeradas, sombras duras). Segunda vuelta (11/12): en la ronda 3 no se ven los años mientras sigue la
  cadena; "¿Quién soy?" solo con famosos con barrio (80 de 146, 21 sumados con Wikipedia o prensa). Pendiente: que el
  dueño juegue y marque hitos flojos; los 66 sin barrio pueden sumarse si aparece fuente. Tercera vuelta (11/12,
  "el inicio queda muy largo"): inicio en dos pasos (tapa + "Armar la partida" + consejo + video en la primera
  pantalla; el armado con "Seguir" fijo abajo) y /juegos con dos cajas compactas.

- **11/12 — Citas en IAs:** tablero semanal `content/seo/citas-ias.md` (25 búsquedas en `ias-busquedas.json`; lunes, analista SEO/GEO). Línea base: 0 sesiones de IAs, 0 de 5 en búsqueda web; las 4 IAs sin medir (sin cuenta). **Canibalización (11/12):** 8 grupos en `content/seo/canibalizacion.md`; la guía del finde largo del 8/12 va con 301 a `/agenda/feriado-8-de-diciembre`; títulos de zona, chicos y armá tu salida diferenciados.
- **11/12 — `agenda-diaria.yml` en rojo el 09 y 10/12 (alarma #7):** publicó todo; solo falló "Resumen de fuentes" porque
  Palacio Libertad y Complejo Teatral dan 403 al robot de GitHub. Ahora figuran `bloquea` en el catálogo y salen como aviso;
  lo no anotado sigue en rojo (`scripts/resumen-fuentes.mjs`, `DECISIONS.md`). Los rojos del 07 y 08/12 eran las pruebas (ING-01).

- **11/12 — Agenda: grandes eventos de diciembre y ferias** (CON-05): los 10 que faltaban de la agenda anual de la
  Ciudad (Divididos, El Mató, Bandalos Chinos, Kevin Johansen + Liniers, San Silvestre…), Blow Up hasta el 3/1 y 9 ferias
  de Turismo BA (Feria de 3 a 12). Sin boletería abierta, la agenda anual da fecha y sala, y la hora queda «a confirmar».

- **10/12 — Buscador completo y con filtros** (dueño: “restaurante” contaba 39 lugares y mostraba 12): cada sección
  muestra 12 y un botón “Ver los N” abre el resto; chips de **barrio** y **tipo** con su cantidad. Todo queda en la
  dirección (`?barrio=`, `?tipo=`, `?ver=`, lista cerrada) y “volver” lo conserva (`src/pages/SearchPage.tsx`).

- **10/12 — Ahorro de tokens y modelo justo** (dueño): regla en `CLAUDE.md`, con cualquier modelo o esfuerzo. Haiku
  busca, lee y resume; Sonnet hace (todos los agentes); Opus decide y revisa (orquestador y conversación principal).

- **11/12 — PRO-03 (una sola herramienta y una sola lista):** Armá tu salida es la herramienta para decidir (Ideas y
  Guardadas la ofrecen con el público elegido; resultado vacío = plan alternativo). "Mi salida" y Guardadas son una
  lista (`hagamos:guest` → bookmarks, ahora con escapadas); `hagamos:salida` migra sola. Detalle en docs/UX_UI.md.
- **10/12 — Auditoría: seguridad, puntualidad, personas por pieza, compuerta, portada, menú e inglés** (informe
  privado, §9.1 #17 y #19, RED-01/02/30, ING-02, PRO-01/02/04/06):
  - Portada: "¿Con quién salís?" lleva a Armá tu salida con ese público (`?con=amigos`): planes reales de hoy, no ideas
    genéricas. Menú, cabecera y pie mandan `nav` (el menú se decide con datos el 31/12). Los links con "?…" (Armá tu
    salida, Buscar, Lugares, Escapadas, agenda, test `?r=`, mapa) abren con lo que piden sin rehacer la página y con el
    chip a la vista (`useEstadoDeLaDireccion`, `qa-flujos`; PRO-06 cerrado). Ideas va aparte: JS inicial 145,8 de 150 kB.
    La página vista espera el título de su página (`conTituloDe` en `ConsentBar.tsx`).
  - Inglés (PRO-04, cerrado 11/12): menú Home · What’s on · Places · Walks · Day trips · Guides; 404 en inglés; nuevas
    `/en/whats-on`, `/en/guides` y `/en/day-trips` (salen solas de la agenda y de `escapadas.ts`); las guías en inglés
    van a su par en inglés o avisan "page in Spanish" (`src/i18n/enLinks.ts`). En producción: celular, claro y oscuro.
  - Seguridad: `persist-credentials: false` y el token de Actions solo en los pasos que suben a main (`GIT_PUSH_TOKEN`,
    `git-token.mjs`); `edge-tts` con hashes; Remotion 4.0.549; sin claves de X; commits con `noreply`; `gate.mjs` frena
    si algo vuelve atrás. Cada llave renovada de redes deja un aviso en la corrida.
  - Puntualidad por red, turno y día: `node scripts/social/puntualidad.mjs` (sale en el parte; se cierra el 17/12).
  - Medición y buscadores: sitemap en índice por tipo (`sitemap-*.xml`, 11/12) con la fecha real de cambio e IndexNow solo con lo que cambió, después de cada subida
    (SEO-02). Las páginas con filtros conservan `utm_*` (RED-30); `utm_content` en Threads, sticker y pines, y el resto
    por página y día (`scripts/social/por-pieza.mjs`, arriba en `LEARNINGS.md`).
- **10/12 — Mejora diaria:** guía `bib-gourmand-buenos-aires` (#17), filtro "Bajo techo" + aviso de lluvia en Lugares
  (#16) y +6 lugares del Oeste (315 de 750); los 8 planes del lote no se marcaron (tope de JS). Pendiente: #18, QA de
  #16 en celular y oscuro; #19, #20 y #21 esperan "Aprobado".
- **10/12 — Subida a Cloudflare desde GitHub** (dueño: «Avancemos con tu recomendación»; `DECISIONS.md`; ver la tabla).
- **10/12 — Turnos fantasma, Pinterest y Google:** `reemplazo.mjs` usa la cadencia del día (`slotsFor`). Pinterest: la
  carpeta del dueño tenía el script viejo; reconectó desde una copia al día, primer pin 15:31 (prueba) y la llave renovada
  se guarda sola. Google: el pico del 07–08/12 fue el feriado; sin él, 6 a 13 por día y subiendo.
- **10/12 — Lo que hizo el dueño** (pedidos con paso a paso y la ruta completa de Node, regla en `CLAUDE.md`): apagó la
  construcción automática de Cloudflare. YouTube: App en producción y canal verificado con teléfono (el robot pasa
  videos a privado, y desde el turno de las 15:30 pone su miniatura). Meta: portfolio *Che, Hagamos.* con el token del
  usuario del sistema. Pinterest: reconectado. GitHub: mail privado y bloqueo de pushes que lo expongan (SEG-05). Con su
  OK, Claude puso al día la carpeta principal (207 commits atrás).
- **06–09/12** (detalle en `DECISIONS.md`): fotos ilustrativas sin personas ni Unsplash (abierto: la portada repite
  Caminito); una historia por pieza; links `/ig`, `/fb/<ruta>`, `/yt/<ruta>`; redes sin duplicados; alarma de robots;
  Desafío del día, Gastronomía, TikTok en bandeja, auditoría total; curaduría (84 fuentes), COO, `/en`, `/juegos`, Ideas.

## Pendiente

- SEO (11/12/2026): publicado con el OK del dueño (PR #10). Títulos y descripciones nuevos para 5 fichas con apariciones
  y cero clics (`quickWins.ts`) y 301 de 3 eventos terminados (`AGENDA_TERMINADAS` en el middleware). Decisión en
  `DECISIONS.md`. Hacia el 23/12, ver si esas 5 fichas, Hormiga Negra y Café Plaza Caballito suman clics.
- Redes: letra de la marca verificada en el CI y en el robot; el video de las 12:30 conserva 0,2 s de portada vieja.
  "Prueba de video" corre aparte (`redes-prueba-video.yml`, con Remotion; RED-16).
- Meta (dueño, 09/12): 10.000 en diciembre; desde enero, visitas reales del mes anterior + 20 % (`goal.mjs`). Con ~31
  personas por día diciembre proyecta ~940: hace falta ~425 por día.
- Gastronomía (10/12/2026): 153 lugares de comer y beber (+Puerto Cristal y Happening, Icónicos); siguen 12 recomendados Michelin (falta dirección), 6 Icónicos (falta segunda fuente) y los barrios sin nada.
- Inglés para turistas: faltan ~237 lugares, 7 guías y los barrios (mientras, esos links avisan "page in Spanish").
- JS inicial en 146,7 de 150 kB (Ideas, `/en/whats-on` y `/en/day-trips` van aparte) y CSS en 11,0 de 11.
- Agenda: buscar la hora de los 8 recitales que salen de la agenda anual (Passline no deja leer sus fichas) y si BOM
  toca el 18 y el 19/12. Las 9 ferias van hasta el 31/12: extenderlas. Sin fecha: Premios Jorge Newbery y pesebres.
- Escapadas (33): candidatas Brandsen, Azcuénaga, Villa Ruiz, Roque Pérez, Punta Indio.
- Feriados de redes: 25/12 y 1/1 tienen 2 reservas al aire libre; sumar más (con `abreFeriado`) antes del 20/12.
  Feriados 2027: falta el decreto de días no laborables turísticos y confirmar los 4 trasladables (`confirmado: false`).
- Analytics: revisar el 28/12 el evento `filtro` y el embudo (entra → `select_content` → Cómo llegar/entradas/WhatsApp).
- Voz propia: dueño 11/12, "el tono tiene que ser porteño, nada robótico": una voz que no lo logre sale de la rotación (Chatterbox tarda ~25 veces el audio). Avatar de la
  marca: comprobado en YouTube; confirmar el resto con el dueño la próxima vez que se le pida algo.
- Pinterest (`docs/PINTEREST_ESTRATEGIA.md`): acceso estándar pedido el 09/12; al aprobarse, `PINTEREST_SANDBOX=false`
  y rotar el secreto de la App. Hasta entonces los pines quedan en el entorno de prueba.
- Agenda: Palacio Libertad y Complejo Teatral dan 403 al robot de GitHub (figuran `bloquea`; las lee el curador; mails el
  09/12; formulario de prensa del Palacio enviado con OK del dueño el 11/12: su servidor dio "Ha fallado el envío"; si el 18/12 no llegó nada a chehagamos@gmail.com, reintentar una vez avisándole antes). UX: falta `visual.json` del robot de las 6:00 (revisar ese workflow).
- 👤 Herramientas (11/12): Analytics → `/mcp` y Reconnect (o conversación nueva). Sentry aprobado: el dueño crea la
  cuenta y pasa el DSN; Claude lo conecta. Plugins instalados. Próximo: catálogo de lenguajes de edición para videos.
- 👤 Lo que espera al dueño, con sus pasos: `content/orquestador/pendientes-dueno.md` (la prueba con dos mesas).
- Vencimientos (dueño, 11/12): `GH_SECRETS_TOKEN` (renovar-tokens-redes) el 06/12/2027 y el token del Worker
  `reloj-redes` el 03/12/2027. Avisarle al dueño el 03/11/2027 para renovar los dos (RED-20).
- Horarios: buenosaires.gob.ar da 403 a robots (Bellas Artes, Larreta, Casa Gardel, Botánico, Reserva, Planetario,
  Manzana de las Luces): cargarlos a mano. Vencen a los 45 días (primera tanda: 21/01).
- Lighthouse: /hoy/palermo 84–85 con TBT 436–517 ms (candidato a aliviar); portada 96.
- Lugares sin `source` (47 de 267): no afirmarles atributos en redes hasta verificarlos; foto del Parque Saavedra.
  Fotos: 31 lugares sin `extra`; banco visual con 63 de Pexels y 14 libres (sumar atmosféricas o del dueño).
- CI: los cambios en `content/**` no pasan el control completo en GitHub y la subida no corre tests para ellos; los
  curadores corren `npm run check` antes de pushear. GA4 limpio desde el 08/12 (`?equipo=1` marca al equipo).

## Próximos pasos

0. 11/12: primer `LEARNINGS.md` con personas por pieza (GA4 con país) y primera puntualidad semanal en el parte.
   Ciclo semanal (`context/ciclo-semanal.md`, el resumen del lunes marca vencidas): P1 piletas cierra 14/12, P2 botón grupo 18/12.
1. 11/12: en GA4, que las visitas de los posts lleguen como `facebook / social / pagina`, `threads / social / perfil` y
   `youtube / social / shorts`, y que bajen `facebook.com / referral` y `youtube.com / referral`.
2. 17/12: cerrar RED-01 y RED-02 con 7 días de 6 turnos (`node scripts/social/puntualidad.mjs`).
3. Rutina de las 01:00: los dos modos (bitácora con "Ticketeras" y búsquedas), la hora de los recitales de la agenda
   anual y un plan por barrio en los barrios sin planes (CON-05).
4. SEO: el 1/1 tiene 8 planes, justo el mínimo (el 24/12, 9): sumar más. Medir Google por fecha el 26/12, 02/01 y 07/01.
   Faltan los findes de enero.
5. GA: `blog_cta` (arriba contra final) y el test (cuántos llegan al resultado) con la medición limpia; comparar las
   sesiones desde Argentina contra la semana anterior, y las sesiones en inglés con interacción (PRO-04).
6. Lunes 14/12: primera corrida de `evolve-formats.mjs` en solo informe y lectura de `content/social/reels-prueba.md`.
   LOOP-01 de fondo: pruebas acumulativas, vistas como percentil por red y los scores 3 y 2 de los fijos como "sin dato".
7. Seguir sumando 10–15 lugares por día hasta la meta 10x (750).
8. 31/12: decidir el menú con `nav` (GA4, `item_id` y `label`) y ver cuántos siguen de "¿Con quién salís?"
   (`explore`, `salida-*`) a una ficha o a Cómo llegar (PRO-01, PRO-02).
