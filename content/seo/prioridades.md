# Prioridades de SEO, GEO y AEO

La arma el agente `analista-seo-geo` (lunes y jueves) y la ejecuta la rutina diaria. Ordenada por visitas esperadas.

## 2026-12-08 (martes): ronda diaria

**Meta:** 548 sesiones en diciembre (322 directas, 132 de redes, **77 de Google**, 17 sin asignar). Ritmo de 7 días: 78 por día;
proyección del mes 2.420 contra 100.000; hacen falta 4.144 por día. Search Console sigue con el mismo corte (hasta el 06/12): sin datos nuevos hoy. No está en camino: la brecha es de dominio nuevo, no de contenido.

**Search Console (23 días de datos):** 200 búsquedas y 200 páginas, todas con pocas impresiones. `nearTop` vacío.
Lo que más muestra: guía de piletas (264 impr., pos. 8,3, 8 clics, CTR 3 %), guía del finde largo (58 impr., pos. 8,7, 1 clic)
y fichas de agenda (muchas en pos. 6 a 12, 0 clics: Comic-Con 77 impr., ya terminó). `/agenda/hoy` pos. 30, `/agenda` pos. 46.

**Señal de Analytics (14 días hasta el 08/12, leída por el dueño):** de unas 75 entradas desde Google, **42 fueron a
`/agenda/feriado-8-de-diciembre`** (1 min 40 s de promedio) y 12 a la guía de piletas (casi 4 min). Lo que crece es lo
atado a una **fecha concreta** y a la **temporada**: priorizar las páginas de las próximas fechas (Navidad, Año Nuevo,
findes de enero, vacaciones) con días antes, y más guías de verano.

**GEO (WebSearch hoy):** para "qué hacer este finde en Buenos Aires" aparecen Meteored (una nota por fin de semana con fechas
en la URL), Turismo BA, Time Out, Forbes Argentina e iProfesional. A chehagamos.com no lo encuentra el buscador y ninguna IA nos cita.
Lo que tienen y nos falta: un título con las fechas exactas del finde (ej. "del 12 al 14 de diciembre") y frescura semanal.

| # | Tarea | Página o búsqueda | Por qué (el dato) | Visitas esperadas | Tipo | Estado |
|---|---|---|---|---|---|---|
| 1 | Título y h1 de `/agenda/este-finde` con las fechas exactas del finde (sábado y domingo) | "qué hacer este finde en Buenos Aires" | Meteored gana con fechas en el título; la nuestra está en pos. 17,5 | Alta | Mejorar | Hecho (ya en el código y en dist/, 08/12) |
| 2 | Que la agenda sume fichas con foco en "gratis" y barrios sur y oeste | `/agenda/gratis` (pos. 21) | 6 impr.; los listados diarios dominan | Alta | Mejorar | Pendiente (curador) |
| 3 | Subir `/agenda/hoy` (pos. 30) y `/agenda` (pos. 46) con primer párrafo de respuesta directa | "qué hacer hoy en Buenos Aires" | 17 y 11 impr. con 0 clics | Media | Mejorar | Hecho (ya en el código y en dist/, 08/12) |
| 4 | Revisar descripción de la guía del finde largo: pasado el martes 8, apuntar a "finde" siguiente | guía del 8 de diciembre | 58 impr., CTR 1,7 %; el evento vence mañana | Media | Mejorar | Pendiente (09/12) |
| 5 | Probar otra variante de título en la guía de pareja (pos. 66,7) | "planes en pareja" | Cambió el 06/12; esperar 14 días (20/12) | Baja | Mejorar | En medición |
| 6 | Guía de Navidad y Año Nuevo: subir de pos. 15 a primera página | "qué hacer en Navidad y Año Nuevo" | 12 impr., pos. 15,2: es la que más cerca está | Media | Mejorar | Pendiente |
| 7 | Versión en inglés de Navidad/Año Nuevo con `alternate` | "Christmas in Buenos Aires" | Turistas | Media | Crear | Pendiente |
| 8 | Último aviso de contenido corto: `/que-plan-va-con-vos` | quiz | Texto útil con los 7 resultados posibles | Sin visitas | Técnico | Hecho (08/12) |
| 9 | Títulos de Hormiga Negra Almagro y Peñón del Águila (nearTop, pos. 11,3 y 7,8) | "hormiga negra almagro", "peñon del aguila puerto madero" | 17 y 11 impr., 0 clics | Baja | Mejorar | Hecho (08/12), medir desde el 22/12 |

## Lo que pasó con la vez anterior
- Quick wins del 06/12: aún sin 14 días de datos (se miden desde el 20/12). Google subió de 34 a 77 sesiones en un día de feriado.
- Huérfanas y descripciones repetidas: siguen en 0.

## Lo que cerré hoy
- Técnica: el último aviso de contenido corto (`/que-plan-va-con-vos`) ya tiene un bloque con los 7 planes posibles y links a hoy, finde y Armá tu salida. Cortas: 0. Quedan 262 descripciones cortadas con "…" (agenda curada): backlog para los próximos días.
- Datos: títulos de dos fichas de `nearTop` en `src/seo/quickWins.ts`. `npm run check` en verde.

## GEO
WebSearch para "qué hacer en Navidad y Año Nuevo 2026 en Buenos Aires": salen Time Out, Forbes Argentina, Meteored, Canal 26 y Turismo BA. No aparece chehagamos.com ni se verifica que alguna IA nos cite. Les alcanza con una lista fechada y por tipo de plan: tarea 6 y 7.

## Bitácora
- 07/12: la guía de piletas es la página que más trae (350 impr., 9 clics); las guías de temporada rankean en pos. 8 a 15 con dominio nuevo.
- 07/12: las fichas de eventos terminados acumulan impresiones sin clics (Comic-Con, 77).
- 08/12: Google ya trae 77 de 548 sesiones (14 %), contra 7,5 % ayer; el feriado del 8 (`/agenda/feriado-8-de-diciembre`, 109 impr., pos. 7,7, 5 clics) es lo que mejor convierte.
