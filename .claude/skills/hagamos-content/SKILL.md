---
name: hagamos-content
description: Use when writing, editing or reviewing any Che, hagamos content: places, agenda items, type lists, blog guides, English pages, FAQ or microcopy. Covers voice, truth rules, sources and the best-in-class SEO/GEO writing standard.
---

# Che, hagamos: contenido

Leé `docs/PRINCIPIOS.md` (Verdad) y `docs/PLAN_BLOG.md` ("Estándar best-in-class").

## Voz
- Rioplatense con voseo, treintañero, claro y con onda; nada juvenil ni de folleto.
- Frases cortas. La respuesta primero. Nada de relleno de IA ("vibrante", "sin duda", "en conclusión").
- Inglés (en /en): natural, para turistas; explicar los términos locales la primera vez (fugazzeta, milonga, peña).

## Verdad (no negociable)
- Nunca inventar fechas, horarios, precios, direcciones, premios ni historia. Cada dato con fuente y fecha.
- Sin horarios ni precios en lugares ni en redes: "confirmalo en el sitio oficial".
- "Gratis" solo para espacios públicos abiertos (lugares) o si la fuente lo dice (agenda).
- No copiar textos de otros sitios: verificar el hecho y escribirlo con palabras propias.
- Traducciones (src/places/en.ts): fieles a la ficha en español, sin agregar datos.
- Sin faltas: `npm run ortografia` revisa todo el texto en español (ver el skill `hagamos-qa`). Tildes del voseo
  bien puestas: "andá", "tenés", "reírte".

## Dónde vive cada cosa
| Contenido | Archivo | Control |
|---|---|---|
| Lugares | `src/places/places.ts`, `details.ts`, `coords.ts`, `photos.ts`, `count.ts` | tests de places, skill `hagamos-lugares` |
| Listas por tipo | `src/places/typePages.ts` | `typePages.test.tsx` (5+ lugares, intro 35+ palabras) |
| Fichas en inglés | `src/places/en.ts` | `en.test.tsx` |
| Agenda investigada | `content/curated-events.json` | horario con "h" para que se lea la hora |
| Guías | `src/blog/articulos/` | `src/blog/quality.test.ts` (se publican solas si pasan) |

## Glosario (dueño, 13/12/2026, PRO-08)

Cuatro palabras, un solo significado cada una. En textos visibles no se mezclan:
- **Actividad**: algo con fecha de la agenda (recital, feria, obra). Nunca "idea" ni "lugar".
- **Lugar**: un sitio fijo con ficha en /lugares.
- **Idea**: una propuesta armada sin fecha, de la sección Ideas (en casa, equipos, familia). Nunca "actividad" ni "salida".
- **Salida**: lo que arma la persona en "Armá tu salida" (paradas en orden). Una idea no es una salida.
- **"Plan"** queda como palabra libre ("¿qué plan hay hoy?", "te tiro tres planes"): no es un tipo. Si el texto cuenta o lista cosas de un tipo (contadores, "sin planes con fecha", "esta idea ya no está"), usar la palabra del tipo.
Lo frena `src/content/glosario.test.ts`.

## Fotos
Solo Wikimedia Commons con licencia libre y crédito, o propias del sitio. Nunca de Google Maps, de las fuentes de
eventos ni generadas por IA. Nunca una foto de otro lugar. Sin repetir.

## Fútbol
River y el Monumental (Museo River, tour, Bodegón 1901) se ofrecen **como plan** donde hay fútbol, Núñez o La Boca: que no quede solo la Bombonera (dueño, 09/12/2026: "Me gustaría que se pueda mostrar más como plan pero podemos no ponerlo como requisito obligatorio"; la cuota del doble del 08/12 y su test se sacaron). Guía: `/blog/visitar-river-plate-museo-y-monumental`.
