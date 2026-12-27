# Revisión rotativa del contenido

Lo arma `scripts/revision-rotativa.mjs` el 2026-12-27. 980 ítems: 84 planes, 854 lugares y 42 guías. Con 10 por día, el ciclo completo es de 98 días.

Lo más viejo: 2026-11-30. Cada ítem revisado lleva la fecha de hoy y baja al final de la fila.

## Lote de hoy

| # | Tipo | Ítem | Última revisión | Dónde se edita |
|---|---|---|---|---|
| 1 | guia | [Salir con chicos en Buenos Aires: lugares, parques y museos por edad](https://www.chehagamos.com/blog/que-hacer-con-chicos-en-buenos-aires) (`que-hacer-con-chicos-en-buenos-aires`) | 2026-11-30 | src/blog/articulos/ |
| 2 | guia | [Qué hacer en verano en Buenos Aires si te quedás en la ciudad](https://www.chehagamos.com/blog/que-hacer-en-verano-en-buenos-aires) (`que-hacer-en-verano-en-buenos-aires`) | 2026-11-30 | src/blog/articulos/ |
| 3 | guia | [Qué hacer gratis en Buenos Aires: parques, paseos y planes sin gastar](https://www.chehagamos.com/blog/que-hacer-gratis-en-buenos-aires) (`que-hacer-gratis-en-buenos-aires`) | 2026-11-30 | src/blog/articulos/ |
| 4 | guia | [Planes con amigos sin gastar plata en Buenos Aires](https://www.chehagamos.com/blog/planes-con-amigos-sin-gastar-en-buenos-aires) (`planes-con-amigos-sin-gastar-en-buenos-aires`) | 2026-12-01 | src/blog/articulos/ |
| 5 | guia | [Qué hacer en Navidad y Año Nuevo en Buenos Aires](https://www.chehagamos.com/blog/que-hacer-en-navidad-y-ano-nuevo-en-buenos-aires) (`que-hacer-en-navidad-y-ano-nuevo-en-buenos-aires`) | 2026-12-01 | src/blog/articulos/ |
| 6 | guia | [Qué hacer en Buenos Aires de noche: planes con día y horario](https://www.chehagamos.com/blog/que-hacer-en-buenos-aires-de-noche) (`que-hacer-en-buenos-aires-de-noche`) | 2026-12-02 | src/blog/articulos/ |
| 7 | guia | [Things to do in Buenos Aires in December 2026](https://www.chehagamos.com/blog/things-to-do-in-buenos-aires-in-december) (`things-to-do-in-buenos-aires-in-december`) | 2026-12-02 | src/blog/articulos/ |
| 8 | guia | [What to do in Buenos Aires when it rains](https://www.chehagamos.com/blog/what-to-do-in-buenos-aires-when-it-rains) (`what-to-do-in-buenos-aires-when-it-rains`) | 2026-12-02 | src/blog/articulos/ |
| 9 | lugar | [El Ateneo Grand Splendid](https://www.chehagamos.com/lugares/ateneo-grand-splendid) (`ateneo-grand-splendid`) | 2026-12-03 | src/places/places.ts y src/places/details.ts |
| 10 | lugar | [Bebop Club](https://www.chehagamos.com/lugares/bebop-club) (`bebop-club`) | 2026-12-03 | src/places/places.ts y src/places/details.ts |

## Qué se revisa en cada uno

- **plan**: pasos claros y posibles hoy en Buenos Aires; título y gancho con la búsqueda real; duración y horarios solo en el detalle; sin precios; `humanizer-editor`; `updatedAt` = hoy.
- **lugar**: abrir la fuente oficial: si cerró, se saca; `why`, `about` y `tip` vigentes; barrio y coordenadas; foto (si no hay, `fotos-libres`; si es CC BY, reemplazarla por una libre si existe); `verified` = hoy.
- **guia**: `geo-aeo-architect` (H2 en pregunta + respuesta de 40 a 60 palabras); datos y links vigentes; links internos a lugares y agenda; sin precios sin `verified`; `updated` = hoy.

Nunca inventar datos: lo que no se puede verificar en la fuente se saca o se deja como estaba, con una línea en `content/learnings-log.md`. Los planes siguen como borrador (no se publican solos).

## Lo que sigue (próximos 3 días)

- lugar · Biblioteca Nacional Mariano Moreno (2026-12-03)
- lugar · Café Berlín (2026-12-03)
- lugar · Cervecería Untertürkheim (2026-12-03)
- lugar · Laguna de Chascomús (2026-12-03)
- lugar · Club Gricel (2026-12-03)
- lugar · Club Sunderland (2026-12-03)
- lugar · Club Villa Malcolm (2026-12-03)
- lugar · Colección Amalia Lacroze de Fortabat (2026-12-03)
- lugar · Crobar (2026-12-03)
- lugar · Crystal Bar (Alvear Icon) (2026-12-03)
- lugar · Cuervo Café (2026-12-03)
- lugar · Desarmadero (2026-12-03)
- lugar · Doda (2026-12-03)
- lugar · El Beso (2026-12-03)
- lugar · El Cuartito (2026-12-03)
- lugar · El Globito (2026-12-03)
- lugar · El Imperio de la Pizza (2026-12-03)
- lugar · El Piave (2026-12-03)
- lugar · El Tábano (2026-12-03)
- lugar · Feria Artesanal de Plaza Francia (2026-12-03)
- lugar · Geppetto Bar (2026-12-03)
- lugar · Grau Cebichería (2026-12-03)
- lugar · Güerrín (2026-12-03)
- lugar · Hormiga Negra (Almagro) (2026-12-03)
- lugar · Isla Martín García (2026-12-03)
- lugar · Jazz Voyeur Club (2026-12-03)
- lugar · Kuro Kuma (2026-12-03)
- lugar · La Brigada (2026-12-03)
- lugar · La Mezzetta (2026-12-03)
- lugar · La Morena (2026-12-03)
