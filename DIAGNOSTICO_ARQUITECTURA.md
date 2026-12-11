# Diagnóstico de arquitectura — Che, hagamos (actualizado 07/12/2026)

Archivo puente: foto corta de cómo está armado todo, qué cuesta y qué depende de una persona. Detalle en `CLAUDE.md`,
`ESTADO.md` y `docs/AGENTES.md`. La sección 7 resume todo lo implementado el 06/12/2026 (hasta el cierre de la noche).
El 07/12 por ahora solo corrieron los robots (video del día y turnos de redes): sin cambios de arquitectura.

## 1. Estructura

```
src/            sitio (React 19 + Vite + TS strict, router propio, prerender SSR)
  pages/ components/ events/ places/ planes/ salida/ escapadas/ blog/ photos/ seo/ domain/ storage/ weather/ visit/ family/
functions/      _middleware.ts de Cloudflare Pages (cabeceras, redirecciones)
content/        datos y bitácoras (agenda curada, events.json, feriados-ar.json, curaduria/, social/ cola-publicado-
                datos-borrar, seo/, guardian/ con visual.json y flujos.json, ux/)
context/        motor de crecimiento (roadmap, foto del día)
scripts/        37 scripts: prerender, fotos, controles (check-seo, qa-visual, qa-flujos), reportes, indexnow, guardian,
                firecrawl-scrape
  social/       47 scripts de redes (render, video, música, voz SSML y evolutiva, contexto-temporal, seleccionar,
                validación, threads, publicación, motor de formatos, armonía de feed, portada, tablero)
  visual/       banco visual en Python
  security/     gate.mjs   lib/ descargas seguras, GA, formatos
remotion/       plantillas de video (licencia gratis con equipo ≤3)
banco-visual-ba/ banco-musical/   catálogos (binarios fuera de git)
public/         estáticos: fotos, placas y videos de redes, marca, íconos
infra/reloj-redes/   Worker de Cloudflare que dispara redes.yml a horario
.claude/        agents (11, sumó guardian-ux), commands (2), skills (49 carpetas: propias, adaptadas y 11 externas
                versionadas, entre ellas impeccable y watch)
.agents/        contexto de marca para skills externas
docs/           20 documentos (principios, playbooks, planes; nuevos el 06/12: UX_UI.md, SEO_GEO.md,
                PROTOCOLO_CURADURIA.md, IDENTIDAD_PERFILES_REDES.md)
docs/paquete-v1.4/   paquete original (especificación inicial, 10/11/2026); docs/archivo/ roadmaps viejos
```

## 2. Workflows de GitHub Actions

El repo es público desde el 06/12: **minutos ilimitados y gratis**. Todos usan `ubuntu-latest`. Consumo de antes del
recorte medido el 05–06/12 (96 corridas en ~30 h); el estimado de después, con los cambios del 06/12 (§4).

| Workflow | Qué hace | Cuándo (UTC) | Consumo estimado hoy |
|---|---|---|---|
| `ci.yml` | lint, typecheck, tests, build, idioma, ortografía, JSON-LD, SEO técnico, seguridad, Playwright (+ `qa:flujos`), Lighthouse | push a main y PR, salvo commits de solo `content/**` o `*.md` | ~30–40 min/día (antes ~85) |
| `buscadores.yml` | IndexNow | solo a mano desde el 10/12: el aviso sale en la subida, solo con lo que cambió | 0 (antes ~3 min/día) |
| `redes.yml` | portadas del día y guardia de armonía (solo si falta algo), arma video (ffmpeg/Remotion), publica en **5 redes** (IG, FB, TikTok, YouTube, Threads), procesa bajas, baja métricas | 8 cron de respaldo/día + Worker + push de video | ~45 min/día |
| `agenda-diaria.yml` | importa agenda, Quality Gate de curaduría y Escapadas, build garantizado (publica aunque no haya cambios) | diario 06:30, lun 21:00 | ~5 min/día |
| `guardian.yml` | recorre producción + capturas + recorridos de UX | 09:00 | ~5–10 min/día |
| `analytics-diario.yml` | baja GA4 | 07:30 | ~1 min/día |
| `reporte-diario.yml` | reporte del día | 11:00 | ~1 min/día |
| `reporte-semanal.yml` / `semanal.yml` | reportes del lunes | lun 11:30 / 12:00 | ~2 min/semana |
| `banco-libre.yml` | fotos/videos sin crédito (Pexels/Pixabay) | lun 07:17 | hasta 40 min/semana |
| `remotion-prueba.yml`, `videos-banco.yml` | pruebas manuales | solo a mano | 0 si no se usan |

