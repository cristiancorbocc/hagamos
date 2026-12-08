# Informe de datos de redes, 2026-12-08 (martes)

Fuentes: `content/social/postmortem.md` (corrido hoy con `postmortem.mjs`), `tablero.md` (datos 08/12 16:55 UTC), `datos/tiktok.json` (15:30 UTC), `instagram.json`, `youtube.json`, `facebook.json`, `threads.json` (16:18 a 16:55 UTC), `content/analytics/latest.json` (generado 08/12 08:44 UTC, **datos del sitio solo hasta el 07/12**), LEARNINGS y aprendizajes. Cuentas con menos de 10 seguidores: todo es **exploración**; ningún grupo tiene 3 o más publicaciones comparables salvo "placas".

Fuentes con problemas:
- Facebook: 0 interacciones en las 17 publicaciones; no hay vara de comparación.
- YouTube: sin comentarios (permiso de la API). Ninguna red entrega retención.
- TikTok no devuelve el id de la cola; el cruce es por hora de subida (aproximado).
- `latest.json` se generó antes de que corriera el filtro de personas sobre las filas de `social.rows` (siguen con EE. UU./Irlanda/5 s de lector de links); por eso uso solo `byNetworkArgentina` para hablar de gente. No hay datos del sitio del 08/12.
- `noResults` trae una sola búsqueda (`/buscar`, 2 eventos) sin texto: no hay ideas de contenido por ahí.
- Hoy no hay publicaciones propias con 48 h cumplidas del 08/12; el 08/12 solo salieron 3 piezas (08:00, 10:30, 12:30) y las 5 de la tarde-noche quedaron sin pieza por feriado.

## 1. Ganadores y perdedores de hace 48 h (piezas del 06/12)

Contra el promedio de cada red (IG 88 vistas, TikTok 172, YouTube 169).

| Pieza 06/12 | Instagram | TikTok | YouTube | Lectura |
|---|---|---|---|---|
| POV: el próximo finde te escapás sin irte lejos (18:30) | **144 vistas, 4 inter. (+64 %)** | 205 (+19 %) | – | Ganó en IG y TikTok |
| 6/12: 6 planes gratis para hoy (15:30) | 113 (+29 %), 0 inter. | 211 (+22 %) | **292 (+73 %)** | Ganó en las 3 redes |
| ¿Domingo a la noche y te quedan dos días libres? (21:45) | 134 (+53 %), 1 inter. | – | – | Ganó en IG |
| Domingo de museos: 3 casas (10:30) | 58 (-34 %) | 86 (-50 %) | 110 (-35 %) | **Perdió en las 3 redes** |
| 5 cafés de especialidad (08:00) | – | 86 (-50 %) | 110 (-35 %) | Perdió en TikTok y YouTube |
| Domingo por el oeste: 3 planes (12:30, paseo) | – | – | 106 (-37 %) | Perdió en YouTube |

Hallazgos:
- Ganan las piezas con **juego de fecha / número + "gratis"** (6/12, 6 planes) y las de **plan de escapada con pregunta** (POV). Pierden las de **cultura "no son las de siempre"** (museos-casa) y los **cafés de la mañana**.
- Instagram tiene un solo ganador con interacción real (POV: 4). Guardados y compartidos: 0 en todas las publicaciones de IG de la semana.

## 2. Por formato, horario y tema (TikTok, 8 publicaciones con 48 h o más)

- Formato: placas 7 publicaciones, 179 vistas y 1,9 inter.; paseo 1 publicación, 152 vistas. **Pocos datos** (paseo n=1).
- Horario (todas con n=1 o 2, solo pista): 15:30 (n=2) 268 vistas, +52 %; 10:30 190; 22:00 y 18:30 156; 12:30 152; 20:30 133; **08:00 86 (-51 %)**.
- Tema (todos n=1 o 2): "Hoy" 324 vistas (+84 %); "Plan para hoy" 211; Cultura 190; Noche 156; Salir 152; Comer 110 (-38 %, n=2).
- Estilo: naranja 3 publicaciones, 200 vistas; foto 2, 182; noche 3, 148 (-16 %).
- Carrusel contra video en TikTok (informe del 07/12, n=4 contra n=8): 293 contra 119 vistas. Sin datos nuevos para actualizarlo; sigue siendo pista.
- Cierre y perfil de voz: no hay muestra en este corte (el postmortem no trae `vozCierre` ni `vozPerfil` en las publicaciones de 48 h); no se puede concluir nada.

## 3. Tres decisiones para las piezas de mañana (09/12)

1. **Mantener el turno de 15:30 con plan "gratis" + dato de fecha o número en la portada** (6/12, 6 planes: ganó en las 3 redes, +22 % a +73 %). Es la vara que se repite; 15:30 promedia 268 vistas en TikTok (n=2).
2. **Mover o rehacer el 08:00**: perdió dos veces seguidas en TikTok (cafés 86 y planes con chicos 35, -50 % y -80 %) y el 08:00 promedia 86 vistas. En vez de cafés o planes genéricos, probar el gancho de pérdida ya armado ("si hoy te quedás en casa, perdiste", salió hoy 08/12; IG 60 vistas, todavía sin 48 h) y decidir con su cierre a las 48 h.
3. **No repetir "museos que no son los de siempre" ni cafés**: museos perdió en las 3 redes (-34 %, -50 %, -35 %). Para el duelo Bellas Artes / Prohibido No Tocar del 09/12 08:00, reemplazar el gancho cultural por el de situación ("gratis", fecha o escapada), que fue lo que ganó. Sigue siendo pista (n=1 por tema).

## 4. Redes → sitio

Fuente: `social.byNetworkArgentina` (personas desde Argentina, hasta el 07/12).

| Red | Sesiones desde Argentina | Se quedaron |
|---|---|---|
| Threads | 1 | 0 con interacción (1 página, 0 s), `/lugares/tipo/coctelerias`, 06/12 |
| Facebook, Instagram, TikTok, YouTube | 0 | – |

- Las 127 sesiones de Facebook y 4 de Threads de `social.byNetwork` incluyen al lector de links de Meta (EE. UU., Irlanda, 5 s): **no son gente**; no las uso para decidir.
- Canales de Argentina (`channelsArgentina`): Direct 82, Organic Search 74, Unassigned 8, Organic Social 2 (310 s promedio, 50 % con interacción). **Las redes casi no traen gente medible al sitio**: 3 de 166 sesiones argentinas (2 %), contra Direct y Search.
- **Qué pieza trae gente: no se puede decir.** Con 1 sesión argentina de red social no hay cruce posible por link y fecha. Los links de TikTok, Instagram y YouTube siguen sin utm (pedido del 07/12 a producción, sin confirmar).
- Meta del mes: 548 sesiones sobre 100.000 al 07/12 (0,5 %), proyección 2.420, ritmo 7 días 78 por día contra 4.144 necesarios. Esas cifras incluyen tráfico anterior al filtro de personas.
- Destinos que retienen (todas las sesiones, antes del filtro): `/agenda/feriado-8-de-diciembre` 42 sesiones con 97,6 % de interacción, `/agenda` 97,1 %, Teatro Colón y pizzerías 100 % (33 sesiones cada una). Mandar los próximos posts a agenda del día y fichas de lugar, no a `/`: la home tiene 88,7 % de interacción.
- Búsquedas sin resultado: sin texto, no hay idea de contenido.

## 5. Marcador (el lunes pasado; el próximo es el 14/12)

No es lunes: omitido. Referencia viva en `postmortem.md`.
