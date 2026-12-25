# Aprendizajes de redes

> Desde 12/12/2026 los experimentos viven en `content/experimentos.json` (umbral, fecha de lectura y decisión escrita; reporte semanal en `content/experimentos.md`). Este archivo guarda solo la historia.

Qué funcionó, qué no y qué cambiamos (con números). Lo actualiza el Social Media Manager cada día.

## 2026-12-02
- Arranque: sin datos todavía. Hipótesis iniciales en docs/REDES_PLAYBOOK.md (carrusel del finde los jueves, gratis primero, 19:30).
- 1.er carrusel de Instagram ("5 planes que no son un museo", 02/12 19:33 UTC): alcance 2, 0 interacciones. TikTok rinde más según el dueño. **Cambio:** desde el 03/12, video vertical por defecto (reel en Instagram + video en TikTok, el mismo archivo). La del 03/12 (planes del finde) pasó de carrusel a video. Medir en 3 días: alcance del reel contra el carrusel y visitas con utm_campaign=historia.

## 02/12/2026 — reel de piletas borrado por el dueño
- El reel "¿Dónde hay pileta en Buenos Aires?" (precios de Parque Norte y de la Ciudad) no le gustó al dueño: demasiado informativo y con precios. Se reemplazó por "Qué hacer según cuánto calor hace" (termómetro de 28° a 38°, con pregunta para comentar).
- Regla nueva: sin precios en redes; informar entreteniendo.
- TikTok con formato fotos: la música automática del primer posteo le gustó al dueño; los videos nuestros van sin sonido. En TikTok, fotos por defecto.
- Tono: treintañero, divertido y maduro; nada juvenil (pedido del dueño tras el reel del calor).

## Cómo iteramos (desde el 03/12/2026)
- Cada publicación declara un experimento (hipótesis + una sola variable). El robot arma content/social/tablero.md en cada turno. A las 48 h se anota acá si ganó o perdió, con números.
- Referencia a superar: el primer TikTok (02/12, "5 planes que no son un museo"): 455 vistas, 24 likes, 3 compartidos, 5,9 % de interacción. Instagram: el carrusel llegó a 2 cuentas.

## 2026-12-03
- Datos (tablero del 03/12 03:32 UTC, solo 24 h): el TikTok de las 12:30 del 02/12 ("5 planes que no son un museo") sigue de referencia con 476 vistas, 24 likes, 4 compartidos (5,9 %). El del calor: 136 vistas, 1 like (0,7 %): el tema climático rindió mucho menos que una lista de planes. Instagram: reels con 0 a 2 de alcance, sin comentarios ni guardados; la cuenta tiene 1 seguidor, así que el alcance de Instagram todavía no permite concluir nada. Aún no pasaron 48 h para cerrar experimentos.
- Hoy: segunda de TikTok con la serie nueva "Si te gusta X, andá a Y" (lista de 4 planes por gusto, formato que se parece al que mejor rindió). Medir contra las 476 vistas.
- Sin comentarios de Instagram para responder.

## 2026-12-04
- Datos (informe de redes-datos, todo exploración: cuentas con 1 a 3 seguidores): en TikTok "5 planes que no son un museo" sigue arriba con 496 vistas y 23 likes, contra 473 vistas y 11,3 likes de promedio de los 3 videos con 48 h; "¿Qué plan te pinta?" perdió (352 vistas, 3 likes). Paseo: 92 y 31 vistas, sin 48 h. Instagram: 4,4 de alcance promedio en 8 publicaciones, 0 guardados y 0 compartidos. YouTube: 147 vistas promedio por short.
- Sitio: Facebook es la única red con visitas medibles (13 sesiones, 11 con interacción). TikTok, Instagram y YouTube figuran en 0 porque los links no llevan `utm_source`. Pendiente para el dueño o ingeniería (fuera de mi alcance): etiquetar los links de bajada.
- Hoy: versus (08:00, planes gratis), adivina (12:30), paseo (17:30, historia del Colón), versus de pizza (21:30). Reglas de salida: versus o paseo por debajo de 213 vistas en TikTok a las 48 h pierden; el segundo versus de hoy decide si el formato sigue.
- Mañana 08:00: lista de placas (3 parques gratis), el 70 % de lo que ganó (la lista).
- Error aprendido: en `placas` no se escribe `"formato": "placas"` en el JSON (el control espera sello de formato); se omite el campo.

