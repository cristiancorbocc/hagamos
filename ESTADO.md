# ESTADO — Che, hagamos

Foto viva del proyecto. Se actualiza al final de cada tarea (protocolo de auto-memoria en `CLAUDE.md`).
Máximo ~120 líneas: reemplazar lo viejo, no apilar. Última actualización: **08/12/2026**.

## Corre solo (100% automático)

Horas de Buenos Aires (UTC−3).

| Hora | Qué | Dónde | Deja rastro en |
|---|---|---|---|
| 01:00 | Curador de la agenda (publica solo si pasa el Quality Gate) | Rutina nube `trig_019HZoSK6NDm3bzkRHkDRW5t` | `content/curated-events.json`, `content/agenda/bitacora.md` |
| 01:00 | Curador de escapadas | Rutina nube `trig_012wybdKFjxkCaNN2uPhX1Mu` | `src/escapadas/escapadas.ts` |
| 03:30 | Agenda + Quality Gate: importa fuentes abiertas, descarta solo lo terminado, repetido, con fuente caída o >4 h (lo demás sale con aviso), build, deploy e IndexNow | Actions `agenda-diaria.yml` | `content/events.json`, `content/curaduria/descartes.md` |
| 04:30 | Analytics diario | Actions `analytics-diario.yml` | `content/analytics/` |
| 06:00 | Social Media Manager + equipo (arma la cola del día) | Rutina nube `trig_01UVC7AjynJQFc7zD8p43qXM` | `content/social/cola/` |
| 06:00 | Robot guardián (recorre producción) | Actions `guardian.yml` | `content/guardian/` (+ `visual.json`, `flujos.json`) |
| 06:30 | Agente guardián (arregla lo roto) | Rutina nube `trig_01FbqQKzyR4YvgwYDAL3GqXv` | `content/guardian/bitacora.md` |
| 07:15 | Guardián de UX/UI (`guardian-ux`): revisión visual y flujos de producción, una superficie por día, arreglos con test | Rutina nube (ver `docs/AGENTES.md`) | `content/ux/bitacora.md` |
| 08:00 | Reporte diario | Actions `reporte-diario.yml` | `content/` |
| 08:00 | Relevamiento gastronómico: 30 fichas de Maps por día en el navegador, anota solo el nivel | Tarea programada **local** `gastronomia-umbral` (compu prendida y app abierta) | `content/gastronomia/` |
| 08:30 | Contactos comerciales: lee el Gmail del proyecto (solo lectura), suma los nuevos a la planilla privada de Drive e informa | Tarea programada **local** de la app de escritorio (`che-hagamos-contactos-comerciales`; corre solo con la compu prendida y la app abierta) | Planilla "Che, hagamos — Contactos comerciales" (Drive del dueño, nunca el repo) |
| 09:00 | Propuestas de difusión: lee el Gmail del proyecto, publica en la agenda lo que trae imagen + datos claros + fuente pública que lo confirme, manda el pedido formal (foto, nombre, horario, link) cuando falta algo y, ya publicada, el link a la actividad; firma "ClaudiA" con logo | Tarea programada **local** (`che-hagamos-propuestas-difusion`; app abierta) | Agenda curada; registro privado en la carpeta de la tarea; criterio `docs/PROPUESTAS_DIFUSION.md` |
| 09:00 | Mejora diaria: lugares (todas las categorías, todos los barrios), fotos, revisión de diseño UX/UI, blog, 3 propuestas | Rutina nube `trig_01N918exM2aYCrsZiMxYGNNM` | `DECISIONS.md`, `context/product-roadmap-log.md` |
| 10:00 diario | Analista SEO/GEO: auditoría técnica (`check-seo.mjs --reporte`), quick wins, `/planes`, GEO; mejora y publica solo | Rutina nube `trig_0198rWHC3DmnDLxdpXJL9WSo` | `content/seo/prioridades.md`, `content/seo/auditoria.md` |
| Cada build (mín. 03:30 diario) | Landings `/planes/<barrio>-<intención>` (4+ planes), fecha real en hoy/finde/gratis, `llms.txt`, sitemap | `agenda-diaria.yml` (publica aunque no haya cambios) | `dist/` |
| 11:30 y 23:30 | **Orquestador / COO**: parte con semáforo (`scripts/orquestador.mjs`), despacha y verifica, control de calidad del día, una mejora medible, 👤 para el dueño | Rutinas nube `trig_01QtiEXT7aiEsLT9WwvieiR6` y `trig_01KdVxuxq7giM4YksDwSk6fT` | `content/orquestador/` |
| 10:30 | Avisar a buscadores (IndexNow) | Actions `buscadores.yml` | — |
| 08:00, 10:30, 12:30, 15:30, 17:30, 18:30, 20:30, 22:00 | Publicar en IG, FB, TikTok, YouTube y Threads (Threads: texto + link, solo la pieza de su turno) | Actions `redes.yml` (cron + Worker `infra/reloj-redes`) | `content/social/publicado/`, `datos/` |
| Lunes 18:00 | Segunda pasada de la agenda (Turismo BA publica su semana tarde) | Actions `agenda-diaria.yml` | `content/events.json` |
| Lunes | Resumen semanal, reporte semanal, banco sin créditos | Actions `semanal.yml`, `reporte-semanal.yml`, `banco-libre.yml` | `content/semanal/` |
| Cada push a main | CI completo + deploy de Cloudflare Pages | `ci.yml` + Cloudflare | — |

