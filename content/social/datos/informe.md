# Informe de datos de redes, 2026-12-04

Fuentes: instagram.json, tiktok.json y facebook.json (bajados el 04/12 02:17 UTC; TikTok 01:13 UTC), youtube.json (02:17 UTC), tablero.md, `content/analytics/latest.json` (generado el 04/12 08:45 UTC, datos hasta el 03/12). La cuenta tiene muy pocos seguidores (Instagram 2, TikTok 3, YouTube 3, Facebook 1), así que todo es **exploración**: ninguna cifra alcanza para concluir.

Fuentes con problemas:
- YouTube: sin comentarios (la API da "insufficient permissions"). Solo hay vistas y likes.
- `noResults` viene vacío: no hay ideas de contenido por búsquedas sin resultado.
- Las publicaciones de la cola/publicado no guardan el experimento en `publicado/`. Los cambios probados salen del tablero y de `cola/`.
- Hoy sale a las 08:00 el versus Jardín Botánico vs Feria Plaza Francia. Todavía no tiene datos.

## 1. Ganadores y perdedores de hace 48 h (publicaciones del 02/12)

Promedios de referencia. TikTok, 6 videos: 292 vistas, 6,7 likes. TikTok, solo los 3 con 48 h: 473 vistas, 11,3 likes. Instagram, 8 publicaciones: alcance 4,4, 0 guardados, 0 compartidos. YouTube, 5 shorts: 147 vistas, 0,4 likes.

| Publicación (02/12) | Cambio probado | TikTok vistas / likes / comentarios | Instagram alcance / guard. / comp. | Veredicto |
|---|---|---|---|---|
| 12:30 "5 planes que no son un museo" | referencia (lista) | 496 / 23 / 0 (4 compartidos) | 3 / 0 / 0 | **Ganó en likes**: 23 contra 11,3 del promedio con 48 h. Es la mejor de las 6 en interacción (5,4 %). |
| 19:15 "Cuánto calor hace" | tema clima, con pregunta para comentar | 570 / 8 / 0 | 5 / 0 / 0 | **Ganó en vistas** (570), perdió en likes (8). Pidió comentarios y no hubo ninguno. |
| 22:00 "¿Qué plan te pinta?" | serie nueva, video estilo noche con bossa | 352 / 3 / 0 | 4 / 0 / 0 | **Perdió**: 352 vistas contra 473 y 3 likes contra 11,3. |

El 02/12 no tiene visitas al sitio identificables por red. La única red que llega etiquetada es Facebook, y ese día no se publicó ahí (ver sección 4).

Resultados más recientes (todavía sin 48 h, son preliminares):
- 03/12 17:30 "Si te gusta X, andá a Y": TikTok 213 vistas y 4 likes (1,9 %). Está por debajo del promedio y de la lista de referencia (496 vistas, 5,4 %).
- 03/12 14:15 San Telmo (fotos originales en alta): TikTok 92 vistas y 2 likes; Instagram 2 de alcance.
- 03/12 19:30 Puerto Madero al atardecer: TikTok 31 vistas y 0 likes; Instagram 4 de alcance.
- 03/12 19:30 "5 planes del finde": Instagram 15 de alcance. Es la mejor publicación de Instagram, aunque con 0 guardados y 0 compartidos.
- 03/12 21:30 adivina: Instagram 1 de alcance.

## 2. Por formato, horario y tema

Con menos de 3 publicaciones medidas no se concluye. Se marca **pocos datos**.

**Por formato** (TikTok vistas y likes; alcance de Instagram)

| Formato | Publicaciones | TikTok | Instagram | YouTube | Lectura |
|---|---|---|---|---|---|
| Lista o carrusel de planes (5 planes, finde, "si te gusta", calor, noche) | 5 | 496/23, 570/8, 352/3, 213/4, sin dato | 3, 5, 4, 15, 1 (promedio 5,6) | – | Es lo que mejor rinde en TikTok (promedio 408 vistas, 9,5 likes con 4 datos). Es la única con n≥3. |
| Paseo | 3 (San Telmo 12:30, San Telmo 14:15, Puerto Madero) | 92/2 y 31/0 (promedio 62 vistas) | 2 y 4 (el de 12:30 sin dato) | 282 y 2 vistas (San Telmo) | **Pocos datos.** Va bajo en TikTok. |
| Adivina | 1 | sin dato | 1 | 255 vistas, 2 likes, 1 comentario | **Pocos datos.** Es el único comentario de YouTube de toda la semana. |
| Versus | 0 propias en el tablero; 1 short en YouTube ("¿Tigre o Jardín Japonés?") | sin dato | sin dato | 186 vistas, 0 likes | **Pocos datos.** Hoy 08:00 es la primera medición propia. |
| Placas | 0 medidas | – | – | – | Sin datos. |

**Por horario** (TikTok vistas, según la hora de la cola)

| Horario | Datos | Lectura |
|---|---|---|
| 12:30 | 496 vistas (una publicación con dato) | pocos datos |
| 14:15 | 92 | pocos datos |
| 17:30 | 213 | pocos datos |
| 19:15 a 19:30 | 570 y 31 | pocos datos; los dos extremos |
| 22:00 | 352 | pocos datos |

Ningún horario tiene 3 publicaciones. Además, el tema y el formato cambian junto con el horario, así que no se puede separar el efecto de la hora.

**Por tema.** Las listas generales de planes ganan (5 planes: 496 vistas; calor: 570). Barrio y atardecer van abajo (92 y 31 vistas), pero tienen horas de vida por debajo de las 48 h. Cada tema tiene menos de 3 publicaciones: **pocos datos**.