## 2026-12-06
- Hoy se probó (exploración, sin datos): paseo del oeste (12:30), carrusel con el número del día (6/12, 6 planes, 15:30), carrusel del sur (17:30), POV de escapadas (18:30), lista after office (20:30), carrusel sin bar (22:00). Medir en TikTok contra 496 vistas (lista de referencia).
- Aprendido: en un carrusel la portada no puede repetir foto de un ítem (validate lo frena); en `paseo` el video abre con la foto del primer ítem. Para ver si una foto del sitio llega: `node` con `photoFit` de fotos-hd.mjs antes de armar.

## 2026-12-07 (tablero diario, todo exploración: cuentas de 1 a 3 seguidores, menos de 3 por tipo)
- Instagram: mejor "Hoy sábado 5/12: 3 planes para esta tarde" (130 vistas, 5 interacciones, +64 %); peor "¿Bodegón o parrilla?" (11 vistas, -86 %). Cambio de hoy: abrir el caption con el día y la situación ("Hoy lunes...") y cerrar con "mandáselo", como las de plan del día y cafés (128 vistas, 8 interacciones).
- TikTok: mejor "3 planes para esta tarde" y "4 cervecerías" (313 vistas, +24 %); peor "Tango en San Telmo" (122, -52 %). Cambio de hoy: en la placa 1 va el día de hoy más el número de planes ("Hoy lunes: 3 planes"), no un tema suelto.
- YouTube: mejor "Hoy arranca el finde largo y esto es gratis" (996 vistas, +245 %); peor adivina "¿Cuántos sacás de 3?" (78, -73 %). Cambio de hoy: títulos con la situación del momento más "gratis" y la búsqueda adelante, sin preguntas de juego.
- Facebook: 0 interacciones en las 13 publicaciones; no hay ganador y el promedio no sirve de vara. Cambio de hoy: primera línea con plan, día y barrio, y una pregunta simple de cierre ("¿Con quién vas?"); medir contra 0.

- 07/12/2026 (redes-datos): en TikTok el carrusel promedia 293 vistas y 4,0 likes (n=4) contra 119 y 0,6 del video (n=8). Pista, no ley: cruce aproximado por hora y cuentas de 8 seguidores.

## 2026-12-08 (redes-datos, exploración, n=1 por tema)
- "6/12: 6 planes gratis para hoy" (15:30) ganó en las 3 redes: IG 113 vistas (+29 %), TikTok 211 (+22 %), YouTube 292 (+73 %). "Domingo de museos: 3 casas" perdió en las 3 (58, 86 y 110; -34 %, -50 %, -35 %).
- POV de escapadas (18:30): IG 144 vistas y 4 interacciones (+64 %).
- El 08:00 promedia 86 vistas en TikTok (-51 %, n=1). Las redes traen 2 % de las sesiones argentinas del sitio (3 de 166).

## 2026-12-09 (redes-datos, exploración, n chico)
- "Salí sin ir a un bar: 4 planes" (06/12 22:00): TikTok 304 y YouTube 427 vistas, el Short más visto de la cuenta (promedio 180).
- 08:00 en TikTok: 86, 35 y 125 vistas (n=3, promedio 82, -36 % contra 129).
- Paseo del centro (10:30) y oeste porteño (12:30) del 07/12: TikTok 146 y 200, IG 102 y 101; "con chicos" (08:00) 35 y 62.

## 2026-12-15 (redes-datos, exploración, n chico; vara IG 90, TikTok 125, YouTube 43)
- Piezas del 13/12: Devoto "según con quién" 18:30 ganó (IG 100, 2 guardados; YouTube 61, +42 %); Barracas "cómo hacer" 22:00 ganó en IG (126, +40 %, 0 guardados: la hipótesis de guardar no se cumplió); mito o verdad 12:30 perdió (IG 73, YouTube 35); Recoleta cómo hacer 15:30 perdió (83 y 24); ranking de parques 08:00 mixto (112 y 27).
- 08:00 sigue alto en IG (137, 112, 138); 12:30 el más flojo (53, 73, 28). Michelin 14/12: IG 138 y TikTok 292; Feria de San Telmo: YouTube 144, el máximo.
- Threads: con el reintento a los 30 y 60 s (14/12 11:51), 4 de 5 turnos salieron en hora; el 15:30 del 14/12 siguió +14. Pendiente de confirmar con los turnos del 15/12.