## Cambios recientes (lo último arriba)

- **08/12 noche — Fever y boleterías:** el curador barre en cada corrida Fever, Ticketek, AllAccess, Tuentrada, Plateanet, Movistar Arena, Luna Park y Paseo La Plaza y carga lo que falte. Corrida de puesta al día lanzada el 08/12. El parte del orquestador suma "Cobertura de la agenda" (hoy 241 planes; flojos: fiestas 9, ferias 1, gastronomía 3, stand-up 2).

- 08/12 (dueño: "el mini mapa… que sea real, no una referencia"): el mini-mapa de placas y videos es **el mapa real**
  de OpenStreetMap (calles, parques, cementerios, agua, vías; "© OpenStreetMap", ODbL) con alfiler o recorrido
  numerado. `scripts/social/mapa-real.mjs --cola` baja y guarda la geometría en `content/social/mapas/` (~25 KB por
  lugar); los robots dibujan sin red. Sin datos, la pieza sale **sin mapa** (nunca el damero falso) y "Adelantar" la
  redibuja cuando el mapa está. Pendiente: Overpass es lento (502 seguido); el robot baja lo que falta con tope de 4 min.

- 08/12 (dueño: "zonas seguras y buenas prácticas de cada medio"): **una sola zona segura** para todo
  (`scripts/social/zonas-seguras.json`, la más estricta de las 5 redes: 9:16 x 80–880, y 290–1360). Placas, formatos,
  video y Remotion la usan; cada texto se mide al dibujar y un test exige cero afuera. Arreglado: número y mapa de las
  placas animadas en la franja de abajo, subtítulos bajo el título de Shorts, textos bajo los botones. Copy por red
  (`buenas-practicas.mjs`): título de Shorts por palabra, Facebook con 3 hashtags y gancho aparte, avisos "⚠" en
  `validate.mjs`, video fuera de 3–90 s frenado. Lo de hoy y mañana se redibuja solo en "Adelantar" (nunca en el
  turno). Doc: `docs/REDES_BUENAS_PRACTICAS.md`.

- 08/12 (dueño: "la música suena horrible, parece un videojuego de los 90"): las placas sonaban con temas chiptune y
  de dibujito del catálogo CC BY (Faster Does It, Spazzmatica Polka, Fluffing a Duck). Ahora **todo video usa la música
  propia de `banco-musical/`** por vibra; el catálogo CC BY es respaldo sin moods "alegre"/"misterio" y lo ya armado
  con esos temas se rehace solo. Los Shorts de 10:30 y 15:30 se volvieron a subir con música propia (15:30:
  ck-Z11WD9oA) y TikTok de las 15:30 volvió a la bandeja. 👤 Pasar a privado en YouTube Studio los viejos BaL24Ls9tVY
  y IH5IphQsGmI: el token del robot solo tiene permiso de subida ("insufficient authentication scopes").
