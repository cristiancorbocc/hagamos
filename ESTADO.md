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
| 08:30 | Contactos comerciales: lee el Gmail del proyecto (solo lectura), suma los nuevos a la planilla privada de Drive e informa | Tarea programada **local** de la app de escritorio (`che-hagamos-contactos-comerciales`; corre solo con la compu prendida y la app abierta) | Planilla "Che, hagamos — Contactos comerciales" (Drive del dueño, nunca el repo) |
| 09:00 | Mejora diaria: lugares (todas las categorías, todos los barrios), fotos, revisión de diseño UX/UI, blog, 3 propuestas | Rutina nube `trig_01N918exM2aYCrsZiMxYGNNM` | `DECISIONS.md`, `context/product-roadmap-log.md` |
| 10:00 diario | Analista SEO/GEO: auditoría técnica (`check-seo.mjs --reporte`), quick wins, `/planes`, GEO; mejora y publica solo | Rutina nube `trig_0198rWHC3DmnDLxdpXJL9WSo` | `content/seo/prioridades.md`, `content/seo/auditoria.md` |
| Cada build (mín. 03:30 diario) | Landings `/planes/<barrio>-<intención>` (4+ planes), fecha real en hoy/finde/gratis, `llms.txt`, sitemap | `agenda-diaria.yml` (publica aunque no haya cambios) | `dist/` |
| 10:30 | Avisar a buscadores (IndexNow) | Actions `buscadores.yml` | — |
| 08:00, 10:30, 12:30, 15:30, 17:30, 18:30, 20:30, 22:00 | Publicar en IG, FB, TikTok, YouTube y Threads (Threads: texto + link, solo la pieza de su turno) | Actions `redes.yml` (cron + Worker `infra/reloj-redes`) | `content/social/publicado/`, `datos/` |
| Lunes 18:00 | Segunda pasada de la agenda (Turismo BA publica su semana tarde) | Actions `agenda-diaria.yml` | `content/events.json` |
| Lunes | Resumen semanal, reporte semanal, banco sin créditos | Actions `semanal.yml`, `reporte-semanal.yml`, `banco-libre.yml` | `content/semanal/` |
| Cada push a main | CI completo + deploy de Cloudflare Pages | `ci.yml` + Cloudflare | — |

## Cambios recientes (lo último arriba)

- 07/12 noche, redes (dueño): **ningún turno vacío** (`reemplazo.mjs`: la pieza que no llega a la regla de 4 h o el
  turno sin pieza se cubre con una reserva de `content/social/reserva/`, misma hora; la original queda en
  `reemplazadas/`). **YouTube recibe las 8 piezas en su turno** (causa raíz del faltante: tope de 5 por día por una
  cuota que ya no se cobra así; `videos.insert` tiene 100 por día) y `YOUTUBE.md` mide qué funciona en Shorts en cada
  turno (placas 460 vistas contra 122 de Remotion; título con número + categoría + momento; playbook §17 y §18).
  Rutina: ≥2 carruseles por día, gancho con momento concreto y 1 reel de prueba por día (van 0 de prueba y 20 normales).
  **Pendiente:** reservas para feriados (ninguna valida: museos cierran martes, 25/12 y 1/1; El Cuartito los lunes):
  buscar a mediados de diciembre los horarios de feriado publicados (`abreFeriado`).
  **Cola con 24 h de anticipación** (dueño): la rutina corre 06:00 y 14:00 y escribe el día siguiente completo;
  `cobertura.mjs` avisa en cada turno qué falta de las próximas 24 h (`content/social/cobertura.md`; playbook §19).
- 07/12 noche: **propuesta de sección de juegos** (`context/propuesta-juegos.md`, sin código): `/juegos` con desafío del
  día, ¿De qué barrio es? y ¿Más cerca o más lejos? primero; todo con datos verificados, sin cuenta. 👤 Espera "Aprobado".
- 07/12 noche: **propuesta de Juegos porteños v2** (`context/propuesta-juegos.md`, sin código; dueño: 4 juegos de 40 min
  o más, 2 a 4 equipos, puntaje automático con corrección, best-in-class): Sombrero, **Famoso por barrio** (idea del
  dueño: 100 famosos y su barrio; cultura general, nada de nicho), Tutti Frutti y La Ruta,
  con informe de `guardian-ux`, skill `hagamos-juegos` a crear e impacto en tráfico; reglas, pantallas y puntos de los 4 en `context/juegos-reglas.md`. 👤 Espera "Aprobado".
