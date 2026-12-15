# ESTADO — Che, hagamos

Foto viva del proyecto. Se actualiza al final de cada tarea (protocolo de auto-memoria en `CLAUDE.md`).
Máximo ~120 líneas: reemplazar lo viejo, no apilar. Última actualización: **12/12/2026**.

## Corre solo (100% automático, salvo TikTok: el robot deja cada video en la bandeja y el dueño lo publica desde la notificación)

Horas de Buenos Aires (UTC−3).

| Hora | Qué | Dónde | Deja rastro en |
|---|---|---|---|
| 00:20 | Pistas de redes: posts públicos de 6 cuentas de Instagram de planes por noche (24 en total, rotan) (Meta si lo permite; si no, Firecrawl, tope 80 créditos/mes) para que el curador los confirme en la web | Actions `pistas-redes.yml` | `content/curaduria/pistas-redes.md`, `pistas-estado.json` |
| 01:00 | Curador de la agenda (publica solo si pasa el Quality Gate) | Rutina nube `trig_019HZoSK6NDm3bzkRHkDRW5t` | `content/curated-events.json`, `content/agenda/bitacora.md` |
| 02:00 | Curador de escapadas (desde 15/12, para no chocar con el de agenda) | Rutina nube `trig_012wybdKFjxkCaNN2uPhX1Mu` | `src/escapadas/escapadas.ts` |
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
| 08:00, 12:30, 15:30, 18:30, 20:30, 22:00 (6 por día del 14/12 al 31/12; 4 desde el 01/01/2027: 08:00, 15:30, 18:30, 22:00) | Publicar en IG, FB, TikTok, YouTube y Threads (Threads: texto + link, solo la pieza de su turno) | Actions `redes.yml` (cron + Worker `infra/reloj-redes`) | `content/social/publicado/`, `datos/` |
| Lunes 18:00 | Segunda pasada de la agenda (Turismo BA publica su semana tarde) | Actions `agenda-diaria.yml` | `content/events.json` |
| Lunes | Resumen semanal, reporte semanal, banco sin créditos | Actions `semanal.yml`, `reporte-semanal.yml`, `banco-libre.yml` | `content/semanal/` |
| Cada push a main | CI completo (Cloudflare ya no construye: el dueño lo apagó el 10/12) | `ci.yml` | — |
| Cada push, aviso de robot y cada 30 min | **Subida a producción desde GitHub** (arma `main` y lo sube con Wrangler, sin el tope de 500). Si cambió código del sitio desde lo que está en el aire, lint y tests antes del build (10/12, ING-02): en rojo no sube y queda la versión anterior; lo de los robots sale sin esperar | Actions `subida-cloudflare.yml` (`scripts/subida/cloudflare.mjs`; los robots avisan con `avisar`) | `www.chehagamos.com/version.json` |


## Cambios recientes (11/12/2026; el detalle completo está en `DECISIONS.md`, "Registro de cambios del 10 y 11/12")

