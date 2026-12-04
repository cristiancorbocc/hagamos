---
name: geo-aeo-architect
description: Use when writing or restructuring any indexable Che, hagamos page so ChatGPT, Perplexity, Google AI Overviews and Claude cite chehagamos.com: question H2s with 40-60 word direct answers, comparison tables without prices or hours, sameAs links to Wikidata, visible verification dates, and the generated llms.txt / llms-full.txt.
---

# Arquitecto GEO / AEO

Complementa `hagamos-seo-geo` (títulos, JSON-LD, enlaces) y `ai-seo` (cómo eligen fuentes las IAs). Manda
`hagamos-content` (voz y verdad) y el estándar best-in-class de `docs/PLAN_BLOG.md`.

## Estructura de cada guía o página de respuesta
1. **H2 en forma de pregunta**, como la escribe la gente ("¿Qué hacer gratis en Buenos Aires un domingo?").
2. **Respuesta directa de 40 a 60 palabras** apenas debajo del H2: primero la respuesta, después el porqué. Se tiene
   que entender sola, sin leer el resto (es lo que copia una IA).
3. Después, el detalle: listas cortas, una idea por párrafo.
4. **Tabla comparativa** cuando hay 3 o más opciones: barrio, para quién, techo o aire libre, gratis sí/no,
   accesible. **Sin precios ni horarios** (regla del dueño); "confirmalo en la fuente" con el link.
5. **Fecha de verificación visible** ("Verificado el 4 de diciembre de 2026") cuando hay datos que vencen, con las
   fuentes al final. El campo ya existe: `verified` y `sources` en `src/blog/posts.ts`; `verified` en lugares.
6. **FAQ** al final con las preguntas reales (Search Console, `content/seo/prioridades.md`).

## Entidades
- Cada lugar conocido puede llevar `sameAs` a su Wikidata y Wikipedia **solo si se verificó que es la misma entidad**
  (mismo nombre, dirección y coordenadas). Nunca un `sameAs` adivinado.
- Nombres completos y barrios exactos: las IAs unen entidades por nombre + lugar.

## Archivos para IAs (ya existen; mantenerlos)
- `/llms.txt` y `/llms-full.txt` los genera `scripts/prerender.mjs` (`llmsTxt()` y `markdownFiles()`); cada guía
  también sale en Markdown (`/blog/<slug>.md`). Una página nueva importante se suma a `llmsTxt()`.
- `robots.txt` da la bienvenida a todos los buscadores y asistentes (OAI-SearchBot, PerplexityBot, ClaudeBot,
  Google-Extended). Verificado en producción el 04/12/2026: todos reciben 200.
- 663 de 668 páginas salen en HTML completo sin JavaScript; las que no (buscar, guardadas, test, redes) son personales
  o internas y no se indexan.

## Control
- `npm run check` (incluye `jsonld`, `idioma` y `ortografia`) y el test de calidad del blog en verde.
- Medir: preguntarle a las IAs lo que la página responde (WebSearch) y anotar si nos citan en
  `content/seo/prioridades.md`; lo que sirve a otros, en `content/learnings-log.md`.
