---
name: hagamos-engineering
description: Use when changing Che, hagamos code: React/Vite/TypeScript site, prerender, SEO generator, scripts, GitHub Actions, performance budgets, dependencies.
---

# Che, hagamos: ingeniería

## Stack
React 19 + Vite + TypeScript estricto, CSS plano (`src/styles/app.css`, chunks perezosos con su CSS), prerender a HTML
estático (`src/entry-server.tsx` + `scripts/prerender.mjs`), Cloudflare Pages publica `main` solo. Leaflet + OSM en /mapa.

## Comandos
- `npm run check`: lint, typecheck, tests, build, peso (JS ≤150 kB, CSS ≤10 kB gzip), idioma, ortografía y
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
- Archivos con CRLF: editar preservando el fin de línea.
- Antes de push: `git pull --rebase origin main` (stash si hace falta). Commits en español, con Co-Authored-By.
- Robots que suben a main desde un workflow: `node scripts/social/guardar.mjs -m "<mensaje>" <rutas>` (4 intentos,
  choques resueltos: publicado se une por red, métricas con la bajada más nueva, el resto gana la corrida). Nunca un
  `git pull` + `git push` suelto: un choque los hace fallar los 3 intentos igual (09/12/2026, corrida 48336646105).
