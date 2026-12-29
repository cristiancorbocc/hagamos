# CLAUDE.md — Che, hagamos (www.chehagamos.com)

Instrucciones permanentes. Corto a propósito: el detalle vive en `docs/` y en las skills (`.claude/skills/`).
Respondé al dueño siempre en español rioplatense. Todo lo que le pidas va con **paso a paso detallado** (dueño,
10/12/2026): dónde entrar, qué tocar con el nombre exacto, qué copiar y dónde pegarlo, y cómo saber que salió bien. Sus
comandos, con la ruta completa de Node (`& "C:\Users\ACER\.local\node\node.exe" …`): en su PowerShell `node` solo no anda.

## ⚠️ Protocolo obligatorio de auto-memoria (regla crítica)

En **toda** conversación, cada vez que el dueño pida, cambie o decida algo sobre chehagamos.com (código, reglas de
negocio, contenido, SEO, redes, rutinas o workflows), al terminar la tarea y **sin esperar a que lo pida**:

1. Actualizá `ESTADO.md`: qué corre solo, qué cambió hoy (fecha dd/mm/aaaa), qué quedó pendiente y el próximo paso.
   Reemplazá lo viejo en lugar de apilar: el archivo no pasa de ~120 líneas.
2. Si cambió un **criterio** (cómo se hace algo), actualizá la `SKILL.md` que corresponda o el doc de `docs/` dueño
   del tema (tabla "Dónde vive cada regla", abajo). Una línea con fecha y la palabra del dueño alcanza.
3. Si la decisión es grande, una sección corta en `DECISIONS.md`.
4. Nunca copies reglas largas acá: este archivo se carga en cada turno.

## Qué es

Sitio web (NUNCA "app" en ningún texto visible) para encontrar qué hacer en Buenos Aires: agenda, Armá tu salida,
lugares, experiencias, escapadas, mapa y blog. Público 18 a 65, locales y turistas. Meta: la guía de entretenimiento
número 1 del mundo para Buenos Aires (best-in-class). HAGAMOS es nombre de trabajo: no afirmar despeje legal.

## Stack

- React 19 + Vite + TypeScript strict, CSS plano (`src/styles/app.css`), sin backend, DB, login ni API de IA en el sitio.
- Prerender SSR (`src/entry-server.tsx` + `scripts/prerender.mjs`) → `dist/` estático.
- Hosting: Cloudflare Pages desde `main` (push = publica en ~2 min). Desde el 10/12/2026, GitHub arma el sitio y lo sube
  con Wrangler (`subida-cloudflare.yml`, sin el tope de 500 de Cloudflare; si cambió código del sitio, lint y tests
  antes). Un robot que sube algo que se ve en el sitio pide la subida con `scripts/subida/cloudflare.mjs avisar`.
  `functions/_middleware.ts`: cabeceras y redirecciones (no tocar sin `appsec-hardening-guardian`).
- Datos en TS/JSON dentro del repo; recomendador determinístico (`src/domain/`).
- Analytics: GA4 sin datos personales (`src/analytics/`). Indexación prendida (decisión del dueño 30/11/2026).
- Robots: GitHub Actions (repo público desde 06/12/2026 → minutos gratis) + rutinas de Claude en la nube.

## Mapa de carpetas