**Total: de ≈ 6.000 min/mes a ≈ 1.500 min/mes.** Todos los workflows con `permissions` mínimos (Actions en "Read" por
defecto desde el 06/12, hecho por el dueño). `GH_SECRETS_TOKEN` pasó a fine-grained.

## 3. Stack por área

| Área | Qué se usa hoy |
|---|---|
| Búsqueda de datos | Sin scrapers propios: los curadores de la nube leen fuentes con WebFetch/WebSearch y respetan robots.txt. **Plan B nuevo (06/12): Firecrawl** (`firecrawl-scrape.mjs`, `FIRECRAWL_API_KEY` en local, GitHub y nube) para páginas con JavaScript. Nominatim + OSRM para km/minutos de escapadas. Commons para fotos. |
| Curaduría | Protocolo (`docs/PROTOCOLO_CURADURIA.md`; ampliado el 09/12): catálogo de 84 fuentes en 6 verticales con auto-aprendizaje, barrido + descubrimiento por barrio, rubro y fecha, triangulación de lo que viene de redes o medios, verificación, Quality Gate (`src/events/qualityGate.ts`, también para Escapadas en `src/escapadas/qualityGate.ts`) y publicación sin aprobación. |
| Imágenes del sitio | **100% foto real** (06/12): exacta del lugar o de referencia por categoría (9 bancos `ref-*`: 5 por categoría con 68 fotos y 4 de casa para las ideas con 56, del 08/12; todas de Commons revisadas una por una; `src/photos/referencia.ts`, `claveDeIdea()`), nunca repetida en la misma pantalla y sin mezclar exactas con referencias; "Foto ilustrativa" como pie discreto. Commons (CC0/PD primero; CC BY/BY-SA con ©, créditos en `/creditos-fotos`) → `sharp` → WebP 640×400 < 80 KB. La placa de marca queda solo como red de seguridad. Nunca IA. |
| Imágenes/videos de redes | Placas con `sharp`, video con **ffmpeg** y **Remotion** (zona segura de 420 px), capa gráfica de marca, subtítulos por palabra; B-roll de Pexels/Pixabay/Commons; 45 días sin repetir visuales (`visual-history.mjs`). Pollinations eliminado del repo. |
| Música | Propia: `compose_track.py` (síntesis) y MusicGen local; mezcla en composé, −14 LUFS con ffmpeg. |
| Voz / TTS | `edge-tts` (Elena por defecto) con **prosodia SSML** (énfasis y pausas), cierres y perfiles que rotan y aprenden con métricas (`voz-evolutiva.mjs`, `voz_registro.json`). Si falla, música sola. |
| Contexto calendario | `content/feriados-ar.json` (2026–2027) + `contexto-temporal.mjs` (día ART, feriado, víspera, finde XL, after office, clima por hora) + `seleccionar.mjs` (candidatos por turno, `--simular`). `validate.mjs` frena lo que no cuadra con el calendario real. |
| Publicación | `publish.mjs` (Instagram Graph, Facebook Graph, TikTok, YouTube Data) + `threads.mjs` (Threads, texto + link, solo `THREADS_ACCESS_TOKEN`). Regla de 4 h en las 5 redes; cola de bajas `content/social/borrar.json`. Freno: `content/social/PAUSA` o `SOCIAL_PAUSED`. |
| Medición | GA4 (`analytics-diario.yml`, `ga-report.mjs` con `channelsArgentina` y `social.byNetworkArgentina` para separar personas de robots; eventos `whatsapp_barra`/`barra`, `blog_cta` arriba/portada/salida), Search Console por el analista, métricas de redes en `content/social/datos/`, motor 70/20/10 (`evolve-formats.mjs`, lunes). |
| QA | `npm run check` (incluye `check-seo.mjs`), `qa:visual` (80/80 el 06/12), `qa:flujos` (12 recorridos en el celular, incluido fotos-sin-repetir), `security/gate.mjs`. |

