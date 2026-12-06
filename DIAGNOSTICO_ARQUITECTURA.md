# Diagnóstico de arquitectura — Che, hagamos (06/12/2026)

Archivo puente: foto corta de cómo está armado todo, qué cuesta y qué depende de una persona. Detalle en `CLAUDE.md`,
`ESTADO.md` y `docs/AGENTES.md`.

## 1. Estructura

```
src/            sitio (React 19 + Vite + TS strict, router propio, prerender SSR)
  pages/ components/ events/ places/ escapadas/ blog/ photos/ seo/ domain/ storage/ weather/ visit/ family/
functions/      _middleware.ts de Cloudflare Pages (cabeceras, redirecciones)
content/        datos y bitácoras (agenda curada, events.json, social/ cola-publicado-datos, seo/, guardian/)
context/        motor de crecimiento (roadmap, foto del día)
scripts/        45 scripts: prerender, fotos, controles, reportes, indexnow, guardian
  social/       29 scripts de redes (render, video, música, voz, validación, publicación, tablero)
  visual/       banco visual en Python
  security/     gate.mjs   lib/ descargas seguras, GA, formatos
remotion/       plantillas de video
banco-visual-ba/ banco-musical/   catálogos (binarios fuera de git)
public/         estáticos: fotos, placas y videos de redes, marca, íconos
infra/reloj-redes/   Worker de Cloudflare que dispara redes.yml a horario
.claude/        agents (10), commands (2), skills (37 propias o adaptadas + 11 externas nuevas)
.agents/        contexto de marca para skills externas
docs/           18 documentos (principios, playbooks, planes)
00_…15_*.md     paquete original v1.4 (especificación inicial, 10/11/2026)
```

## 2. Workflows de GitHub Actions

Consumo medido el 05–06/12 (96 corridas en ~30 h, minutos de reloj; GitHub cobra cada job redondeado hacia arriba).
Todos usan `ubuntu-latest` (el runner más barato). El repo es público desde el 06/12: **minutos ilimitados y gratis**.

| Workflow | Qué hace | Cuándo (UTC) | Consumo estimado |
|---|---|---|---|
| `ci.yml` | lint, typecheck, tests, build, idioma, ortografía, JSON-LD, seguridad, Playwright, Lighthouse | cada push a main y PR | **~85 min/día** (27 corridas × ~4 min) |
| `buscadores.yml` | IndexNow; espera 4 min a Cloudflare con `sleep 240` | cada push + 13:30 | **~60 min/día** (27 × ~3 min, casi todo espera) |
| `redes.yml` | arma video del día (ffmpeg/Remotion), publica en 4 redes, baja métricas | 32 cron/día + Worker (16 dispatch) + push de video | **~55 min/día** (1–2 min si no hay nada; 5–15 con video) |
| `agenda-semanal.yml` | importa agenda y build | lun-mié-vie 12:00, lun 21:00 | ~10 min/semana |
| `guardian.yml` | recorre producción + capturas | 09:00 | ~5–10 min/día |
| `analytics-diario.yml` | baja GA4 | 07:30 | ~1 min/día |
| `reporte-diario.yml` | reporte del día | 11:00 | ~1 min/día |
| `reporte-semanal.yml` / `semanal.yml` | reportes del lunes | lun 11:30 / 12:00 | ~2 min/semana |
| `banco-libre.yml` | fotos/videos sin crédito (Pexels/Pixabay) | lun 07:17 | hasta 40 min/semana |
| `remotion-prueba.yml`, `videos-banco.yml` | pruebas manuales | solo a mano | 0 si no se usan |

**Total ≈ 200 min/día ≈ 6.000 min/mes.** El plan gratis de repo privado trae 2.000: por eso se agotó el 05/12.

## 3. Stack por área

| Área | Qué se usa hoy |
|---|---|
| Búsqueda de datos ("scraping") | No hay scrapers: los agentes de la nube leen fuentes con WebFetch/WebSearch y respetan robots.txt. `import-events.ts` transforma la agenda curada. Nominatim + OSRM para km/minutos de escapadas. API de Wikimedia Commons para fotos. |
| Imágenes del sitio | Commons (CC0/PD primero; CC BY/BY-SA con ©) → `sharp` → WebP 640×400 < 80 KB. Sin foto: placa de marca dibujada por código. Nunca IA. |
| Imágenes/videos de redes | Placas con `sharp` (`render.mjs`), video con **ffmpeg** y **Remotion**; B-roll de Pexels/Pixabay/Commons (`broll.mjs`, `banco-libre.mjs`); banco visual en Python (`ba_visual.py`, Pillow). Pollinations (IA) solo aprobado para el banco visual y hoy inutilizable gratis. |
| Música | Propia: `compose_track.py` (síntesis numpy/scipy) y MusicGen local (CC BY-NC aceptado por el dueño). Normalización −14 LUFS con ffmpeg. |
| Voz / TTS | `edge-tts` (voces de Edge, gratis) en `voz.mjs`; si falla, video con música sola. |
| Publicación | `publish.mjs` con API oficiales: Instagram Graph, Facebook Graph, TikTok Content Posting, YouTube Data. Tokens en GitHub Secrets, renovados por el workflow. Freno: `content/social/PAUSA` o `SOCIAL_PAUSED`. |
| Medición | GA4 (`analytics-diario.yml`, `ga-report.mjs`), Search Console por el analista, métricas de redes en `content/social/datos/`. |