| Carpeta | Qué hay |
|---|---|
| `src/pages/` | Páginas (Home, Agenda, Lugares, Escapadas, Mapa, Blog, Salida, Ideas, Familia, Visita, EN…) |
| `src/components/` | Componentes compartidos (tarjetas, filtros, chips, cabecera) |
| `src/events/` | Agenda: importador, filtros, fechas especiales, meses |
| `src/places/` | Lugares: `places.ts` (lista), `details.ts` (about, tip, fuente, `BARRIO_INTROS`), `coords.ts`, `photos.ts`, `count.ts` |
| `src/escapadas/` | Escapadas a ≤4 h en auto (acumulativa) y en avión, 2 a 4 días (`avion.ts`, 11/12/2026) |
| `src/blog/` | Guías SEO/GEO (`articulos/`) y su test de calidad (`quality.test.ts`) |
| `src/photos/` | Elección de fotos sin repetir (`eventPhoto.ts`) y placas de marca (`placa.ts`) |
| `src/seo/` | Títulos, meta, JSON-LD, cabeceras de seguridad (`meta.ts`) |
| `src/domain/` | Tipos, etiquetas y recomendador |
| `content/` | Datos y bitácoras: `curated-events.json`, `events.json`, `social/` (cola, publicado, datos), `seo/`, `guardian/`, `agenda/`, `escapadas/`, `learnings-log.md` |
| `context/` | Motor de crecimiento: `product-roadmap-log.md`, `growth-snapshot.md` |
| `scripts/` | Robots y controles (abajo) |
| `scripts/social/` | Redes: render, video, música, voz, validación, publicación |
| `scripts/visual/` | Banco visual de BA en Python (`ba_visual.py`) |
| `remotion/` | Plantillas de video de Remotion (licencia gratis mientras el equipo sea ≤3) |
| `banco-visual-ba/`, `banco-musical/` | Catálogos de fotos/clips y música propia (los binarios no van a git) |
| `public/` | Estáticos: fotos (`fotos/`, `lugares/`, `escapadas/`), `redes/` (placas y videos), `marca/` |
| `.claude/agents/` | Roles de los agentes; `.claude/commands/`: `/mejora-diaria`, `/social-8x4` |
| `.agents/` | Contexto de marca para skills externas (`brand-profile.md`, `product-marketing.md`) |
| `docs/` | Principios, playbooks y planes (tabla abajo) |
| `infra/reloj-redes/` | Worker de Cloudflare que dispara el robot de redes a horario |
| `infra/fichas/` | Worker del formulario "Mejorar mi ficha" (`/api/ficha` → mail con fotos por Email Routing) |

## Scripts principales

