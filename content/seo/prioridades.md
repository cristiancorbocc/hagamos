# Prioridades de SEO, GEO y AEO

La arma el agente `analista-seo-geo` (lunes y jueves) y la ejecuta la rutina diaria. Ordenada por visitas esperadas.

## 2026-12-09 (miércoles): ronda diaria

**Meta:** 226 sesiones en diciembre al 08/12 según `latest.json` (121 de Google, 92 directas, 5 de redes, 8 sin asignar). Ritmo de 7 días: 31 por día;
proyección del mes 939 contra la meta vigente de 10.000 sesiones (el dueño la bajó de 100.000 el 09/12); faltan unas 9.774, o sea unas 425 por día hasta el 31/12 (cuenta propia: 9.774 / 23 días). No está en camino. (Ojo: la nota de ayer decía 548 sesiones; el corte de hoy es otro y no lo puedo reconciliar: tomo el de hoy.)

**Search Console (hasta el 07/12):** 200 búsquedas y 200 páginas, todas con pocas impresiones. `nearTop`: 8 fichas (pos. 7,8 a 11,4). `lowCtr`: la guía del finde largo (127 impr., 2 clics, pos. 9,1) y una ficha TBA.
La guía de piletas sigue primera (391 impr., 10 clics, pos. 8,2). `noResults` en el sitio: 3 eventos sueltos, sin patrón.
**Analytics:** la ficha `/agenda/feriado-8-de-diciembre` fue la que más trajo (77 sesiones de entrada, 93 % de interacción): lo atado a una fecha concreta rinde.

**GEO:** sin acceso a IAs reales desde la rutina; WebSearch con consultas de ayer sigue sin mostrar a chehagamos.com. No lo repito: no hay dato nuevo. Sin cambios en la tarea 6 y 7.

| # | Tarea | Página o búsqueda | Por qué (el dato) | Visitas esperadas | Tipo | Estado |
|---|---|---|---|---|---|---|
| 1 | Páginas de las fechas que vienen (Navidad, 31/12, Año Nuevo, findes de enero) con título y fechas exactas | "qué hacer el 31 de diciembre en buenos aires" (pos. 3, 1 clic) | El feriado del 8 fue lo que más trajo | Alta | Mejorar | Hecho (09/12, SEO-01): Nochebuena, Navidad, 31/12, Año Nuevo y Reyes indexables desde hoy y en el sitemap, con 8+ planes que su fuente confirma para ese día; enlazadas desde la portada, la agenda, la página del 8 y la guía de fiestas. Falta: findes de enero |
| 2 | Que la curaduría sume fichas "gratis" en barrios sur y oeste | `/agenda/gratis` (pos. 21) | Pocas impresiones, aparece | Alta | Mejorar | Pendiente (curador) |
| 3 | Guía de Navidad y Año Nuevo a primera página | "qué hacer en Navidad y Año Nuevo" | Pos. 15,2, la más cercana | Media | Mejorar | En curso (09/12): ya enlaza a las páginas de Navidad y Año Nuevo |
| 4 | Guía del finde largo: pasada la fecha, apuntar al próximo finde | guía del 8 de diciembre | 127 impr., CTR 1,6 % | Media | Mejorar | Hecho (09/12, desde ayer) |
| 5 | Versión en inglés de Navidad/Año Nuevo con `alternate` | "Christmas in Buenos Aires" | Turistas | Media | Crear | Pendiente |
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
- Quick wins del 06/12 y del 08/12 (Hormiga Negra: 34 impr., pos. 11,4; Peñón del Águila): aún sin 14 días; se miden desde el 20/12 y el 22/12. Hormiga Negra sigue con 0 clics.
- Huérfanas y descripciones repetidas: siguen en 0.

## Lo que cerré hoy
- Títulos (`src/events/fechas.ts`, con test): "Qué hacer en Navidad 2026 en Buenos Aires" → "…: viernes 25 de diciembre"; "Año Nuevo 2027" → "…: viernes 1 de enero" (mismo cambio en el h1). Meta: CTR de la guía del finde largo de 1,6 % a 4 % y entrada de `/agenda/navidad` y `/agenda/fin-de-ano` en el top 10, a medir el 23/12.
- `/agenda/tba-1t1ckhb` (124 impr., 0 clics, pos. 10,6) es la ficha de Argentina Comic-Con (4 al 6/12), que ya salió de la agenda: la página no existe más, no hay texto nuestro que mejorar. Es el caso de la propuesta #14 del roadmap (fichas vencidas con "lo que sigue"). Sin fecha de próxima edición confirmada, no se inventa nada.
- Técnica: contenido corto en 0 (`/juegos/famoso-por-barrio` tenía 130 palabras; ahora muestra visible las 6 rondas con sus reglas y puntos, de los datos del propio juego). Quedan 347 textos con "…".
- Datos: títulos de Café Plaza y Acuario Bar en `src/seo/quickWins.ts`, con la búsqueda exacta al principio y datos de la ficha.

## Bitácora
- 07/12: la guía de piletas es la página que más trae (350 impr., 9 clics); las guías de temporada rankean en pos. 8 a 15 con dominio nuevo.
- 07/12: las fichas de eventos terminados acumulan impresiones sin clics (Comic-Con, 77).
- 08/12: Google ya trae 77 de 548 sesiones (14 %), contra 7,5 % ayer; el feriado del 8 (`/agenda/feriado-8-de-diciembre`, 109 impr., pos. 7,7, 5 clics) es lo que mejor convierte.
- 09/12: Search Console sigue con corte al 07/12; Hormiga Negra Almagro lleva 34 impresiones en pos. 11,4 con 0 clics: ver si el título nuevo la mueve desde el 22/12.
