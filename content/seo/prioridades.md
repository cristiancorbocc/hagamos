# Prioridades de SEO, GEO y AEO

La arma el agente `analista-seo-geo` (lunes y jueves) y la ejecuta la rutina diaria. Ordenada por visitas esperadas.

## 2026-12-07 (lunes): primer dato real de Search Console

**Meta:** 453 sesiones en diciembre (303 directas, 102 de redes, **34 de Google**, 14 sin asignar). Ritmo de 7 días: 76 por día;
proyección del mes 2.353 contra 100.000; harían falta 3.982 por día. No está en camino: la brecha es de dominio nuevo, no de contenido.

**Search Console (23 días de datos):** 200 búsquedas y 200 páginas, todas con pocas impresiones. `nearTop` vacío.
Lo que más muestra: guía de piletas (264 impr., pos. 8,3, 8 clics, CTR 3 %), guía del finde largo (58 impr., pos. 8,7, 1 clic)
y fichas de agenda (muchas en pos. 6 a 12, 0 clics: Comic-Con 77 impr., ya terminó). `/agenda/hoy` pos. 30, `/agenda` pos. 46.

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
| 8 | Último aviso de contenido corto: `/que-plan-va-con-vos` (42 palabras, es un test) | quiz | Evaluar noindex o texto útil | Sin visitas | Técnico | Pendiente |

## Lo que pasó con la vez anterior
- Quick wins del 06/12: todavía no hay 14 días de datos; no se mide. Piletas (pos. 8,3, 8 clics) y finde largo (pos. 8,7) ya rinden.
- Tarea de huérfanas y descripciones repetidas: en 0 desde el 06/12.

## Lo que cerré hoy
- Técnica: las páginas `/blog/tema/*` tenían menos de 150 palabras; ahora tienen un bloque con enlaces a agenda de hoy, finde, gratis y Armá tu salida. Avisos de contenido corto: de 3 a 1.
- Datos: título de Bocanada ("bocanada san telmo", pos. 8; "bocanada bar san telmo", pos. 10) en `src/seo/quickWins.ts`.

## Bitácora
- 07/12: primer Search Console con volumen: la guía de piletas es la página que más trae (264 impr. en 23 días); las guías con fecha y tema de temporada rankean en pos. 8 a 15 aunque el dominio sea nuevo.
- 07/12: las fichas de agenda de eventos ya terminados acumulan impresiones sin clics (Comic-Con, 77): conviene enlazarlas al evento siguiente del mismo tipo.
- 07/12: Google trae 34 de 453 sesiones (7,5 %); el resto es directo y redes.