| Script | Función |
|---|---|
| `scripts/prerender.mjs` | Genera el HTML estático de cada ruta, sitemap, llms.txt y /api |
| `scripts/import-events.ts` | Diario 03:30 ART: importa fuentes abiertas a `content/events.json` y aplica el Quality Gate (`src/events/qualityGate.ts`) a la agenda curada y Escapadas (`--dry-run`, `--solo-curaduria`) |
| `scripts/place-photos.mjs` | Baja y convierte fotos de Commons para lugares (`place-photos.json`) |
| `scripts/photo-pool.mjs` | Bancos de fotos por actividad/categoría (`photo-pool.json`) |
| `scripts/fotos-cobertura.mjs` | Cuántas fichas no tienen foto |
| `scripts/revision-rotativa.mjs` | Lote diario de 10 ítems a re-verificar (`content/producto/revision.md`) |
| `scripts/examen-fichas.mjs` | Lunes: 30 fichas al azar contra su fuente, % bien (`content/producto/examen.md`; `--dry-run`, `--fecha=`, `--sin-red`) |
| `scripts/growth-snapshot.mjs` | Foto del día para el motor de crecimiento |
| `scripts/orquestador.mjs` | Parte del orquestador: semáforo de robots, agentes, redes, producción y números → `content/orquestador/parte.md` |
| `scripts/guardian.mjs` | Recorre producción: links, imágenes, SEO, "app" |
| `scripts/indexnow.mjs` | Avisa URLs a Bing/Yandex |
| `scripts/ga-report.mjs`, `reporte-diario.mjs`, `reporte-semanal.mjs`, `semanal.mjs` | Reportes y resumen del lunes |
| `scripts/security/gate.mjs` | Control de seguridad (secretos, historial, workflows, cabeceras, dependencias) |
| `.claude/skills/watch/watch.mjs` | Mirar un video local con pocos cuadros (solo manual, nunca en workflows) |
| `scripts/firecrawl-scrape.mjs` | Curadores: Markdown de páginas con JavaScript (Firecrawl, `FIRECRAWL_API_KEY`; automático si WebFetch vuelve vacío; en worktrees lee la clave de la copia principal) |
| `scripts/social/meta-sonda.mjs`, `pinterest-vigia.mjs` | Sonda de solo lectura de métricas de Meta (`content/social/meta-sonda.json`) y vigía de Pinterest (rojo: >8 h sin pin o 2 errores) |
| `scripts/barrido-curador.mjs` | Barrido diario del curador: lee todas las ticketeras y salas del catálogo que ningún robot importa, deja un texto por fuente y `content/curaduria/barrido.json` (lo mira el parte); `--solo=<ids>`, `--sin-firecrawl` |
| `scripts/lib/navegador-lector.mjs` | Lector propio gratis (18/12/2026; va **primero** desde el 19/12, Firecrawl solo si no puede): Chromium sin cabeza (Playwright) → Markdown; lo usan `firecrawl-scrape.mjs` e `import-events.ts` sin clave, sin saldo, si Firecrawl falla o con `FIRECRAWL_SOLO_NAVEGADOR=1`; respeta robots.txt, solo http(s) públicos; libro con `quien=navegador`, `c:0`; sin Chromium (`npx playwright install chromium`) sigue como antes |
| `scripts/check-*.mjs` | Peso, idioma ("app"), ortografía, JSON-LD y SEO técnico (`check-seo.mjs --reporte` → `content/seo/auditoria.md`) |
| `scripts/qa-visual.mjs` | Capturas celular/compu, claro/oscuro, axe |
| `scripts/qa-flujos.mjs` | Recorridos de UX en el celular (volver con filtros, sin pantallas vacías, barra fija, táctiles) |
| `scripts/ux-tarea.mjs` | Tareas de una persona real en el celular para el guardián de UX (`--hoy`, `--tarea=<id>`; `content/ux/tareas.json`); auditoría mensual: `docs/AUDITORIA_UX_MENSUAL.md` |
| `scripts/social/publish.mjs` | Publica la cola en IG, FB, TikTok, YouTube y Threads (horarios fijos: 6 por día desde el 10/12/2026) |
| `scripts/social/pinterest.mjs`, `pinterest-auth.mjs` | Pinterest con estrategia propia (5 pines por día, no copia la cola; `dry-run`) y conexión OAuth (`--demo` graba la demo en el navegador) |
| `scripts/social/threads.mjs` | Threads texto primero: copy ≤480, regla de 4 h, sin repetir, `dry-run` con el payload |
| `scripts/social/puntualidad.mjs`, `por-pieza.mjs` | Puntualidad por red, turno y día (y registros perdidos); personas al sitio por pieza (`utm_content` o página y día) |
| `scripts/social/video.mjs`, `render.mjs`, `sheet.mjs` | Video (ffmpeg/Remotion), placas y hoja de cuadros |
| `scripts/social/validate.mjs`, `variedad.mjs`, `calidad.mjs` | Controles de cada publicación |
| `scripts/social/oir.py`, `control-audio.mjs` | Lo que se oye en cada video contra su guion, antes de la cola (corre en `moldes-auto.yml`; 29/12/2026) |
| `scripts/social/seleccionar.mjs`, `contexto-temporal.mjs` | Contexto calendario de cada turno (feriados de `content/feriados-ar.json`, finde XL, after office, clima) y candidatos; `--simular <pieza>` |
| `scripts/social/plan-dia.mjs` | Molde de cada turno según lo que rinde y pruebas que se cierran solas (`content/social/plan.md`, `pruebas.json`); `--control <fecha>` |
| `scripts/social/almacen-videos.mjs` | Videos fuera de git (26/12/2026): `guardar` sube el `.mp4` al Release `videos-redes` y deja su vale `.mp4.nube.json`; `traer` lo baja (`docs/MEDIOS_FUERA_DE_GIT.md`) |
| `scripts/social/mapa-real.mjs` | Mini-mapa real de OpenStreetMap para placas y videos (`--cola` baja lo que falta a `content/social/mapas/`) |
| `scripts/social/zonas-seguras.json`, `buenas-practicas.mjs` | Zona segura única (placas, formatos, video y Remotion) y buenas prácticas de texto por red (`docs/REDES_BUENAS_PRACTICAS.md`) |
| `scripts/social/feed-armonia.mjs`, `portada.mjs` | Armonía de feed: familias de portada A/B/C, guardia, hilo del día y portada oficial; `seleccionar.mjs --simular <fecha>` simula 8 turnos |
| `scripts/compose_track.py` | Música propia por síntesis (respaldo; la de los videos es MusicGen de `banco-musical/`) |
| `scripts/lib/media-safety.mjs` | Toda descarga de fotos/videos pasa por acá |

