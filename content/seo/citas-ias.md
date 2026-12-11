# Tablero semanal: ¿las IAs citan chehagamos.com?

Búsquedas en `content/seo/ias-busquedas.json` (20 en español, 5 en inglés). La mide la rutina del analista SEO/GEO los lunes (`docs/SEO_GEO.md`, sección 6). Se reemplaza la tabla cada semana y se suma una línea al historial.

**Regla:** "sí" o "no" solo si se leyó la respuesta de la IA. Si la página no se puede leer sin cuenta, "sin medir". Nunca se inventa.

## Sesiones que llegan desde IAs (GA4)
`content/analytics/latest.json` → `traffic.last7.ias` (lo arma `scripts/ga-report.mjs`). Al 11/12/2026: **0 sesiones** en los últimos 7 días (0 en los 7 anteriores). Google trae 141 y directo 84.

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

## Cómo mejorar (para la rutina)
Lo que tienen y no tenemos en las búsquedas medidas: lista con nombre propio y fecha en la primera pantalla. Nuestras páginas de fecha (`/agenda/fin-de-ano`, etc.) y `/hoy` son la respuesta directa; seguir con respuesta de 25-70 palabras arriba y `llms.txt` al día.

## Historial
- 11/12/2026: línea base. 0 sesiones de IAs; 0 de 5 en búsqueda web; IAs sin medir por falta de acceso.
