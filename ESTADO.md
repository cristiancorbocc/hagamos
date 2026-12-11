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

- **11/12 — CI de `main` en rojo en `qa:flujos` desde las 11:16:** dos pruebas seguían con los botones de antes de PRO-03 ("+ Sumar a mi salida" y "Seguir con tu salida"). Arreglado en las pruebas, sin tocar el sitio (PR #13, sumado con el sí del dueño).
- **11/12 — Tablero de 5 números** (`context/tablero.md`, lo escribe `semanal.mjs` los lunes; cada prueba del ciclo se ata a uno): hoy 239 (meta 2.258), Google 141 (903), redes 10 (565), IAs 0 (113), acciones 3,2 por 100 (5). Metas: propuesta en `scripts/lib/tablero.mjs`.
- **11/12 — Barrios sin planes con fecha:** todo barrio con lugares tiene página `/barrios/<barrio>` (lugares primero, planes de los barrios vecinos con distancia, barrios de al lado); `noindex, follow` si tiene menos de 2 lugares o intro escrita (hoy: 25 barrios flacos, la mayoría con 1). +1 lugar (Reserva Lago Lugano). Vélez Sarsfield y Villa Lugano sin lugares propios: sumarlos con fuente abierta.
- **11/12 — GA4 desde el 08/12 y fiestas:** Google trae la mayoría (/agenda/feriado-8-de-diciembre); redes casi nada
  (27 de 29 "visitas" de Facebook eran el lector de Meta: 412×915, inglés, centros de datos; ya no cuentan) y el equipo
  (`?equipo=1`) ya no carga GA. +9 planes oficiales para 24, 25, 31 y 1/1 (Año Nuevo 8→10). Falta: más planes para el 1/1.
- **11/12 — QA del celular de PRO-03 (claro y oscuro):** /guardadas decía "no guardaste ningún plan" con algo guardado y el
  botón flotante tapaba acciones; arreglado con test. /arma-tu-salida e /ideas, sin hallazgos.
- **11/12 — Canónicas duplicadas** (PR #11; la otra ficha hace 301). 👤 Falta "Validar corrección" en Search Console.
- **11/12 — Famoso por barrio:** feedback del dueño aplicado en tres vueltas (puntaje, rondas, "¿Quién soy?" con hitos
  reales de Wikipedia, inicio corto en el celular) y "jugo" estilo Duolingo (botones 3D, confeti, rachas; aprobado por el
  dueño). Ronda 3 con tantas cadenas por equipo como preguntas elegidas (2, 3 o 4; partida por defecto ≈39 min).
  Pendiente: que el dueño juegue y marque hitos flojos.
- **11/12 — Propuestas publicadas** (#8, #22, #23, #24): guía de piletas con tabla y FAQ, cuenta regresiva al 1/1, "Mandar
  al grupo" en fechas, findes de enero. CSS en el tope (11 kB): no sumar sin sacar otro. Medir en Search Console el 25/12.
- **11/12 — Scorecard de producto** (`context/scorecard.md`, promedio 4,5; la Mejora diaria lo actualiza), **herramientas de
  Claude** (inventario y criterio en `DECISIONS.md`) y **citas en IAs** (`content/seo/citas-ias.md`; línea base 0; GEO 5→6 el 11/12: respuesta directa en `/agenda/gratis`, `dateModified`, `/quienes-somos` con verificación y fuentes, robots con bots de IA, mapa búsqueda→página en llms.txt y /api; medir el lunes 14/12).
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
- 👤 Pregunta del 11/12 (planes de acción): ¿arrancar el plan "diversión activa + noche"? Curador de actividades (karting,
  paintball, láser, bowling, escape, tirolesa, pádel; hoy 8 fichas y 0 paintball), fiestas y DJs en la agenda (La Mágica
  no está) y una pieza de redes por día de ese pilar (hoy 3 de 79). Gastronomía: el curador suma ~2 por día, no 10.
- Herramientas (11/12): Analytics anda (probado por el dueño). Sentry en producción, verificado (llegó la prueba).
  Videos: collage y giro 3D rotan con la clásica (P3 del ciclo semanal, cierre 26/12); persianas descartadas por el dueño.
- Skills (11/12, OK del dueño): Playwright CLI instalado (reemplaza al MCP), `DESIGN.md` propio en la raíz;
  Taste-Skill leída y descartada (choca con marca y verdad). Detalle en DECISIONS.
- 👤 Redes por red (11/12): 6 propuestas para que cada red reciba una pieza nativa (skill propia, cortes por red,
  carruseles, video largo semanal en YouTube, Facebook 35–65, estudio de referentes). Falta que el dueño elija.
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
