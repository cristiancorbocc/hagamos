# Informe de datos de redes, 2026-12-15 (martes)

Fuentes: `datos/instagram.json`, `tiktok.json`, `youtube.json`, `facebook.json` y `threads.json` (cortados el 15/12 entre 11:00 y 13:44 UTC), `analytics/latest.json` (07:46 UTC del 15/12, llega hasta el 14/12), `puntualidad.mjs`, `YOUTUBE.md` y `LEARNINGS.md` (regenerados hoy). El informe anterior era del 13/12 (53 h): no se escribió el 14 ni el 15 (motivo en "Nota de proceso").
Cuentas de 16 a 25 seguidores (IG 25, TikTok 16): todo es **exploración**. Un grupo con menos de 3 publicaciones es pista, no conclusión.

Fuentes con problemas:
- **TikTok no devuelve el id de la cola**: el cruce por pieza es aproximado (hora de subida). Uso promedios de grupo.
- **Facebook**: 0 reacciones, comentarios y compartidos en las últimas 20: sin vara posible. **Threads**: 53 publicaciones, 0 comentarios en todas.
- **Retención** de video: las redes no la dan por API (`LEARNINGS.md`: 0 piezas con retención); el índice sale de guardados, compartidos y comentarios, casi todos en 0.
- `postmortem.md` se regeneró hoy (14 piezas con 48 h o más), pero sigue sin `utm_content` por pieza para cruzarlo con el sitio.

Varas de la cuenta (últimas 20 de cada red, sin la pieza de presentación): Instagram alcance **90** (n=19; 9 guardados, 1 compartido); TikTok **125** vistas (n=20; 34 likes, 0 comentarios); YouTube **43** vistas (n=20, 14 Shorts con 24 h o más en `YOUTUBE.md`).

## 1. Experimentos de hace 48 h (piezas del 13/12), contra la vara de cada red
| Pieza 13/12 | Formato · experimento | IG alcance (guard.) | YouTube vistas | Lectura |
|---|---|---|---|---|
| 08:00 Tres parques, domingo a la mañana | ranking 3-2-1, cierre "mandáselo" | 112 (+24 %) (0) | 27 (-37 %) | mixto; el ranking no se mandó (0 compartidos) |
| 12:30 Tres lugares de historia | mito o verdad | 73 (-19 %) (0) | 35 (-19 %) | perdió en las dos |
| 15:30 Recoleta sin la postal | cómo hacer, error típico | 83 (-8 %) (0) | 24 (-44 %) | perdió (un compartido en IG) |
| 18:30 Villa Devoto según con quién | según con quién | 100 (+11 %) (2) | **61 (+42 %)** | ganó en las dos y 2 guardados |
| 22:00 Barracas en 3 pasos | cómo hacer, para guardar | **126 (+40 %)** (0) | 45 (+5 %) | ganó en IG; no logró guardados, que era la hipótesis |

TikTok del 13/12 (sin cruce seguro): 6 videos, 13 a 146 vistas, promedio 111 (-11 % contra 125). Ninguno con comentarios.
Adelanto del 14/12 (menos de 48 h, solo pista): 08:00 Michelin 58 restaurantes IG **138** (+53 %), 2 guardados, TikTok 292 (el más visto del período, cruce aproximado); 12:30 "¿Hoy llueve?" IG 28 (-69 %), YouTube 77; 15:30 Feria de San Telmo IG 124 (+38 %), YouTube **144** (el máximo), 1 guardado; 18:30 Baradero en tren IG 101, YouTube 11; 20:30 Cabildo incompleto IG 79, YouTube 30; 23:00 "¿Qué hacemos hoy?" IG 84, YouTube 8. 15/12 08:00 cine gratis: IG 26 con menos de 5 h (todavía no se puede leer).

## 2. Por formato, horario, tema y voz (muestra chica)
- **Formato (IG, n entre paréntesis)**: cómo hacer 105 (n=2: 126 y 83), según con quién 100 en Devoto (antes 6, 16 y 53 en el informe del 13/12), mito o verdad 73 (n=1), ranking 3-2-1 de parques 112 (n=1). LEARNINGS marca a **mapa-barrio** como el formato con mejor índice (5, n=2) y a **segun-con-quien** como el peor (0, n=2): Devoto del 13/12 lo contradice en alcance (100) Sin conclusión.
- **Horario**: lo que mejor alcanza en IG sigue siendo 08:00 (112 el 13/12, 138 el 14/12, 137 el 12/12) y 22:00 (126). El 12:30 vuelve a ser el peor (73 y 28; 53 el 12/12).
- **Tema (pista)**: lo que tiene un dato que sorprende (Michelin, feria que abre un solo día) o un lugar con foto (Palermo, Barracas) rinde sobre 120; lluvia/bajo techo (28) y listas de lugares comunes, no.
- **Voz**: `LEARNINGS.md` da "innovar" 2.5 (n=4) y "aprobada" 1.44 (n=9) como lo que más rinde, "charla" y "te-tiramos" en 0 con n=1. Todos con n por debajo de 6: no se gradúa nada (el motor pide 6 con datos reales).

