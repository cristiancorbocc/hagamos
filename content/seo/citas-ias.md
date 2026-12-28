# Tablero semanal: ¿las IAs citan chehagamos.com?

- **28/12/2026** (medición semanal, 60 respuestas leídas): **primeras citas con link**. ChatGPT 20 % (4/20), Google AI Overviews 5 % (1/20), Gemini 0 % (0/20); Perplexity y Copilot piden cuenta: sin medir. Contra el 21/12: ChatGPT 0 % (0/17) → 20 %, Google 0 % (0/4) → 5 %; Gemini, primera vez con las 20. Ojo: hoy se leyeron también los links y el 21/12 solo el texto, así que parte de la suba puede ser por medir mejor. Más nos citan: /agenda/finde-2-y-3-de-enero (2 preguntas), /agenda/fin-de-ano (ChatGPT y Google) y /agenda/hoy: las cuatro preguntas que ganamos son de fecha. Más nos faltan: /agenda/gratis, /blog/que-hacer-gratis-en-buenos-aires y /planes/palermo-gratis (en las dos primeras gana turismo.buenosaires.gob.ar en Google y Gemini). Detalle: content/geo/citas-2026-12-28.md.
- **28/12/2026** (complemento del orquestador, GA4): **sí llegan visitas desde IAs**: GA4 marca 312 sesiones en los últimos 7 días contra 1 en los 7 anteriores (`traffic.ias`, 58 % a páginas de fecha): /agenda/este-finde 56, /agenda/hoy 42, /agenda/fin-de-ano 28, /agenda/navidad 26, /agenda/gratis 12. No se sabe qué IA las manda (`latest.json` no lo separa) ni qué respuesta las originó. Respuestas de las IAs: sin leer hoy. Búsqueda web (WebSearch, no es una cita): 0 de 5 con chehagamos.com (hoy; finde 2 y 3/1; 31/12; Año Nuevo y qué abre el 1/1; gratis este finde); salen Time Out, turismo y buenosaires.gob.ar, Meteored, Canal 26, Forbes, Ámbito. **Decisión:** las páginas de fecha siguen primeras y no se cambian títulos por esta lectura; el número a seguir cada lunes son las sesiones de IAs de GA4. Ojo: después del 01/01 caen fin de año y Navidad (54 de las sesiones de la lista), así que comparar este finde, hoy y gratis.
- **27/12/2026** (medición parcial, primera de Gemini, sin cuenta, 5 preguntas): Gemini 0 % (0/5), ni con nombre ni con link visible; las fuentes detrás de los "+1" no se pudieron abrir. A quién muestra: hoy → Turismo Buenos Aires, Fever, LINDA, Vamos; finde → El Destape, MinutoUno, Vamos, Vidriera BA, LINDA, InhouseBA; gratis este finde → El Economista, Prensa Libre Online, QueVibra, Turismo Buenos Aires; 31/12 → Time Out, El Planeta Urbano, La Nación, Buenos Aires Secreta; con chicos → Civitatis, Vidriera BA, Clarín, Time Out, Turismo Buenos Aires. Patrón: arma la respuesta con pocos planes con nombre, dirección y hora. En GA4 (25/11 al 26/12): ChatGPT 205 sesiones, Perplexity 1, Gemini y Claude 0.
- **21/12/2026** (medición semanal, primera con respuestas leídas): ChatGPT 0 % (0/17), Google AI Overviews 0 % (0/4); Perplexity y Copilot piden cuenta, Gemini no se pudo enviar: sin medir. Contra el 14/12: igual (esa medición quedó vacía). Más nos faltan: /agenda/hoy y /agenda/este-finde (cita Qué Pasa En BA y QueVibra), /blog/que-hacer-en-san-telmo y /planes/palermo-gratis (cita buenosaires.gob.ar), /agenda/fin-de-ano (cita Buenos Aires Secreta). Detalle: content/geo/citas-2026-12-21.md.

Búsquedas en `content/seo/ias-busquedas.json` (20 en español, 5 en inglés). La mide la rutina del analista SEO/GEO los lunes (`docs/SEO_GEO.md`, sección 6). Se reemplaza la tabla cada semana y se suma una línea al historial.

**Regla:** "sí" o "no" solo si se leyó la respuesta de la IA. Si la página no se puede leer sin cuenta, "sin medir". Nunca se inventa.

