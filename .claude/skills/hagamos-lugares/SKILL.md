---
name: hagamos-lugares
description: Use when adding, verifying, updating or removing a place on Che, hagamos (restaurants, bars, museums, parks, activities), including coordinates, photos, type lists and English pages.
---

# Che, hagamos: lugares

Checklist completo en `docs/AGENTES.md` → "Al sumar un lugar". Resumen:

0. **Buscar repetidos por nombre y por dirección** en `places.ts`: un local, una ficha. Si ya hay dos, unirlas (`LUGARES_UNIDOS`, 29/12/2026).
1. **Verificar** que existe y está abierto en su fuente oficial (o medio confiable del año). Guardar `source` y `verified`.
   Toda cifra (superficie, año, altura) lleva respaldo oficial (dueño, 27/12/2026: «Lo que no quiero que pase es que los
   datos que compartamos no estén respaldados»). Superficie de parques: contrastar con «Espacios verdes catastrales» de
   data.buenosaires.gob.ar (la web de turismo redondea). Si dos fuentes no coinciden, va la medida o no va el dato.
2. **Ficha**: `places.ts` (id, nombre, barrio, zona por `zoneOfBarrio`, tipo, `why` de 50-170), `details.ts` (`about`
   25+ palabras, `tip`, `source`). Sin horarios ni precios. `free` solo espacio público.
3. **Coordenadas** en `coords.ts` (el test lo exige: sale en /mapa y en el ItemList con GeoCoordinates).
4. **Contador**: `count.ts` = cantidad total (test).
5. **Foto**: Commons con licencia libre (`scripts/place-photos.mjs`), que muestre ESE lugar; si no hay, `photo: false`.
   Fotos únicas en TODO el sitio (test `eventPhoto`): ni la versión en inglés de una guía repite la portada.
   `photo-pool.mjs` descarta archivos con "logo" en el nombre y proporciones menores a 1,2; para una foto puntual ya
   mirada, procesala con sharp a 640×400 y cargá el crédito a mano en `scripts/.pool-credits.json` (08/12/2026).
6. **Listas**: si el tipo tiene lista (`typePages.ts`) entra solo; jazz y escape rooms van por id. Un tipo que llega a 5
   lugares merece su lista.
7. **Inglés**: si está en `en.ts`, actualizar la traducción cuando cambie la ficha; si sale del sitio, sale de ahí.
8. **Volátiles** (comer, beber, salir, juegos, clases): se re-verifican; a los 45 días sin verificar salen.
9. **Horarios para "Abierto ahora"** (dueño, 06/12/2026): solo en `src/places/horarios.ts` (`PLACE_HOURS`), copiados de
   la fuente oficial, con `fuente` y `verificado`; vencen a los 45 días. Feriados: `feriados: 'abre'` solo si la
   fuente lo dice. Nunca se muestran en la tarjeta. Calles/barrios para caminar van en `PASEO_CALLEJERO` (no plazas
   ni parques enrejados). Meta: sumar 10 por día empezando por museos y lugares con más visitas.
   Desde el 07/12 se ven en la ficha (tabla + "Abierto ahora"), en el JSON-LD, `/api` y `llms.txt`, y el decisor no
   propone lo cerrado: copiar la franja exacta (`que` si es solo una parte: "Visitas guiadas"; `nota` si la fuente
   avisa cambios). buenosaires.gob.ar da 403 a robots: esos se cargan a mano desde un navegador.
10. `npm run check` + `npm run qa:visual`.

Fuentes que sirven: sitio oficial, redes oficiales del lugar, Ciudad de Buenos Aires (Bares Notables), medios
confiables. Nunca reseñas copiadas ni datos de Google Maps guardados.

**Comer y beber (dueño, 09/12/2026: "opciones más robustas con ciertos filtros"):** entra con dos fuentes
independientes y un sello vigente con lista abierta (Guía Michelin, ranking con edición como 50 Top Pizza, Restaurante
Icónico, Bar Notable) o 2 años o más abierto. Nada de Google Maps: el umbral de estrellas quedó afuera (auditoría
CUR-07). El sello va en `SELLOS_DE` (`src/places/gastronomia.ts`) y sale solo en filtros, tarjeta y ficha. Tanda diaria
con `node scripts/gastronomia-cobertura.mjs` (10 por día, 2 por barrio, 1 por zona) y candidatos en
`content/gastronomia/candidatos.json`. Proceso completo: `docs/PLAN_GASTRONOMIA.md`.

## Pedidos de los lugares ("¿Es tu lugar? Mejorar mi ficha", dueño 16/12/2026)
Cada ficha de comer y beber tiene un formulario (`src/components/MejorarFicha.tsx`, apagable con
`FORMULARIO_FICHA_ACTIVO`) que manda nombre, apellido, mail del lugar, datos y 3 a 5 fotos al Worker `infra/fichas`
(`/api/ficha`), que los reenvía a chehagamos@gmail.com. Nada se publica por el pedido: la tarea local de las 9:07 valida
que el mail sea del dominio del lugar o figure en su web/redes, le pide "Confirmo" a esa casilla y solo con esa
respuesta actualiza la ficha (48 h); sin respuesta en 7 días se borra. Las fotos cedidas entran con
`scripts/fotos-cedidas.mjs`. Explicado al público en `/para-lugares`.
