# ESTADO — Che, hagamos

Foto viva del proyecto. Se actualiza al final de cada tarea (protocolo de auto-memoria en `CLAUDE.md`).
Máximo ~120 líneas: reemplazar lo viejo, no apilar. Última actualización: **06/12/2026**.

## Corre solo (100% automático)

Horas de Buenos Aires (UTC−3).

| Hora | Qué | Dónde | Deja rastro en |
|---|---|---|---|
| 01:00 | Curador de la agenda (publica solo si pasa el Quality Gate) | Rutina nube `trig_019HZoSK6NDm3bzkRHkDRW5t` | `content/curated-events.json`, `content/agenda/bitacora.md` |
| 01:00 | Curador de escapadas | Rutina nube `trig_012wybdKFjxkCaNN2uPhX1Mu` | `src/escapadas/escapadas.ts` |
| 03:30 | Agenda + Quality Gate: importa fuentes abiertas, descarta lo curado que no pasa las 6 validaciones, build, deploy e IndexNow | Actions `agenda-diaria.yml` | `content/events.json`, `content/curaduria/descartes.md` |
| 04:30 | Analytics diario | Actions `analytics-diario.yml` | `content/analytics/` |
| 06:00 | Social Media Manager + equipo (arma la cola del día) | Rutina nube `trig_01UVC7AjynJQFc7zD8p43qXM` | `content/social/cola/` |
| 06:00 | Robot guardián (recorre producción) | Actions `guardian.yml` | `content/guardian/` |
| 06:30 | Agente guardián (arregla lo roto) | Rutina nube `trig_01FbqQKzyR4YvgwYDAL3GqXv` | `content/guardian/bitacora.md` |
| 08:00 | Reporte diario | Actions `reporte-diario.yml` | `content/` |
| 09:00 | Mejora diaria: lugares (todas las categorías, todos los barrios), fotos, revisión de diseño UX/UI, blog, 3 propuestas | Rutina nube `trig_01N918exM2aYCrsZiMxYGNNM` | `DECISIONS.md`, `context/product-roadmap-log.md` |
| 10:00 cada 48 h | Analista SEO/GEO | Rutina nube `trig_0198rWHC3DmnDLxdpXJL9WSo` | `content/seo/prioridades.md` |
| 10:00 cada 48 h | Medir quick wins de SEO y `/planes` y probar otra variante de título si no se movieron | Analista SEO/GEO (misma rutina) | `src/seo/quickWins.ts`, `content/seo/prioridades.md` |
| Cada build (mín. 03:30 diario) | Landings `/planes/<barrio>-<intención>` (4+ planes), fecha real en hoy/finde/gratis, `llms.txt`, sitemap | `agenda-diaria.yml` (publica aunque no haya cambios) | `dist/` |
| 10:30 | Avisar a buscadores (IndexNow) | Actions `buscadores.yml` | — |
| 08:00, 10:30, 12:30, 15:30, 17:30, 18:30, 20:30, 22:00 | Publicar en IG, FB, TikTok y YouTube | Actions `redes.yml` (cron + Worker `infra/reloj-redes`) | `content/social/publicado/`, `datos/` |
| Lunes 18:00 | Segunda pasada de la agenda (Turismo BA publica su semana tarde) | Actions `agenda-diaria.yml` | `content/events.json` |
| Lunes | Resumen semanal, reporte semanal, banco sin créditos | Actions `semanal.yml`, `reporte-semanal.yml`, `banco-libre.yml` | `content/semanal/` |
| Cada push a main | CI completo + deploy de Cloudflare Pages | `ci.yml` + Cloudflare | — |

## Cambios recientes (lo último arriba)

- 06/12: skill **`watch`** (solo uso manual local; `gate.mjs` frena cualquier workflow que la nombre):
  `node .claude/skills/watch/watch.mjs <video>` saca 1 cuadro cada 2 s (o `--cada 1.5`, máx. 40) + `hoja.jpg` con la
  zona segura 9:16, `--cortes` y `--audio`; todo en `/tmp/watch-audit/`, `--limpiar` al terminar. Usa el ffmpeg de
  Remotion si no hay otro. Probada sobre el Reel de prueba (no existía `/tmp/test-reel-v2.mp4`): ver hallazgos abajo.