## Sesiones que llegan desde IAs (GA4)
`content/analytics/latest.json` → `traffic.last7.ias` (lo arma `scripts/ga-report.mjs`). Al 21/12/2026: **1 sesión** en los últimos 7 días (1 con interacción, 12 s por sesión, 0 % de rebote; antes: 0). Es la primera sesión desde IAs registrada.

## Medición del 21/12/2026 (lunes, tabla de la semana)

Acceso sin cuenta, probado hoy: **Perplexity** redirige (HTTP 301) y no muestra respuesta al robot; **ChatGPT** y **Copilot** devuelven la portada (HTTP 200) pero la respuesta se arma con JavaScript y sesión: no se puede leer. **Gemini** pide cuenta. Las 4 IAs: **sin medir** en las 25 búsquedas (0 sí, 0 no, 100 sin medir). Sustituto público, la búsqueda web (WebSearch; no es una cita):

| # | Búsqueda | ChatGPT | Perplexity | Copilot | Gemini | Búsqueda web: ¿salimos? | Quién sale en su lugar |
|---|---|---|---|---|---|---|---|
| 1 | qué hacer hoy en buenos aires | sin medir | sin medir | sin medir | sin medir | no | Time Out, turismo.buenosaires.gob.ar |
| 9 | qué hacer el 31 de diciembre en buenos aires | sin medir | sin medir | sin medir | sin medir | no | buenosaires.gob.ar, Culture Trip, Time Out, Vinetur, Four Seasons |
| 10 | qué hacer en Navidad y Año Nuevo en buenos aires | sin medir | sin medir | sin medir | sin medir | no | Time Out, Forbes Argentina, Meteored, Canal 26, Michelin, turismo.buenosaires.gob.ar |
| resto (2-8, 11-25) | sin medir | sin medir | sin medir | sin medir | sin medir | sin medir | sin medir |

**Resumen 21/12:** 25 búsquedas, 0 "sí", 0 "no" leídos en las IAs, 100 celdas "sin medir". Web general: 3 medidas, 0 con chehagamos.com. Quien gana en fechas de fin de año: Time Out (cenas y fiestas), Forbes Argentina, Michelin y el turismo oficial. Lo que tienen y nos falta: lista con nombre propio de cenas y fiestas (no las listamos: la agenda solo lleva planes con función confirmada). Hoy se ajustaron los títulos de Navidad, Nochebuena y Año Nuevo (M-2112).

## Medición del 11/12/2026 (primera)

Acceso sin cuenta, probado hoy:
- **Perplexity** (`perplexity.ai/search?q=`): HTTP 403 para el robot. Sin medir.
- **Copilot** (`copilot.com/?q=`): carga solo la portada, no responde ni cita sin sesión. Sin medir.
- **ChatGPT y Gemini:** piden cuenta. Sin medir.

Como no se puede leer a las IAs, se midió el sustituto que sí es público: la búsqueda web general (WebSearch, indicio de lo que las IAs con búsqueda tienen a mano). No es lo mismo que una cita.

| # | Búsqueda | ChatGPT | Perplexity | Copilot | Gemini | Búsqueda web: ¿salimos? | Quién sale en su lugar |
|---|---|---|---|---|---|---|---|
| 1 | qué hacer hoy en buenos aires | sin medir | sin medir | sin medir | sin medir | no | Time Out, turismo.buenosaires.gob.ar |
| 7 | escapadas cerca de buenos aires | sin medir | sin medir | sin medir | sin medir | no | Time Out, Ámbito, Minutouno, Cronista, iProfesional |
| 3 | planes gratis en buenos aires este finde | sin medir | sin medir | sin medir | sin medir | no | Meteored, Canal 26, Time Out, turismo.buenosaires.gob.ar |
| 9 | qué hacer el 31 de diciembre en buenos aires | sin medir | sin medir | sin medir | sin medir | no | buenosaires.gob.ar, Time Out, Forbes Argentina, Meteored |
| 21 | things to do in Buenos Aires this weekend | sin medir | sin medir | sin medir | sin medir | no | Buenos Aires Herald, Eventbrite, Time Out, Fever |
| resto (2, 4-6, 8, 10-20, 22-25) | sin medir | sin medir | sin medir | sin medir | sin medir | sin medir | sin medir |

