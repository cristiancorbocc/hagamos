# SEO y GEO de Che, hagamos: cómo funciona todo

Fuente de verdad del sistema de tráfico orgánico (Google, Bing y respuestas de IAs). Actualizado el 06/12/2026.
Palabra del dueño: "SEO y GEO son optimizaciones diarias que ya tenés que conocer. Máximos estándares." Todo lo de
acá corre solo: **no se le pregunta nada al dueño sobre SEO ni GEO** (solo plata, cuentas o mensajes).

## 1. Qué corre solo y cuándo (hora de Buenos Aires)

| Cuándo | Qué | Dónde | Deja rastro en |
|---|---|---|---|
| 03:30 diario | Importa la agenda, aplica el Quality Gate y **publica siempre** (commit vacío si no hubo cambios): las páginas con fecha se rehacen todos los días | `.github/workflows/agenda-diaria.yml` | `content/events.json`, deploy de Cloudflare |
| 04:30 diario | Baja GA4 y Search Console | `.github/workflows/analytics-diario.yml` | `content/analytics/latest.json` |
| 04:30 diario | Baja Bing Webmaster: impresiones y clics por día, búsquedas y páginas de 28 días (dueño, 23/12/2026; secreto `BING_WEBMASTER_API_KEY`; las citas en Copilot no salen por la API) | `scripts/bing-report.mjs` | `content/analytics/bing.json` |
| 04:30 diario | Qué busca la gente en el buscador del sitio (28 días, solo textos de ≥3 personas; se usa para guías y páginas solo con muestra de ≥400 personas y señal firme al 95 %; 21/12/2026) | `scripts/busquedas.mjs` | `content/analytics/busquedas.md` |
| 04:30 diario | Páginas clave que dejan de aparecer en Google: impresiones por día e inspección de URLs (§ Alarma de indexación) | `scripts/indexacion.mjs` (reglas en `scripts/lib/indexacion.mjs`) | `content/analytics/indexacion.json`, parte del orquestador |
| 10:00 diario | **Analista SEO/GEO**: auditoría técnica, datos de Search Console, control GEO, mejoras y publicación | Rutina nube `trig_0198rWHC3DmnDLxdpXJL9WSo` (rol: `.claude/agents/analista-seo-geo.md`) | `content/seo/prioridades.md`, `content/seo/auditoria.md` |
| Cada subida a producción | Avisa a IndexNow (Bing, Yandex…) solo lo nuevo, cambiado o borrado (`scripts/indexnow.mjs --dist`). El sitemap es un índice (`/sitemap.xml`) con un archivo por tipo (`sitemap-agenda|lugares|guias|planes|escapadas|en|otras.xml`, `sitemapArchivos` en `src/seo/meta.ts`; cobertura por tipo en Search Console) y lleva la fecha real de cambio de cada página: huella del contenido en `/seo/lastmod.json` comparada con lo publicado (SEO-02, 10/12/2026). Desde el 22/12/2026 (SA-03) la huella mira texto, links y alt, y saltea los bloques `data-vivo` (lo que cambia solo con el día: "Hoy: 21 h", "Qué hay en el barrio los próximos días"): todo bloque nuevo así va marcado. Nunca mandar el sitemap entero todos los días | `.github/workflows/subida-cloudflare.yml` (reintento a mano: `buscadores.yml`) | — |
| Cada push a `main` | `npm run check` (incluye `npm run seo`) + deploy | `ci.yml` + Cloudflare Pages | — |

## 2. Piezas del sitio