- 06/12: **auditoría de seguridad del repo público** (skill nueva `security-audit`): historial completo (433 commits,
  todas las ramas, `npm run seguridad -- --historial`) sin ningún secreto; 12 workflows revisados: secretos siempre a
  nivel de paso, sin `pull_request_target` ni inyección; `buscadores.yml` no declaraba permisos → `contents: read`.
  El control ahora frena workflows sin `permissions:` y claves de Firecrawl. `npm run seguridad` (con npm audit): ok.
- 06/12: **Firecrawl como plan B de los curadores** (API REST, sin MCP): `scripts/firecrawl-scrape.mjs <url>` cuando
  WebFetch vuelve vacío por JavaScript; nunca para saltar bloqueos. Sin `FIRECRAWL_API_KEY` sale con código 2 y no hace nada.
- 06/12: skill `impeccable` (pbakaus, Apache 2.0) en `.claude/skills/impeccable/`, solo texto (sin su lanzador que baja
  un binario); usarla solo para mejoras visuales.
- 06/12: tráfico orgánico y retención: 37 landings `/planes/<barrio>-<intención>` (gratis, lluvia, con chicos, de noche; solo con 4+ planes) + índice `/planes`; fecha real en título y h1 de hoy/finde/gratis y atajos `/hoy`, `/finde`, `/gratis`; 10 quick wins de Search Console (títulos de actividades "en Sala: fechas y horarios", 8 lugares, 3 guías; detalle en `content/seo/prioridades.md`); `llms.txt` con agenda del finde, planes, barrios y escapadas; tablas comparativas en escapadas y "De un vistazo" en 12 guías; botón "Mandar al grupo por WhatsApp" con nombre, barrio, precio/GRATIS, horario y link; "Combinar con algo cerca" (≤15 min a pie) en lugares y actividades.
- 06/12: la prueba de curaduría pasó al sitio: 3 actividades en la agenda (Proa "Industria", Lamisovski Trío y
  "El prisionero de Zenda" en el Recoleta), 5 escapadas nuevas (Ciervo de los Pantanos, Gualeguaychú y su carnaval,
  Rosario, Colón, Morea y la Fiesta del Lechón; ya son 18) y 3 lugares (Smart Plaza Parque Patricios, Patio de los
  Lecheros, Museo Saavedra). Los eventos de fuera de la Ciudad van como actividad de su escapada, sin tocar el formato.
  El test de escapadas ahora acepta hasta la latitud de Colón (-32). Fotos de Commons revisadas a mano: Morea queda
  con placa (la única "Morea" de Commons era Moreda de Aller, en España).
- 06/12: **curaduría 100% autónoma**: planes y escapadas se publican solos si pasan el Quality Gate (fuente activa, barrio y dirección reales, fecha y hora vigentes, sin vencer, ≤4 h con Nominatim + OSRM, sin duplicados); lo que no pasa se descarta solo. `agenda-semanal.yml` → `agenda-diaria.yml` a las 03:30 ART. Motor de crecimiento, gastos, permisos y credenciales siguen con aprobación del dueño.
- 06/12 (noche): **motor de formatos evolutivo 70/20/10** en lugar de la rotación fija de 6. Registro vivo
  `content/social/formatos_activos.json` (ALWAYS_ON: duelo, mapa-barrio, micro-itinerario; TESTING: anti-plan, zoom,
  clima; 0 pruebas). La grilla (`formatos-editoriales.mjs`) da formato y modo por turno: 70 % explotación por score,
  20 % iteración de un parámetro, 10 % exploración de formatos en prueba (máx. 3 pruebas). `analyze-learnings.mjs`
  carga pruebas/score y el índice promedio en LEARNINGS.md; `evolve-formats.mjs` (lunes, semanal.yml) gradúa con +15 %
  sobre el promedio, archiva con motivo y, si quedan menos de 2 en prueba, deja `content/social/formatos-pedido-id.md`
  para que la rutina de redes de Claude haga I+D con WebSearch y cargue 1 formato nuevo (`--agregar`). Manda desde la
  tanda del 08/12; la cola armada hasta el 07/12 no se tocó.