**Por red** (con las 48 h cumplidas o casi): YouTube promedia 147 vistas por short, y Instagram 4,4 de alcance por publicación. En YouTube los 5 shorts de una misma tanda (subidos el 03/12 14:07 UTC, con 3 de ellos en el mismo minuto) tienen 186, 255 y 282 vistas. Esa tanda no sirve para medir horarios.

## 3. Tres decisiones para hoy

1. **Mantener el versus de las 08:00 de hoy como prueba, sin sacar conclusiones.** El único antecedente es el short "¿Tigre o Jardín Japonés?" (186 vistas en YouTube). Se mide a 48 h con alcance, comentarios y visitas a `/agenda/gratis`. Si queda por debajo de 213 vistas en TikTok (lo que sacó "Si te gusta…"), se vuelve a la lista.
2. **El paseo de las 17:30 (Teatro Colón) es el tercer dato de paseo.** Hasta ahora promedia 62 vistas en TikTok, con 2 datos. Si a las 48 h queda por debajo de 100 vistas, se baja el paseo en TikTok (regla de "pierde dos veces") y se prueba la "historia" en formato lista. En YouTube el paseo San Telmo hizo 282 vistas, así que ahí se mantiene.
3. **Pedir el etiquetado de los links de Instagram, TikTok y YouTube (`utm_source` y `utm_campaign`).** TikTok sumó 1.754 vistas en total y el sitio no identifica ni una visita de TikTok, Instagram ni YouTube. Sin eso no se puede medir "visitas que se quedan" por publicación. Es una propuesta para producción y el jefe; no se tocó nada.

Regla 70/30: 70 % de lo ganado (lista de planes, tema general) y 30 % de pruebas nuevas (versus, historia).

## 4. Visitas al sitio

- **Ritmo contra la meta (diciembre).** Meta: 100.000 sesiones. Van **84 en 3 días (0,1 %)**: 17, 25 y 42 por día. Proyección del mes: 868. Hacen falta 3.569 por día los 28 días que quedan. **No va en camino.** Por canal: Direct 64, Organic Social 13, Unassigned 6, Organic Search 1.
- **Por red (últimos 28 días).** Solo aparece **Facebook: 13 sesiones, 11 con interacción (85 %), 26 páginas vistas**. Instagram, TikTok y YouTube figuran en 0. Es un problema de etiquetado, no de audiencia: los links de la bio y de las descripciones no llegan con `utm_source`.
- **Facebook por día.** 02/12: 3 sesiones, todas con interacción, 21 s promedio, entrada por `/`. 03/12: 10 sesiones, 8 con interacción.
- **Cruce por publicación (03/12).** Las 5 sesiones con campaña `pagina` (todas con interacción) llegaron a: `/recorridos/puerto-madero-y-costanera-sur` (2), `/arma-tu-salida` (1, 3 páginas por sesión y 31 s: la que más se quedó), `/barrios/san-telmo` (1), `/lugares` (1). El link del post de Puerto Madero y el de San Telmo coinciden con esas páginas. Las 5 sesiones sin campaña llegaron a `/lugares` (3) y `/agenda/este-finde` (2, una con interacción). Como Facebook no tiene visitas por hora, el cruce es por día y por página, no por publicación exacta. Las reacciones, comentarios y compartidos de Facebook son 0 en las 6 publicaciones.
- **Lo que se quedó:** 11 de 13 sesiones de Facebook con interacción, 2 páginas por sesión. Es el dato más sólido, con una base minúscula.

## 5. El sitio como destino

Páginas de llegada (28 días, con la base chica):

| Página | Sesiones | Interacción |
|---|---|---|
| `/` | 61 | 85 % |
| `/lugares` | 4 | 75 % |
| `/arma-tu-salida` | 3 | 100 % |
| `/agenda/este-finde` | 2 | 50 % |
| `/mapa` | 2 | 50 % |
| `/recorridos/puerto-madero-y-costanera-sur` | 2 | 100 % |
| `/lugares/tres-monos` | 1 | 0 % |

- Retienen mejor `/arma-tu-salida` y el recorrido de Puerto Madero (100 %). `/agenda/este-finde` y `/mapa` retienen la mitad. Todo con 2 a 3 sesiones: **pocos datos**, pero alcanza para seguir mandando posts a `/arma-tu-salida` y a recorridos.
- Eventos: `generate_plans` 4 (1 usuario), `agenda_filter` 2, `blog_read_50` 1. La gente que entra juega con el armado de salidas.
- `noResults`: vacío, no hay ideas de contenido por esta vía.

## 6. Marcador de la semana

Hoy es viernes: no corresponde marcador (se hace los lunes). Estado parcial para la retro:

| Experimento | Resultado |
|---|---|
| 02/12 12:30 lista "5 planes" | ganó (referencia: 496 vistas, 23 likes) |
| 02/12 19:15 clima | ganó en vistas, perdió en likes |
| 02/12 22:00 serie "¿Qué plan te pinta?" | perdió (352 vistas, 3 likes) |
| 03/12 serie "Si te gusta X…" | sin 48 h; preliminar: perdió contra la lista (213 vistas, 1,9 %) |
| 03/12 paseo San Telmo y atardecer | sin 48 h; preliminar: bajo (92 y 31 vistas) |
| 03/12 adivina 21:30 | sin datos suficientes |
| 04/12 versus 08:00, paseo Teatro Colón 17:30 | sin datos |
