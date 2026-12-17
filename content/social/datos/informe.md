# Informe de datos de redes, 2026-12-17 (jueves)

Fuentes: `instagram.json` (07:26 UTC), `tiktok.json` (00:59 UTC), `youtube.json` (07:26 UTC), `facebook.json` (07:26 UTC; sin alcance, solo reacciones), `analytics/latest.json` (generado 07:47 UTC del 17/12; llega hasta el 16/12), `postmortem.md` (regenerado hoy, 10 publicaciones de 48 h o más) y `tablero.md`. `threads.json` solo trae comentarios, sin métricas: no se cruzó. No hubo credenciales ni descargas nuevas.
Cuentas chicas (IG 39 seguidores, TikTok 22, YouTube 11): todo es **exploración**. Menos de 3 publicaciones en un grupo es pista, no conclusión.
Varas (mediana aproximada de la cuenta): IG 119 de alcance, TikTok 137 vistas, YouTube 40 vistas.
Los turnos se leen en ART (UTC menos 3). Los links de redes no traen `utm_content`: el cruce por pieza es aproximado.

## 1. Ganadores y perdedores de hace 48 h (turnos del 15/12, hora ART)

| Turno | Pieza | IG alcance (vistas) | TikTok vistas (likes) | YouTube vistas | Veredicto |
|---|---|---|---|---|---|
| 08:00 | Queda una sola función, y es gratis (cine) | 143 (171) | 122 (0) | 25 | Empata en IG; flojo en TikTok (-27 %) |
| 12:30 | ¿Mito o verdad porteño? (3 datos) | 136 (157) | 234 (3) | 13 | Ganó en TikTok (+40 %); flojo en YouTube (-71 %) |
| 15:30 | ¿Esto es Londres? No, es Caballito | 75 (83) | **407 (14)** | 37 | Ganó en TikTok (+143 %, el mejor de la semana); IG -60 % |
| 18:30 | Don Julio o El Mirasol de Boedo (A o B) | 52 (57) | 158 (1) | **138 (2)** | Ganó en YouTube (+203 %); IG -72 % y TikTok -6 % |
| 20:30 | 3 planes gratis este finde (del 18 al 20) | **1347 (1590)**, 18 guardados, 19 compartidos | 95 (2) | 31 | Ganó en IG por una enormidad (+675 %); TikTok y YouTube flojos |
| 22:00 | Che, hagamos: escapadas | 63 (79) | 9 (0) | 29 | Perdió en las tres; revisar si el TikTok se subió bien (9 vistas) |

Lectura: el 20:30 es un caso aislado (n=1). Tuvo 1347 de alcance con 39 seguidores, y no se repitió con el mismo formato el 16/12 ("Tres planes de Navidad este finde" dio 135 de alcance, normal). **Antes de contarlo como orgánico, confirmar en Meta si tuvo impulso pagado.** Sin impulso, es la señal más fuerte de la semana: plan gratis con fecha y finde.

## 2. Por formato, horario, tema y voz
- Formato: **todo son placas** (10 de 10 en el postmortem: 178 vistas de promedio en TikTok). Sin datos para comparar formatos. Versus y adivina no tienen 3 publicaciones en 48 h.
- Horario (postmortem, TikTok, n chico): 08:00 445 vistas (n=1, pista; es el Michelin del 16/12); 15:30 223 (n=2, +25 %); 18:30 139 (n=2, -22 %); 12:30 125 (n=2, -30 %); 20:30 150 (n=1). **Ningún horario tiene 3 publicaciones: no concluir.**
- Tema: "planes gratis con fecha" (20:30) fue el de más alcance; "lugar que no parece lo que parece" (Londres/Caballito) el de más vistas en TikTok; "escapadas" el más flojo (9 vistas). n=1 por tema: pista.
- Estilo (postmortem): papel +45 % (n=4), naranja -25 % (n=3), noche -34 % (n=3). Pista, pero los tres de los dos colores bajan.
- Música: sin música +22 % (n=7) contra -51 % (n=3) del resto. Pista.
- Voz (cierre y perfil): no aplica, las piezas del 15/12 son placas sin voz. Sin cruce de `voz_registro.json`.
- Experimentos: ninguna pieza del 15/12 declara `experimento` en su cola. No hay veredicto de experimento para este corte.

