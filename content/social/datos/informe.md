# Informe de datos de redes, 2026-12-13 (domingo)

Fuentes: `datos/instagram.json`, `tiktok.json`, `youtube.json` y `facebook.json` (cortados el 13/12 entre 00:58 y 05:26 UTC, o sea de madrugada del sábado a domingo en Buenos Aires), `analytics/latest.json` (generado el 13/12 07:46 UTC, llega hasta el 12/12), `cola/` del 10 al 12/12 y `datos/LEARNINGS.md`.
Cuentas de 1 a 20 seguidores (IG 20, TikTok 15, YouTube 8, Facebook 1): todo es **exploración**. Un grupo con menos de 3 publicaciones es pista, no conclusión.

Fuentes con problemas:
- **TikTok no devuelve el id de la cola**: el cruce es por hora de subida y es aproximado. No hay vistas de TikTok para los turnos de las 08:00 y las 20:30 del 10/12 con certeza (aparece una publicación a las 09:02 y otra a las 21:59).
- **YouTube no tiene Short del 11/12 22:00** (historia del Museo de la Inmigración) en las últimas 20: no sé si no salió o quedó fuera de la ventana. Revisar `puntualidad.mjs`.
- **Facebook**: 0 reacciones, comentarios y compartidos en las 20 publicaciones. Sin vara posible.
- `postmortem.md` es del 08/12 (viejo): no lo usé.
- Piezas del 11/12 (28 a 44 h) y del 12/12 (menos de 24 h) son parciales: solo adelanto. Cuentan como 48 h las del 10/12 y anteriores.
- `noResults` no trae los términos buscados, solo la página (`/buscar` 2 eventos, `/mapa` 1).

Varas de la cuenta (últimas 20 de cada red, sin las piezas de presentación): Instagram alcance **52** (18 publicaciones; 9 guardados, 0 compartidos y 18 likes en total); TikTok **87** vistas (100 con las presentaciones; 27 likes, 0 comentarios en total); YouTube **51** vistas (3 likes en total, 0 comentarios).

## 1. Ganadores y perdedores de hace 48 h (piezas del 10/12)
| Pieza 10/12 | Formato | IG alcance | TikTok vistas | YouTube vistas | Lectura |
|---|---|---|---|---|---|
| 08:00 Palermo sin Rosedal, 3 paradas | micro-itinerario | 104 (dato del 11/12) | sin cruce seguro | 32 | IG +100 %, YouTube -37 %: mixto |
| 12:30 Núñez más allá de la cancha | mapa de barrio | 9 (-83 %) | 138 (+59 %) | **319 (+526 %)** | YouTube: el Short más visto del período; IG perdió. Un solo dato |
| 15:30 Buenos Aires vieja, 3 paradas con historia | historia (paseo) | **123 (+137 %)** | 138 (+59 %) | 91 (+78 %) | **ganó en las 3** |
| 18:30 3 bares notables con historia | ranking 3, 2, 1 | 7 (-87 %) | 118 (+36 %, hora 18:52, aprox.) | 21 (-59 %) | perdió en IG y YouTube |
| 20:30 El Viejo Almacén, 3 datos | zoom | 65 (+25 %) | sin cruce seguro | 4 (-92 %) | IG gana, YouTube pierde feo |
| 22:00 Villa Crespo según con quién vayas | según con quién | 6 (-88 %) | 78 (-10 %, hora 21:59, aprox.) | 34 (-33 %) | **perdió en las 3** |

Adelanto de las piezas del 11/12 (parciales): 22:00 historia Museo de la Inmigración IG 104 (+100 %); 18:30 Fortabat o Perlotti IG 72, YouTube 44, TikTok 4; 08:00 mapa Monserrat IG 61, YouTube 47, TikTok 73; 12:30 duelo Los Galgos / Bar de Cao IG 51, YouTube 1, TikTok 126; 15:30 mapa San Telmo IG 8, YouTube 18, TikTok 119; 20:30 ranking heladerías IG 5, YouTube 68, TikTok 117.
Adelanto del 12/12 (menos de 24 h): 08:00 Palermo IG 124 (la mayor de la ventana), 12:30 parques según con quién IG 53, 15:30 cómo hacer San Telmo IG 64, 18:30 pizzerías ranking IG 62, 18:45 Juego del calamar IG 54 (1 guardado), 20:30 Chacarita IG 16, 22:00 Balvanera IG 51.