- 08/12 (dueño): **orquestador / COO y guardián de la marca** (`.claude/agents/orquestador.md`, `/orquestar`): coordina
  a todos los agentes y robots, despacha cada problema a su responsable y verifica, mira una cosa a fondo por día, empuja
  una mejora medible (`content/orquestador/mejoras.md`) y le deja al dueño máximo 3 "👤 Che, falta X" con propuesta
  (`pendientes-dueno.md`). Parte: `node scripts/orquestador.mjs` → `content/orquestador/parte.md`. GA4 suma `traffic`:
  Google, Bing, IAs, redes y directo, 7 días contra los 7 anteriores, con rebote y permanencia. Rutinas: `trig_01QtiEXT7aiEsLT9WwvieiR6` (11:30, Opus) y
  `trig_01KdVxuxq7giM4YksDwSk6fT` (23:30, Sonnet). Primera corrida (08/12 17:15, `content/orquestador/bitacora.md`):
  agenda destrabada (frenada del 05 al 08/12 por `cola.test.ts` sobre piezas ya publicadas; importador corrido),
  `qa-visual.mjs` arreglado para producción (no generaba `visual.json`), informe de redes despachado y `social-8x4.md`
  vuelve a llamar a `redes-datos`.
- 08/12 (dueño: "¿por qué no salió lo de las 15:30?"): **el turno de las 15:30 no salió en ninguna red**. Las 5
  piezas escritas a mano para el feriado (15:30, 17:30, 18:30, 20:30, 22:00) se subieron sin placas (faltó
  `render.mjs`); el video de las 15:30 no se pudo armar y, como ese paso cortaba todo el turno, no se publicó nada
  (dos corridas fallidas, 15:28 y 15:42). Arreglado: placas dibujadas y revisadas (podio con 03-02-01 vía `"numero"` en
  la placa; "30 °C" sin cortar). Blindaje: el robot dibuja solo las placas que faltan (`cobertura.mjs --sin-placas` +
  paso nuevo en `redes.yml`), la cobertura ya no da OK a una pieza sin placas y un video roto no frena a los demás.
- 08/12 (dueño: "en tiempo y en forma, sin retrasos"): **auditoría de redes** (`docs/AUDITORIA_REDES_PUBLICACION.md`).
  Las 15:30 no salió (5 piezas sin placas rompieron el video y el paso cortaba el turno) y las 08:00 salía 6-15 min
  tarde (armaba los 8 videos antes de publicar). Ahora: el robot dibuja placas que falten, arma solo el video del turno,
  publica aunque falle un paso previo, adelanta los videos después y reintenta pushes; orquestador: >5 min = aviso.
  Placas con huella del guion (las viejas se redibujan) y video con voz cortada bloqueado. Las 15:30 salió 16:58.

- 08/12 (dueño): **recorridos a pie en inglés**: `/en/walks` y los 7 recorridos (`src/places/walksEn.ts`), con mapa,
  WhatsApp, hreflang con `/recorridos`, TouristTrip en inglés, llms.txt y links desde /en y el pie.
- 08/12 (dueño): **guías de barrio en inglés**: San Telmo, Palermo y Recoleta (`things-to-do-in-*`), con par
  hreflang a las de español, fotos de Commons revisadas, imagen para compartir y links desde /en y el pie en inglés.
- 08/12 (dueño): **inglés para turistas, arreglos técnicos**. hreflang `es-AR` + `es` → español, `en` y `x-default` →
  inglés (`langAlternates` en `meta.ts`); `og:locale` según idioma + alternativa; llms.txt con sección "## In English";
  marco (menú, pie, migas) en inglés en páginas EN (`src/i18n/langSwitch.ts`, pie diferido `EnglishFooter.tsx`); botón
  EN/ES a la página equivalente y "Read in English" en las fichas con versión EN (`src/places/enIds.ts`). `MonthPage`
  pasó a carga diferida para entrar en el presupuesto de 150 kB.
- **08/12 · Gastronomía:** plan pilar × sello × especialidad (`docs/PLAN_GASTRONOMIA.md`). Sin API ni tarjeta (dueño): tarea local `gastronomia-umbral` a las 08:00 chequea 30 fichas de Maps por día en el navegador, del barrio con menos planes al de más, y anota solo el nivel. Primer lote hecho el 08/12: 30 de 149 (19 pasan el exigente, 6 solo el amplio, 1 no pasa, 3 cerrados, 1 no encontrado).
- 08/12 (dueño): **propuestas de difusión por mail** a diario a las 9, todo automático. Manual de trabajo en `docs/PROPUESTAS_DIFUSION.md` (principios, circuito, receta técnica, modelos de mail, firma ClaudiA, solo web salvo pedido del dueño). Primer caso (Galería Nora Fisch) cerrado: publicado gratis con su imagen y "Confirmado." enviado.
- 08/12, redes (dueño): **12 formatos** (6 nuevos en prueba), tope 2 por formato por día, 6+ distintos por día y 10+
  por semana; **vigencia de 7 días** (`vigencia7.mjs`) y **sello humano** (`sello-humano.mjs`: sin muletillas,
  arranques ni cierres repetidos ni giros de IA). Rigen desde el turno del 08/12 15:30 (playbook §20 a §22). Miércoles
  09 reescrito.