| Pieza | Archivos | Regla |
|---|---|---|
| Títulos, descripciones, JSON-LD, sitemap | `src/seo/meta.ts`, `src/components/PageHeading.tsx` | Título ≤70 con la marca, descripción ≤160, siempre BreadcrumbList. Al cargar, el cliente **no pisa** el `<title>` pre-renderizado; "h1 · Che, hagamos" solo al navegar a otra página (09/12/2026: lo pisaba en 826 de 954 páginas y Google renderiza JS) |
| Quick wins de Search Console | `src/seo/quickWins.ts` | Título por lugar con la búsqueda exacta; solo datos de la ficha. Lo itera el analista |
| Títulos de actividades | `eventSeoTitles` en `meta.ts` | "Obra en Sala: fechas y horarios" |
| Hoy / finde / gratis con fecha | `datedLanding` en `src/events/landings.ts` | Fecha real en título y h1; atajos `/hoy`, `/finde`, `/gratis` (canonical a la de la agenda) |
| Planes por barrio | `src/planes/planes.ts`, `src/pages/PlanesPage.tsx` | `/planes/<barrio>-<gratis\|lluvia\|con-chicos\|de-noche>` solo con **4+ planes reales** (`MIN_PLANES`, nunca bajarlo). Índice `/planes`, links desde cada barrio y `/lugares` |
| Qué hacer hoy por barrio | `src/hoy/`, `src/pages/HoyPage.tsx` | `/hoy/<barrio>` (barrios con 6+ lugares ubicados): fecha real en el título, 3 salidas armadas + agenda del día + FAQ; noindex si hay menos de 2 salidas |
| Colecciones de Ideas | `src/ideas/enCasa.ts`, `src/ideas/equipos.ts`, `src/pages/ColeccionesPage.tsx` | `/ideas/en-casa` (+ por público) y `/ideas/equipos` con tabla "de un vistazo" por objetivo y FAQ |
| Enlaces de cada actividad | `src/pages/EventEnlaces.tsx` | "Seguí buscando planes": sala con ficha, barrio o zona, tipo, fechas especiales con 8+ planes, este finde y mes, en el HTML (SA-04, 22/12/2026) |
| Página del mes | `src/pages/MonthPage.tsx` | Enlaza **todas** las actividades del mes y sus fechas especiales (nada huérfano) |
| Fechas especiales (feriados y fiestas) | `FECHAS` en `src/events/fechas.ts`, `src/events/landingSummary.ts`, `src/components/FechasQueVienen.tsx` | `/agenda/<fecha>` se indexa y entra al sitemap **45 días antes** con **8+ planes** (`MINIMO_ACTIVIDADES`, nunca bajarlo); ya pasada y con la próxima lejos, sigue indexable sin año y lleva a las que siguen; lejana o con menos planes, `noindex, follow`. Nochebuena, Navidad, 31/12 y 1/1 son **estrictas**: cuenta solo lo que la fuente confirma para ese día (`docs/PROTOCOLO_CURADURIA.md`). Enlazadas desde la portada y la agenda ("Fechas que vienen"), la guía de fiestas y llms.txt (09/12/2026, SEO-01) |
| Actividades publicadas | `CURRENT_EVENTS` en `src/entry-server.tsx` | Solo vigentes y con alguna función por delante |
| Tablas comparativas | `src/components/DataTable.tsx`, `src/blog/glance.ts`, `EscapadasPage.tsx` (ficha: vecinas) | Datos duros sin precio ni horario; guías sin tabla propia muestran "De un vistazo" |
| GEO para IAs | `llmsTxt` en `meta.ts` → `dist/llms.txt`; `src/seo/markdown.ts` → `/blog/*.md`, `/llms-full.txt`; `/api/*.json` | Se generan en cada build (no van en `public/`) |
| Compartir y retención | `placeWhatsappText`, `eventWhatsappText`, `src/components/CombineNearby.tsx`, `src/places/nearby.ts` | WhatsApp con nombre, barrio, GRATIS o "confirmalo", horario de la fuente y link con UTM; 1-2 lugares a ≤15 min a pie |
| Inglés (turistas) | `langAlternates` en `meta.ts`; `src/i18n/langSwitch.ts`; `src/places/enIds.ts`; `src/components/EnglishFooter.tsx` | Par ES/EN: hreflang `es-AR`+`es` → español, `en`+`x-default` → inglés; `og:locale` según idioma. Guía EN nueva → sumar su slug a `EN_GUIDE_SLUGS`; ficha EN nueva → id en `enIds.ts`; recorrido nuevo → su versión en `walksEn.ts` y el par en `WALK_SLUGS` (un test avisa). llms.txt lista todo lo EN en "## In English" (dueño, 08/12/2026) |

### Tanda 3 (22/12/2026)