- **Firecrawl con presupuesto (14/12, dueño: "no quedarnos sin créditos pero tener la agenda más que completa"):** el plan trae 1000 créditos por período (06/12 al 06/01) y quedaban 454 tras gastar 546 en 8 días. Ahora `firecrawl-scrape.mjs` prueba gratis primero (caché del día y lectura directa) y respeta un ritmo parejo (~19 por día; código 3 = sin presupuesto hoy); el robot de agenda tiene prioridad. Pistas de Instagram: las 24 cuentas cada noche por Meta (gratis). El parte muestra el saldo.
- **Piso de 1000 planes (14/12, dueño: "la web no puede tener menos de 1000 planes"):** +262 lugares verificados ese día (comer y noche 78, cultura 108, aire libre 76; fuentes: turismo.buenosaires.gob.ar, buenosaires.gob.ar/cultura, Time Out 2025-2026, La Nación), barrios controlados con USIG; el contador "en la guía" suma también las escapadas (66). Total ≈1050 (669 lugares + agenda vigente + escapadas). El parte del orquestador lee el contador en producción: rojo <1000, amarillo <1100; con amarillo los curadores suman (`docs/PROTOCOLO_CURADURIA.md`). Banco de fotos de referencia agrandado de 401 a 507 (Commons, revisadas a mano).
- **Redes, moldes de video (13–14/12, dueño):** 12 moldes aprobados (skill `hagamos-redes-comunicacion`), TikTok también con música, cortina a −39 LUFS. Formato 14 = comercial de marca (skill `hagamos-video-comercial`, molde `Marca.tsx`), 1 por día del 14/12 al 31/12: el manifiesto v3 sale el 14/12 a las 22:00 (cedió el turno el paseo de Balvanera, en `content/social/retiradas/`). Próximo: pieza 2 del formato 14.
- **Redes, reglas del dueño del 13/12 (0 compartidos en 60 piezas):** nada repetido en el mes (`scripts/social/sin-repetir.mjs`
  en `validate.mjs` y `reemplazo.mjs`: lugar 30 días, tema 1 por semana, historia hasta 2 por semana), Instagram solo reels
  (`SOLO_REELS_DESDE`, publish convierte un carrusel en reel), 4 por día desde ya (08:00, 15:30, 18:30, 22:00, por datos de
  alcance), opinión en Threads OK, vara de 33 cuentas en `referentes/cuentas.json` (mensual), grupos de Facebook no viables
  (API cerrada desde el 22/04/2024). Cola del 14/12 rearmada a 4 sin repetidos (3 retiradas a `retiradas/`). Las 8 reservas
  viejas ya no validan (repiten lugares): hay que escribir reservas nuevas.
- **Voz y número de placa, siempre el mismo puesto (dueño 12/12: "Necesito no vuelva a ocurrir"):** los rankings de bares (10/12),
  heladerías (11/12) y pizzerías (12/12) salieron con la voz contando 3, 2, 1 y las placas 01, 02, 03. Arreglo en `render.mjs` +
  control `scripts/social/puestos.mjs` (frena en `validate.mjs`, sellos de placas y video). Parques del 13/12 08:00 redibujado (PR pendiente del sí). Lo publicado no se tocó.
- **Agenda del 12 al 20/12 (pedido del dueño, 12/12):** 5 obras de teatro independiente con ficha de Teatrina
  (fuente nueva). 8 ferias navideñas de EZ Ferias (Feria Kawaii, Random Navidad, Makers, Mercado Creativo, Ojos Negros,
  Navidead, Yukai Fest, Feria del Bodegón) ya entraron: el dueño aceptó EZ Ferias como fuente de ferias (sin coordenadas).
- **GridX Kart Experience (dueño 13/12, "Quiero que lo sumes a la agenda de chehagamos.com"):** es un karting fijo, no un evento con fecha, así que va en Lugares (`gridx-kart-lanus`, Lanús, zona Escapadas, junto a Go Karts), fuente gridxkart.com.ar. Sin foto propia (usa la de referencia). Push sin `npm run check` local (la sesión en la nube no tenía dependencias): publicado el 13/12; el CI de ese push frenó solo por ortografía ("chicanes", "briefing"), ya sumadas a `.cspell/palabras.txt`; CI en verde desde el 13/12 (revisado 14/12).
- **El juego del calamar: The Experience (dueño 12/12):** sumado a mano a la agenda (`cur-juego-del-calamar-experience-ba-ferial`,
  BA Ferial, Palermo, febrero 2027, fuente oficial; preventa el 15/12) y pieza fuera de turno hoy 18:45 (rehecha 15:50 a pedido del dueño: "no deja en claro qué es"; ahora dice "experiencia en vivo, jugás vos")
  (`cola/2026-12-12-9.json`, `horarioDelDueno`, valida OK). 13/12: verificar en `publicado/` que salió en las 5 redes; cuando
  publiquen fechas exactas, cargar `days` y horario.