## Comandos

```
npm run dev            # sitio local (vite)
npm run check          # lint + typecheck + tests + build + peso + idioma + ortografía + JSON-LD + SEO + seguridad (sin red)
npm run build          # dist/ prerenderizado
npm test               # vitest
npm run qa:visual      # capturas y accesibilidad (necesita build + preview)
npm run qa:flujos      # recorridos de UX en el celular (necesita build)
npm run seguridad      # control de seguridad completo
node scripts/social/validate.mjs <fecha>   # valida la cola de redes de un día
```
Deploy: `git pull --rebase --autostash` y `git push origin HEAD:main` solo con `npm run check` en verde. La marca de
saltear CI en cualquier parte del mensaje (también en el cuerpo) frena el CI y la publicación: no la nombres al pasar.
Node local en Windows: `C:\Users\ACER\.local\node`.

## Reglas que no se negocian

- **Verdad:** nada inventado. Cada lugar/actividad con fuente abierta y reciente. Sin horarios garantizados ni
  precios en tarjetas ni redes ("confirmalo en la fuente"); a lo sumo "GRATIS".
- **Video de redes:** plantilla aprobada por el dueño el 06/12/2026 (`ESTILO_NUEVO_APROBADO = true`): voz de Elena
  con prosodia SSML, gancho con "¿"/"¡", portada solo con barrio · momento, música en composé, cierre a la web.
  Es el estándar de todos los formatos. **Contexto calendario obligatorio en las 5 redes** (dueño 06/12): cada pieza
  sale de `seleccionar.mjs` y `validate.mjs` frena after office en finde/feriado, "mañana se labura" en víspera de
  feriado, lugares sin apertura confirmada el feriado y aire libre con lluvia. Cierre y perfil de voz rotan y aprenden con métricas
  (`content/social/voz_registro.json`, `voz-evolutiva.mjs`; dueño 06/12). Criterio en `chehagamos-creative-director`.
- **Fotos:** nunca IA en el sitio, nunca Google Maps ni Unsplash, siempre mirarlas antes de publicar. Commons
  (CC0/PD primero; CC BY/BY-SA con © chico). 100% de las tarjetas y fichas con foto real (dueño, 06/12/2026): la
  exacta del lugar/sala/escapada (única en el sitio; los planes pueden usar la de la ficha de su sala, 22/12) o una de **referencia de su categoría** ("Foto ilustrativa"),
  sin repetir en la misma pantalla (`src/photos/referencia.ts`, bancos `ref-*`). La placa es solo red de seguridad.
  Pipeline: `zero-attribution-image-pipeline`.
