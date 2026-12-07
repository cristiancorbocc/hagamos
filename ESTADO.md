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
| 09:00 | Mejora diaria: lugares (todas las categorías, todos los barrios), fotos, revisión de diseño UX/UI, blog, 3 propuestas | Rutina nube `trig_01N918exM2aYCrsZiMxYGNNM` | `DECISIONS.md`, `context/product-roadmap-log.md` |
| 10:00 diario | Analista SEO/GEO: auditoría técnica (`check-seo.mjs --reporte`), quick wins, `/planes`, GEO; mejora y publica solo | Rutina nube `trig_0198rWHC3DmnDLxdpXJL9WSo` | `content/seo/prioridades.md`, `content/seo/auditoria.md` |
| Cada build (mín. 03:30 diario) | Landings `/planes/<barrio>-<intención>` (4+ planes), fecha real en hoy/finde/gratis, `llms.txt`, sitemap | `agenda-diaria.yml` (publica aunque no haya cambios) | `dist/` |
| 10:30 | Avisar a buscadores (IndexNow) | Actions `buscadores.yml` | — |
| 08:00, 10:30, 12:30, 15:30, 17:30, 18:30, 20:30, 22:00 | Publicar en IG, FB, TikTok, YouTube y Threads (Threads: texto + link, solo la pieza de su turno) | Actions `redes.yml` (cron + Worker `infra/reloj-redes`) | `content/social/publicado/`, `datos/` |
| Lunes 18:00 | Segunda pasada de la agenda (Turismo BA publica su semana tarde) | Actions `agenda-diaria.yml` | `content/events.json` |
| Lunes | Resumen semanal, reporte semanal, banco sin créditos | Actions `semanal.yml`, `reporte-semanal.yml`, `banco-libre.yml` | `content/semanal/` |
| Cada push a main | CI completo + deploy de Cloudflare Pages | `ci.yml` + Cloudflare | — |

## Cambios recientes (lo último arriba)