- 07/12 noche: **propuesta de cuentas de usuario** en `context/propuesta-cuentas-registro.md` (sin código). Recomendación:
  no registrar todavía (76 sesiones/día); Fase 0 sin cuenta (perfil local, listas múltiples, Plan B por clima, trivia
  en casa, pase por link/QR) y cuentas con Google + Cloudflare D1 recién al pasar el umbral. 👤 Espera decisión del dueño.
- 07/12 noche: **colecciones de Ideas** (`/ideas/en-casa`: 68 ideas, 37 nuevas en `missions_casa_claude.json`, en
  su propio trozo de JS; `/ideas/equipos`: 46 ideas de team building para todo el año, con lugares verificados).
  Ideas tiene subsecciones: desplegable en el menú de la compu y pestañas arriba de cada página (A tu medida, En casa,
  Con el equipo, En familia, ¿Qué plan va con vos?). Portada sin banners con foto: "Más formas de buscar" compacto
  (08/12: arreglada en la compu, donde se veía rota; encabezado de tableta en un renglón). Y
  **tanda 11 de diseño** (calendario en tarjetas, "Empieza pronto",
  fichas a dos columnas con mini mapa, transición tarjeta → ficha, embudo con `select_content`). Arreglado el deploy
  roto desde 4f77be1 (un test importaba Remotion). Detalle en `DECISIONS.md`.
- 07/12 noche: la regla de 4 h frenó 17:30 a 20:30 (2 piezas mal planificadas y 1 error de la regla, ya arreglado:
  se juzga el día del plan y las muestras hasta su cierre). **Subtítulos ALWAYS ON** abajo y bien puntuados (§16);
  voz y pantalla dicen lo mismo (sin "Evitá" tachado con voz). Chatterbox no le gustó al dueño: **Elena 70 %**, el
  30 % rota y se mide (`voces` en `voz_registro.json`).
- 07/12 (dueño: galería aprobada, "considerá referencias en caso de ser necesario"): **galería de 3 fotos en la ficha
  de cada lugar** (`PlaceGallery.tsx`): 156 fotos exactas nuevas de Commons en 85 fichas, todas miradas
  (`place-photos.mjs --galeria` → `src/places/gallery.ts`); el resto, referencias con "Foto ilustrativa" sin repetir.
- 07/12: **tandas 1 a 10 de UI** (mapa, búsqueda, destacado, galería, patrón único de filtros con evento `filtro`); detalle en `DECISIONS.md`.
- 07/12 (resto; detalle en `DECISIONS.md`): voz con golpe + promesa y dúo, ningún video sin voz desde el 08/12,
 Pinterest listo y apagado hasta tener claves; reels de prueba en Instagram
  (1 por día); respuestas en Facebook, YouTube y Threads; plan de vistas por red (`docs/PLAN_VISTAS_REDES.md`); X
  descartada; monetización con afiliados y patrocinios marcados (`docs/AFILIADOS.md`), /contacto y base privada de
  contactos comerciales en Drive. Pendiente del dueño: alta en los programas de afiliados.

