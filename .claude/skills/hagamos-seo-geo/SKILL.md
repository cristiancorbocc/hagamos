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

## Control
Lighthouse SEO ≥95 en CI; `src/seo/meta.test.ts`; revisar el HTML generado de la página tocada.