- 08/12, redes: el feriado dejó 5 turnos sin escribir (pocos lugares abiertos, sin fotos libres y reservas de
  lugares cerrados). Cubiertos a mano con placas con capa gráfica; 2 reservas aptas para feriado y aviso de feriados en
  `cobertura.mjs` (playbook §23).
- 08/12: **Firecrawl a v2** (aviso por mail: v1 se apaga el 10/12/2026 15:00 UTC con HTTP 410). `scripts/firecrawl-scrape.mjs` usa `/v2/scrape` con `maxAge: 0` (v2 trae caché de 2 días prendida; el curador necesita la página de hoy) y explica un 410. Probado en vivo con la clave: ok.
- 08/12: **River Plate** (pedido del dueño, hincha): guía `/blog/visitar-river-plate-museo-y-monumental` (museo, tour, Bodegón 1901, cómo llegar, cerca), lugares `estadio-monumental-river` (foto real + galería) y `bodegon-1901`, recorrido `/recorridos/river-plate-y-nunez`, y River mencionado junto a Boca en "3 days" y "barrios para turistas". Tarde: River **el doble que Boca** (guía en inglés `/blog/river-plate-stadium-tour-and-museum`, River en lluvia ES/EN, con chicos, tabla de barrios y portada en inglés; test `river.test.ts`).

- 08/12 (mejora diaria): revisión rotativa lote 2 (10 lugares con `verified` 08/12), +4 bares notables con foto real (279 lugares), propuestas #13 a #15 esperando "Aprobado"; detalle en `DECISIONS.md`.
- 08/12: **SEO/GEO de las páginas nuevas** (`/hoy/<barrio>` con la fecha en el título, `/ideas/en-casa` por público con cantidad, `/ideas/equipos` con tabla "de un vistazo") y **textos enteros en todo el sitio**: ~560 descripciones y 16 títulos cortados a mitad de palabra → corte en frase o palabra entera (`clip`, `escapadaSeoTitles`); `npm run seo` avisa los cortados. Detalle en `docs/SEO_GEO.md`.
- 08/12 (SEO diario 10:00): test `/que-plan-va-con-vos` con texto de los 7 resultados (cortas: 0); títulos de Hormiga Negra y Peñón del Águila; pendiente: 262 descripciones cortadas de la agenda, Navidad en inglés, medir quick wins desde el 20/12.
- 08/12: **Juegos porteños LANZADOS** (`/juegos`, sección del menú; código `src/juegos/`; detalle y QA en `DECISIONS.md`
  y `context/juegos-reglas.md`): 147 famosos con doble chequeo, partidas dinámicas, etiqueta **Beta** en la tarjeta (dueño 08/12), video de cómo se juega,
  **música de fondo** lo-fi y funk alternados (dueño 08/12; `src/juegos/musica.ts`, botón ♪ para apagarla).
  👤 Pendiente: segundo juego (sin registro) y desde el tercero con registro (decidir cuentas); modo tele y presentador.