## 4. Consumo de Actions (aplicado el 06/12/2026)

1. ✅ `buscadores.yml` sin disparo por push: solo el diario. Ahorro ~1.800 min/mes.
2. ✅ `ci.yml` con `paths-ignore` de `content/**` y `**/*.md`. Ahorro ~1.500–2.000 min/mes. Contracara: la agenda
   curada no pasa el CI en GitHub; los curadores corren `npm run check` antes de pushear y Cloudflare frena si el build falla.
3. ✅ `redes.yml` de 32 a 8 cron por día (respaldo del Worker). Ahorro ~300 min/mes.
4. Pendiente chico: `[skip ci]` en todos los robots que commitean (redes ya lo usa).
5. Artefactos y caché de npm: ya estaban bien.

**Seguridad del repo público (06/12):** historial completo sin secretos (`npm run seguridad -- --historial`), ningún
workflow con `pull_request_target`, secretos solo en `secrets.*`, `content/` sin datos personales.

## 5. Qué corre solo y qué necesita a una persona

**100% solo:** curadores (agenda y escapadas, publican sin aprobación si pasan el Quality Gate), agenda diaria 03:30
ART, mejora diaria, analista SEO/GEO (quick wins, `/planes`, auditoría técnica; publica solo), guardián del sitio
(robot + agente), **guardián de UX/UI** (07:15 ART), armado y publicación de redes en 8 turnos y 5 redes con contexto
calendario, bajas de publicaciones por cola, voz y formatos que evolucionan con métricas, renovación de tokens,
IndexNow, reportes, deploy de Cloudflare en cada push, CI.

**Necesita al dueño:**
- Aprobar propuestas del motor de crecimiento ("Aprobado el #N"). Los planes nuevos **ya no** esperan aprobación.
- Cargar o renovar secretos y cuentas; cualquier gasto, cuenta nueva, dominio o cambio de permisos.
- Borrar a mano lo que la API no deja borrar (TikTok; Instagram si rechaza el DELETE).
- Fotos propias del celular cuando no hay foto libre; responder comentarios delicados.
- Decisiones abiertas en `ESTADO.md` (etiqueta de la portada, feriados 2027 sin decreto).

## 6. Limpieza (aprobada por el dueño y hecha el 06/12/2026)

- Borrados: `skills/` (copias viejas), `prompts/`, `PROMPT_PARA_CLAUDE.md`, `DECISIONS_TEMPLATE.md`,
  `package.json.template`, `README_DRIVE.md`, dos propuestas viejas de `docs/`, `scripts/generate_image.py`,
  `scripts/visual/descarga-pollinations.mjs`, `scripts/brand-assets.mjs`, `scripts/build-family-plans.mjs`,
  `scripts/mapa-tarjeta.mjs` y temporales. Todo sigue en el historial de git.
- Movidos: paquete v1.4 → `docs/paquete-v1.4/`; roadmaps y decisiones pendientes viejas → `docs/archivo/`.
- Resuelto después: `web-dev` ya está en `.claude/skills/`; `hagamos-infra` y `hagamos-agent-ops` apuntan a las rutas
  nuevas; `ba-visual-director` ya aclara que `generate_image.py` no existe más.

## 7. Implementado el 06/12/2026 (por área)

**Organización y seguridad**
- `CLAUDE.md` corto con protocolo de auto-memoria, `ESTADO.md`, este diagnóstico y `.agents/` (contexto de marca).
- Limpieza (§6), Actions al mínimo (§4), 11 skills externas versionadas (incluye `impeccable` y `watch`).
- Auditoría de secretos de todo el historial; `GH_SECRETS_TOKEN` fine-grained; Firecrawl conectado como plan B.
- CI arreglado: estaba rojo desde la mañana porque los tests intentaban resolver `@remotion/*` (import dinámico con `@vite-ignore`).