## 2. Por formato, horario, tema y voz (muestra chica)
Alcance en IG y vistas en YouTube, promedio por grupo (n entre paréntesis; incluye parciales, porque el alcance de IG madura rápido):
- **Formato.** Historia con paseo de fotos reales: IG **114** (123 y 104, n=2), YouTube 91 (n=1), TikTok 138 (n=1): lo mejor en las 3 redes. Mapa de barrio: IG 51 (n=5, de 8 a 124: no es un formato, depende del gancho y la hora), YouTube **89** (n=5, 319 lo infla; sin ese, 32). Cómo hacer: IG 59 (n=2). Zoom: IG 65 (n=1). Porteño vs turista IG 72 (n=1). Ranking: IG **25** (n=3: 62, 7, 5), YouTube 45 (n=3). **Según con quién: IG 25 (n=3: 16, 53, 6), YouTube 39 (n=3), TikTok 78 (n=1): bajo la cuenta en las 3.**
- **Horario (IG).** 08:00 **93** (n=2: 124 y 61; con Palermo del 10/12, 104, el 08:00 queda en 96 con n=3); 22:00 54 (n=3: 51, 6, 104); 18:30 47 (n=3); 15:30 65 (n=3: 64, 8, 123); 12:30 38 (n=3); 20:30 29 (n=3: 16, 65, 5). En YouTube el 12:30 promedia 118 (n=3) solo por el Short de Núñez (sin él, 17). **El horario no alcanza para concluir: 08:00 se repite alto en IG, el resto depende del formato.**
- **Tema.** Historia y paseo con fotos de lugares reales ganan; mapa y ranking de barrios sin foto de cada parada, no. Las pizzerías del 12/12 (IG 62) rinden más que los bares y heladerías con historia (7 y 5): n=1 cada uno.
- **Voz, cierre** (IG; YouTube entre paréntesis): "mandáselo" 52 (n=5; YouTube 95 por Núñez, 36 sin él); "innovar" 61 (n=6; YouTube 40, n=5); "te-tiramos" 66 (n=2; YouTube 55); "sin-vueltas" 65 (n=1; YouTube 18, n=2); **"no-sea-lo-mismo" 28 (n=4: 51, 51, 7, 5; YouTube 15, n=3)**. Es el cierre que menos rinde en las dos redes, con n=4 y n=3: pista fuerte, todavía no ley.
- **Voz, perfil**: "aprobada" IG 62 (n=14; YouTube 54, n=14); "charla" IG **12** (n=2: 16 y 7; YouTube 35, n=2); "entusiasta" IG 61 (n=1). Charla debajo en las dos redes, pero n=2: no se archiva todavía; con una tercera publicación bajo 30 de alcance, `voz-evolutiva.mjs` debería bajarlo.
- Un patrón mezclado: los formatos flojos cayeron a la noche (20:30 y 22:00) y con cierre/perfil distintos. No se puede separar el efecto de la hora del de la voz.

## 3. Tres decisiones para hoy
1. **Repetir historia con paseo de fotos reales a las 15:30 o 22:00** (IG 123 y 104; TikTok 138; YouTube 91; n=2 en IG). Es el candidato a "ganó" con la tercera publicación; ponerlo hoy domingo a las 15:30 con un tema de otro barrio y cierre distinto de "innovar" para separar la voz.
2. **Dejar "según con quién" en la cola de la noche (20:30 y 22:00)**: perdió 3 de 3 en IG (16, 6; 53 al mediodía) y bajo la cuenta en YouTube (39 contra 51). Si se repite, solo a las 12:30 (53) y con la foto real de cada parada.
3. **No usar "no-sea-lo-mismo" ni "charla" en las dos primeras piezas de hoy** (IG 28 en n=4 y 12 en n=2). Usar "mandáselo" o "te-tiramos" (IG 52 y 66). Y el 08:00 sigue mapa con gancho que afirma, que se repite alto en IG (124 y 61).
Sin decisión: el Short de Núñez (319): un solo dato; mirar si el 12:30 de mapa repite en YouTube antes de cambiar nada.