## 3. Tres decisiones para hoy
1. **Repetir "planes gratis con fecha y finde" en el turno de las 20:30 del jueves 18/12 o el viernes 19/12**, cambiando una sola cosa (la fecha del finde en el gancho). Si el alcance vuelve a estar sobre 135 sin impulso, se vuelve tendencia; si no, era el caso aislado.
2. **No repetir el estilo naranja ni noche esta semana**; probar papel en dos turnos (15:30 y 22:00) para tener 3 casos. Hoy no hay base para escalar ni para descartar, pero los dos bajan.
3. **Poner `utm_content=<id de la pieza>` en el link de bio y en la próxima publicación con link.** Sin eso no sabemos qué post trajo visitas: el 15/12, con 1347 de alcance en IG, el sitio recibió cero sesiones atribuibles a IG ese día. Cruce con `scripts/social/por-pieza.mjs` después.

## 4. Visitas al sitio
- Mes (5.000 de meta): **400 sesiones hasta el 16/12 (8 %)**. Ritmo de los últimos 7 días: 21 por día; hacen falta 307 por día. Proyección 715: **fuera de ritmo** (`onTrack: false`). Ayer (16/12): 30 sesiones. El 15/12: 37.
- Canal Organic Social: 33 sesiones en el mes (8 %). Argentina: 22.
- Desde redes, por red (todas las sesiones, 28 días): WhatsApp 5 (es compartido desde el sitio, no un post), Facebook 5, Instagram 2, Threads 1.
- Personas (Argentina, `byNetworkArgentina`): WhatsApp 5 sesiones, 4 comprometidas, 180 s de promedio; Facebook 1 sesión, 1611 s (la única que se quedó mucho); Instagram 2 sesiones, 1 comprometida, 5 s (la de 5 s casi seguro es el lector de links de Meta); Threads 1, sin interacción.
- **Las visitas que se quedan por publicación: 0 a 1 en todo el período.** Ninguna sesión de IG, TikTok o YouTube del 15/12 se puede asociar a una pieza (sin `utm_content`). El 16/12 entró una sesión de IG a `/blog/piletas-en-buenos-aires-para-pasar-el-dia` y salió en 5 s.
- Quien trae la gente es el buscador: Organic Search 208 sesiones argentinas, Direct 124.

## 5. El sitio como destino
- Mejor retención de llegada (todas las sesiones, `landings`): `/agenda/feriado-8-de-diciembre` (78 sesiones, engagement 92 %, rebote 8 %); la home (117, 85 %); `/agenda/gratis` y `/blog/piletas-en-buenos-aires-para-pasar-el-dia` con engagement 100 % (pocas sesiones). Para los próximos posts, mandar a agenda temática (gratis, fin de año) y a guías, no solo a la home.
- Búsquedas sin resultado: 2 eventos de `/buscar` y 1 de `/mapa`, sin texto en el export. **Sin datos para una idea de contenido.**
- Dato de trabajo: `/lugares/cerveceria-lopez` recibió 4 sesiones desde WhatsApp (el 15/12 y el 16/12), con 295 s en la primera. Es el lugar que más gente comparte.

## 6. Marcador de la semana
Hoy es jueves: el marcador queda para el lunes 21/12.

## Fuentes con problemas
- `threads.json`: solo comentarios, sin métricas. No se cruzó.
- `facebook.json`: 18 publicaciones con 0 reacciones y 0 comentarios; sin alcance. No hay señal de Facebook.
- Títulos de TikTok vacíos en varias piezas: el cruce fue por fecha y hora.
- `postmortem.md`: la línea "Mejor" de TikTok nombra `2026-12-14-3` (+166 %), que no aparece en la tabla de piezas del 15/12. Usé las tablas, no esa línea.

## Hallazgos del día (van al pizarrón)
1. 15/12 20:30, "3 planes gratis este finde": IG 1347 de alcance (1590 vistas), 18 guardados, 19 compartidos; con 39 seguidores. Sin confirmar impulso pagado.
2. 15/12 15:30, "¿Esto es Londres?": TikTok 407 vistas y 14 likes (vara 137, +143 %); el mismo tema en IG dio 75 de alcance.
3. Sitio: 400 sesiones hasta el 16/12 (8 % de 5.000; proyección 715). Organic Social 33 y 0 a 1 visita que se queda por publicación: sin `utm_content` no se puede medir.