## 3. Tres decisiones para hoy
1. **08:00 con dato que sorprende o ranking con número** (Michelin IG 138 y TikTok 292; Palermo 124 a 137): repetirlo hoy y mañana; 3 de 3 sobre 110 en ese horario (137, 112, 138).
2. **12:30: probar otro gancho antes de dejarlo.** Perdió 3 de 3 en IG (53, 73, 28). Si mañana no sube de 90 con un formato distinto, mover el molde fuerte a ese turno en vez de ponerlo en 18:30.
3. **No escalar "mito o verdad" ni "bajo techo" todavía** (IG 73 y 28, n=1 cada uno); sí repetir "según con quién" en 18:30 solo con foto de cada parada (Devoto 100 y 61 en YouTube) y "feria/un solo día" (IG 124, YouTube 144).

## 4. Visitas al sitio
- **Meta de diciembre**: 333 de 5.000 sesiones al 14/12 (6,7 %); ritmo de 7 días **25 por día**; faltan **275 por día**; proyección **758** (no llega). Canales: búsqueda orgánica 180, directo 131, social orgánico **17**, sin asignar 5. Después del pico del 07 y 08/12 (62 y 62) el sitio vuelve a 25 al día.
- **Personas desde redes (Argentina, 28 días)**: Facebook 1 (1 con interacción, 8 páginas, 1.611 s), Instagram 1 (1 interacción, 2 páginas, 5 s), Threads 1 (0). TikTok y YouTube: 0. Iguales al informe del 13/12: **ninguna visita nueva de personas desde el 12/12**.
- **Visitas que se quedan por publicación**: LEARNINGS asigna 1 persona a una sola pieza (`2026-12-06-8`, Threads) y 2 sin pieza. Con 3 personas en 28 días la vara no se puede usar para decidir; sigue pendiente `utm_content=<id>` por pieza en IG, TikTok y YouTube.

## 5. El sitio como destino
Las páginas con retención en las últimas semanas siguen siendo `/agenda/gratis`, `/agenda/este-finde`, `/arma-tu-salida` y `/mapa`; el blog de piletas es la entrada de búsqueda de verano. Los links por lugar (`/lugares/<id>`) aún no tienen sesiones de redes medidas. `noResults` solo trae la página (`/buscar`, `/mapa`), sin términos: sin idea de contenido nueva.

## 6. Puntualidad de Threads (arreglo del 14/12: reintento a los 30 y 60 s por "Invalid Link Attachment")
El arreglo salió el 14/12 a las 11:51 de Buenos Aires (commit 552dfc32). Atraso de Threads por turno (`puntualidad.mjs`, minutos):
- **Antes (11 al 13/12)**: +14 en 08:00 y 22:00 del 13/12, +14 en 12/12 08:00 y 20:30, +14 el 11/12 12:30: se repetía cada tanto (en el turno de 08:00, Threads salió en hora 4 de 7 veces).
- **Después del arreglo (14/12)**: 12:30 0, 18:30 0, 20:30 0, 22:00 +1, **pero el 15:30 salió +14**; el 08:00 de ese día (+14) es anterior al arreglo. El 15/12 08:00 (`2026-12-15-3`) figura publicado en `threads.json`; su atraso no está en la tabla todavía.
- **Lectura**: 4 de 5 turnos posteriores al arreglo salieron en hora; el 15:30 del 14/12 sigue en +14 (puede haber corrido con el código anterior si el robot ya había hecho el checkout). **Pista de mejora, no confirmada**: hay que mirar el 15/12 08:00, 12:30 y 15:30 antes de dar el problema por cerrado.

## 7. Nota de proceso
El paso "llamar a `redes-datos`" era un párrafo en prosa dentro de `social-8x4.md`, sin control propio, y la rutina del 14/12 (17:12 BA) solo escribió el 16/12-3 sin pasar por ahí. Ver el arreglo en `.claude/commands/social-8x4.md`.

## Hallazgos del día
1. Experimentos del 13/12: 2 ganaron (Devoto 18:30 IG 100 y YouTube 61; Barracas 22:00 IG 126), 2 perdieron (mito o verdad 73 y 35; Recoleta 83 y 24) y 1 mixto (ranking de parques 112 y 27). Promedios: IG 90, TikTok 125, YouTube 43.
2. 08:00 sigue siendo el horario que más alcanza en IG: 112 el 13/12, 138 el 14/12 (Michelin, TikTok 292), con 2 guardados; 12:30 el que menos (73 y 28).
3. Sitio: 333 sesiones (6,7 %), 25 por día contra 275 necesarios, proyección 758; social orgánico 17 sesiones, 3 personas argentinas en 28 días y ninguna asignable a una pieza. Threads: 4 de 5 turnos en hora desde el arreglo, falta confirmar.