- **Contenido:** SEO/GEO/AEO primero y best-in-class (`docs/PLAN_BLOG.md`). Ante la duda, menos y mejor.
  Los artículos del blog se publican solos si pasan `src/blog/quality.test.ts` y el check. La curaduría de planes y
  escapadas es 100% autónoma (06/12/2026) con el Quality Gate (`src/events/qualityGate.ts`, a diario 03:30 ART).
  Nunca se descarta un plan disponible: solo sale lo terminado, con fuente caída o a más de 4 h; lo repetido se ve
  una vez, la copia que dura más, y la otra queda oculta sin borrarse (dueño, 09/12/2026);
  sin hora de inicio se busca en redes y foros y, si no aparece, sale igual con el día (dueño, 09/12/2026);
  si falta otro dato (altura, barrio, costo) se publica igual con aviso para completarlo (dueño, 06/12/2026). Nunca queda en borrador.
  Siguen con aprobación del dueño: propuestas del motor de crecimiento (`context/`), gastos, permisos y credenciales.
- **Plata y cuentas:** no gastar, no crear cuentas, no conectar servicios, no mandar mensajes, no cambiar permisos
  sin aprobación específica del dueño. Invocar `/hagamos-infra` o `/hagamos-agent-ops` no autoriza nada externo.
- **Repo compartido:** otras sesiones trabajan acá. Commitear solo lo propio; nunca `git stash`, `reset` ni cambiar
  de rama. No commitear `.claude/launch.json`, `reports/`, `research_notes/`.

## Seguridad

- Cero API keys, tokens o contraseñas en código, docs, commits ni historial. Los secretos viven solo en GitHub →
  Settings → Secrets (redes, incluido `THREADS_ACCESS_TOKEN`, GA, `FIRECRAWL_API_KEY`) y en `.env`/`.env.local` (ignorados; plantilla en `.env.example`).
  Nunca pedirlos por chat. Clave nueva → nombre vacío en `.env.example` + patrón en `gate.mjs` (skill `security-audit`).
- El repo es **público**: todo lo que se commitea se ve. `npm run seguridad` busca secretos en git, `dist/` y
  workflows; `-- --historial` recorre todo el historial. Auditoría completa: skill `security-audit`.
- Nunca `dangerouslySetInnerHTML`, `'unsafe-inline'`, ni dependencias nuevas sin necesidad. Cabeceras, scripts de
  terceros, entradas de URL o HTML crudo → skill `appsec-hardening-guardian`. Antes de pushear código o workflows →
  `pre-deploy-security-gate`.

## Ahorro de tokens y modelo justo para cada tarea (dueño, 10/12/2026)

Vale **siempre**, sea cual sea el modelo o el esfuerzo elegido en el chat: la misma calidad con la menor cantidad de
tokens posible (cuidar el cupo de 5 h que comparten las rutinas de la nube).
- Leer solo lo necesario: buscar con Grep y leer el tramo justo (offset/limit), no archivos enteros ni dos veces.
- Salidas de comandos cortas (filtrar, `head`, `--reporter=dot`); nunca volcar JSON, logs o diffs grandes.
- Cargar skills y docs de `docs/` solo si la tarea los necesita; juntar llamadas independientes en un solo paso.
- Respuestas al dueño cortas y claras (el paso a paso detallado sigue siendo obligatorio cuando se le pide algo).
- Si un pedido necesita más esfuerzo que el elegido (auditoría grande, error difícil), avisar antes de arrancar.

Cada parte del trabajo va al modelo más barato que la hace bien, sin preguntar.
- **Haiku** (`model: "haiku"` en Agent): buscar y leer muchos archivos, contar, listar, resumir logs o reportes,
  chequeos mecánicos, traducir o reformatear datos. `Explore` para barridos de búsqueda.
- **Sonnet**: código de rutina, arreglos con tests, curaduría, copys de redes, tareas de varios pasos ya definidas.
  Es el modelo de todos los agentes de `.claude/agents/` salvo el orquestador.
- **Opus**: decidir qué hacer y cómo (arquitectura, diagnóstico difícil, auditorías, marca), revisar el trabajo de los
  otros y lo que nadie más puede juzgar. La conversación principal planifica y delega; no hace en Opus lo mecánico.
