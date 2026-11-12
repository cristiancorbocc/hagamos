# HAGAMOS — MVP invitado (local)

> **HAGAMOS es un nombre de trabajo provisional**, sin despeje legal ni de marca. No publicar, indexar ni registrar.
> Todo el contenido (6 seeds del paquete + 8 borradores nuevos) está en **draft**: no aprobado ni publicable.

Web app estática para parejas: responden 4 preguntas (tiempo, presupuesto, energía, casa/salir) y reciben hasta 3 ideas elegidas por un recomendador determinístico local. Sin registro, sin backend, sin IA en runtime (el proyecto lo construye y lo dirige Claude, con revisión humana del contenido), sin analytics, sin cookies, sin geolocalización. Lo guardado queda en el `localStorage` del navegador.

Especificación de origen: `00_CLAUDE_AUTONOMOUS_BUILD.md`, `01_PRODUCTO.md`, `03_UX_UI_FLOWS.md`, `04_ARQUITECTURA_Y_SEGURIDAD.md`, `13_MOTOR_Y_MODELO.md`, `05_QA_ACEPTACION.md`. Decisiones tomadas: [`DECISIONS.md`](DECISIONS.md).

## Requisitos

- Node.js **24 LTS** (fijado en `.nvmrc`: 24.22.2) y npm 11.
- Sin variables de entorno ni secretos.

## Comandos

```bash
npm ci                    # instala exactamente lo del package-lock.json
npm run dev               # http://localhost:5173 — muestra borradores con etiqueta BORRADOR
npm run lint              # ESLint (TS + react-hooks + jsx-a11y)
npm run typecheck         # tsc --noEmit (strict)
npm test                  # Vitest: motor, schema, catálogo, storage, compartir, contraste, flujo UI
npm run validate:content  # solo validación del catálogo
npm run build             # build de producción en dist/ (SIN borradores)
npm run build:drafts      # build de revisión editorial (CON borradores etiquetados) — no publicar
npm run preview           # sirve dist/ en http://localhost:4173
npm run check             # lint + typecheck + test + build
npm run import:agenda      # importa la agenda oficial (lo corre GitHub Actions lunes, miércoles y viernes 9:00 de Buenos Aires)
```

### Borradores vs. producción

| Modo | Borradores | Uso |
| --- | --- | --- |
| `npm run dev` | Sí, con banner y etiqueta “Borrador” | Desarrollo y revisión local |
| `npm run build:drafts` | Sí, etiquetados | Revisión editorial; **no** publicar |
| `npm run build` | **No**: se filtran en tiempo de build y ni siquiera viajan en el JS | Preview/producción |

Como hoy no hay ninguna idea aprobada, el build de producción muestra un estado honesto: “Todavía no hay ideas publicadas”. Para que aparezcan, una persona debe revisar cada idea y cambiar `editorialStatus: "approved"` **y** `published: true` (el schema exige ambos juntos).

## Estructura

```
content/missions_seed.json             6 seeds originales del paquete (sin modificar)
src/content/missions_drafts_claude.json 8 borradores nuevos (draft) para cubrir duraciones/presupuestos
src/content/selectCatalog.ts           filtro de catálogo en build (usado por vite.config.ts)
src/domain/recommender.ts              motor puro (13_MOTOR_Y_MODELO §3–5)
src/domain/schema.ts                   validación del catálogo + coherencias
src/domain/share.ts                    Web Share → portapapeles → texto manual
src/storage/                           localStorage/sessionStorage versionados con migración y fallback
src/state/AppState.tsx                 estado global, avisos accesibles, deshacer
src/pages/                             Inicio, Ideas (selector + resultados), Detalle, Guardadas, Cómo funciona
public/_headers                        CSP y cabeceras para Cloudflare Pages (no probadas en Cloudflare)
public/robots.txt                      noindex (nombre provisional)
.github/workflows/ci.yml               CI sin secretos (lint, typecheck, test, build)
```

Rutas: `/`, `/ideas`, `/idea/:id`, `/guardadas`, `/como-funciona`.

## Deploy (solo instrucciones — nada de esto se ejecutó)

Requiere autorizaciones explícitas del creador (ver `DECISIONS.md` → “Permisos externos”).

1. Crear un repositorio **privado** en GitHub bajo la cuenta del creador y subir este código.
2. En Cloudflare Pages: *Create project → Connect to Git* limitado a ese único repositorio.
   - Build command: `npm run build`
   - Output directory: `dist`
   - Variable de entorno: `NODE_VERSION=24.22.2` (Cloudflare también lee `.nvmrc`)
3. No hace falta `404.html`: sin él, Pages sirve `index.html` para rutas desconocidas (fallback SPA). Verificar `/idea/carta-001` en el primer preview.
4. Verificar en el preview que `public/_headers` se aplique (CSP, `X-Robots-Tag: noindex`) y que no haya errores de consola.
5. Mantener el preview privado/no compartido hasta aprobar nombre, contenido y políticas.

## Límites conocidos

- Contenido: 14 ideas, todas draft. Meta de beta: 60 aprobadas por una persona (08_CONTENIDO_EDITORIAL).
- Sin pruebas con usuarios reales, sin auditoría con lector de pantalla real (NVDA/VoiceOver) ni con axe; ver `DECISIONS.md` → QA.
- `public/_headers` no se probó en Cloudflare.
- Sin PWA/offline (deliberado, 11 §9).