**Curaduría y contenido**
- Curaduría 100% autónoma con Quality Gate y agenda diaria a las 03:30 ART; protocolo en 4 capas con escapadas validadas por OSRM.
- Regla del dueño: **nunca descartar un plan disponible**. Solo sale lo terminado, repetido, con fuente caída, sin
  hora de inicio o a más de 4 h; costo, dirección y barrio dejan de descartar; lo no re-verificado en 14 días se ve
  con "Confirmá fecha y horario en la fuente".
- Agenda: +15 actividades (Bebop, Colón, Konex, Cooperación) y +3 de curaduría; escapadas: **26** en total (5 en la
  curaduría de la mañana y 8 a la tarde: La Plata, San Isidro, Escobar, Monte, Mercedes, Baradero, Punta Indio, Victoria); 3 lugares nuevos y revisión de 5
  (Manzana de las Luces sin túneles).

**SEO / GEO**
- SEO/GEO diario con estándar máximo: `check-seo.mjs` en el check, cero páginas huérfanas, `docs/SEO_GEO.md`.
- 37 landings `/planes/<barrio>-<intención>`, fechas reales en hoy/finde/gratis, `llms.txt` ampliado, "Combinar con
  algo cerca", build diario garantizado y medición de quick wins.
- Threads en el pie y en `sameAs`.

**UX/UI**
- Agente `guardian-ux` (rutina 07:15 ART), `npm run qa:flujos` (8 recorridos en CI y en el robot), `docs/UX_UI.md`.
- Barra fija en el celular en las fichas ("Mandar al grupo" y "Cómo llegar"), "← Volver" con filtros y scroll,
  filtros en la URL, estados vacíos con alternativas, contraste AA, redes en una fila de 5 botones.
- Portada: tarjetas de "Esta semana" parejas.
- **Fotos 100% reales** en tarjetas y fichas (exacta o de referencia por categoría, sin repetir en pantalla): 68 fotos
  nuevas de Commons en 5 bancos de referencia y flujo `fotos-sin-repetir` en `qa:flujos`.

**Redes**
- Nivel editorial: 6 formatos rotativos, voz adulta, 45 días sin repetir visuales, capa gráfica, subtítulos por palabra y LEARNINGS.
- Motor de formatos evolutivo 70/20/10 con registro vivo, graduación semanal e I+D de formatos nuevos.
- **Plantilla de video aprobada** por el dueño: Elena con prosodia SSML, gancho con "¿"/"¡", portada solo con barrio ·
  momento, música en composé, cierre a la web, guion verificado contra el sitio, regla anti-turista. **Voz evolutiva**
  (cierres y perfiles que rotan y aprenden).
- **Threads como 5.ª red** (texto + link, cuenta del token vía `/me`, sin recuperar turnos viejos); primer post 06/12 20:43.
- **Regla de 4 h** en las 5 redes: no sale nada que empiece en menos de 4 h, sea hoy sin hora o haya terminado.
- **Motor de Contexto Calendario y Realidad Porteña**: feriados, vísperas, finde XL, after office solo en día hábil,
  apertura confirmada en feriado y lluvia; piezas del lunes 7/12 rehechas.
- **Cola de bajas** (`borrar.json`): se borró el after office del domingo 6/12 en IG, FB y Threads y pasó al
  miércoles 9/12 18:30.
- Pieza de reemplazo del after office borrado (finde XL: Las Cuartetas el domingo; Parque Chas y Barrio Rawson el
  lunes), salió en el turno de las 22:00.
- **Listas de YouTube por serie**: el robot crea (o encuentra) Finde en CABA, Radar de Barrio y Sin Auto y suma cada
  video a la de su serie (`listaYoutube` en `publish.mjs`; 50 unidades de cuota la primera vez, 1 después).
