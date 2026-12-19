---
name: hagamos-engineering
description: Use when changing Che, hagamos code: React/Vite/TypeScript site, prerender, SEO generator, scripts, GitHub Actions, performance budgets, dependencies.
---

# Che, hagamos: ingeniería

## Stack
React 19 + Vite + TypeScript estricto, CSS plano (`src/styles/app.css`, chunks perezosos con su CSS), prerender a HTML
estático (`src/entry-server.tsx` + `scripts/prerender.mjs`), Cloudflare Pages publica `main` solo. Leaflet + OSM en /mapa.

## Comandos
- `npm run check`: lint, typecheck, tests, build, peso (JS ≤150 kB, CSS ≤12 kB gzip desde el 17/12/2026 por la publicidad), idioma, ortografía y
  datos estructurados (`npm run jsonld`). El JSON-LD se arma con el tipo `JsonLd` de `src/seo/meta.ts` (schema-dts):
  una propiedad mal escrita no compila.
- `npm run qa:visual`: capturas y controles en celular/compu, claro/oscuro (Playwright + axe). `QA_BASE=https://www.chehagamos.com` para producción.
- Lighthouse: en CI (`lighthouserc.json`). En Windows local: abrir Chromium de Playwright con `--remote-debugging-port=9222` y `npx lighthouse URL --port=9222`.

## Reglas
- Rutas en `src/router.tsx`; páginas perezosas registradas en `src/ssrComponents.ts`, `entry-server.tsx` y `src/test/setup.ts`.
- Cada página indexable: entrada en `seoPages()` de `src/seo/meta.ts` (título ≤65, descripción, JSON-LD, migas,
  `alternates` si hay otro idioma) y línea en `llmsTxt` si es una sección.
- Colores siempre con variables del tema (`--surface`, `--paper`, `--ink`, `--accent` para texto); nunca #fff fijo.
- La primera tarjeta con foto de una lista va con `priority` (LCP); el resto, diferida.
- Zonas que se deslizan de costado: `role="region"`, `aria-label` y `tabIndex={0}`.
- "Hoy" en Buenos Aires (11/12/2026): siempre `src/lib/fechaBA.ts` (`hoyBA`, `fechaBA`, `horaBA`, `ahoraBA`), en src y en scripts. Nunca `new Date().toISOString().slice(0, 10)` (día UTC: de 21 a 24 h se equivoca) ni restas de 3 h sueltas.
- Archivos con CRLF: editar preservando el fin de línea.
- Antes de push: `git pull --rebase origin main` (stash si hace falta). Commits en español, con Co-Authored-By.
- Robots que suben a main desde un workflow: `node scripts/social/guardar.mjs -m "<mensaje>" <rutas>` (4 intentos,
  choques resueltos: publicado se une por red, métricas con la bajada más nueva, el resto gana la corrida). Nunca un
  `git pull` + `git push` suelto: un choque los hace fallar los 3 intentos igual (09/12/2026, corrida 48336646105).
- Workflows (10/12/2026, auditoría SEG-02): checkout siempre con `persist-credentials: false`; el token de Actions va
  solo en el `env:` del paso que sube a main, como `GIT_PUSH_TOKEN: ${{ github.token }}`, y nunca en un paso que corre
  `npm ci`, `npx` o `pip install`. pip con versiones y hashes fijos (`requirements-tts.txt`). Lo frena `gate.mjs`.
- Subida a producción (10/12/2026, ING-02): si cambió código del sitio (`CODIGO_SITIO` en `scripts/subida/cloudflare.mjs`)
  desde lo que está en el aire, `subida-cloudflare.yml` corre lint y tests antes del build; en rojo no sube. Un archivo
  nuevo que entre al build fuera de `src/` (como `scripts/og-finde.mjs`) se suma a `CODIGO_SITIO`.