- Lo que haya que hacer igual (un par de lecturas o una edición chica) se hace en el momento: delegar también cuesta.

## Dónde vive cada regla (leer solo lo que la tarea necesita)

| Tema | Archivo |
|---|---|
| Principios y marca (manda sobre todo) | `docs/PRINCIPIOS.md`, skill `hagamos-brand`, `.agents/brand-profile.md` |
| Contenido, lugares y blog | skills `hagamos-content`, `hagamos-lugares`, `geo-aeo-architect`; `docs/PLAN_BLOG.md`, `docs/FUENTES.md` |
| Curaduría de agenda y Escapadas (fuentes, dos modos, triangulación) | `docs/PROTOCOLO_CURADURIA.md`, `content/fuentes-curaduria.json`, agentes `curador-agenda` y `curador-escapadas` |
| SEO / GEO (corre solo, diario) | `docs/SEO_GEO.md`; skills `hagamos-seo-geo`, `seo-audit`, `schema`, `ai-seo`; `content/seo/prioridades.md` |
| Redes | **moldes de video aprobados (playbook, dueño 13/12): `docs/REDES_MOLDES.md`**; serie de barrios de YouTube: `docs/SERIE_BARRIOS.md`; skills `hagamos-redes-comunicacion` (los 12 formatos) y `hagamos-video-comercial` (formato 14, comercial de marca; dueño 14/12); skill `hagamos-redes-alcance` (alcance primero, dueño 11/12), `docs/REDES_PLAYBOOK.md`, `.claude/commands/social-8x4.md`, skill `hagamos-redes-calidad`; perfil y armonía de feed: `docs/IDENTIDAD_PERFILES_REDES.md`; Pinterest (estrategia propia): `docs/PINTEREST_ESTRATEGIA.md`; zonas seguras y prácticas por red: `docs/REDES_BUENAS_PRACTICAS.md` |
| UX/UI y código | `DESIGN.md` (ficha de diseño), `docs/UX_UI.md` (agente `guardian-ux`), skills `hagamos-ux-ui`, `web-dev`, `hagamos-engineering`, `hagamos-qa`; `impeccable` solo para mejoras visuales |
| Agentes, rutinas y horarios | `docs/AGENTES.md`, `ESTADO.md`; coordina todo el `orquestador` (COO, `/orquestar`, `content/orquestador/`) |
| Propuestas que llegan por mail (difusión) | `docs/PROPUESTAS_DIFUSION.md` (manual de trabajo) |
| Albus, la mascota (no habla; uso en sitio y videos) | `docs/ALBUS_PERSONAJE.md` |
| Juegos (`/juegos`) | skill `hagamos-juegos`, `context/juegos-reglas.md` |
| **Pasaporche** (juego de check-ins por barrio): leer primero, antes de tocar o preguntar nada | `docs/PASAPORCHE.md` |
| Motor de crecimiento | skill `daily-product-growth-engine` (`/mejora-diaria`), `context/product-roadmap-log.md` |
| Decisiones con fecha | `DECISIONS.md` (lo último arriba de cada tema) |
| Arquitectura y costos | `DIAGNOSTICO_ARQUITECTURA.md` |
| Instructivo para otro LLM / replicar en otra provincia (dueño, 17/12/2026) | `INSTRUCTIVO_LLM.md` y prompts de las rutinas de la nube en `docs/RUTINAS_NUBE.md`. Mantenerlos al día: cada mejora grande va también al instructivo (dueño, 22/12/2026); el ZIP para compartir se rehace solo cada noche |

## Al terminar una tarea

Resumen corto en español: qué cambió, comandos corridos y su resultado real, qué falta y qué necesita al dueño.
No afirmar resultados que no se ejecutaron. Y aplicar el protocolo de auto-memoria de arriba.