- Robot guardián con reintentos ante los 429 de Cloudflare.
- **Armonía de feed y coherencia de perfil** (22:45): familias de portada A (foto limpia) / B (placa tipográfica) / C
  (contraste) que se alternan en la grilla 3×N; guardia que re-estiliza la portada si repite familia, layout o color
  (`feed-armonia.mjs`, en `render.mjs` y `validate.mjs --armonizar`); secuencia persistida en
  `content/social/feed_secuencia.json`; **portada oficial** con una grilla maestra (`portada.mjs` con sharp,
  `remotion/src/grilla.ts` + composición `Portada`) que va como `cover_url` del reel, primer cuadro del video (0,2 s) y
  miniatura de YouTube; **hilo del día** (series Finde en CABA, Radar de Barrio y Sin Auto) y Threads como bitácora;
  assets de perfil en `public/marca/perfil/` y guía en `docs/IDENTIDAD_PERFILES_REDES.md`. Simulación de 8 turnos:
  `seleccionar.mjs --simular <fecha>`.

**Segunda ola (06/12, noche)**
- `/lugares` de a 24 + índice liviano; créditos de fotos en `/creditos-fotos`; `src/preloadRoute.ts` (el sitio monta con
  `createRoot`, no hidrata: sin precarga, las páginas diferidas pintaban "Cargando…" y el pie saltaba, CLS 0,605);
  CSS de páginas diferidas en el HTML pre-armado (`prerender.mjs`). Lighthouse celular local en `/lugares`: TBT
  mediana 133 ms (antes 300–970), CLS 0, rendimiento 88–95.
- `src/salida/`: Mi salida (`localStorage` `hagamos:salida`), `/votar?p=` sin backend (noindex), Elegí por mí;
  `src/places/horarios.ts` (Abierto ahora con horarios confirmados); `sinAuto()` en escapadas.

**Tercera ola (07/12)**
- `src/hoy/` (`paths.ts`, `hoy.ts`, `og.ts`): /hoy/<barrio> con el decisor por franjas; imágenes 1200×630 por barrio
  y de /salida-armada y /votar con `scripts/og-finde.mjs` (`ogListaPng`) en cada build.
- `/salida-armada?p=` (`SalidaArmadaPage`, `salida/compartir.ts`), `Itinerario` compartido.
- Horarios confirmados: `horarioDe`, `horarioFilas`, `openingHoursLd` en `places/horarios.ts`; ficha
  (`HorarioLugar`), JSON-LD, `/api/lugares.json` y `llms.txt`.
- `main.tsx` hidrata con `hydrateRoot` (cae a rehacer si no coincide, con marca para QA).
- `vigente()` (`events/agenda.ts`): una sola regla para "la actividad tiene página hoy" (build, categorías, familia).

## 8. Riesgos y deuda abierta

- Lo que la API no deja borrar (TikTok, y quizás Instagram) depende del dueño.
- ~~Velocidad en el celular~~ resuelto el 06/12; ~~montar de cero~~ el sitio hidrata desde el 07/12. Queda: entre
  las 0 y la importación de las 03:30 la fecha del HTML es la de ayer y esas visitas rehacen la página.
- Horarios confirmados: solo 6; buenosaires.gob.ar bloquea la lectura automática (403).
- 47 de 267 lugares sin `source` (32 sin fecha de verificación): no se les afirman atributos en redes.
- Banco visual corto con el bloqueo de 45 días (63 fotos de Pexels y 14 del banco libre usables al 08/12).
- Las métricas de redes no traen retención por API; el motor evolutivo no baja solo un ALWAYS_ON que rinde mal.
- La miniatura de YouTube por API pide el canal verificado (si no, queda el aviso y sale igual). Las destacadas,
  bios y banners los carga el dueño a mano. La portada antepuesta solo se probó con el ffmpeg de Remotion (le faltan
  filtros); la prueba completa es la primera corrida en Actions (Ubuntu) desde el 08/12.
- GA4: localhost, Lighthouse y el lector de links de Meta ya no se miden (`esVisitaReal`, 08/12) y la entrada cuenta
  una sola vez; queda contar robots que imiten a una persona (leer `channelsArgentina` para la gente). Opcional del
  dueño: filtro de datos en GA Admin. JS de entrada en 149,6 de 150 kB (08/12): lo próximo va en un trozo aparte.
- Feriados 2027 con 4 trasladables sin decreto (`confirmado: false`).
