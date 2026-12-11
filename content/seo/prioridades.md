# Prioridades de SEO, GEO y AEO

La arma el agente `analista-seo-geo` (lunes y jueves) y la ejecuta la rutina diaria. Ordenada por visitas esperadas.

## 2026-12-10 (jueves): ronda diaria

**Meta:** 252 sesiones en diciembre al 09/12 (135 orgánicas de Google, 104 directas, 6 de redes, 7 sin asignar). Ritmo de 7 días: 33 por día; proyección del mes 978 contra 10.000; faltan unas 9.750 (444 por día). No está en camino: el pico del 07 y 08/12 (62 por día) fue el feriado; el 09 volvió a 30.

**Search Console (hasta el 08/12, igual que ayer en lo importante):** `/agenda/feriado-8-de-diciembre` es la página que más trae (606 impr., 39 clics, pos. 8,2, CTR 6,4 %); la guía de piletas, 391 impr., 10 clics. `nearTop` son fichas de eventos vencidos o lugares de pocas impresiones (no hay nada nuevo para reescribir). `noResults`: 3 eventos sueltos en `/buscar` y `/mapa`, sin patrón.

**GEO (WebSearch, 10/12):** para "qué hacer en Navidad y Año Nuevo en Buenos Aires 2026" aparecen Time Out (13 propuestas de cenas y fiestas), turismo.buenosaires.gob.ar (Navidad en la Ciudad, Plaza Sicilia), Forbes Argentina y Meteored; chehagamos.com no aparece. Lo que tienen: lista de propuestas con nombre propio y fecha. Lo que podemos superar: página por día (24, 25, 31, 1/1) con planes confirmados por su fuente, ya indexables desde el 09/12.

| # | Tarea | Página o búsqueda | Por qué (el dato) | Visitas esperadas | Tipo | Estado |
|---|---|---|---|---|---|---|
| 1 | Páginas de las fechas que vienen (Navidad, 31/12, Año Nuevo, findes de enero) con título y fechas exactas | "qué hacer el 31 de diciembre en buenos aires" (pos. 3, 1 clic) | El feriado del 8 fue lo que más trajo | Alta | Mejorar | Hecho (09/12, SEO-01): Nochebuena, Navidad, 31/12, Año Nuevo y Reyes indexables desde hoy y en el sitemap, con 8+ planes que su fuente confirma para ese día; enlazadas desde la portada, la agenda, la página del 8 y la guía de fiestas. Falta: findes de enero |
| 2 | Que la curaduría sume fichas "gratis" en barrios sur y oeste | `/agenda/gratis` (pos. 21) | Pocas impresiones, aparece | Alta | Mejorar | Pendiente (curador) |
| 3 | Guía de Navidad y Año Nuevo a primera página | "qué hacer en Navidad y Año Nuevo" | Pos. 15,2, la más cercana | Media | Mejorar | En curso (09/12): ya enlaza a las páginas de Navidad y Año Nuevo |
| 4 | Guía del finde largo: pasada la fecha, apuntar al próximo finde | guía del 8 de diciembre | 127 impr., CTR 1,6 % | Media | Mejorar | Hecho (09/12, desde ayer) |
| 5 | Versión en inglés de Navidad/Año Nuevo con `alternate` | "Christmas in Buenos Aires" | Turistas | Alta (orquestador, 10/12: palanca del día, meta en `content/orquestador/mejoras.md`) | Crear | Hecho (11/12): guía `christmas-and-new-years-in-buenos-aires` con `alternate` y su par en español |
| 6 | Títulos de Café Plaza y Acuario Bar (nearTop, pos. 6 a 10 y 7) | "café plaza caballito", "acuario bar fotos" | 18 y 2 impr., 1 clic | Baja | Mejorar | Hecho (09/12), medir desde el 23/12 |
| 7 | Probar otra variante de título en la guía de pareja (pos. 66,7) | "planes en pareja" | Cambió el 06/12; esperar 14 días (20/12) | Baja | Mejorar | En medición |
| 8 | 347 textos cortados con "…" (descripciones de agenda curada) | `/agenda/ct-*` | Backlog técnico | Baja | Técnico | Pendiente, por tandas |

## Métrica de las páginas de fechas (SEO-01, 09/12/2026)
- **Qué se mide:** sesiones que llegan desde Google a cada página de fecha en los dos días previos y en su día: `/agenda/nochebuena`,
  `/agenda/navidad`, `/agenda/fin-de-ano`, `/agenda/ano-nuevo` y `/agenda/dia-de-reyes`.
- **Contra qué:** `/agenda/feriado-8-de-diciembre` trajo 74 sesiones de Google del 06 al 08/12: 4, 37 el día anterior y 33 el
  feriado (GA4, consultado el 09/12; el pedido de SEO-01 hablaba de 73). Meta: cada página, 74 o más en esos tres días.
- **Cómo:** GA4, sesiones con `sessionSource` = google y `landingPage` = la página, por `date`; Search Console, clics e
  impresiones de esa URL. Se anota acá el 26/12 (24 y 25), el 02/01 (31 y 1/1) y el 07/01 (Reyes).
- **Para que no caigan a noindex:** el 1/1 tiene 8 planes, justo el mínimo, y el 24/12 tiene 9: la curaduría suma más
  para esos días.

## Lo que pasó con la vez anterior
- Quick wins del 06/12 y 08/12 (Hormiga Negra, Peñón del Águila): faltan 14 días; se miden el 20/12 y el 22/12. Hormiga Negra sigue en pos. 11,4 con 0 clics.
- Descripciones repetidas y contenido corto: siguen en 0.

## Lo que cerré hoy
- Técnica: la única huérfana, `/agenda/feriado-8-de-diciembre` (la que más trae), ya no tenía enlaces porque la fecha pasó y salió de "Fechas que vienen". Ahora `/agenda/diciembre-2026` la sigue enlazando en "Fechas especiales de diciembre" mientras sea de este mes (`src/pages/MonthPage.tsx`). Auditoría: 0 errores, 0 huérfanas, 0 cortas, 0 repetidas; quedan 370 textos con "…" (backlog por tandas).
- Datos/GEO: medido el ritmo (33 por día, 444 necesarias) y la competencia de Navidad/Año Nuevo (Time Out, turismo oficial). Sin títulos nuevos: los `nearTop` son fichas vencidas y los quick wins aún no cumplen 14 días.
- `npm run check` en verde.

## Bitácora
- 07/12: la guía de piletas trae 350 impr. y 9 clics; las guías de temporada rankean en pos. 8 a 15 con dominio nuevo.
- 08/12: el feriado del 8 es lo que mejor convierte (hoy 606 impr., 39 clics, pos. 8,2).
- 10/12: una página de fecha pasada se vuelve huérfana si solo la enlazaba "Fechas que vienen"; los mensuales la sostienen.
- 10/12: Google ya trae 135 de 252 sesiones (54 %), contra 14 % el 08/12.