- **Fotos con todo su color (dueño 12/12):** las ilustrativas ya no tienen el tinte sepia/gris y ninguna foto se
  desatura (`src/styles/app.css`); el pie "Foto ilustrativa" las distingue.
- **Albus, la mascota, en el sitio y los juegos (dueño 11/12):** 404, estados vacíos y juegos, animado y
  decorativo (`src/components/Albus.tsx`). Publicado el 11/12. **Albus se asoma** (12/12, `src/albus/`): 2 o 3 veces
  por página detrás de tarjetas, portadas y recuadros (mira, chusmea, mariposa, come, camina, se cuelga, cartel
  "¡Compartila!"); sin Albus en el pie ni botón para apagarlo (dueño, 12/12); en Famoso por barrio reacciona a cada jugada y al final invita a compartir el resultado; portadas
  como antes. Publicado con OK del dueño el 12/12 ("me encantó"). Medir el evento `albus` y `utm_campaign=albus` en GA4.
- **Famoso por barrio, feedback de la primera partida (dueño 13/12):** "generó mucho engagement". Video de cómo se
  juega de 3:44 a 1:36 (solo el título de cada ronda); Albus mide contra todo texto visible para no pisar nada; la
  pregunta final ya no revela sola: pausa + botón "Ver la respuesta final". Largo: queda ≈35 min por defecto
  (dueño: "Dejala como está").
- Tablero de 5 números en `context/tablero.md`.
- **Firecrawl:** no hace falta pagar (699 créditos, se renuevan el 6/1; el 429 del 11/12 fue por pedir rápido). Presupuesto aprobado el 12/12: ~80/mes pistas de Instagram y ~40/mes radar; el 30/12 el dueño decide si renueva.
- **Plan de tráfico (dueño 11/12, DECISIONS.md):** guías `/blog/things-to-do-in-buenos-aires-in-january` y
  `/blog/playas-y-rios-cerca-de-buenos-aires`; cierre de redes con motivo para entrar; lista de menciones en
  `context/propuesta-menciones.md` (descartado por el dueño el 11/12: no se contacta a medios).
- **Botones en escapadas y guías + teatros de Corrientes (dueño 11/12):** las tarjetas de escapadas y del blog
  llevan la misma fila de íconos que los planes (WhatsApp, compartir, guardar en escapadas); el menú de compartir
  ahora flota (antes estiraba la tarjeta, también en la agenda). Tipo nuevo "Teatro" con 16 salas de Corrientes y el
  Obelisco (`/lugares/tipo/teatros`, también en inglés en `/en/places`, sección Theaters) y 3 pizzerías (Los Inmortales, El Palacio de la Pizza, La Americana). Faltan:
  Liceo, Picadero y Margarita Xirgu (sin fuente verificada aún); corregir a mano el punto de Lola Membrives y
  Metropolitan (interpolado).
- **Barrios sin planes (11/12):** de 22 quedaron 17: sumadas 5 Colonias Deportivas de Verano 2027 (Parque Patricios, Parque Chacabuco, Saavedra, Parque Avellaneda, Villa Soldati). Las muestras de centros culturales ya terminaron; falta fuente con fechas para el resto (Flores, Lugano, Villa Luro, etc.).
## Pendiente (responsable: Claude salvo 👤)

