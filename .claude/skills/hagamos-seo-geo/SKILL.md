---
name: hagamos-seo-geo
description: Use when creating or improving any indexable page of chehagamos.com for Google (SEO), AI assistants (GEO) or answer boxes (AEO): titles, descriptions, structured data, FAQ, internal links, hreflang, sitemap, llms.txt, Search Console data.
---

# Che, hagamos: SEO, GEO y AEO

Meta: que Google nos ponga arriba y que ChatGPT, Gemini, Perplexity y Claude nos citen para planes en Buenos Aires.

## Checklist por página (src/seo/meta.ts)
| Pieza | Regla |
|---|---|
| Título | ≤65 caracteres con " · Che, hagamos"; la búsqueda al principio; variantes en array si puede pasarse |
| Descripción | 140-160, beneficio concreto, con nombres reales |
| H1 + primer párrafo | Responde la pregunta en 25-70 palabras |
| JSON-LD | Lugar: TouristAttraction; lista: CollectionPage + ItemList; actividad: Event; guía: BlogPosting; siempre BreadcrumbList; FAQPage si hay preguntas visibles |
| FAQ | 3-5 preguntas reales; la respuesta visible en la página es la misma que en el JSON-LD |
| Idiomas | `lang` y `alternates` (es-AR, en, x-default) en las dos versiones |
| Links internos | 3+: lista por tipo ↔ fichas ↔ barrio ↔ mapa ↔ agenda |
| Sitemap / llms.txt | `listed: true`; una línea en `llmsTxt` por sección nueva |
| Prerender | El texto clave tiene que estar en el HTML de `dist/`, no solo después del JS |

## Escribir para que una IA nos cite
Listas y tablas con nombres, barrio y por qué; datos con fuente; nada de vaguedades. Cada página responde una búsqueda
concreta ("pizzerías en Buenos Aires", "dónde bailar tango") y no compite con otra.

## Datos
`content/analytics/latest.json` → `searchConsole` (búsquedas, páginas, casi top 10, CTR bajo). Prioridades en
`content/seo/prioridades.md`. Cambios chicos de título y descripción se hacen directo; páginas nuevas, con datos.

Mapa completo del sistema (rutinas, piezas, controles, estándar): `docs/SEO_GEO.md`.

## Páginas programáticas (06/12/2026)
- `/planes/<barrio>-<intención>` (gratis, lluvia, con-chicos, de-noche) en `src/planes/planes.ts`: lugares de la guía +
  agenda de 30 días del barrio. **Solo se publican con 4 planes o más** (`MIN_PLANES`); si no, no existen. Nuevas
  intenciones: una entrada en `INTENCIONES` con filtro de datos reales, nunca texto sin datos.
- `/agenda/hoy`, `/agenda/este-finde` y `/agenda/gratis` llevan la fecha real en título y h1 (`datedLanding`, se
  recalcula en cada build). `/hoy`, `/finde` y `/gratis` son la misma página con canonical a la de la agenda.
- Fechas especiales (`/agenda/<fecha>`, `FECHAS`): se indexan 45 días antes con 8+ planes (`MINIMO_ACTIVIDADES`, nunca
  bajarlo); Nochebuena, Navidad, 31/12 y 1/1 cuentan solo planes que su fuente confirma para ese día (09/12/2026, SEO-01;
  `docs/SEO_GEO.md`).
- Títulos de actividades: "Título en Sala: fechas y horarios" (`eventSeoTitles`). Quick wins de lugares con datos de
  Search Console en `src/seo/quickWins.ts`: revisarlos cuando haya datos nuevos.
- Guías sin tabla propia muestran "De un vistazo" automática (`src/blog/glance.ts`) con los lugares que recomiendan.

## Control
- Nunca un título o una descripción cortados a mitad de palabra (08/12/2026, había 560): dar títulos del más completo al más corto y usar `clip` de `meta.ts`. Toda página nueva entra al control el mismo día (dueño: "Hay nuevas páginas de la web para que sigas optimizando").
- `npm run seo` (`scripts/check-seo.mjs`, dentro de `npm run check`): errores técnicos frenan; avisos (huérfanas, contenido corto) en `content/seo/auditoria.md` con `--reporte`. El analista los trabaja todos los días (06/12/2026, "SEO y GEO son optimizaciones diarias").
Lighthouse SEO ≥95 en CI; `src/seo/meta.test.ts`; revisar el HTML generado de la página tocada.