## 4. Cómo bajar el consumo de Actions

Con el repo público ya no hay costo; esto importa solo si se vuelve a privado o para no gastar de más.

1. **`buscadores.yml`: sacar el disparo por push** y dejar solo el diario (o el diario + uno a las 2 h del último push).
   Hoy cada commit de un robot espera 4 minutos sin hacer nada. Ahorro: ~1.800 min/mes.
2. **`ci.yml`: no correr en commits que solo tocan datos del robot.** `paths-ignore` para `content/social/**`,
   `content/**/bitacora.md`, `content/guardian/**`, `content/analytics/**`, `*.md`; Lighthouse y Playwright solo en PR
   y una vez por día. Ahorro: ~1.500–2.000 min/mes.
3. **`redes.yml`: con el Worker andando, bajar de 32 a 8 cron por día** (uno de respaldo por turno). Ahorro: ~300 min/mes.
4. Los robots que commitean (redes, agenda, reportes) ya usan `[skip ci]` en parte: usarlo en todos.
5. Artefactos: ya están bien (solo si falla, 3 días de retención). Caché de npm ya activa.

Resultado estimado: de ~6.000 a ~1.500–2.000 min/mes, dentro del plan gratis privado.

**Antes de dejarlo público (ya está público): revisar que** no haya secretos en el historial (`npm run seguridad`, lo
hace en cada CI), que ningún workflow use `pull_request_target` (no hay), que los secretos solo vayan en
`secrets.*` (sí) y que `content/` no tenga datos personales (los reportes de GA son agregados).

## 5. Qué corre solo y qué necesita a una persona

**100% solo:** curadores (agenda y escapadas), mejora diaria (lugares, fotos, diseño, blog, propuestas), analista
SEO/GEO, guardián (robot + agente), armado y publicación de redes en 8 turnos, renovación de tokens, IndexNow,
reportes, deploy de Cloudflare en cada push, CI.

**Necesita al dueño:**
- Aprobar propuestas del motor de crecimiento ("Aprobado el #N") y los planes nuevos (quedan en borrador).
- Cargar o renovar secretos y cuentas (redes, GA, Search Console), si un token vence sin `GH_SECRETS_TOKEN`.
- Fotos propias del celular cuando no hay foto libre; responder comentarios delicados.
- Cualquier gasto, cuenta nueva, dominio o cambio de permisos.
- Mover las 11 skills externas y `web-dev` dentro de `.claude/skills/` al repo (ver `ESTADO.md`).

## 6. Archivos muertos o de más (para aprobar antes de borrar)

En git:
- `skills/` (8 skills viejas del paquete original; 7 están desactualizadas frente a `.claude/skills/`, 1 es igual).
- `prompts/` (5 prompts de hitos del armado inicial, ya cumplidos).
- `PROMPT_PARA_CLAUDE.md`, `DECISIONS_TEMPLATE.md`, `package.json.template`, `README_DRIVE.md` (del paquete inicial).
- `DECISIONES_PENDIENTES.md`, `ROADMAP_CABA.md`, `ROADMAP_IMPLEMENTACION.md` (noviembre; reemplazados por `ESTADO.md`
  y `docs/EMPRESA.md`) → mejor mover a `docs/archivo/` que borrar.
- `00_…15_*.md` (paquete v1.4): no borrar; mover a `docs/paquete-v1.4/` para limpiar la raíz.
- `docs/PROPUESTA_TOP_PIZZERIAS.md` (Top 20 descartado por el dueño) y `docs/PROPUESTA_SKILLS_AGENTES.md` (ya aplicada).
- `scripts/generate_image.py` y `scripts/visual/descarga-pollinations.mjs` (IA de Pollinations; gratis inutilizable).
- Scripts sin referencias (generadores de una sola vez; confirmar antes): `scripts/brand-assets.mjs`,
  `scripts/build-family-plans.mjs`, `scripts/mapa-tarjeta.mjs`.

Fuera de git (ignorados, se pueden borrar sin riesgo): `tmp-banner-zonas.png`, `tmp-social-sheet.png`,
`tmp-semanal.eml`, `tmp-semanal.html`, `tmp-formatos/`, `tmp-pool-sheets/`, `importer-report.json`,
`tsconfig.tsbuildinfo`, `qa-capturas/`, `.cache/`.
