# Informe de datos de redes, 2026-12-09 (miércoles)

Fuentes: `postmortem.md` (08/12), `tablero.md` y `datos/*.json` (09/12 00:52 a 02:34 UTC, es decir 21:34 del 08/12 en Buenos Aires), LEARNINGS y YOUTUBE (09/12), `analytics/latest.json`.
Cuentas con menos de 10 seguidores: todo es **exploración**; solo "placas" tiene 3 o más publicaciones.

Fuentes con problemas:
- `latest.json` es del 08/12 08:44 UTC y llega hasta el 07/12: **no hay visitas al sitio del 08/12**. Sin datos de ayer.
- Facebook: 0 reacciones, comentarios y compartidos en todas las publicaciones; no hay vara. Ninguna red entrega retención. TikTok no devuelve el id de la cola (cruce por hora de subida, aproximado).
- Las piezas del 08/12 de la tarde-noche tienen menos de 24 h: son parciales y no cuentan para ganar o perder.

## 1. Ganadores y perdedores de hace 48 h (piezas del 07/12)
Vara: TikTok promedia 129 vistas (20 videos), YouTube 180 (LEARNINGS), Instagram 88 (postmortem).

| Pieza 07/12 | IG alcance | TikTok vistas | Lectura |
|---|---|---|---|
| 10:30 Lunes largo en el centro (paseo) | 102 | 146 | ganó en IG (+16 %) y TikTok (+13 %) |
| 12:30 Oeste porteño: 4 paseos | 101 | 200 | ganó en las dos (TikTok +55 %) |
| 22:00 Mañana feriado: 3 salidas distintas | 95 | 136 | ganó en IG (+8 %); YouTube 132 (-27 %) |
| 15:30 Norte sin auto (ruta) | 47 | 128 | perdió en IG (-47 %), empató en TikTok |
| 08:00 Lunes largo con chicos | 62 | 35 | perdió en las dos (TikTok -73 %) |

Facebook: 0 en todo. Pieza del 06/12 22:00 "Salí sin ir a un bar": TikTok 304 y YouTube 427 (el Short más visto de la cuenta).

## 2. Por formato, horario y tema (muestra chica)
- Formato: placas 6 publicaciones con índice 0,7 contra 0 de las demás (paseo n=1, pov n=1, lista n=2). Lo único con n≥3 y no alcanza para concluir. En YouTube, placas 225 vistas (n=5) contra lista 122 (n=2).
- Horario (TikTok, 20 videos): 10:30 a 12:30 rinde 146 a 200 (n=5); 08:00 rinde 86, 35 y 125 (n=3, promedio 82, **-36 %**); 20:30 y 22:00 de ayer quedaron en 14 y 31 (parciales). Pista de que 08:00 es el turno flojo.
- Tema: "Hoy / plan con fecha" gana (6/12: 6 planes gratis IG 113, TikTok 211, YouTube 292); museos y cafés perdieron en las 3 redes. Salir sin ir a un bar: 865 vistas sumadas en las redes (mejor índice de la cuenta, n=1).
- Gancho: afirmación índice 1 (n=4) contra 0 de lista y curiosidad. YouTube: título con momento 210 vistas (n=4) contra 160 sin momento (n=6).
- Voz (cierre y perfil): **sin datos**, todos los cierres y perfiles tienen 0 pruebas en `voz_registro.json`. En YouTube, con voz 102 (n=2) contra sin voz 199 (n=8): pista, no concluyente.
- Formatos nuevos del 08/12 (zoom, anti-plan, ranking, mito o verdad, según con quién, clima): 0 pruebas cerradas; se miden a las 48 h. Adelanto: anti-plan 08:00 llegó a 66 en IG y 125 en TikTok, por encima del promedio del turno.

## 3. Tres decisiones para hoy
1. **Repetir plan con fecha/situación y número en el título** (6/12 y salir sin ir a un bar: 211 a 427 vistas) a las 15:30 y 22:00. Soporte: n=2, exploración.
2. **08:00: seguir con anti-plan o gancho de pérdida** y no volver a "con chicos" ni a cafés (35 y 86 vistas). Decidir a las 48 h del 08/12 con el anti-plan.
3. **Paseo y ruta del centro y oeste a las 10:30 y 12:30** (146 y 200 en TikTok); sacar lista "salidas distintas" de YouTube salvo con momento en el título (132 contra 427).

## 4. Visitas al sitio
- Ayer (08/12): **sin dato** (archivo llega al 07/12).
- Hasta el 07/12: 548 sesiones del mes contra meta 100.000 (0,5 %); ritmo 7 días 78 por día, proyección 2.420, necesita 4.144 por día: **fuera de meta**.
- Personas en Argentina (`channelsArgentina`): 166 sesiones; Orgánico social 2 (1 %, 11 vistas de página), Búsqueda 74, Directo 82. Redes aportan 1 sesión de Threads; en `byNetwork` Facebook 127 (124 con interacción) son lector de links, no gente.
- Instagram, TikTok y YouTube: 0 sesiones identificadas, los links no llevan utm. **No se puede decir qué publicación trajo gente que se queda**; la vara de visitas que se quedan queda ciega hasta que los links lleven utm (pedido ya hecho a producción).

## 5. El sitio como destino
- Directo retiene 0,99 de interacción y 445 s por sesión, Búsqueda 0,99 y 149 s; las visitas "Unassigned" (8) no se quedan (0 de interacción, 54 s). Mandar los posts a páginas de Lugares y Agenda en lugar de la home.
- `noResults`: una sola búsqueda sin texto. Sin ideas de contenido por esa vía.

## 6. Hallazgos del día (también en el pizarrón)
- Placas: índice 0,7 (n=6) contra 0 del resto; en YouTube 225 vistas contra 122 de lista.
- 08:00 en TikTok: promedio 82 vistas (n=3), 36 % abajo del promedio de la cuenta (129).
- Sitio: 2 de 166 sesiones argentinas vienen de redes (1 %), proyección 2.420 contra meta 100.000.
