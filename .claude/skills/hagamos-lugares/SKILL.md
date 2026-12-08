---
name: hagamos-lugares
description: Use when adding, verifying, updating or removing a place on Che, hagamos (restaurants, bars, museums, parks, activities), including coordinates, photos, type lists and English pages.
---

# Che, hagamos: lugares

Checklist completo en `docs/AGENTES.md` → "Al sumar un lugar". Resumen:

1. **Verificar** que existe y está abierto en su fuente oficial (o medio confiable del año). Guardar `source` y `verified`.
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

**Comer y beber (dueño, 08/12/2026):** solo entra con buena nota y muchas opiniones en Google Maps, años abierto y
fuente abierta reciente. Corte por confirmar: exigente (≥ 4,3★, ≥ 500, ≥ 10 años) o amplio (≥ 4★, ≥ 100, ≥ 2 años).
Se chequea sin API, en el navegador (tarea local `gastronomia-umbral`, 30 por día), y se anota solo el nivel en
`content/gastronomia/umbral.json`, nunca la nota ni la cantidad. Plan: `docs/PLAN_GASTRONOMIA.md`.
