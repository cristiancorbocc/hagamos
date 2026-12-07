# Informe de datos de redes, 2026-12-07 (lunes)

Fuentes: tiktok.json (bajado 07/12 01:02 UTC), instagram.json (02:33 UTC), youtube.json (02:33 UTC), facebook.json, LEARNINGS.md (07/12), `content/analytics/latest.json` (generado 05/12, **datos del sitio solo hasta el 04/12**), publicado/. Cuentas con 4 a 8 seguidores: todo es **exploración**, ninguna cifra alcanza para concluir.

Fuentes con problemas:
- YouTube sin comentarios (permiso insuficiente en la API).
- El sitio no trae datos del 05 y 06/12: no se puede medir el efecto del finde largo.
- `noResults` trae una sola búsqueda (`/buscar`, 2 eventos) sin texto: no hay ideas de contenido por ese lado.
- Retención: ninguna red la entrega (0 de 14 publicaciones). El índice de LEARNINGS usa solo guardados, compartidos y comentarios.
- Mapeo TikTok a cola: TikTok no devuelve el id de la cola. Crucé por hora de subida a la bandeja contra la hora de `publicado/` (aproximado, ver método abajo).

## 1. Marcador de la semana: carrusel (photo) contra video en TikTok

Método: cada video de TikTok se asignó a la publicación de `publicado/` más cercana en hora. Solo cuentan los cruces con diferencia de 30 minutos o menos y sin ambigüedad (descarté 3 dudosos: 12-06 21:41, 12-05 12:37 y 12-05 22:06 como carrusel dudoso).

| Formato | n | Vistas (promedio) | Likes (promedio) | Detalle de vistas |
|---|---|---|---|---|
| Carrusel (photo) | 4 | **293** | **4,0** | 515, 313, 167, 176 |
| Video | 8 | **119** | **0,6** | 67, 105, 132, 96, 147, 135, 144, 122 |

- El carrusel rinde unas 2,5 veces más en vistas y 6 veces más en likes. Con 48 h cumplidas hay solo 2 carruseles (515 y 313 vistas) contra 5 videos (96 a 147).
- Comentarios 1 (en el carrusel del 04/12 18:44) y compartidos 0 en todo. Guardados: TikTok no los entrega.
- Ojo: el video "Salí sin ir a un bar" del 03/12 22:56 (538 vistas, 12 likes) es el mejor de toda la cuenta y es un video; no entra en el cruce limpio porque su hora cae en otra pieza. Por eso la ventaja del carrusel es pista, no ley. n=4 contra n=8.
- LEARNINGS (índice de la cuenta 1, n=14): remotion-lista 4,5 (n=2) arriba; adivina y paseo 0 (n=3 cada uno); versus 0 (n=1). **Pocos datos** en todos.

## 2. Por formato, horario y tema (con n=3 o más)

- Formato: placas/carrusel (n=5 en LEARNINGS) índice 1; adivina 0 y paseo 0. Lista con n=2 todavía no alcanza.
- Horario (TikTok, vistas): 18:44 a 18:57 UTC dio 515, 313 y 167 (3 datos, todos carrusel, promedio 332); el resto de franjas tiene menos de 3 datos. El horario va mezclado con el formato: no se separan.
- Tema: listas de planes gratis del día ("hoy viernes", "sábado 5/12", "6/12") son lo mejor (515, 313, 167 vistas). Paseos de barrio y adivina, lo peor (0 de índice). Cada tema tiene 3 o menos.
- Voz (cierre y perfil): 0 pruebas con dato en `voz_registro.json`. Sin datos.

## 3. Instagram, YouTube y sitio

- Instagram (20 reels en `instagram.json`, ninguno carrusel): alcance 7 a 119, promedio 77. Los 5 con guardados son del 05/12 temprano (guardados 1 a 2 cada uno, 6 en total); desde el 05/12 13:29 casi no hay guardados. Compartidos: 1 en total (12-05 18:29). Los reels de las 15:29 y 20:29 tuvieron alcance 7 y 12: las franjas 15:30 y 20:30 del 05/12 se hundieron.
- YouTube: 3.259 vistas en 19 videos (4 suscriptores). El short de sábado a la noche en grupo (06/12) lleva 271 vistas.
- **Sitio (hasta el 04/12):** 343 sesiones en el mes contra meta de 100.000 (0,3 %), ritmo de 7 días 86 por día, proyección 2.665, **no llega**. Social orgánico: 42 sesiones, todas de **Facebook**, 37 con interacción (88 %). Instagram, TikTok y YouTube: **0 sesiones identificadas** (los links no llevan utm de esas redes). Pico del 04/12: 265 sesiones, casi todas "Direct", sin causa clara.
- Páginas de llegada desde Facebook que retienen (04/12): `/lugares/tipo/coctelerias` 11 sesiones, 7 con interacción; `/blog/que-hacer-el-fin-de-semana-largo...` 8 sesiones, 7 con interacción; `/agenda/gratis` 3 de 3. Pocos segundos de permanencia (2 a 4).

## 4. Tres decisiones para hoy

1. **Más carruseles en TikTok en el horario 18:30 a 19:00**: 293 vistas contra 119 del video (n=4 contra n=8). Hoy y mañana (feriado) 2 carruseles por día, uno 18:30, y el resto video; revisar el viernes con n=8.
2. **Pasar a los links de TikTok, Instagram y YouTube un utm propio** (pedido a producción): hoy 0 sesiones se les atribuyen frente a las 42 de Facebook. Sin eso no hay vara de "visitas que se quedan".
3. **Mandar los posts a `/lugares/tipo/...` y `/blog/` del finde**, que retienen mejor desde Facebook (7 de 11 y 7 de 8 con interacción). Bajar paseos de barrio sin plan concreto (índice 0, n=3).

## 5. Marcador de experimentos (lunes)

Sin campo `experimento` cerrado en `publicado/` (no se guarda). Lo que se puede decir con los datos: lista de planes gratis del día gana (515, 313, 167 vistas); adivina y paseo pierden (índice 0); versus sin datos suficientes (n=1). Vara del lunes: índice 1; un formato se gradúa con 1,15 o más y n=3 o más: ninguno lo cumple todavía.