- 06/12: curaduría en 4 capas (`docs/PROTOCOLO_CURADURIA.md`): fuentes semilla en `content/fuentes-curaduria.json`
  (51), barrios rotativos, nicho, escapadas validadas con `scripts/escapada-ruta.mjs` (OSRM, más de 240 min afuera;
  bandas día/finde), cuota 40/40/20, filtro de 4 datos (fuente, ubicación y viaje, días/horario; el costo no es requisito)
  y deduplicación. Ya están en `curador-agenda` y `curador-escapadas`. Prueba en borrador:
  `content/curaduria/prueba-2026-12-06.md` (los 10 planes pasan, más el Museo Saavedra; Tandil, Mar de Ajó y
  El Palmar quedan afuera por OSRM). Dominios "oficiales" tomados por spam: San Martín, Gualeguaychú turismo, Usina.
- 06/12: **redes a nivel editorial** (obligatorio desde el 08/12, `EDITORIAL_DESDE`): voz adulta y curadora en
  `.agents/brand-profile.md` + 5 skills de redes, control `voz-editorial.mjs`; **6 formatos rotativos**
  (`formatos-editoriales.mjs`: anti-plan, micro-itinerario, duelo, zoom, mapa-barrio, clima) en lugar de F01–F20;
  **ningún visual repetido en 45 días** (`visual-history.mjs` → `content/social/datos/visual_history.json`, lo registra
  `publish.mjs`); capa gráfica propia en Remotion (`remotion/src/editorial.tsx`: tarjeta de revista, badges, mini-mapa,
  grano y color unificado) y en placas (`grafico: true`); plantilla Remotion `ruta`; B-roll atmosférico
  (`atmosfera.mjs`, `busquedas.json` por categoría, preset `marca-unificada` en `ba_visual.py`); voz +13 % con marcas
  por palabra y subtítulos activos; **loop de aprendizaje** `analyze-learnings.mjs` → `content/social/datos/LEARNINGS.md`
  (lo corre la rutina de las 06:00 antes de escribir y el resumen del lunes). Prueba local: 1 Reel y 1 carrusel en
  `reports/redes-editorial-prueba/`.
- 06/12: skills archivadas en `docs/archivo/skills-viejas/` (`frontend-design`, `scheduling-and-queue`,
  `platform-specs-and-validation`); `web-dev` movida a `.claude/skills/`; referencias viejas corregidas.

- 06/12: Actions al mínimo: `buscadores.yml` solo diario (sin push ni espera de 4 min), `ci.yml` ignora `content/**` y `*.md`, `redes.yml` de 32 a 8 cron (uno de respaldo por turno, 23 min después; el Worker dispara a horario). Estimado: de ~6.000 a ~1.500 min/mes.
- 06/12: las 11 skills externas quedaron versionadas en `.claude/skills/`.
- 06/12: limpieza aprobada por el dueño: borradas copias viejas de skills, prompts, plantillas, propuestas descartadas y scripts sin uso (incluido Pollinations); paquete v1.4 movido a `docs/paquete-v1.4/` y roadmaps a `docs/archivo/`. Falta actualizar `ba-visual-director` (menciona `generate_image.py`).
- 06/12: reorganización: `CLAUDE.md` corto con protocolo de auto-memoria, este `ESTADO.md`,
  `DIAGNOSTICO_ARQUITECTURA.md`, 11 skills externas (marketingskills + social-media-skills, solo texto, MIT),
  `.agents/brand-profile.md`, `.agents/product-marketing.md` y skill propia `web-dev`.
- 06/12: curadores a la 01:00; analista cada 48 h; mejora diaria sin priorizar categorías + revisión diaria de diseño.
- 06/12: tarjetas de "Esta semana" parejas (placa de marca cuando no hay foto); límite de CSS 11 kB.
- 06/12: repo público → Actions gratis; las publicaciones de redes volvieron a salir.
- 06/12: 12 lugares nuevos (speakeasies, bodegones, restaurantes por barrio) y 5 páginas de barrio nuevas.

## Pendiente

