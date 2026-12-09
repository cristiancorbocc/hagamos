# Revisión rotativa del contenido

Lo arma `scripts/revision-rotativa.mjs` el 2026-12-09. 400 ítems: 84 planes, 289 lugares y 27 guías. Con 10 por día, el ciclo completo es de 40 días. 2 nunca tuvieron fecha de revisión: van primero.

Lo más viejo: sin fecha. Cada ítem revisado lleva la fecha de hoy y baja al final de la fila.

## Lote de hoy

| # | Tipo | Ítem | Última revisión | Dónde se edita |
|---|---|---|---|---|
| 1 | lugar | [Delta de Tigre](https://www.chehagamos.com/lugares/tigre) (`tigre`) | nunca | src/places/places.ts y src/places/details.ts |
| 2 | lugar | [Usina del Arte](https://www.chehagamos.com/lugares/usina-del-arte) (`usina-del-arte`) | nunca | src/places/places.ts y src/places/details.ts |
| 3 | plan | [Playlist de tres momentos](https://www.chehagamos.com/idea/carta-002) (`carta-002`) | 2026-11-11 | content/missions_seed.json |
| 4 | plan | [Una vuelta con ojos nuevos](https://www.chehagamos.com/idea/carta-003) (`carta-003`) | 2026-11-11 | content/missions_seed.json |
| 5 | plan | [Museo de objetos cotidianos](https://www.chehagamos.com/idea/carta-006) (`carta-006`) | 2026-11-11 | content/missions_seed.json |
| 6 | plan | [Picnic con lo que haya](https://www.chehagamos.com/idea/carta-007) (`carta-007`) | 2026-11-11 | src/content/missions_drafts_claude.json |
| 7 | plan | [Cocina a cuatro manos](https://www.chehagamos.com/idea/carta-008) (`carta-008`) | 2026-11-11 | src/content/missions_drafts_claude.json |
| 8 | plan | [Torneo de juegos inventados](https://www.chehagamos.com/idea/carta-009) (`carta-009`) | 2026-11-11 | src/content/missions_drafts_claude.json |
| 9 | plan | [Exploradores de barrio](https://www.chehagamos.com/idea/carta-010) (`carta-010`) | 2026-11-11 | src/content/missions_drafts_claude.json |
| 10 | plan | [Café con preguntas livianas](https://www.chehagamos.com/idea/carta-011) (`carta-011`) | 2026-11-11 | src/content/missions_drafts_claude.json |

## Qué se revisa en cada uno

- **plan**: pasos claros y posibles hoy en Buenos Aires; título y gancho con la búsqueda real; duración y horarios solo en el detalle; sin precios; `humanizer-editor`; `updatedAt` = hoy.
- **lugar**: abrir la fuente oficial: si cerró, se saca; `why`, `about` y `tip` vigentes; barrio y coordenadas; foto (si no hay, `fotos-libres`; si es CC BY, reemplazarla por una libre si existe); `verified` = hoy.
- **guia**: `geo-aeo-architect` (H2 en pregunta + respuesta de 40 a 60 palabras); datos y links vigentes; links internos a lugares y agenda; sin precios sin `verified`; `updated` = hoy.

Nunca inventar datos: lo que no se puede verificar en la fuente se saca o se deja como estaba, con una línea en `content/learnings-log.md`. Los planes siguen como borrador (no se publican solos).

## Lo que sigue (próximos 3 días)

- plan · Retratos a ciegas (2026-11-11)
- plan · La torre de lo que encuentren (2026-11-11)
- plan · Salida con regla de color (2026-11-11)
- plan · Karaoke con lo que haya (2026-11-11)
- plan · Trivia armada por ustedes (2026-11-11)
- plan · Búsqueda del tesoro en el barrio (2026-11-11)
- plan · Picada colaborativa (2026-11-11)
- plan · Caminata de murales (2026-11-11)
- plan · Noche de cortos (2026-11-11)
- plan · Mímica por equipos (2026-11-11)
- plan · Ronda de recomendaciones (2026-11-11)
- plan · Desafío de cocina por equipos (2026-11-11)
- plan · Mate y juego en la plaza (2026-11-11)
- plan · Canasta de tesoros (2026-11-13)
- plan · Rato de piso con espejo (2026-11-13)
- plan · Concierto en el living (2026-11-13)
- plan · Paseo de primeras veces (2026-11-13)
- plan · Picnic de manta en la plaza (2026-11-13)
- plan · Circuito de almohadones (2026-11-13)
- plan · Búsqueda de colores en el barrio (2026-11-13)
- plan · Cuento con linternas (2026-11-13)
- plan · Baile congelado (2026-11-13)
- plan · Carpa en el living (2026-11-13)
- plan · Pizza casera: cada uno la suya (2026-11-13)
- plan · Búsqueda del tesoro con pistas (2026-11-13)
- plan · Safari de plaza (2026-11-13)
- plan · Títeres hechos en casa (2026-11-13)
- plan · Cine en casa con entradas dibujadas (2026-11-13)
- plan · Masa de sal para modelar (2026-11-13)
- plan · Museo con misión secreta (2026-11-13)
