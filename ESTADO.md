# ESTADO — Che, hagamos

Foto viva del proyecto. Se actualiza al final de cada tarea (protocolo de auto-memoria en `CLAUDE.md`).
Máximo ~120 líneas: reemplazar lo viejo, no apilar. Última actualización: **06/12/2026**.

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

- 06/12 (noche): **regla de 4 h en las cinco redes** (dueño: "Sí, aplicala"): una pieza con un evento que empieza en
  menos de 4 h (hora de Buenos Aires), es hoy sin hora o terminó no sale en ninguna red (queda anotada como
  `omitido` en `publicado/`); YouTube saltea lo de ayer que ya no llega y sube la siguiente. Al armar la cola
  (`validate.mjs`, desde la tanda del 08/12) se frena antes: cada evento tiene que empezar 4 h después del turno.

- 06/12 (noche, dueño: "si hay que automatizar, avancemos"): **guardián de UX/UI** (`.claude/agents/guardian-ux.md`,
  rutina diaria 07:15) + **`npm run qa:flujos`** (8 recorridos de UX con Playwright; frena en CI y corre en producción
  en el robot de las 06:00 → `content/guardian/flujos.json`). Sistema documentado en `docs/UX_UI.md`; bitácora
  `content/ux/bitacora.md`. La revisión de diseño sale de la mejora diaria y del guardián del sitio. QA con puerto
  libre al azar (otra `vite preview` abierta respondía con un sitio viejo).
  Rutina en la nube `trig_01HVHxKLDDiFHBTuCGz282xc` (10:15 UTC); el paso 5b de la mejora diaria ahora solo revisa
  lo que construye ese día. **CI arreglado**: estaba rojo desde la mañana porque `voz-respirada.test.ts` importa
  `remotion/scripts/render.mjs` y Vite quería resolver `@remotion/*` (no se instala en CI); ahora import con `@vite-ignore`.
- 06/12 (noche, dueño: "Sí, agregala"): **barra fija en el celular** en las fichas de actividad, lugar y escapada
  (`src/components/QuickActions.tsx`): "Mandar al grupo" y "Cómo llegar" arriba de las pestañas, solo cuando el botón
  de WhatsApp de la ficha no se ve entero; en la compu no aparece. Se mide aparte en GA4 (`share` con
  `label=whatsapp_barra`, `directions_click` con `label=barra`).