## 2026-12-16 (redes-datos, exploración, n=1 por tema; vara IG 119, TikTok 137, YouTube 40)
- Feria con dato de uso (San Telmo, 14/12 15:30) ganó en las tres redes: IG 148 con 4 guardados, TikTok 310, YouTube 151.
- Guía Michelin a las 08:00: TikTok 442, 3,2x la vara. Clima a las 12:30 ("¿Hoy llueve?"): IG 29, -76 %.
- Sitio: Organic Social 27 de 374 sesiones del mes; las visitas desde redes casi no se quedan.

## 2026-12-17 (redes-datos, exploración; vara IG 119, TikTok 137, YouTube 40)
- 15/12 20:30 "3 planes gratis este finde": IG 1347 de alcance (1590 vistas, 18 guardados, 19 compartidos) con 39 seguidores; TikTok 95, YouTube 31. Sin confirmar impulso pagado: no se cuenta como orgánico hasta confirmarlo. El 16/12 "Tres planes de Navidad este finde" dio 135 de alcance (normal).
- 15/12 15:30 "¿Esto es Londres? No, es Caballito": TikTok 407 (14 likes, +143 %) y IG 75 de alcance (-60 %). La misma pieza rinde distinto por red.
- 15/12 18:30 "Don Julio o El Mirasol de Boedo": YouTube 138 (+203 %); IG 52 (-72 %).
- Estilo 15/12: papel +45 % (n=4), naranja -25 % (n=3), noche -34 % (n=3). Pista.
- Sitio: 400 sesiones hasta el 16/12 (8 % de 5.000; ritmo 21/día, hacen falta 307). Visitas de redes que se quedan: 0 a 1 por publicación; sin `utm_content` no se atribuye ninguna sesión a una pieza.

## 20/12/2026 (social-media-manager, brief del orquestador)
- **Informe de datos saltado (19 y 20/12): causa.** El prompt de la rutina de las 06:00/14:00 (`docs/RUTINAS_NUBE.md`, «Qué hacer, en este orden») arranca en el paso 1 `npm ci` y el 2 `cobertura.mjs`; **no tiene el PASO 0** (informe de datos) que sí está en `.claude/commands/social-8x4.md` §1 bis. La rutina de la nube sigue su propio resumen de pasos y recién después abre el comando, así que el PASO 0 queda detrás de la cobertura y de escribir piezas (los commits del 19 y 20/12 06:00 son «cobertura 48 h», sin informe). Arreglo propuesto (no cambia criterios): sumar al prompt, antes del paso 2, «PASO 0: `head -1 content/social/datos/informe.md`; si la fecha no es la de hoy, llamá a `redes-datos` y esperá el informe; sin informe de hoy la corrida no termina», y editar el prompt de la rutina `trig_01UVC7AjynJQFc7zD8p43qXM` (solo lo edita el dueño en la nube).
- **Turno «falta el video» del 20/12-3:** era un registro viejo de las 00:30 que nunca se limpiaba (`turnos.mjs` no borraba el fallo `general` cuando la pieza salía). Corregido en `registrarTurno` con test; registro de hoy limpiado.
- **Navidad por día (M-1912):** los 6 moldes del 21/12 son de otros temas y los 6 turnos del 22/12 todavía no tienen pieza; ver el informe del brief.

## 22/12/2026 (social-media-manager como redes-datos, exploración)
- a-o-b de museos o teatros quedó abajo dos veces (19/12: IG 113 y 115 contra 152; YouTube 28 y 30): no repetir ese par.
- El 22:00 ya no pierde en TikTok (296 contra 241, n=2): no se mueve el turno.

## 24/12/2026 (redes-datos, exploración)
- Gratis + fecha + varios planes en el 08:00: IG 762 de alcance (22/12) y 381 (23/12); "4 fiestas después del brindis" 1.949 de alcance con 26 guardados y 20 compartidos (23/12 23:00, sin confirmar impulso). Repetir.
- "En números" sin pregunta: Kavanagh 110 y Museo de Arte Tigre 112 de vistas/alcance en IG (promedio 237), 0 interacciones (n=2, pista): no repetir sin gancho de pregunta.

## 25/12/2026 (redes-datos, exploración)
- Seguidores IG +23 el 24/12 (vs +3 a +6 los días previos), el día siguiente a "4 fiestas después del brindis" (2.445 de alcance). n=1, sin confirmar impulso: probar de nuevo el molde "agenda de la noche con fecha".
- Moldes: gratis-y-bueno índice 1,70 (n=6) y tema Gratis 12,2 seguidores (n=7); marca 0,43 (n=9): no se repite.