- **07/12/2026 · Mejora diaria:** revisión rotativa lote 1 (10 lugares con fuente oficial y `verified` 07/12); +8 lugares verificados (bares ocultos de Palermo y Núñez, vermutería de Villa del Parque, bodegón Los Bohemios): 275 lugares; 3 propuestas nuevas (#10 a #12) esperan "Aprobado". Pendiente: blog (guías de Navidad/Año Nuevo, prioridades #4 y #5), fotos de los 8 nuevos (hoy con placa), UX del día. Próximo paso: lote 2 de la revisión y más lugares con fuente (experiencias como paintball sin fuente reciente).

- 07/12 (dueño: "el listado de todas las escapadas de un vistazo no genera valor"): **chau tabla "Todas las
  escapadas, de un vistazo"** en `/escapadas` (las tarjetas y filtros ya lo dicen). La ficha conserva su comparativa
  con las vecinas. De paso: la agenda solo lista planes con alguna función de hoy en adelante (`setAgendaData`), igual
  que las fichas que se generan: Familia y la barra de categorías linkeaban a fichas que ya no existían.

- 07/12: `DIAGNOSTICO_ARQUITECTURA.md` al día con el cierre del 06/12 (fotos 100% reales, listas de YouTube por
  serie, pieza de reemplazo del after office, QA 80/80 y 12 flujos).

- 06/12 (noche, dueño: "segunda ola"): **velocidad móvil, Mi salida, votar y Elegí por mí**. `/lugares` arranca con
  24 tarjetas (de todas las zonas) + "Mostrar más" + índice liviano de las 267 fichas; créditos de fotos a
  `/creditos-fotos`; el trozo de la ruta se precarga antes de montar (`src/preloadRoute.ts`: chau "Cargando…" y salto
  del pie) y el CSS de /escapadas, /mapa y /guardadas va en el HTML. Lighthouse celular local en `/lugares`: TBT
  ~300–970 → **121–202 ms (mediana 133)**, CLS 0,605 → **0**, rendimiento 45–65 → **88–95**; `/escapadas` CLS 0,605 → 0.
  **Mi salida** (5 paradas en el navegador, panel con minutos a pie y recorrido en Maps), **/votar** ("¿Cuál hacemos?"
  por WhatsApp, sin backend), **Elegí por mí** (portada y /planes), **Abierto ahora** (solo horarios confirmados +
  calles), **Sin auto** en escapadas y pie "Sin foto todavía" en placas. El .ics ya existía. `qa:flujos` 12/12,
  `qa:visual` 80/80.

- 06/12 (22:45, dueño: "el perfil completo es nuestra vidriera editorial"): **armonía de feed y coherencia de
  perfil**. Familias de portada A/B/C alternadas (grilla 3×N), guardia que re-estiliza en vez de frenar
  (`feed-armonia.mjs`; `render.mjs` y `validate.mjs <fecha> --armonizar`), secuencia en
  `content/social/feed_secuencia.json`, portada oficial (`portada.mjs`; `remotion/src/grilla.ts`) como cover del reel,
  primer cuadro del video y miniatura de YouTube; hilo del día (Finde en CABA / Radar de Barrio / Sin Auto) y Threads
  como bitácora. Assets de perfil en `public/marca/perfil/`, guía `docs/IDENTIDAD_PERFILES_REDES.md`. Simulación de 8
  turnos del 08/12: 0 quiebres (`seleccionar.mjs --simular 2026-12-08`). Rige desde la tanda del 08/12. El robot
  crea y llena las listas de YouTube por serie. Equipo de redes al día (playbook §11, agentes, skill de calidad; 07/12).
- 06/12 (noche, dueño: "100% de planes con referencia fotográfica"): **toda tarjeta y ficha con foto real**. Exacta
  (lugar, sala o escapada) o de referencia de su categoría con "Foto ilustrativa" (pie discreto abajo), sin repetir
  en la misma pantalla (`src/photos/referencia.ts`, `PhotoScope`). 68 fotos nuevas en `public/fotos/pool/ref-*`.
  Antes: 95 de 266 actividades y 28 de 267 lugares con placa; ahora 0 (flujo `fotos-sin-repetir` de `qa:flujos`).
- 06/12 (noche, dueño: "Sí, borralo y cambialo… para publicarlo el miércoles"): **baja del after office del domingo**
  con la cola `content/social/borrar.json` (IG, FB y Threads; `publish.mjs` la procesa en cada turno, 3 intentos, sin
  frenar el turno; lo borrado va a `borrados.json`). La pieza vieja lleva `"borrado"` y no entra al top 5 de YouTube.
  El after office pasó al **miércoles 09/12 18:30** (`2026-12-09-7`): mapa táctico con los mismos 5 bares y capa gráfica
  (no tienen foto libre), contexto "semana" con after office habilitado.
  Reemplazo para esta noche: `2026-12-06-9` (horario del dueño 21:45, sale con el turno de las 22:00): finde XL, hoy
  Las Cuartetas y el lunes Parque Chas y Barrio Rawson (paseos públicos, abiertos el no laborable).
- 06/12 (noche): **regla de 4 h en las cinco redes** (dueño: "Sí, aplicala"): una pieza con un evento que empieza en
  menos de 4 h (hora de Buenos Aires), es hoy sin hora o terminó no sale en ninguna red (queda anotada como
  `omitido` en `publicado/`); YouTube saltea lo de ayer que ya no llega y sube la siguiente. Al armar la cola
  (`validate.mjs`, desde la tanda del 08/12) se frena antes: cada evento tiene que empezar 4 h después del turno.
- 06/12 (noche): **Motor de Contexto Calendario y Realidad Porteña** (dueño, tras el "after office del lunes"
  publicado el domingo 6, víspera del lunes 7 no laborable y el martes 8 feriado). `content/feriados-ar.json` (2026 y
  2027, Ley 27.399; trasladables 2027 sin decreto con `confirmado: false`) + `contexto-temporal.mjs` (día real ART,
  franja, feriado, víspera, finde largo/XL, días libres, after office, clima CABA por hora, `mood_calendario` y ángulo)
  + `seleccionar.mjs` (contexto por turno + candidatos filtrados; `--simular <pieza>` = dry-run de las 5 redes). El
  radar guarda `<fecha>.clima.json`. `validate.mjs` (también al publicar) frena desde el 07/12: after office fuera de
  día hábil, "mañana se labura" en víspera de feriado, "finde largo" inventado, lugares sin apertura confirmada en
  feriado (`abreFeriado` con fuente; parques/paseos públicos gratis pasan) y aire libre con ≥60 % de lluvia; desde el
  08/12 cada pieza lleva `"contexto"`. Las 2 piezas del lunes 7 se rehicieron (sin Ecoparque, Prohibido No Tocar ni
  Temaikèn; Tortoni y Recoleta con fuente de apertura). Simulación: `reports/contexto-prueba/`.
- 06/12 (noche): **guardián de UX/UI** (`guardian-ux`, 07:15) + `npm run qa:flujos` (9 recorridos con Playwright;
  `content/guardian/flujos.json`), sistema en `docs/UX_UI.md`. **Barra fija en el celular** en las fichas ("Mandar al
  grupo" y "Cómo llegar", GA4 `whatsapp_barra`/`barra`). Auditoría UX mobile-first: "← Volver" con filtros y scroll,
  filtros en la URL, contraste AA, QA visual 72/72.
- 06/12 (noche): **redes**: plantilla de video APROBADA (`ESTILO_NUEVO_APROBADO = true` desde el 08/12; referencia
  `reports/redes-editorial-prueba/test-reel-final.mp4`) y **voz evolutiva** (`voz_registro.json`: cierres y perfiles
  que rotan y aprenden; estándar en todos los formatos, duelo de prueba `test-reel-duelo.mp4`). **Threads como 5.ª red**
  (`threads.mjs`: texto + link medido, regla de 4 h, sin repetir URL en 7 días; primer post 06/12 20:43). **Motor de
  formatos 70/20/10** (`formatos_activos.json`, `evolve-formats.mjs` los lunes). Redes editoriales desde el 08/12
  (voz adulta, 45 días sin repetir visuales, LEARNINGS).
- 06/12: **SEO/GEO diario** (`check-seo.mjs` en el check, 0 huérfanas, `docs/SEO_GEO.md`), 37 landings `/planes`,
  fecha real en hoy/finde/gratis, `llms.txt` ampliado, "Combinar con algo cerca".
- 06/12: **curaduría 100% autónoma** con Quality Gate (solo se descarta lo grave; el resto sale con aviso), protocolo
  en 4 capas (`docs/PROTOCOLO_CURADURIA.md`), 26 escapadas, agenda diaria 03:30.
- 06/12: seguridad (historial y workflows sin secretos, Firecrawl como plan B), Actions al mínimo (~1.500 min/mes),
  limpieza de archivos viejos, 12 lugares y 5 páginas de barrio nuevas.

## Pendiente

- 👤 Dueño (perfil, una vez): subir `public/marca/perfil/avatar.png` como foto de perfil en las 5 redes, copiar las
  bios de `docs/IDENTIDAD_PERFILES_REDES.md` §1, crear las 4 destacadas de Instagram con sus portadas, los banners de
  YouTube y Facebook. Las 3 listas de YouTube las crea y llena el robot solo (06/12, dueño).
- 08/12: primera corrida con portada antepuesta en Actions (ffmpeg de Ubuntu): mirar que el video del 08/12 arranque
  con la portada y que el reel de IG tome `cover_url`. Si YouTube rechaza `thumbnails.set` (canal sin verificar), queda
  el aviso en el reporte.
- 07/12: mirar en `content/social/borrados.json` que el robot de las 22:00 del 06/12 haya borrado el after office en
  IG (reel + historia), FB y Threads. Si Instagram rechaza el DELETE (API nueva de dic. 2025), queda con `noBorrado`
  y hay que borrarlo a mano. 👤 TikTok fue a la bandeja de borradores: si lo publicaste a mano, borralo desde la app de TikTok.
- Feriados 2027: falta el decreto de días no laborables turísticos y confirmar los 4 trasladables (`confirmado: false`).
- 👤 Dueño (UX): ¿sacamos la etiqueta chica arriba del título de la portada ("Planes en Buenos Aires")? `impeccable`
  la marca como recurso a evitar.
- **"Abierto ahora" arranca solo con calles y barrios** (`PASEO_CALLEJERO`, 11): `PLACE_HOURS` está vacío porque no
  hay horarios verificados en la base. El curador tiene que cargar ~10 por día con fuente (skill `hagamos-lugares`).
- Mirar el Lighthouse del CI después del deploy (local: /lugares 88–95, /agenda 88, /escapadas 90) y en GA4 los
  eventos nuevos `salida_toggle`, `salida_open`, `share` con `label=votar_whatsapp`, `vote`, `decisor`.
- Ningún plan disponible se descarta (dueño, 06/12 noche): el Quality Gate solo saca lo terminado, repetido, con fuente caída, sin hora de inicio o a más de 4 h; el resto sale con aviso y el curador lo completa.
- Muchas fichas de lugares no tienen `source` (47 de 267; 32 tampoco tienen fecha de verificación): a esas 32 no se
  les pueden afirmar atributos en redes hasta verificarlas. La foto del Parque Saavedra en Commons es del "Barrio Parque Saavedra": revisar que muestre el parque.
- `watch` sobre la v2 (otra sesión) marcó detalles chicos que siguen en la v3: "Para innovar" entra por el borde
  izquierdo en la animación del cierre y en el mini-mapa el 3 tapa al 2.
- Solo 48 lugares de porteños tienen foto real libre (Commons no ilustrativa); sumar fotos reales de lugares de barrio
  para que la regla "ninguna parada sin foto" no achique demasiado los recorridos.
- Banco visual: con 45 días de bloqueo quedan 63 fotos de Pexels y 14 del banco libre usables al 08/12; el resto sale
  con capa gráfica. Sumar fotos atmosféricas (`banco-libre.yml` ya busca por categoría) o fotos propias del dueño.
- Motor evolutivo: un ALWAYS_ON que rinde mal no baja solo (el pedido solo pidió graduar/archivar TESTING); revisar
  cuando haya 3-4 semanas de datos. El score inicial de duelo (3) y mapa-barrio (2) es un proxy de formatos viejos.
- Ojo con el CI: los cambios en `content/**` (agenda curada) ya no pasan el control completo en GitHub; los curadores corren `npm run check` antes de pushear y Cloudflare frena si el build falla.
- GA4 cuenta pruebas de localhost y bots: falta excluirlos.
- Barrios sin gastronomía: Agronomía, Constitución, La Paternal, Parque Avellaneda, Versalles, Villa Real,
  Villa Riachuelo, Villa Soldati (`docs/ANALISIS_PLANES_BARRIOS.md`).

## Próximos pasos

1. 07/12: primera corrida de los curadores (01:00) y de `agenda-diaria.yml` (03:30): mirar `content/curaduria/descartes.md` (se esperan 8 duplicados y 4 vencidos) y que haya habido deploy.
2. 07/12 06:00: la rutina de redes arma las piezas del 08/12 (martes feriado, finde XL) con la grilla 70/20/10 y el
   `"contexto"` de `seleccionar.mjs`; mirar que pasen `validate.mjs` (si algo frena, el turno no sale) y que los
   lugares tengan apertura confirmada el feriado.
   Lunes 14/12: primera corrida de `evolve-formats.mjs` (difícil que ya gradúe: hacen falta 3 pruebas medidas a 48 h).
3. Primera corrida de los curadores a la 01:00 y de la revisión de diseño (07/12): mirar sus bitácoras y que
   informen la cuota 40/40/20 y los minutos OSRM.
4. Mirar que los 8 turnos de redes de mañana salgan a horario con el Worker y el respaldo nuevo.
5. Seguir sumando 10–15 lugares por día hasta la meta 10x (750).