- 08/12: **Ideas** con foto en toda tarjeta (4 bancos `ref-casa-*`, 56 fotos de Commons miradas; equipos con la foto
  del lugar), subsecciones **A tu medida · Planes caseros · Planes empresariales · Planes familiares · ¿Qué plan va
  con vos?** con pestañas también en resultados, test con barra de progreso, guías con dos llamados ("Chusmeá más
  planes para vos" arriba y "¿Y ahora qué hacemos?" al final, `blog_cta`). **Medición sin robots**: el 98 % de "redes"
  era el lector de links de Meta (ya no se mide), la entrada cuenta una vez y `latest.json` trae `channelsArgentina` /
  `social.byNetworkArgentina`. Google: el feriado del 8/12 trajo 42 de ~75 entradas orgánicas en 14 días y piletas 12
  → priorizar fechas y temporada. JS de entrada en 149,6 de 150 kB: lo próximo, en un trozo aparte.
- 08/12: portada arreglada en la compu, encabezado de tableta en un renglón y auditoría de alineación (subgrid) en 22
  páginas; regla en `docs/UX_UI.md`.
- 07/12: propuesta de cuentas de usuario (👤 espera decisión); redes sin turnos vacíos (`reemplazo.mjs`), YouTube con
  las 8 piezas, cola con 24 h (`cobertura.mjs`); colecciones de Ideas, UI, Pinterest apagado, afiliados (`DECISIONS.md`).
- **08/12 · Guardián UX (agenda, 17/20):** sin arreglos; flujos (14) y a11y en verde. Pendiente: el robot de las 6:00
  no deja `visual.json`. **07/12 · Mejora diaria:** revisión rotativa lote 1, +8 lugares (275), propuestas #10 a #12.
- 06/12 (resumen; detalle en `DECISIONS.md` y `docs/REDES_PLAYBOOK.md`): segunda ola del sitio, 100 % de tarjetas
  con foto real, guardián de UX/UI y `qa:flujos`, SEO/GEO diario y `/planes`, curaduría autónoma; redes con plantilla
  aprobada, Threads, motor 70/20/10, regla de 4 h, contexto calendario y armonía de feed.


## Pendiente

- Redes en hora (08/12): confirmar en vivo el robot nuevo en el turno de las 08:00 del 09/12 (debe salir entre 07:50 y
  08:05) y que "Adelantar videos" deje listos los de mañana; ver por qué el paso "Publicar" cerró en rojo a las 22:00
  del 06 y 07/12 y la historia de IG con error de las 15:30 (hacen falta los registros, con sesión en GitHub);
  confirmar que el robot rearme el video de mañana 17:30 (2026-12-09-2) sin voz cortada.
- Zonas seguras (08/12): confirmar en la próxima corrida que "Adelantar" redibuje las placas y los videos de hoy y
  mañana (`cobertura.mjs --zonas-viejas` vacío al final del día) y mirar un Short con subtítulos en el celular.
- Inglés para turistas (check 08/12): faltan en inglés ~237 lugares, 7 guías, escapadas, barrios y una agenda
  "What's on". JS en 149,7 de 150 kB: lo próximo que sume al paquete principal necesita liberar peso antes.
- 👤 Gastronomía: confirmar el corte. Exigente (4,3★/500/10 años, informado por la sesión de River) o amplio (4★/100/2 años, pedido en la sesión de gastronomía). Hasta entonces no se saca ni se publica nada por el umbral.

- Feriados de redes: 25/12 y 1/1 ya tienen 2 reservas al aire libre; sumar más (y con `abreFeriado`) antes del 20/12.
- Analytics: 9 dimensiones de evento dadas de alta por el dueño el 07/12 (`content_type`, `when`, `momento`, `where`,
  `tipo`, `free`, `abierto`, `item_id`, `label`). Revisar el evento `filtro` y el embudo (entra → `select_content` →
  Cómo llegar/entradas/WhatsApp) el 28/12 y decidir qué queda a la vista.
- 👤 Dueño (voz propia): Chatterbox probado el 07/12 en esta compu (CPU 8 núcleos): anda en español y clona desde
  ~9 s de referencia, pero tarda ~25 veces lo que dura el audio (un reel de 22 s ≈ 9 min; en Actions sería más). No
  entra en el turno: habría que generar la voz la noche anterior. Comparación en `reports/chatterbox/` (no se sube).
  Falta: que el dueño escuche y, si gusta, grabe 1 a 2 minutos (la muestra nunca va al repo público).
- 👤 Dueño (Pinterest): cuenta de empresa lista, etiqueta del sitio publicada y App creada (ID 1651097, uso personal, "Sí, mío"); 07/12: Trial pendiente (Pinterest bloquea la configuración hasta aprobarlo). Al aprobarse: Redirect URI
  `http://localhost:8085/`, correr `pinterest-auth.mjs`, cargar los 3 secretos + variable `PINTEREST_SANDBOX=true` y
  pedir el acceso estándar con un video (`docs/REDES_CONEXION.md` § Pinterest).
- 👤 Dueño (comentarios): permisos para responder: `pages_manage_engagement` en Facebook, re-correr
  `youtube-auth.mjs` (el token actual no lee comentarios) y `threads_read_replies` + `threads_manage_replies` en Threads
  (`docs/REDES_CONEXION.md` § Permisos). TikTok y Pinterest no tienen API para responder.
- 14/12 (lunes): primera lectura de `content/social/reels-prueba.md` (hacen falta 5 reels de cada lado).
- 👤 Dueño (perfil, una vez): subir `public/marca/perfil/avatar.png` como foto de perfil en las 5 redes, copiar las
  bios de `docs/IDENTIDAD_PERFILES_REDES.md` §1, crear las 4 destacadas de Instagram con sus portadas, los banners de
  YouTube y Facebook. Las 3 listas de YouTube las crea y llena el robot solo (06/12, dueño). Guardia y portada oficial
  corren también en el robot de redes en cada turno, sin tokens (07/12, dueño: "sumalo").
- Mirar que los videos arranquen con la portada antepuesta (Actions, desde el 08/12) y en `content/social/borrados.json`
  que el after office del 06/12 se haya borrado (si dice `noBorrado`, borrarlo a mano; 👤 TikTok, desde la app).
- Feriados 2027: falta el decreto de días no laborables turísticos y confirmar los 4 trasladables (`confirmado: false`).
- 👤 Dueño (UX): ¿sacamos la etiqueta chica arriba del título de la portada ("Planes en Buenos Aires")? `impeccable`
  la marca como recurso a evitar.
- **Horarios**: 6 confirmados (07/12). Las páginas de buenosaires.gob.ar (Bellas Artes, Larreta, Casa Gardel,
  Botánico, Reserva, Planetario, Manzana de las Luces) dan 403 a robots y al navegador integrado: cargarlos a mano.
  Curador: ~10 por día (skill `hagamos-lugares`). Vencen a los 45 días (primera tanda: 21/01/2027).
- Mirar el Lighthouse del CI tras el deploy (local 07/12: portada 96 y TBT 93 ms con hidratación; /hoy/palermo 84–85,
  TBT 436–517 ms, CLS 0: candidato a aliviar, el trozo de la página carga fotos, decisor y agenda) y en GA4 `salida_*`,
  `vote`, `decisor*`, `share` con `salida_whatsapp`.
- Ningún plan disponible se descarta (dueño, 06/12 noche): el Quality Gate solo saca lo terminado, repetido, con fuente caída, sin hora de inicio o a más de 4 h; el resto sale con aviso y el curador lo completa.
- Muchas fichas de lugares no tienen `source` (47 de 267; 32 tampoco tienen fecha de verificación): a esas 32 no se
  les pueden afirmar atributos en redes hasta verificarlas. La foto del Parque Saavedra en Commons es del "Barrio Parque Saavedra": revisar que muestre el parque.
- Galería: 31 lugares con foto exacta sin extras (Floralis, MALBA, Areco, Barrio Chino…): sumar `extra` en `place-photos.json`.
- Solo 48 lugares de porteños tienen foto real libre (Commons no ilustrativa); sumar fotos reales de lugares de barrio
  para que la regla "ninguna parada sin foto" no achique demasiado los recorridos.
- Banco visual: con 45 días de bloqueo quedan 63 fotos de Pexels y 14 del banco libre usables al 08/12; el resto sale
  con capa gráfica. Sumar fotos atmosféricas (`banco-libre.yml` ya busca por categoría) o fotos propias del dueño.
- Motor evolutivo: un ALWAYS_ON que rinde mal no baja solo (el pedido solo pidió graduar/archivar TESTING); revisar
  cuando haya 3-4 semanas de datos. El score inicial de duelo (3) y mapa-barrio (2) es un proxy de formatos viejos.
- Ojo con el CI: los cambios en `content/**` (agenda curada) ya no pasan el control completo en GitHub; los curadores corren `npm run check` antes de pushear y Cloudflare frena si el build falla.
- GA4 limpio desde el 08/12 por la tarde (`docs/AUDITORIA_ANALYTICS.md`): antes, de 541 sesiones en 28 días, 160 eran
  personas. Se mide con la primera señal de una persona o a los 8 s a la vista; `?equipo=1` marca dispositivos del
  equipo; el dueño ya configuró GA (casilla de historial apagada, IP interna en Tag Manager, 3 filtros activos,
  retención 14 meses, 7 eventos clave). Mirar "sesiones con interacción" y `latest.json` (filtra hacia atrás).

## Próximos pasos

0. 09/12 11:30: el orquestador verifica agenda en verde, `visual.json`, informe de redes y `traffic` en GA4.
1. 09/12 en adelante: en GA, `blog_cta` (arriba contra final) y el test (cuántos llegan al resultado) con la medición
   ya limpia; comparar las sesiones desde Argentina contra la semana anterior.
2. SEO: páginas de Navidad, Año Nuevo y findes de enero listas con días de anticipación (lo que hoy trae Google).
3. Lunes 14/12: primera corrida de `evolve-formats.mjs` y primera lectura de reels de prueba.
4. Seguir sumando 10–15 lugares por día hasta la meta 10x (750).