- 06/12 (noche): **voz evolutiva** (dueño: "ese es el estándar… no quiero que el cierre sea siempre el mismo; que
  vayas aprendiendo e iterando, humanizando la voz"). `content/social/voz_registro.json` + `voz-evolutiva.mjs`: 5
  cierres (el aprobado "innovar" ALWAYS_ON + 4 en prueba) y 3 perfiles de voz (aprobada, charla, entusiasta) con
  micro-variación frase a frase de ritmo, tono y pausas. `video.mjs` elige por pieza (sin repetir el cierre del turno
  anterior), la placa final dice lo mismo que la voz, el sello guarda `vozCierre`/`vozPerfil`; `analyze-learnings`
  los mide y los lunes `evolve-formats` gradúa o archiva. El estándar rige para todos los formatos (prueba de duelo:
  `reports/redes-editorial-prueba/test-reel-duelo.mp4`). Versus con voz: portada solo etiqueta y la A del duelo
  ya no queda debajo del karaoke.
- 06/12 (noche): **plantilla de video APROBADA** (`ESTILO_NUEVO_APROBADO = true`, rige desde la tanda del 08/12):
  Elena principal (Tomás 20 % por sorteo fijo), gancho con "¿"/"¡" de un tirón a +9 %/+6 Hz/+10 %, golpe en el
  cuadro 0, portada solo etiqueta barrio · momento, Remotion con los tokens de la web (`marca-check.mjs`), voz ≠ placa,
  cada atributo verificado en la ficha (`guion-verificado.mjs`), prosodia por frase y música en composé, voz respirada
  por bloques, anti-turista y ninguna parada sin foto. Referencia: `reports/redes-editorial-prueba/test-reel-final.mp4`.
- 06/12 (noche): **Threads como 5.ª red, texto primero** (`scripts/social/threads.mjs`, llamado desde `publish.mjs`
  en los 8 turnos): gancho + hasta 3 planes + cierre con link medido (`utm_source=threads`), ≤480 caracteres; texto
  propio opcional en la cola (`threads.text|gancho|cierre|evento|skip`). Regla dura de **4 h** (hora de Buenos Aires:
  si un evento de la agenda nombrado en la publicación empieza en menos de 4 h, es hoy sin hora o terminó, no sale en
  Threads), **sin repetir** la misma URL en 7 días (`content/social/threads-historial.json`), texto controlado con
  los patrones de secretos de `gate.mjs` + links solo a chehagamos.com, sin "app", precios ni marketing.
  `THREADS_MODE=text|video` (video solo si existe el .mp4). Token renovado cada 7 días (`th_refresh_token`) y guardado
  por `redes.yml` con `GH_SECRETS_TOKEN`. Sin secretos se saltea limpio. Prueba:
  `node scripts/social/threads.mjs dry-run [stem] --ahora AAAA-MM-DDTHH:MM`. El dueño creó el perfil de la marca
  (threads.com/@chehagamos), habilitó la API en la App de Meta y cargó los secretos el 06/12 a la noche; Threads solo
  publica la pieza de su turno (hasta 60 min tarde, nunca lo atrasado del día). **Primer post real: 06/12 20:43** (threads.com/@chehagamos/post/DgoD-FIILIw). Publica en `/me`: `THREADS_USER_ID` ya no se usa. En la web: Threads en el pie y en
  `sameAs`; las redes pasaron a una fila de 5 botones de 44 px (ícono + nombre, "@chehagamos" una sola vez).
- 06/12 (noche): **auditoría y mejora UX/UI mobile-first** (skill `impeccable`): "← Volver" y el botón Atrás
  vuelven a la lista **con los filtros** (`?zona=`, `?gratis=`, `?fecha=`, `?q=`) **y al mismo lugar del scroll**
  (`BackLink` y `takeRestoreY` en `src/router.tsx`); filtro de Escapadas en la URL (`?tipo=dia`); agenda sin
  resultados con "Para no quedarte sin plan" (4 actividades próximas); Lugares con "Limpiar filtros" en un toque;
  ficha de actividad con las acciones apenas después de los datos (WhatsApp → Cómo llegar → Ver fuente oficial →
  Guardar → Agendar); "cuándo" de las tarjetas en acento; token `--surface-muted` (el fondo de foto era gris claro en
  modo oscuro); avisos con tinte en lugar de barra lateral; contraste AA en el número del filtro activo de Escapadas.
  Texto falso corregido en 9 lugares: la agenda se actualiza todos los días (no "lunes, miércoles y viernes").
  Test nuevo `src/test/volver.test.tsx`. QA visual 72/72; Lighthouse local: a11y, buenas prácticas y SEO 100, CLS 0,
  velocidad 65–82 en esta compu (avisa bajo 85, no frena).
- 06/12 (noche): SEO/GEO diario con estándar máximo: analista SEO/GEO todos los días (antes cada 48 h); `scripts/check-seo.mjs` en `npm run check` (título, descripción, canonical, un h1, duplicados, links rotos, sitemap; avisos de huérfanas y contenido corto en `content/seo/auditoria.md`); 52 páginas huérfanas → 0 (el mes enlaza todas sus actividades y fechas especiales, /ideas enlaza todas las ideas); fuera del build las actividades sin funciones por delante. Todo el sistema documentado en `docs/SEO_GEO.md`.
- 06/12: **seguridad, Firecrawl, impeccable y watch** (detalle en `DECISIONS.md`): historial (433 commits) y
  workflows sin secretos ni riesgos; `buscadores.yml` → `contents: read`; `gate.mjs` frena workflows sin permisos y
  claves de Firecrawl (`--historial` recorre git). El dueño dejó Actions en "Read" y `GH_SECRETS_TOKEN` fine-grained.
  Firecrawl (API REST, sin MCP) como plan B de los curadores, con la clave en `.env.local`, GitHub y entorno Default.
  `impeccable` solo texto. `watch`: revisión manual de videos **locales** (no baja links), nunca en workflows.
- 06/12: tráfico orgánico y retención: 37 landings `/planes/<barrio>-<intención>` (gratis, lluvia, con chicos, de noche; solo con 4+ planes) + índice `/planes`; fecha real en título y h1 de hoy/finde/gratis y atajos `/hoy`, `/finde`, `/gratis`; 10 quick wins de Search Console (títulos de actividades "en Sala: fechas y horarios", 8 lugares, 3 guías; detalle en `content/seo/prioridades.md`); `llms.txt` con agenda del finde, planes, barrios y escapadas; tablas comparativas en escapadas y "De un vistazo" en 12 guías; botón "Mandar al grupo por WhatsApp" con nombre, barrio, precio/GRATIS, horario y link; "Combinar con algo cerca" (≤15 min a pie) en lugares y actividades.
- 06/12: la prueba de curaduría pasó al sitio: 3 actividades en la agenda (Proa "Industria", Lamisovski Trío y
  "El prisionero de Zenda" en el Recoleta), 5 escapadas nuevas (Ciervo de los Pantanos, Gualeguaychú y su carnaval,
  Rosario, Colón, Morea y la Fiesta del Lechón; ya son 18) y 3 lugares (Smart Plaza Parque Patricios, Patio de los
  Lecheros, Museo Saavedra). Los eventos de fuera de la Ciudad van como actividad de su escapada, sin tocar el formato.
  El test de escapadas ahora acepta hasta la latitud de Colón (-32). Fotos de Commons revisadas a mano: Morea queda
  con placa (la única "Morea" de Commons era Moreda de Aller, en España).
- 06/12 (noche): **8 escapadas nuevas, ya son 26**: La Plata, San Isidro, Escobar (Temaikèn + Jardín Japonés), Monte, Mercedes, Baradero, Punta Indio y Victoria (E. R.). Todas pasan el gate con Nominatim + OSRM; fotos de Commons revisadas. Punta Indio y Victoria solo con medios 2026 (sitio oficial caído): re-verificar.
- 06/12: **curaduría 100% autónoma**: planes y escapadas se publican solos si pasan el Quality Gate (fuente activa, sin vencer, con hora de inicio, ≤4 h con Nominatim + OSRM, sin duplicados); solo se descarta lo grave y el resto sale con aviso (ver 06/12 noche). `agenda-semanal.yml` → `agenda-diaria.yml` a las 03:30 ART. Motor de crecimiento, gastos, permisos y credenciales siguen con aprobación del dueño.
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
- 06/12: **redes a nivel editorial** (desde el 08/12): manual de voz en `.agents/brand-profile.md` + `voz-editorial.mjs`,
  ningún visual repetido en 45 días (`visual_history.json`), capa gráfica propia en Remotion y placas, plantilla
  `ruta`, B-roll atmosférico y loop `analyze-learnings.mjs` → `content/social/datos/LEARNINGS.md`.
- 06/12: Actions al mínimo: `buscadores.yml` solo diario (sin push ni espera de 4 min), `ci.yml` ignora `content/**` y `*.md`, `redes.yml` de 32 a 8 cron (uno de respaldo por turno, 23 min después; el Worker dispara a horario). Estimado: de ~6.000 a ~1.500 min/mes.
- 06/12: limpieza aprobada por el dueño: borradas copias viejas de skills, prompts, plantillas, propuestas descartadas y scripts sin uso (incluido Pollinations); paquete v1.4 movido a `docs/paquete-v1.4/` y roadmaps a `docs/archivo/`. Falta actualizar `ba-visual-director` (menciona `generate_image.py`).
- 06/12: 12 lugares nuevos (speakeasies, bodegones, restaurantes por barrio) y 5 páginas de barrio nuevas.

## Pendiente

- 👤 Dueño (UX): ¿sacamos la etiqueta chica arriba del título de la portada ("Planes en Buenos Aires")? `impeccable`
  la marca como recurso a evitar.
- Velocidad (Lighthouse celular): TBT 400–730 ms en local; mirar el número de CI. Si queda bajo 85, el candidato es
  `/lugares` (más de 260 tarjetas en el HTML inicial). La captura completa de `/lugares` pasa los 30 s de `qa-visual`
  en máquinas lentas.
- 06/12 noche: **ningún plan disponible se descarta** (dueño: "no quiero descartar ninguna actividad o plan disponible"). El Quality Gate solo saca lo terminado, repetido, con fuente caída (404/410), sin hora de inicio (dueño, 06/12 noche) o a más de 4 h; sin altura, barrio raro, verificación vieja o fuente que bloquea robots → se publica con aviso (23 hoy, en el resumen de la corrida de las 03:30) y el curador lo completa. Costo: optativo, mejor si está (`free`/`pago`, nunca el monto). Desde las 22 h tampoco se esconde lo no re-verificado en 14 días: se ve con "Confirmá fecha y horario en la fuente" (dueño: "Sí, que se vean").
- Muchas fichas de lugares no tienen `source` (47 de 267; 32 tampoco tienen fecha de verificación): a esas 32 no se
  les pueden afirmar atributos en redes hasta verificarlas. La foto del Parque Saavedra en Commons es del "Barrio Parque Saavedra": revisar que muestre el parque.
- `watch` sobre la v2 (otra sesión) marcó detalles chicos que siguen en la v3: "Para innovar" entra por el borde
  izquierdo en la animación del cierre y en el mini-mapa el 3 tapa al 2.
- Solo 48 lugares de porteños tienen foto real libre (Commons no ilustrativa); sumar fotos reales de lugares de barrio
  para que la regla "ninguna parada sin foto" no achique demasiado los recorridos.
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
- Falta actualizar la skill `ba-visual-director` (menciona `generate_image.py`, borrado en la limpieza del 06/12).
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