- Quality Gate en transición: rige completo para lo verificado desde el 07/12. Aplicado hoy a todo descartaría 33 de 152 planes curados (25 sin hora, 5 sin dirección exacta, 4 vencidos, 3 duplicados). El costo NO es requisito (dueño, 06/12 noche). Mirar `content/curaduria/descartes.md`.
- Revisar que las rutinas de la nube de los curadores (`trig_019HZ…`, `trig_012wy…`) lean el archivo del agente y no
  un texto copiado; si copian el texto, sumarles "seguí `docs/PROTOCOLO_CURADURIA.md`".
- 👤 Dueño: para activar Firecrawl, crear la cuenta (plan gratis) y cargar `FIRECRAWL_API_KEY` en `.env.local`, en
  GitHub → Settings → Secrets y en el entorno de las rutinas en la nube de los curadores (las rutinas no leen los
  Secrets de GitHub). Hasta entonces el plan B no corre.
- 👤 Dueño: confirmar que `GH_SECRETS_TOKEN` sea un token fine-grained solo de este repo con "Secrets: write", y que
  GitHub → Settings → Actions → Workflow permissions esté en "Read" por defecto.
- 👤 Dueño: mirar el Reel de prueba (`reports/redes-editorial-prueba/reel-micro-itinerario.mp4`).
  `watch` le encontró (06/12): arranque sin texto en 0,0 s; en 7,5 s "Evitá la fila…" encimado y bajo la franja de
  420 px; nombres de paradas y descripciones dentro de la franja de abajo; subtítulos del Federal sobre la placa
  "Guardalo" (12–13,5 s). Conviene corregir `video.mjs`/`remotion/` antes de aprobar. Si lo aprueba,
  pasar `ESTILO_NUEVO_APROBADO` a `true` en `scripts/social/video.mjs` (voz en off + subtítulos activos en la cola).
- Precios: resuelto el 06/12 ("no me interesan los costos"): ni el sitio ni las redes muestran precio; GRATIS cuando
  la fuente lo dice. Horario solo si está en la base; si no, "confirmalo en la fuente".
- Anti-repetición: visuales ya en 45 días (`visual_history.json`); lugares siguen en 7 días (`variedad.mjs`).
- Banco visual: con 45 días de bloqueo quedan 63 fotos de Pexels y 14 del banco libre usables al 08/12; el resto sale
  con capa gráfica. Sumar fotos atmosféricas (`banco-libre.yml` ya busca por categoría) o fotos propias del dueño.
- Las métricas de redes no traen retención por API: el índice de LEARNINGS la cuenta en 0 hasta que haya dato.
- Motor evolutivo: un ALWAYS_ON que rinde mal no baja solo (el pedido solo pidió graduar/archivar TESTING); revisar
  cuando haya 3-4 semanas de datos. El score inicial de duelo (3) y mapa-barrio (2) es un proxy de formatos viejos.
- Ojo con el CI: los cambios en `content/**` (agenda curada) ya no pasan el control completo en GitHub; los curadores corren `npm run check` antes de pushear y Cloudflare frena si el build falla.
- GA4 cuenta pruebas de localhost y bots: falta excluirlos.
- Barrios sin gastronomía: Agronomía, Constitución, La Paternal, Parque Avellaneda, Versalles, Villa Real,
  Villa Riachuelo, Villa Soldati (`docs/ANALISIS_PLANES_BARRIOS.md`).

## Próximos pasos

1. 07/12: primera corrida de los curadores (01:00) y de `agenda-diaria.yml` (03:30): mirar `content/curaduria/descartes.md` (se esperan 8 duplicados y 4 vencidos) y que haya habido deploy.
2. 07/12 06:00: la rutina de redes arma las piezas del 08/12 con la grilla 70/20/10 (`formatoEditorial` + `motor`);
   mirar que pasen `validate.mjs` (si algo frena, el turno no sale) y que LEARNINGS.md se lea antes de escribir.
   Lunes 14/12: primera corrida de `evolve-formats.mjs` (difícil que ya gradúe: hacen falta 3 pruebas medidas a 48 h).
3. Primera corrida de los curadores a la 01:00 y de la revisión de diseño (07/12): mirar sus bitácoras y que
   informen la cuota 40/40/20 y los minutos OSRM.
4. Mirar que los 8 turnos de redes de mañana salgan a horario con el Worker y el respaldo nuevo.
5. Seguir sumando 10–15 lugares por día hasta la meta 10x (750).