- **Estrategia de redes fija hasta nuevo aviso (dueño, 14/12):** solo los 12 moldes + 1 comercial de marca por día. El 14/12 y el 15/12 salen 100% en moldes. 15/12: 08:00 Se termina (cine gratis CCR, jueves 17), 12:30 ¿Mito o verdad?, 15:30 El barrio que no te contaron (Barrio Inglés), 18:30 A o B (Don Julio vs El Mirasol de Boedo; corregido el 14/12: el barrio es Almagro, no Boedo), 20:30 Gratis y bueno (finde 18–20) y 22:00 comercial 2 (Escapadas). Los 7 pilotos ya están renderizados con la cortina fija (scratchpad `out/plana-*`). Quedan sin salir: ¿De qué barrio es? (no el mismo día que el Barrio Inglés) y Armá tu salida (habla del viernes: va el 18/12). **Solo moldes desde el 16/12 (dueño, 14/12):** ninguna pieza de formato viejo sale (`esFormatoViejo` en validate.mjs y publish.mjs); un turno sin molde queda vacío, así que cada día hay que producir sus 6 moldes con Remotion (`docs/REDES_MOLDES.md`). El 14/12 el robot había pisado 5 videos de moldes (14/12 20:30 y 15/12): restaurados, y `video.mjs` ya no rearma piezas del dueño. **16/12 listo y en main (14/12):** 08:00 ¿De qué barrio es? (Torre de los Ingleses), 12:30 44 teatros, 15:30 Noche de las Librerías sin sufrir, 18:30 Peñón del Águila o Untertürkheim, 20:30 3 planes de Navidad gratis, 22:00 comercial 3 (Agenda). Próximo: producir los 6 moldes del 17/12 (Armá tu salida va el 18/12) y generalizar la plantilla de «Se termina». **14/12 noche:** la subida a Cloudflare falló toda la tarde por un video de 26,5 MB (15/12 18:30, tope 25 MiB): recomprimido, test `src/social/peso-cloudflare.test.ts` y los 12 videos del 15 y 16/12 verificados en producción.
- **Formato 14, comercial de marca:** fichas en `remotion/moldes/piezas/` (01 manifiesto, 14/12; 02 Escapadas, 15/12, Albus con la acción nueva `valija`); fuentes fuera de git en `C:\Users\ACER\HAGAMOS_fuentes\video-comercial\`. Falta: piezas 3 a 18 (una función por día hasta el 31/12: Agenda, Mapa, Juegos, Lugares…; Armá tu salida recién con el bug de actividades vencidas arreglado), cada una se repite una sola vez (también el manifiesto). Formato 13 (Opinión, solo Threads): 3 borradores mandados sin respuesta, no volver a preguntar.
- **Formato 15, YouTube horizontal (14/12, dueño):** 1 largo por semana, **viernes 09:00**. v2 del piloto «5 escapadas» **aprobada** («Te quedó hermoso el vídeo») y **programada para el viernes 18/12 09:00**: pieza `content/social/cola/2026-12-18-9.json`, solo YouTube, video en `content/youtube/` (pesa más que el tope de Cloudflare), sube en el turno de las 08:00 como privado con `youtube.programar` y YouTube la publica a las 09:00; la poda borra el mp4 después. Criterio en `docs/REDES_MOLDES.md` (formato 15) y skill `hagamos-video-comercial`. Próximo: elegir el tema del 25/12 (feriado: Navidad) y sacar 2–3 Shorts del largo. **Skills `yt-edit`, `yt-chapters` y `yt-retention` (14/12, dueño: "que se sume a la creación de los shorts y los vídeos horizontales"):** instaladas solo en la compu del dueño (`C:\Users\ACER\.claude\skills\`, código revisado); controlan silencios y frases repetidas del `.srt` de la voz antes del render, validan capítulos y leen la retención; no deciden estilo (manda lo nuestro). 👤 Retención: bajar el CSV de YouTube Studio a los 7 días de cada largo (paso a paso en `hagamos-video-comercial`).
- **Bug del sitio visto en las capturas (13/12, sin arreglar):** «3 salidas para este finde» mostró actividades ya vencidas y la fecha «dom 12 dic» (el 12/12 fue sábado). Revisar Armá tu salida (`src/domain/`) con tests.
- **Analytics (13/12):** las primeras capturas del comercial no bloquearon GA4 y Meta y pudieron sumar ~8 visitas de robot ese día; desde `capturas-sitio.mjs` se bloquean.
- **Reservas de redes (13/12):** las 8 de `content/social/reserva/` no pasan "nada repetido en el mes"; la rutina de redes
  tiene que escribir al menos 4 nuevas (y 2 para Navidad y Año Nuevo). El dueño pasó los usuarios exactos (14/12):
  buenosairesrandom, visitandopaisajes y amantesdelmorfi; ya están como pistas de la agenda, falta sumarlos a la vara.

- **Agenda al doble (12/12):** robots de Teatrina (~219 obras), Livepass y AllAccess y radar de los lunes, en main. Verificar el 13/12 en el resumen de agenda-diaria.yml cuántos planes trajo cada uno y si Cloudflare frena a Livepass. **Redes como pista en todos los rubros** (dueño 12/12: "Sí, arrancá así"; sumado a main con su OK el 12/12): robot de pistas 00:20, radar con Firecrawl (10 páginas por lunes) y el curador confirma cada pista en la web. Ver `meta.resultado` en `content/curaduria/pistas-estado.json` tras la primera corrida: si Meta no lo permite, 👤 pedir el acceso avanzado (pasos en `docs/REDES_CONEXION.md`, "Leer otras cuentas").
- **Agenda del 13/12 (03:45):** publicó (Livepass +29) pero quedó en rojo solo porque AllAccess le respondió 403 al robot (Teatrina también, ya era aviso). Las fotos ya no frenan (banco de escena ampliado, 35 fotos, sumado el 13/12). Sumado a main el 13/12 con OK del dueño ("Sumarlo"): AllAccess como `bloquea` (verde esta noche), el curador de la 01:00 cubre Teatrina y AllAccess desde las fichas (gratis; Firecrawl recibe 403 en Teatrina) y el reloj de Cloudflare pide las pistas de redes a las 00:45 si GitHub no las larga (la primera noche no corrieron). 👤 Al sumarlo: volver a pegar `infra/reloj-redes/worker.mjs` en Cloudflare y cambiar la cron (pasos en su README).
- **Scorecard 12/12 (6,6 → 7,3):** Producto 8,5, SEO 8,5, Medición 8,5 (todo compartir lleva UTM por canal y tipo de página; eventos en `docs/ANALYTICS_EVENTOS.md`), Ingeniería 8,5 (tests en node por defecto: un test de componentes lleva `// @vitest-environment jsdom` en la línea 1), Seguridad 8,5 (barrera `src/security/datos-no-confiables.test.ts`), Automatizaciones 7 (minutos de Actions en el parte; voces.yml tope 120 min), Contenido 7,5 (Coghlan sale del noindex), GEO 7 (`@id`/coords, llms.txt, 33 guías con preguntas; panel de citas en IAs `scripts/geo/citas.mjs`, 1.ª medición 14/12), Curaduría 7 (DNS o dominio estacionado sacan recién a la 2.ª corrida; lo sacado vuelve si revive, `content/curaduria/fuera-de-linea.json`; un solo detector de hora), Loop 6,5 (`content/experimentos.json`), Coherencia 8 (docs de redes alineados, `src/coherencia.test.ts`; glosario, solo GRATIS y TikTok contado de verdad el 13/12), Juegos 6,5, Marca 6 (promesas públicas exactas: medición con Google y Meta en el pie; `src/brand/nombre.test.ts`), Redes 5 (reel que pide voz y sale mudo no se publica; Threads tarde deja rastro; el parte mide cada red). Tests que leen `content/social` mockean `estaPodada`: la poda de las 22:00 rompió la subida el 12/12. **Videos:** reintento en las 5 redes (YouTube y Threads sin verificar en un turno real) y fase A de medios verificada (Release `medios-vivos`); después de un día limpio, fase B (`MEDIOS_SOLO_RELEASE = true` + `.gitignore`). CTR-19 y CTR-02 decididas el 13/12 (opción A: solo GRATIS con fuente, sin gasto estimado desde el 14/12; el parte cuenta TikTok publicado, en bandeja o perdido contra la cuenta). 👤 Pendientes: CTR-04/16 cerradas (sin Google Maps desde el 09/12); glosario decidido el 13/12; quién mide las citas en IAs el 14/12; eventos clave de GA4 marcados por el dueño el 13/12 (`save_plan` sí, `guardar` no: es el mismo gesto).
- **Coherencia 12/12:** barrido de textos viejos (cinco redes, git destructivo en guardianes, F01–F20, YouTube 12, horarios de curadores, Remotion, "Hoy sábado") y prueba `src/coherencia.test.ts` en el check. Gasto (CTR-19), TikTok (CTR-02) y Google Maps (CTR-04/16) ya decididos.
- **Palacio Libertad y Complejo Teatral dan 403 a GitHub desde el 09/12:** desde el 12/12 el robot de agenda las lee por Firecrawl (plan B solo ante 403, dueño: "Si, activalo"). Verificar en el resumen de agenda-diaria.yml del 13/12 que digan "plan B". Reloj de Cloudflare con la 5.ª cron (`45 6,7,9 * * *`) pegado por el dueño el 12/12: el 13/12 verificar en Actions que la agenda, Analytics y el guardián salieron a horario o por `workflow_dispatch`.
- **Video de presentación con Albus** (aprobado 11/12): salió el 11/12 en Instagram, Facebook y TikTok (bandeja); Threads no (rechazó la tarjeta del link; arreglo con 👤 OK). YouTube 16:9 como video normal desde la pieza 2026-12-11-9; la versión achicada (2026-12-11-5) no le gustó al dueño; versión rearmada a pantalla completa (celular a la izquierda, Albus más chico y animado, subtítulos arriba de la franja) aprobada al verla: TikTok 11/12 22:00 (2026-12-11-2) y reel de Instagram 12/12 19:00 (2026-12-12-5). 👤 Publicar ese TikTok desde la notificación (y descartar los anteriores), fijar el reel en el perfil y el tráiler de YouTube. Videos hechos afuera del robot: solo con `piezaDelDueno` (DECISIONS 11/12).
- 👤 Lo que espera al dueño, con pasos: `content/orquestador/pendientes-dueno.md` (las destacadas de Instagram con Albus, que arma él desde la app). 👤 Mails de GitHub a chehagamos@: lo cambia el dueño. 👤 Borrar voz.mp3 y happy-alley.mp3 del Drive del proyecto. Search Console: validación de canónicas pedida por el dueño el 11/12 (Google tarda unos días).
- **Firecrawl:** separar 402 (sin créditos) de 429 (límite de pedidos) en `scripts/firecrawl-scrape.mjs`, leer de a una página con pausa y reintentar el 429. Dejar apagado Smart Upgrade.
- 👤 **Monetización (sí a las 3, 11/12):** alta en el programa de afiliados de Civitatis y pasar solo el código; INPI: búsqueda gratis hecha el 12/12 (CHE HAGAMOS, CHEHAGAMOS y CHE, HAGAMOS sin registros; HAGAMOS solo aparece en marcas compuestas, clases 41 y 35 filtradas: 12 y 8 marcas HAGAMOS + otra palabra conviven; la más cercana es HAGAMOS OTRO PLAN, clase 35); búsquedas fonéticas 4267716 y 4267717 pagadas el 12/12 ($ 18.905,90 por QR); esperar resultado (~24 h desde el ingreso) y mandar captura; después presentar CHE, HAGAMOS mixta en 41 y 35 (una solicitud por clase, $ 42.968 c/u al 12/12; paso a paso en DECISIONS, Monetización).
- **Texto viejo:** el resultado de "Elegí por mí" dice "Sumar las dos a mi salida" (`src/components/ElegiPorMi.tsx`); el botón ya se llama "Guardar".
- 👤 Vencimientos: `GH_SECRETS_TOKEN` (renovar-tokens-redes) 06/12/2027 y token del Worker `reloj-redes` 03/12/2027. Avisar al dueño el 03/11/2027 (RED-20).
- **Ciclo semanal que se cierra solo (11/12/2026)**: las pruebas son datos en `context/ciclo-semanal.json`; cada lunes `semanal.mjs` cierra las vencidas (se queda / se repite / se descarta / sin dato), lo escribe en el .md y en `learnings-log.md`, anota la regla como pendiente de aplicar y propone pruebas para los números bajo meta sin prueba (`--hoy AAAA-MM-DD --simular` para probar).
- **Pruebas del ciclo semanal** (`context/ciclo-semanal.md`): P1 piletas cierra 14/12; P2 botón grupo 18/12; P3 collage y giro 3D con la clásica 26/12; P4 redes→sitio (línea base 10 personas/semana, umbral ≥ 25) 18/12; P5 corte corto Reels/Shorts 18/12.
- **Redes, alcance primero:** skill `hagamos-redes-alcance` activa desde la próxima tanda; estudio de cuentas similares lunes 14/12 y primer lunes de cada mes; YouTube largo 16:9 y colaboraciones por API (meta 21/12); al 100% el 21/12.
- **Medición:** 25/12 fichas vencidas (#14), Teatro Colón EN (#11) y Bib Gourmand EN (#20) en Search Console/Analytics; hacia el 23/12 clics de las 5 fichas con nuevos títulos y de Hormiga Negra y Café Plaza Caballito; 28/12 evento `filtro` y embudo de GA4.
- **Meta:** 5.000 personas en diciembre (al 10/12, 271 y ~34 por día: hacen falta ~225 por día); desde enero, mes anterior +20 % (`goal.mjs`).
- **Agenda:** hora de los 8 recitales de la agenda anual; BOM 18 y 19/12; extender las 9 ferias que terminan el 31/12; sin fecha: Premios Jorge Newbery y pesebres. Palacio Libertad y Complejo Teatral dan 403 al robot (`bloquea`, los lee el curador): si el 18/12 no llegó respuesta del Palacio a chehagamos@gmail.com, reintentar una vez avisándole antes. Horarios de buenosaires.gob.ar (403): cargar a mano; vencen a los 45 días (21/01).
- **Contenido:** gastronomía 164 lugares (faltan barrio y coordenadas de Piegari y Gardiner, dirección de 12 Michelin; sin nada en Agronomía, Villa Real, Villa Riachuelo y Villa Soldati); inglés: faltan ~237 lugares, 7 guías y barrios; escapadas 33 en auto, candidatas Brandsen, Azcuénaga, Villa Ruiz, Roque Pérez, Punta Indio, repaso de 4 fichas de avión; Vélez Sarsfield y Villa Lugano sin lugares; 47 lugares sin `source` (no afirmarles atributos en redes) y 31 sin `extra`.
- **Redes:** feriados 25/12 y 1/1 con 2 reservas al aire libre: sumar más (`abreFeriado`) antes del 20/12; feriados 2027 sin decreto de días turísticos y 4 trasladables sin confirmar. Pinterest: acceso estándar pedido el 09/12; al aprobarse, `PINTEREST_SANDBOX=false` y rotar el secreto. La portada repite Caminito en fotos ilustrativas. Voz: "porteño, nada robótico": la que no lo logre sale de la rotación.
- **Técnica:** JS inicial 134,5 de 150 kB y CSS 11,0 de 11; Lighthouse /hoy/palermo 84–85 (TBT 436–517 ms), portada 96; falta `visual.json` del robot de las 6:00; los cambios en `content/**` no pasan el control completo en GitHub (los curadores corren `npm run check`); GA4 limpio desde el 08/12 (la marca de equipo (`esEquipo`, `src/analytics/analytics.ts`)). Skills: Playwright CLI y `DESIGN.md` instalados.
## Video de presentación con Albus: cómo se rearma

Material en `content/social/presentacion/albus/` (qué es cada archivo: su `README.md`). Desde la raíz del repo:

1. `npm ci` (trae `@resvg/resvg-js`) y la fuente Inter instalada en el sistema (resvg usa las del sistema).
2. `mkdir -p .cache/presentacion-albus/capturas .cache/presentacion-albus/ref && cd .cache/presentacion-albus` (`.cache/` no se sube).
3. Capturas del sitio en vivo en un celular, modo claro, 805x1493 px, en `capturas/`: `s2-inicio` (portada), `s3a-agenda`
   (/agenda), `s3b-agenda-gratis` (/agenda con Gratis), `s4-elegi-por-mi` (portada tras tocar "Elegí por mí"), `s5a-guardado`
   (una ficha con "Guardar" tocado), `s5c-tus-guardadas` (panel "Tus guardadas"), `s6b-tortoni` (/lugares/cafe-tortoni),
   `s6-ficha-botanico` (ficha del Jardín Botánico), `s7-escapadas` (/escapadas) y `s8-juegos` (/juegos/desafio), todas `.png`.
   Las originales se perdieron. `scripts/social/presentacion.mjs capturas` saca casi las mismas páginas con Playwright, pero como
   `escena-NN.png` y en otro tamaño: renombrarlas y ajustar `IW`/`IH` en `video.mjs`.
4. Audio igual al aprobado: `ffmpeg -i ../../public/redes/v/presentacion-9x16.mp4 -vn -c:a copy audio.m4a` y usar
   `NUEVO=../../content/social/presentacion/albus/voz AUDIO=audio.m4a`. Para voz nueva: `node content/social/presentacion/albus/fuente/grabar-voz.mjs`
   desde la raíz (edge-tts, `scripts/social/requirements-voz.txt`), bajar "Happy Alley" de incompetech (como `musica.mjs`)
   a `.cache/presentacion-albus/voz/happy-alley.mp3`, `node content/social/presentacion/albus/fuente/datos-nuevos.mjs .cache/presentacion-albus/voz` y usar `NUEVO=voz` sin `AUDIO`.
5. Revisar cuadros sueltos: `NUEVO=… node ../../content/social/presentacion/albus/fuente/video.mjs 9x16 foto 3 12 20 28 40 45` (salen en `ref/`).
   Los toques y zooms de cada escena (`ESC` en `video.mjs`) están medidos sobre las capturas originales: ajustarlos si no caen en el botón.
6. Armar: `NUEVO=… AUDIO=… bash ../../content/social/presentacion/albus/fuente/render.sh 9x16 1080 1920` y `16x9 1920 1080`
   (salen en `seg/final-*.mp4`). Reemplazar `public/redes/v/presentacion-*.mp4` o publicarlo solo con el OK del dueño (pieza con `piezaDelDueno`).

## Próximos pasos

0. 11/12: primer `LEARNINGS.md` con personas por pieza (GA4 con país) y primera puntualidad semanal en el parte.
   Ciclo semanal (`context/ciclo-semanal.md`, el resumen del lunes marca vencidas): P1 piletas (aplicada el 11/12) cierra 14/12, P2 botón grupo 18/12.
1. 11/12: en GA4, que las visitas de los posts lleguen como `facebook / social / pagina`, `threads / social / perfil` y
   `youtube / social / shorts`, y que bajen `facebook.com / referral` y `youtube.com / referral`.
2. 17/12: cerrar RED-01 y RED-02 con 7 días de turnos (4 por día desde el 14/12) (`node scripts/social/puntualidad.mjs`).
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

- **12/12 — Mejora diaria:** +6 lugares (398), 2 guías (bodegones y planes distintos), 10 planes revisados; propuestas #26 a #28 esperan "Aprobado". Pendiente: fotos propias de los 7 lugares nuevos.