## 4. Visitas al sitio
Fuente: `social.rows`, `byNetworkArgentina` (personas) y `goal`.
- **Redes, 28 días**: 7 sesiones, contra 306 del mes (2 %). Facebook 5 (4 con interacción), Threads 1 (0), Instagram 1 (1). **Personas argentinas**: Facebook 1 (1 con interacción, 8 páginas, 1.611 s: una persona real), Instagram 1 (1 interacción, 2 páginas, **5 s**), Threads 1 (0). TikTok y YouTube: 0 identificadas.
- **Ayer (12/12)**: 1 sesión de redes: Facebook a `/barrios/chacarita` (campaña "pagina"), **0 con interacción**, 1 página, 0 s, no argentina (sospecho el lector de links). El día 11/12: 1 sesión de Instagram a `/arma-tu-salida` (argentina, con interacción, 2 páginas, 5 s). **Ninguna se puede cruzar con una publicación**: faltan `utm_content` por pieza y la campaña de Facebook es "pagina" para todas. Chacarita del 12/12 20:30 coincide por barrio, pero no es prueba.
- **Visitas que se quedan por publicación**: no se puede calcular. Pedido a producción, otra vez: `utm_source` y `utm_content=<id de la pieza>` en IG, TikTok y YouTube.
- **Meta**: 306 de 5.000 sesiones al 12/12 (6,1 %); ritmo de los últimos 7 días 33 por día; hacen falta 248 por día; proyección **933** (no llega). Canales del mes: búsqueda orgánica 158, directo 126, social orgánico 15, sin asignar 7. El pico fue el 07 y 08/12 (62 y 62 sesiones, feriado), no las redes.

## 5. El sitio como destino
- Páginas de llegada con retención perfecta y volumen: `/agenda/gratis` 11 sesiones (100 %), `/agenda/este-finde` 5 (100 %), `/arma-tu-salida` 3 (100 %), `/mapa` 3 (100 %), `/agenda/diciembre-2026` 4 (100 %), blog del finde largo 4 (100 %). Con rebote alto: `/agenda/cur-corporum-solidorum-cierre-nora-fisch` (20 % con interacción, 5 sesiones) y `/lugares` (50 %).
- El **blog de piletas** trajo 13 sesiones, todas con interacción: es tema de búsqueda de verano (diciembre), idea para un carrusel, siempre sin precios.
- Mandar los próximos posts a `/agenda/gratis`, `/agenda/este-finde` y `/arma-tu-salida`; los links por lugar (`/lugares/<id>`) todavía no tienen sesiones de redes medidas.
- Sin resultados: `/buscar` 2 eventos y `/mapa` 1; no hay términos. No hay idea de contenido que sacar de ahí.

## 6. Marcador de la semana
Hoy es domingo: el marcador completo es el lunes 14/12.

## Hallazgos del día
1. Historia con paseo de fotos reales: IG 123 y 104 contra 52 de la cuenta (n=2), TikTok 138, YouTube 91; ganó las 3 redes el 10/12.
2. "Según con quién" IG 25 (n=3) y YouTube 39 contra 52 y 51; los cierres "no-sea-lo-mismo" (IG 28, n=4) y perfil "charla" (IG 12, n=2) van por debajo. Pistas, no leyes.
3. Sitio: 7 sesiones de redes de 306 en el mes, 1 persona real por red (Facebook) y ninguna asignable a una pieza; proyección 933 contra 5.000. Mientras no haya `utm_content`, la vara "visitas que se quedan" no se puede medir.