- **07/12/2026 · Mejora diaria:** revisión rotativa lote 1 (10 lugares con fuente oficial y `verified` 07/12); +8 lugares verificados (bares ocultos de Palermo y Núñez, vermutería de Villa del Parque, bodegón Los Bohemios): 275 lugares; 3 propuestas nuevas (#10 a #12) esperan "Aprobado". Pendiente: blog (guías de Navidad/Año Nuevo, prioridades #4 y #5), fotos de los 8 nuevos (hoy con placa), UX del día. Próximo paso: lote 2 de la revisión y más lugares con fuente (experiencias como paintball sin fuente reciente).

- 06/12 (resumen; detalle en `DECISIONS.md`): segunda ola del sitio (/lugares de a 24, Mi salida, /votar, Elegí por
  mí, Abierto ahora, Sin auto; Lighthouse celular 88–95, CLS 0); 100% de tarjetas con foto real (exacta o de
  referencia sin repetir en pantalla, bancos `ref-*`); guardián de UX/UI (07:15) + `qa:flujos` y barra fija en
  fichas; SEO/GEO diario y 37 landings `/planes`; curaduría autónoma con Quality Gate; seguridad al día.
- 06/12 (redes; detalle en `DECISIONS.md` y `docs/REDES_PLAYBOOK.md`): plantilla de video aprobada y voz evolutiva;
  Threads como 5.ª red; motor de formatos 70/20/10; regla de 4 h en las cinco redes; Motor de Contexto Calendario
  (`contexto-temporal.mjs`, `seleccionar.mjs`, `validate.mjs` frena after office fuera de día hábil, feriados y
  lluvia); armonía de feed (portadas A/B/C, `feed-armonia.mjs`, hilos por serie, listas de YouTube por el robot);
  after office del domingo borrado (cola `borrar.json`) y pasado al miércoles 09/12 18:30.

## Pendiente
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
- 08/12: primera corrida con portada antepuesta en Actions (ffmpeg de Ubuntu): mirar que el video del 08/12 arranque
  con la portada y que el reel de IG tome `cover_url`. Si YouTube rechaza `thumbnails.set` (canal sin verificar), queda
  el aviso en el reporte.
- 07/12: mirar en `content/social/borrados.json` que el robot de las 22:00 del 06/12 haya borrado el after office en
  IG (reel + historia), FB y Threads. Si Instagram rechaza el DELETE (API nueva de dic. 2025), queda con `noBorrado`
  y hay que borrarlo a mano. 👤 TikTok fue a la bandeja de borradores: si lo publicaste a mano, borralo desde la app de TikTok.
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
- GA4 cuenta pruebas de localhost y bots: falta excluirlos.

## Próximos pasos

1. 07/12: primera corrida de los curadores (01:00) y de `agenda-diaria.yml` (03:30): mirar `content/curaduria/descartes.md` (se esperan 8 duplicados y 4 vencidos) y que haya habido deploy.
2. 07/12 06:00: la rutina de redes arma las piezas del 08/12 (martes feriado, finde XL) con la grilla 70/20/10 y el
   `"contexto"` de `seleccionar.mjs`; mirar que pasen `validate.mjs` (si algo frena, el turno no sale) y que los
   lugares tengan apertura confirmada el feriado.
   Lunes 14/12: primera corrida de `evolve-formats.mjs` (difícil que ya gradúe: hacen falta 3 pruebas medidas a 48 h).
4. Mirar que los 8 turnos de redes de mañana salgan a horario con el Worker y el respaldo nuevo.
5. Seguir sumando 10–15 lugares por día hasta la meta 10x (750).
# ESTADO — Che, hagamos

Foto viva del proyecto. Se actualiza al final de cada tarea (protocolo de auto-memoria en `CLAUDE.md`).
Máximo ~120 líneas: reemplazar lo viejo, no apilar. Última actualización: **07/12/2026**.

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
| 08:30 | Contactos comerciales: lee el Gmail del proyecto (solo lectura), suma los nuevos a la planilla privada de Drive e informa | Tarea programada **local** de la app de escritorio (`che-hagamos-contactos-comerciales`; corre solo con la compu prendida y la app abierta) | Planilla "Che, hagamos — Contactos comerciales" (Drive del dueño, nunca el repo) |
| 09:00 | Mejora diaria: lugares (todas las categorías, todos los barrios), fotos, revisión de diseño UX/UI, blog, 3 propuestas | Rutina nube `trig_01N918exM2aYCrsZiMxYGNNM` | `DECISIONS.md`, `context/product-roadmap-log.md` |
| 10:00 diario | Analista SEO/GEO: auditoría técnica (`check-seo.mjs --reporte`), quick wins, `/planes`, GEO; mejora y publica solo | Rutina nube `trig_0198rWHC3DmnDLxdpXJL9WSo` | `content/seo/prioridades.md`, `content/seo/auditoria.md` |
| Cada build (mín. 03:30 diario) | Landings `/planes/<barrio>-<intención>` (4+ planes), fecha real en hoy/finde/gratis, `llms.txt`, sitemap | `agenda-diaria.yml` (publica aunque no haya cambios) | `dist/` |
| 10:30 | Avisar a buscadores (IndexNow) | Actions `buscadores.yml` | — |
| 08:00, 10:30, 12:30, 15:30, 17:30, 18:30, 20:30, 22:00 | Publicar en IG, FB, TikTok, YouTube y Threads (Threads: texto + link, solo la pieza de su turno) | Actions `redes.yml` (cron + Worker `infra/reloj-redes`) | `content/social/publicado/`, `datos/` |
| Lunes 18:00 | Segunda pasada de la agenda (Turismo BA publica su semana tarde) | Actions `agenda-diaria.yml` | `content/events.json` |
| Lunes | Resumen semanal, reporte semanal, banco sin créditos | Actions `semanal.yml`, `reporte-semanal.yml`, `banco-libre.yml` | `content/semanal/` |
| Cada push a main | CI completo + deploy de Cloudflare Pages | `ci.yml` + Cloudflare | — |

## Cambios recientes (lo último arriba)

- 07/12 noche: **propuesta de Juegos porteños v2** (`context/propuesta-juegos.md`, sin código; dueño: 4 juegos de 40 min
  o más, 2 a 4 equipos, puntaje automático con corrección, best-in-class): Sombrero, **Famoso por barrio** (idea del
  dueño: 100 famosos y su barrio; cultura general, nada de nicho), Tutti Frutti y La Ruta,
  con informe de `guardian-ux`, skill `hagamos-juegos` a crear e impacto en tráfico; reglas, pantallas y puntos de los 4 en `context/juegos-reglas.md`;
  08/12 (dueño): armado de la partida con equipos (nombre y color), 2/3/4 preguntas por equipo iguales para todos,
  reloj 30/60/90 s (60 recomendado), **pausa solo entre rondas** avisada antes de empezar y editar puntos en cada
  pausa; lista v2 de **150 famosos** con disciplina (`context/famosos-150.md`): nacimiento en la Ciudad y mes/año
  cruzados en Wikidata + Wikipedia, 16 cambiados por pedido, 10 fuera por datos dudosos, 50 sumados; barrio en 64
  (16 con 2 fuentes). Caricaturas parecidas sin burla, dibujadas por una persona. 👤 Espera "Aprobado" de la lista
  y decisión sobre cotizar ilustradores. Próximo: segunda fuente de los 48 barrios con una sola.
- 07/12 noche: **propuesta de cuentas de usuario** en `context/propuesta-cuentas-registro.md` (sin código). Recomendación:
  no registrar todavía (76 sesiones/día); Fase 0 sin cuenta (perfil local, listas múltiples, Plan B por clima, trivia
  en casa, pase por link/QR) y cuentas con Google + Cloudflare D1 recién al pasar el umbral. 👤 Espera decisión del dueño.
- 07/12 noche: **colecciones de Ideas** (`/ideas/en-casa` por público y tipo; `/ideas/equipos`, 16 ideas de team
  building y fin de año con lugares verificados) y **tanda 11 de diseño** (calendario en tarjetas, "Empieza pronto",
  fichas a dos columnas con mini mapa, transición tarjeta → ficha, embudo con `select_content`). Arreglado el deploy
  roto desde 4f77be1 (un test importaba Remotion). Detalle en `DECISIONS.md`.
- 07/12 noche (dueño: "no quiero que se atrase ningún contenido", YouTube con las 5 primeras, análisis, reels de
  prueba): turno sin pieza → entra una reserva desde 30 min antes; **YouTube sube TODAS las piezas en su turno**
  (causa raíz: tope viejo de 5 por día por una cuota que ya no existe así; `videos.insert` tiene 100 por día); rutina con reglas del análisis (≥2 carruseles por día, gancho con
  momento concreto) y **1 reel de prueba por día** marcado (hasta hoy salieron 0 de prueba y 20 normales).

- 07/12 noche (dueño: "si algo está mal planificado, reemplazalo; siempre mantener la hora"): `reemplazo.mjs` en
  cada turno cambia la pieza que no llega a la regla de 4 h por una del banco `content/social/reserva/` (4: 3 duelos y
  1 anti-plan); la original queda en `content/social/reemplazadas/`. 21:05: 6 h sin publicar; adelantar la de las 22:00 la
  frenaba la variedad de video (3 listas seguidas): sale a las 22:00. **Pendiente:** reservas para feriados (ninguna valida: museos cierran martes, 25/12 y 1/1;
  El Cuartito los lunes); buscar a mediados de diciembre los horarios de feriado publicados (`abreFeriado`).

- 07/12 noche: la regla de 4 h frenó 17:30 a 20:30 (2 piezas mal planificadas y 1 error de la regla, ya arreglado:
  se juzga el día del plan y las muestras hasta su cierre). **Subtítulos ALWAYS ON** abajo y bien puntuados (§16);
  voz y pantalla dicen lo mismo (sin "Evitá" tachado con voz). Chatterbox no le gustó al dueño: **Elena 70 %**, el
  30 % rota y se mide (`voces` en `voz_registro.json`).
- 07/12 (dueño: galería aprobada, "considerá referencias en caso de ser necesario"): **galería de 3 fotos en la ficha
  de cada lugar** (`PlaceGallery.tsx`): 156 fotos exactas nuevas de Commons en 85 fichas, todas miradas
  (`place-photos.mjs --galeria` → `src/places/gallery.ts`); el resto, referencias con "Foto ilustrativa" sin repetir.
- 07/12: **tandas 1 a 10 de UI** (mapa, búsqueda, destacado, galería, patrón único de filtros con evento `filtro`); detalle en `DECISIONS.md`.
- 07/12 (resto; detalle en `DECISIONS.md`): voz con golpe + promesa y dúo, ningún video sin voz desde el 08/12,
  YouTube sube la pieza del día (5 turnos); Pinterest listo y apagado hasta tener claves; reels de prueba en Instagram
  (1 por día); respuestas en Facebook, YouTube y Threads; plan de vistas por red (`docs/PLAN_VISTAS_REDES.md`); X
  descartada; monetización con afiliados y patrocinios marcados (`docs/AFILIADOS.md`), /contacto y base privada de
  contactos comerciales en Drive. Pendiente del dueño: alta en los programas de afiliados.

- **07/12/2026 · Mejora diaria:** revisión rotativa lote 1 (10 lugares con fuente oficial y `verified` 07/12); +8 lugares verificados (bares ocultos de Palermo y Núñez, vermutería de Villa del Parque, bodegón Los Bohemios): 275 lugares; 3 propuestas nuevas (#10 a #12) esperan "Aprobado". Pendiente: blog (guías de Navidad/Año Nuevo, prioridades #4 y #5), fotos de los 8 nuevos (hoy con placa), UX del día. Próximo paso: lote 2 de la revisión y más lugares con fuente (experiencias como paintball sin fuente reciente).

- 06/12 (resumen; detalle en `DECISIONS.md`): segunda ola del sitio (/lugares de a 24, Mi salida, /votar, Elegí por
  mí, Abierto ahora, Sin auto; Lighthouse celular 88–95, CLS 0); 100% de tarjetas con foto real (exacta o de
  referencia sin repetir en pantalla, bancos `ref-*`); guardián de UX/UI (07:15) + `qa:flujos` y barra fija en
  fichas; SEO/GEO diario y 37 landings `/planes`; curaduría autónoma con Quality Gate; seguridad al día.
- 06/12 (redes; detalle en `DECISIONS.md` y `docs/REDES_PLAYBOOK.md`): plantilla de video aprobada y voz evolutiva;
  Threads como 5.ª red; motor de formatos 70/20/10; regla de 4 h en las cinco redes; Motor de Contexto Calendario
  (`contexto-temporal.mjs`, `seleccionar.mjs`, `validate.mjs` frena after office fuera de día hábil, feriados y
  lluvia); armonía de feed (portadas A/B/C, `feed-armonia.mjs`, hilos por serie, listas de YouTube por el robot);
  after office del domingo borrado (cola `borrar.json`) y pasado al miércoles 09/12 18:30.

## Pendiente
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
- 08/12: primera corrida con portada antepuesta en Actions (ffmpeg de Ubuntu): mirar que el video del 08/12 arranque
  con la portada y que el reel de IG tome `cover_url`. Si YouTube rechaza `thumbnails.set` (canal sin verificar), queda
  el aviso en el reporte.
- 07/12: mirar en `content/social/borrados.json` que el robot de las 22:00 del 06/12 haya borrado el after office en
  IG (reel + historia), FB y Threads. Si Instagram rechaza el DELETE (API nueva de dic. 2025), queda con `noBorrado`
  y hay que borrarlo a mano. 👤 TikTok fue a la bandeja de borradores: si lo publicaste a mano, borralo desde la app de TikTok.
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
- GA4 cuenta pruebas de localhost y bots: falta excluirlos.

## Próximos pasos

1. 07/12: primera corrida de los curadores (01:00) y de `agenda-diaria.yml` (03:30): mirar `content/curaduria/descartes.md` (se esperan 8 duplicados y 4 vencidos) y que haya habido deploy.
2. 07/12 06:00: la rutina de redes arma las piezas del 08/12 (martes feriado, finde XL) con la grilla 70/20/10 y el
   `"contexto"` de `seleccionar.mjs`; mirar que pasen `validate.mjs` (si algo frena, el turno no sale) y que los
   lugares tengan apertura confirmada el feriado.
   Lunes 14/12: primera corrida de `evolve-formats.mjs` (difícil que ya gradúe: hacen falta 3 pruebas medidas a 48 h).
4. Mirar que los 8 turnos de redes de mañana salgan a horario con el Worker y el respaldo nuevo.
5. Seguir sumando 10–15 lugares por día hasta la meta 10x (750).
