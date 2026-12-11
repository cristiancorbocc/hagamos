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
| Cada 15 min en el cron; en la práctica cada 1,5 a 2 h y a veces se saltea horas (prendida el 09/12; avisos a chehagamos@gmail.com) | **Alarma de robots**: un aviso por robot caído (sin números; Redes, CI, Voces y videos con 2 rojos seguidos), mail al dueño y lo despacha el orquestador; se cierra solo | Actions `alarma.yml` (`scripts/lib/alarma.mjs`) | avisos con etiqueta `alarma` |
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

## Cambios recientes (lo último arriba; el detalle completo está en `DECISIONS.md`, "Registro de cambios del 10 y 11/12")

- **11/12 Ingeniería 7 a 8:** un solo "hoy" de Buenos Aires en `src/lib/fechaBA.ts` (`hoyBA`, `fechaBA`, `horaBA`, `ahoraBA`, `inicioDelDiaBA`, `sumarDiasBA`, con tests de borde 20:59/21:00/23:59/00:00): `prerender.mjs`, `check-seo`, `revision-rotativa`, `fotos-cobertura` y otros usaban el día UTC (de 21 a 24 h se equivocaban); ahora lo usan los robots y el sitio. `@ts-check` en `prerender.mjs` y `media-safety.mjs` (`publish.mjs` da más de 1.200 errores: queda para después).
- **11/12 — #21 hecha por otra vía:** la prueba P4 de otra sesión (`motivo-link.mjs`) ya lleva cada pieza a su página; la
  versión del equipo de propuestas (`destino.mjs`) se descartó para no tener dos lógicas en el robot de redes.
- **11/12 — Videos ordenados como un todo** (dueño: "los subtítulos se pisan con el texto y con los mapas"): una sola maqueta
  por escena (`remotion/src/maqueta.ts`: franja de subtítulos de 2 renglones, mapa y texto separados, el "antes" que repite
  la voz no se dibuja) y chequeo automático de choques con Chrome (`node remotion/scripts/choques.mjs --todos`; corre solo
  antes de cada render y nunca frena la publicación). Subió la versión de zonas: los videos de hoy y mañana que no salieron
  se rearman solos en el paso Adelantar. Falta mirar a ojo el primer video armado en Actions (voz y música reales).