- **Datos propios:** `/planes/gratis-por-barrio` (`src/planes/gratisDatos.ts`) cuenta en cada publicación los planes gratis por barrio (30 días) y por finde, con método y fecha; el mismo conteo sale en `/api/gratis.json`. Ningún número se escribe a mano.
- **Direcciones de actividades nuevas:** `<fuente>-<título>-<código>` (`src/events/idsLegibles.ts`, corre en el importador). Una dirección guardada nunca cambia, aunque cambie el título. Un plan que falta unos días y vuelve recupera la última que tuvo, y la vieja sin título va con 301 a la ficha de hoy (29/12/2026). Los lectores siguen armando `<fuente>-<código>`.
- **Agenda del navegador:** `vite.config.ts` la entrega validada y sin repetidos; el HTML, el importador y los tests siguen con los archivos enteros.

## 3. Controles automáticos

- `npm run seo` (`scripts/check-seo.mjs`, dentro de `npm run check`). **Frena** si hay: título o descripción faltante
  o fuera de largo, canonical mal puesto, más o menos de un h1, títulos repetidos, links internos rotos, o páginas del
  sitemap que no existen o están en noindex. **Avisa** (no frena): páginas huérfanas, contenido corto (<150 palabras),
  descripciones repetidas, imágenes sin alt. `--reporte` escribe `content/seo/auditoria.md`.
- Títulos y descripciones **enteros** (08/12/2026): `clip` corta en la última frase completa o en una palabra entera, nunca a mitad de palabra; `seoTitle` prueba antes un corte natural (frase, ":", ",", " / "). Cada tipo de página da una lista de títulos del más completo al más corto (`escapadaSeoTitles`, `eventSeoTitles`, lugares). Solo las actividades con nombre oficial muy largo pueden quedar con "…". `npm run seo` los avisa.
- `npm run jsonld` (datos estructurados según las reglas de Google), `npm run size` (peso), `npm run idioma` y
  `npm run ortografia`.
- Tests: `src/planes/planes.test.ts`, `src/seo/meta.test.ts`, `src/blog/quality.test.ts`, `src/components/PageHeading.test.tsx` (título).

### Alarma de indexación (SA-02, 22/12/2026)

Sale en el parte del orquestador ("Páginas clave en Google"). 🔴 = 3 días sin impresiones en una página que tenía 5 o más
por día, o fuera del índice habiendo aparecido. 🟡 = página de fecha que Google no relee hace más de 10 días, o nueva sin
indexar. Qué hacer: (1) abrir la página en producción (200, canónica, planes); (2) sumarle links desde la portada y su hub;
(3) en Search Console con chehagamos@gmail.com, inspeccionar la URL y, con el OK del dueño, "Solicitar indexación" una sola
vez; (4) mirar a las 48 h el último rastreo. Comparar días, nunca totales de 28 días.

## 4. El estándar (lo aplica el analista todos los días)

Una búsqueda por página; respuesta directa en 25-70 palabras; fechas visibles; FAQ visible = FAQ del JSON-LD;
3+ links internos por página y las nuevas enlazadas desde su hub el mismo día; tablas con datos duros; nada inventado
ni generado en masa sin valor. Detalle completo en `.claude/agents/analista-seo-geo.md` y la skill `hagamos-seo-geo`.

## 5. Para cambiar algo

- Una intención nueva de `/planes`: una entrada en `INTENCIONES` (`src/planes/planes.ts`) con filtro de datos reales.
- Un título de lugar por datos: `src/seo/quickWins.ts` (sin sumar fichas de marca desde el 22/12/2026, SA-09: rinden las páginas de "qué hacer").
- Tipo de schema de cada lugar: `src/seo/placeType.ts` (SA-07). Tipo de lugar nuevo → sumarlo ahí.
- Findes: se generan solos hasta fin de 2028 (`src/events/fechas.ts`), entran 45 días antes con 8+ planes y al pasar redirigen a `/agenda/este-finde`. Fecha anual nueva → siempre con el año siguiente cargado, o da 404 al día siguiente.
- La cadencia o el prompt del analista: la rutina `trig_0198rWHC3DmnDLxdpXJL9WSo` (claude.ai/code/routines) y su rol.
- Historial de decisiones: `DECISIONS.md` (sección "Tráfico orgánico" y "SEO/GEO diario").

## 6. Medición semanal de citas en IAs (11/12/2026)