**Resumen 11/12:** 5 búsquedas medidas en la web general, 0 con chehagamos.com; 0 medidas directamente en las 4 IAs (todas sin medir). Quien gana: Time Out en las 5, más el turismo oficial de la Ciudad y medios (Meteored, Canal 26, Ámbito, Minutouno). Las IAs suelen citar a esos mismos.

## Cambios del 11/12/2026 (para medir el lunes 14/12)
Mapa búsqueda → página (también en `llms.txt` y `/api/index.json`, sección "Qué pregunta responde cada página", fuente `src/seo/respuestas.ts`):
- Con página, respuesta directa, preguntas frecuentes y fecha: 1 hoy, 2 y 3 finde (`/agenda/este-finde`), 4 gratis (`/agenda/gratis`, nueva respuesta directa + 3 preguntas), 5 lluvia, 6 chicos (`/familia`, guía), 7 y 8 escapadas, 9 y 10 fechas (`/agenda/fin-de-ano`, `/agenda/navidad`, guía), 12 pareja, 13 noche, 16 y 17 barrios (guías Palermo y San Telmo), 19 verano/piletas, 21 a 25 inglés (`/en`, `/en/whats-on`, `/en/day-trips`, guías).
- Las 6 que faltaban, resueltas el 11/12 (noche): 11 finde largo → `/agenda/findes-largos` (nueva: próximos findes largos del calendario oficial de feriados, con enlace a la página de cada fecha; no pisa a `/agenda/navidad` ni a `/agenda/feriado-8-de-diciembre`, ver `canibalizacion.md` #9); 14 dónde comer → `/lugares` (respuesta directa con cantidad, barrios y sellos Michelin / 50 Top Pizza / Bares Notables / Icónicos + 5 preguntas); 15 pizzerías → `/lugares/tipo/pizzerias` y todas las listas por tipo (respuesta directa con sellos + 5 preguntas, una de sellos); 18 recitales y obras → `/agenda/categoria/musica` y `/agenda/categoria/teatro` (respuesta directa con cantidad, hoy, finde, salas y gratis + preguntas, calculadas en el build); 20 agenda cultural → `/agenda` (respuesta directa y 5 preguntas). Con página completa: **25 de 25**.
- Sin página: ninguna.
Se cambió: respuesta directa y preguntas en `/agenda/gratis`; `dateModified` (CollectionPage) en agenda, listas, escapadas, lugares, planes y `/en/*`; `/quienes-somos` con cómo se verifica cada plan, fuentes y fecha (AboutPage con `dateModified`); `robots.txt` nombra GPTBot, OAI-SearchBot, ChatGPT-User, PerplexityBot, ClaudeBot, Claude-SearchBot, Google-Extended y Bingbot (todos permitidos); respuesta directa de hoy y finde más corta (40 a 60 palabras).

## Cómo mejorar (para la rutina)
Lo que tienen y no tenemos en las búsquedas medidas: lista con nombre propio y fecha en la primera pantalla. Nuestras páginas de fecha (`/agenda/fin-de-ano`, etc.) y `/hoy` son la respuesta directa; seguir con respuesta de 25-70 palabras arriba y `llms.txt` al día.

## Historial
- 28/12/2026: GA4 sesiones desde IAs 1 → 312 (7 días); búsqueda web 0 de 5; respuestas de las IAs sin leer.
- 11/12/2026: línea base. 0 sesiones de IAs; 0 de 5 en búsqueda web; IAs sin medir por falta de acceso.
- 11/12/2026 (tarde): cambios de GEO 5 a 6 publicados (ver 'Cambios del 11/12'); a comparar el lunes contra esta línea base.
- 16/12/2026: la medición del lunes 14/12 no se hizo (hueco). Lectura de hoy en GA4 (25/11 al 15/12): 0 sesiones de ChatGPT, Perplexity, Gemini, Copilot, Bing o DuckDuckGo. Search Console (28 días): clics 0 → 73 → 187 e impresiones 31 → 2.649 → 7.366 (al 02/12, 08/12 y 14/12); 71 búsquedas en la primera página. El dueño no quiso por ahora una lista de preguntas para medir a las IAs desde su cuenta ("ahora no", 16/12).
- 21/12/2026: medición semanal (la del 14/12 se salteó). IAs sin medir (sin acceso sin cuenta); web general 0 de 3 con chehagamos.com; GA4 `traffic.last7.ias` = 1 sesión (primera). Experimento M-2112 sobre las 4 páginas de fecha de fin de año.