- **11/12 — Redes → sitio (prueba P4, N3):** el cierre de Facebook, YouTube, Threads e Instagram dice qué hay del otro lado ("Los 5 lugares de Palermo, con mapa y cómo llegar:") y el link va a la página exacta (barrio o lista por tipo, no la ficha del primero): `scripts/social/motivo-link.mjs`. Línea base 10 personas por semana; umbral ≥ 25; cierre 18/12.
- **11/12 — Ficha en inglés del Teatro Colón reforzada** (#11): respuesta directa, FAQ y enlaces. Se mide en Analytics a los 14 días (25/12).
- **11/12 — Guía en inglés de los Bib Gourmand** (#20): `/blog/michelin-bib-gourmand-restaurants-in-buenos-aires`, con su par en español (`alternate`). Se mide en Search Console a los 14 días (25/12).
- **11/12 — Clubes con pileta para no socios (#25, publicado):** 5 fichas (Comunicaciones, La Quemita de Huracán, Ferro Caballito, Hacoaj Tigre, Club Lanús) verificadas en la web oficial de cada club el 11/12 y una sección con tabla en la guía de piletas. Ferro y Lanús dicen "invitados" (confirmar si entra un no socio solo). Fotos: referencias de pileta (Commons) a reemplazar por exactas. Falta: push con el OK del dueño y medir a los 14 días (25/12).
- **11/12 — CI de `main` en rojo en `qa:flujos` desde las 11:16:** dos pruebas seguían con los botones de antes de PRO-03 ("+ Sumar a mi salida" y "Seguir con tu salida"). Arreglado en las pruebas, sin tocar el sitio (PR #13, sumado con el sí del dueño).
- **11/12 — Tablero de 5 números** (`context/tablero.md`, lo escribe `semanal.mjs` los lunes; cada prueba del ciclo se ata a uno): hoy 239 (meta 2.258), Google 141 (903), redes 10 (565), IAs 0 (113), acciones 3,2 por 100 (5). Metas: propuesta en `scripts/lib/tablero.mjs`.
- **11/12 — Barrios sin planes con fecha:** todo barrio con lugares tiene página `/barrios/<barrio>` (lugares primero, planes de los barrios vecinos con distancia, barrios de al lado); `noindex, follow` si tiene menos de 2 lugares o intro escrita (hoy: 25 barrios flacos, la mayoría con 1). +1 lugar (Reserva Lago Lugano). Vélez Sarsfield y Villa Lugano sin lugares propios: sumarlos con fuente abierta.
- **11/12 — Compartir en redes, Escapadas en avión y Planes cerca tuyo** (pedido del dueño): menú "Compartir" (WhatsApp,
  Facebook, Threads, Telegram, X, copiar link y, en el celular, "Instagram y más") en tarjetas, fichas, guías del blog,
  landings de agenda, recorridos, Hoy y salida armada (`ShareMenu`, UTM por red); `/escapadas` con pestañas "En auto" y
  "En avión" (`/escapadas/en-avion`, 21 destinos (dueño pidió el doble el 11/12; +10 en auto, ya son 41; el curador de la 1:00 suma 1 en avión por día), top cosas para hacer, foto real de Commons;
  `src/escapadas/avion.ts`); "Planes a menos de 2 km" en la portada desde la 2.ª visita, solo si acepta (la ubicación no
  se guarda ni se manda; evento GA4 `cerca`). Push web: solo respondido, no se hizo nada. 👤 Mails de GitHub a
  chehagamos@: lo cambia el dueño (pasos en el chat). Pendiente: repaso editorial de datos generales de 4 fichas de avión.
- **11/12 — GA4 desde el 08/12 y fiestas:** Google trae la mayoría (/agenda/feriado-8-de-diciembre); redes casi nada
  (27 de 29 "visitas" de Facebook eran el lector de Meta: 412×915, inglés, centros de datos; ya no cuentan) y el equipo
  (`?equipo=1`) ya no carga GA. +9 planes oficiales para 24, 25, 31 y 1/1 (Año Nuevo 8→10). Falta: más planes para el 1/1.
- **11/12 — QA del celular de PRO-03 (claro y oscuro):** /guardadas decía "no guardaste ningún plan" con algo guardado y el
  botón flotante tapaba acciones; arreglado con test. /arma-tu-salida e /ideas, sin hallazgos.
- **11/12 — TikTok en bandeja:** el turno anota si TikTok bajó el envío (`estado`, `fail_reason`). 15:30 →
  `SEND_TO_USER_INBOX` (llegó), pero el dueño no ve la notificación; el de las 12:30 sí se publicó (13:46). 👤 Elegir:
  seguir en bandeja (revisar la cuenta y las notificaciones del teléfono) o ir a publicación directa con empresa
  (`docs/TIKTOK_AUDITORIA.md`). Mientras tanto, cada video está en `www.chehagamos.com/redes/v/<pieza>.mp4`.
- **11/12 — Plan de tráfico** (DECISIONS.md). Dos guías nuevas (enero para turistas; ríos y playas cerca) escritas en la
  rama `claude/mejorar-trafico-sitio-522858`, sin publicar: les falta la foto de compartir (bajarla de Commons con
  `photo-pool.mjs` + `og-posts.mjs`; el permiso automático la frenó). 👤 OK para bajar esas fotos y 👤 OK para escribir a
  los medios de `context/propuesta-menciones.md`. Fiestas: la curaduría sumó solo 3 planes; sigue la rutina diaria.
- **11/12 — Canónicas duplicadas** (PR #11; la otra ficha hace 301). 👤 Falta "Validar corrección" en Search Console.
- **11/12 — Famoso por barrio:** feedback del dueño aplicado en tres vueltas (puntaje, rondas, "¿Quién soy?" con hitos
  reales de Wikipedia, inicio corto en el celular) y "jugo" estilo Duolingo (botones 3D, confeti, rachas; aprobado por el
  dueño). Ronda 3 con tantas cadenas por equipo como preguntas elegidas (2, 3 o 4; partida por defecto ≈39 min).
  Pendiente: que el dueño juegue y marque hitos flojos.
- **11/12 — Propuestas publicadas** (#8, #22, #23, #24): guía de piletas con tabla y FAQ, cuenta regresiva al 1/1, "Mandar
  al grupo" en fechas, findes de enero. CSS en el tope (11 kB): no sumar sin sacar otro. Medir en Search Console el 25/12.
- **11/12 — Scorecard de producto** (`context/scorecard.md`, promedio 4,5; la Mejora diaria lo actualiza), **herramientas de
  Claude** (inventario y criterio en `DECISIONS.md`) y **citas en IAs** (`content/seo/citas-ias.md`; línea base 0; GEO 5→6 el 11/12: respuesta directa en `/agenda/gratis`, `dateModified`, `/quienes-somos` con verificación y fuentes, robots con bots de IA, mapa búsqueda→página en llms.txt y /api; 25 de 25 con página completa desde la noche: `/agenda/findes-largos` nueva, `/lugares` y listas por tipo con sellos, `/agenda` y categorías con datos vivos; medir el lunes 14/12).
- **11/12 — Poda de medios (ING-03):** placas, portadas e historias publicadas hace más de 3 días se borran de
  `public/redes` en la corrida de las 22:00 (`podar-medios.mjs`). Agenda: 10 grandes eventos de diciembre y 9 ferias
  (CON-05); `agenda-diaria.yml` en rojo el 09 y 10/12 solo por 403 de dos fuentes (ahora figuran `bloquea`); verde otra vez el
  11/12 a las 05:27. La alarma no corrió entre las 23:09 del 10/12 y las 11:16 del 11/12 (GitHub no la largó): se corrió
  a mano a pedido del dueño y cerró el aviso #7.
- **10/12 — PRO-03 y auditoría** (informe privado): una sola lista de Guardadas (escapadas incluidas; `hagamos:salida`
  migra sola) y Armá tu salida como herramienta para decidir; portada "¿Con quién salís?" a planes reales de hoy; links
  con "?…" abren con lo que piden; inglés (`/en/whats-on`, `/en/guides`, `/en/day-trips`); seguridad de workflows y claves;
  puntualidad por red (`puntualidad.mjs`, se cierra el 17/12); sitemap por tipo e IndexNow solo con lo que cambió.
- **10/12 — Buscador completo con filtros** (barrio y tipo en la dirección), **ahorro de tokens y modelo justo** (regla en
  `CLAUDE.md`), **subida a Cloudflare desde GitHub** y **mejora diaria** (guía Bib Gourmand, filtro "Bajo techo", +6 del Oeste).
- **10/12 — Lo que hizo el dueño:** apagó la construcción de Cloudflare; YouTube en producción y canal verificado; Meta en
  el portfolio *Che, Hagamos.* con token de usuario del sistema; Pinterest reconectado (primer pin 15:31, sandbox);
  GitHub con mail privado (SEG-05). Con su OK se actualizó la carpeta principal (207 commits atrás).
- **06–09/12** (en `DECISIONS.md`): fotos ilustrativas sin personas ni Unsplash (abierto: la portada repite Caminito),
  una historia por pieza, links `/ig`, `/fb/<ruta>`, `/yt/<ruta>`, alarma de robots, Desafío del día, Gastronomía, TikTok
  en bandeja, curaduría (84 fuentes), COO, `/en`, `/juegos`, Ideas.
- **11/12 — Canónicas duplicadas (Search Console, aviso del 09/12):** el mismo plan con títulos parecidos de dos fuentes
  ya no tiene dos fichas (`mismoPlan`, 8 casos en la agenda de hoy; la otra hace 301). Publicado el 11/12
  con el sí del dueño (PR #11). 👤 Falta: "Validar corrección" en Search Console.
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

- Automatizaciones (11/12/2026): mapa de horarios en `docs/AGENTES.md`; agenda, analytics, banco, guardián y semanal guardan con `git-token.mjs empujar` (4 intentos); el parte del orquestador mide el atraso de cada robot contra su cron (`scripts/lib/horarios.mjs`; hoy 🟡 de 60 a 110 min, GitHub atrasa).
- SEO (11/12/2026): publicado con el OK del dueño (PR #10). Títulos y descripciones nuevos para 5 fichas con apariciones
  y cero clics (`quickWins.ts`) y 301 de 3 eventos terminados (`AGENDA_TERMINADAS` en el middleware). Decisión en
  `DECISIONS.md`. Hacia el 23/12, ver si esas 5 fichas, Hormiga Negra y Café Plaza Caballito suman clics.
- Fichas vencidas (11/12/2026, #14): lo que terminó hace ≤45 días (tope 40) sigue en `/agenda/<id>` con "Ya terminó" y
  "Lo que sigue de este tipo", fuera del sitemap. Lo llena el robot de las 03:30 (`content/curaduria/terminadas.json`,
  arranca vacío). Medir el 25/12 en Search Console. Decisión en `DECISIONS.md`.
- Redes: letra de la marca verificada en el CI y en el robot; el video de las 12:30 conserva 0,2 s de portada vieja.
  "Prueba de video" corre aparte (`redes-prueba-video.yml`, con Remotion; RED-16).
- Meta (dueño, 11/12): 5.000 en diciembre (bajó de 10.000); desde enero, visitas reales del mes anterior + 20 % (`goal.mjs`). Al
  10/12 iban 271 con ritmo de ~34 por día (proyección ~985): hacen falta ~225 por día. Plan del 11/12 en DECISIONS.md.
- Gastronomía (11/12/2026): 164 lugares de comer y beber (+La Estancia y El Nuevo Castel's); Piegari y Gardiner ya tienen dos fuentes (falta barrio y coordenadas), siguen 12 recomendados Michelin (falta dirección) y los barrios Agronomía, Villa Real, Villa Riachuelo y Villa Soldati sin nada.
- Inglés para turistas: faltan ~237 lugares, 7 guías y los barrios (mientras, esos links avisan "page in Spanish").
- JS inicial en 134,5 de 150 kB (11/12/2026: el catálogo de ideas y su validador van aparte, se bajan antes de montar) y CSS en 11,0 de 11.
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
- **11/12 — Plan diversión activa + noche aprobado** (DECISIONS): café de especialidad a 20, diversión activa sin pádel ni
  fútbol, fiestas grandes desde redes con web que confirme, sur/sudoeste/oeste primero. Hecho: 20 cafés de especialidad
  (+14), 25 fichas de diversión activa (parques aéreos, camas elásticas, bowling, simuladores, karting techado, RV,
  parques acuáticos), +10 recitales/fiestas. Sin paintball verificable ni cafés de especialidad con fuente en el sur.
  Mapa (11/12): filtros nuevos de rubro, barrio y búsqueda por nombre (en la URL; el mapa se encuadra en los resultados).
- Herramientas (11/12): Analytics anda (probado por el dueño). Sentry en producción, verificado (llegó la prueba).
  Videos: collage y giro 3D rotan con la clásica (P3 del ciclo semanal, cierre 26/12); persianas descartadas por el dueño.
- Skills (11/12, OK del dueño): Playwright CLI instalado (reemplaza al MCP), `DESIGN.md` propio en la raíz;
  Taste-Skill leída y descartada (choca con marca y verdad). Detalle en DECISIONS.
- Redes, alcance primero (11/12, OK del dueño): skill `hagamos-redes-alcance` activa desde la próxima tanda de la cola
  (frases de búsqueda y ganchos para desconocidos). Estudio de cuentas similares: lunes 14/12 y después el primer lunes
  de cada mes. Próximo: corte corto Reels/Shorts (P5, meta 18/12), YouTube largo 16:9 (primer video meta 21/12),
  colaboraciones con invitación vía API (meta 21/12). Al 100%: lunes 21/12.
- 👤 Video de presentación listo (11/12, 50 s, 9x16 y 16x9, `public/redes/v/presentacion-*.mp4`; se rehace con
  `scripts/social/presentacion.mjs todo`). Falta el OK del dueño al video para publicarlo; después él lo fija en los
  perfiles y lo pone como tráiler del canal de YouTube.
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
   Ciclo semanal (`context/ciclo-semanal.md`, el resumen del lunes marca vencidas): P1 piletas (aplicada el 11/12) cierra 14/12, P2 botón grupo 18/12.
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