- **Quién y cuándo:** la rutina del analista SEO/GEO (sección 1) los **lunes**, dentro de su ronda de las 10:00.
- **Qué:** las 25 búsquedas de `content/seo/ias-busquedas.json`; el resultado va a `content/seo/citas-ias.md` (por búsqueda y por IA: sí, no o sin medir, y quién sale en su lugar).
- **Cómo:** (1) sesiones desde IAs: `traffic.last7.ias` de `content/analytics/latest.json` (ya lo arma `scripts/ga-report.mjs`; chatgpt.com, perplexity.ai, copilot, gemini); (2) con WebFetch, solo lo que se lee sin cuenta (Perplexity da 403 y Copilot no responde sin sesión al 11/12: quedan "sin medir"); (3) como indicio, WebSearch de las búsquedas clave. Nunca se inventa una cita; sin cuenta no se abre ninguna.
- **Qué se hace con eso:** donde gana otro, se copia lo que tiene (lista con nombre y fecha arriba) y se anota la tarea en `content/seo/prioridades.md`.

- **Canibalización (11/12/2026):** una página por intención de búsqueda; los grupos y la decisión de cada uno viven en `content/seo/canibalizacion.md`. Una guía que repite a otra página se fusiona con 301 (`BLOG_REDIRECCIONES` en `functions/_middleware.ts`) o se diferencia en título, h1 e intro.

- Fichas de agenda vencidas (11/12/2026, #14): se quedan abiertas 45 días (`content/curaduria/terminadas.json`, tope 40), con "Ya terminó" y "Lo que sigue de este tipo"; no van al sitemap. Dentro del tope van primero las que traen gente (clics y sesiones); la que sale redirige con 301 a `/agenda/este-finde` (`content/curaduria/retiradas.json`, 23/12/2026). Detalle en `DECISIONS.md`.

## 7. Panel de citas en IAs (GEO-03, 12/12/2026)

- **Qué:** 20 preguntas fijas (`content/geo/preguntas.json`, cada una con la URL nuestra que debería citarse) hechas a ChatGPT, Copilot, Perplexity, Gemini y Google AI Overviews. Mide el % de preguntas donde nos nombran (`N`) o linkean (`L`). Es el experimento `G-1412-citas-ia` de `content/experimentos.json`.
- **Cuándo:** la primera vez el **14/12/2026** y después el **día 1 de cada mes** (la lectura del experimento es el 01/01/2027). Las preguntas no se cambian entre mediciones, para comparar.
- **Quién (dueño, 16/12/2026: «medilo vos una vez por semana»):** Claude, todos los lunes a las 11:30 ART, con la tarea programada local `che-hagamos-citas-ias` y el navegador integrado, sin iniciar sesión (lo que pide login, CAPTCHA o bloquea queda `-`, nunca inventado). Antes era así: el dueño, 15 minutos al mes desde el celular: abre cada IA, pega las 20 preguntas y anota `L`, `N`, `no` o vacío en `content/geo/citas-AAAA-MM-DD.md`. La rutina SEO/GEO solo hace lo mecánico (plantilla, suma y lectura), que cuesta casi cero. La alternativa, que la rutina mida con WebFetch, gasta muchos tokens y deja a Copilot y Perplexity "sin medir" (piden sesión), así que no se recomienda como método principal.
- **Cómo:** (1) `node scripts/geo/citas.mjs --plantilla AAAA-MM-DD` crea la tabla; (2) se completa (a quién citan en lugar nuestro va en la última columna); (3) `node scripts/geo/citas.mjs --sumar` escribe `content/geo/citas.json` con el % por IA y por mes; (4) la rutina anota en `content/seo/prioridades.md` lo que copiar de las páginas que ganan y evalúa el experimento con `node scripts/experimentos.mjs --reporte`. Nunca se inventa una cita: sin respuesta, la celda queda vacía.
- **Fuera por ahora:** un proxy automático de "la URL está indexada en Bing". No hay forma gratis y sin clave: Bing Webmaster necesita la cuenta del dueño y el buscador de Bing bloquea consultas automáticas; IndexNow solo avisa, no consulta. Si el dueño conecta Bing Webmaster, se suma.
- Esto complementa la medición semanal de la sección 6 (25 búsquedas, indicio de sesiones desde IAs): la sección 6 mira tráfico, esta mira citas.
