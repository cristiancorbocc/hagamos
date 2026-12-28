# Zonas seguras y buenas prácticas por red

Pedido del dueño (08/12/2026): "que el contenido en redes considere las zonas seguras y tome las buenas prácticas de
cada medio para publicar". Este doc dice qué se cumple, dónde está en el código y cómo se controla. La investigación
con las fuentes de cada número está en `docs/investigacion-visual-redes.md` §2.

## 1. Zonas seguras: una sola fuente

`scripts/social/zonas-seguras.json` es la única fuente de los números. La leen:
- `render.mjs`: placas 4:5 y cuadros 9:16;
- `formats.mjs`: paseo, versus, adivina, cuenta y pov;
- `video.mjs`: placa achicada del modo clásico;
- Remotion, a través de `remotion/src/zonas.ts`: subtítulos, gancho, paradas, versus, duelo, dato, cierre y recorrido.

Antes cada archivo tenía sus propios números (abajo 420 o 440 px, derecha 140 px). Con eso, el título y el canal de
Shorts tapaban los subtítulos y el número grande de las placas animadas.

| Lienzo | Red | Arriba | Abajo | Izq. | Der. |
|---|---|---|---|---|---|
| 9:16 (1080×1920) | TikTok | 150 | 480 | 60 | 140 |
| | Instagram Reels | 220 | 420 | 60 | 140 |
| | Facebook Reels | 220 | 480 | 60 | 140 |
| | YouTube Shorts | 290 | 560 | 60 | 192 |
| | Historias (IG y FB) | 250 | 340 | 60 | 60 |
| | **Universal (la que usamos)** | **290** | **560** | **80** | **200** |
| 4:5 (1080×1350) | Feed y carrusel, recorte 3:4 de la grilla (34 px por lado) | 70 | 90 | 70 | 70 |

La universal es la más estricta de todas: un texto adentro no lo tapa ninguna red. El test lo comprueba
(`universalProblemas`).

- **9:16:** todo texto entre x=80 y x=880, y entre y=290 y y=1360.
- **Subtítulos de la voz:** apoyados en y=1360 (`bottom: 580`), **máximo dos renglones** (`maqueta.ts` parte las frases
  largas). El texto de cada escena sube por encima de su franja (`escenaConSubs`) y nunca entra en ella.
- **Portada oficial** (`portada.mjs`, grilla de Remotion): el gancho va entre y=420 y y=1360. El pie con el logo
  (y=1440) es solo para la miniatura de la grilla.
- **Reel pago:** si un día se promociona uno, se usa la zona de anuncios de Meta (abajo 672 px). No está automatizado
  porque hoy no hay pauta.

### Maqueta del video: una sola distribución por escena (dueño, 11/12/2026)

"Los subtítulos se pisan con el texto del video y a veces el texto con el mapa. Hay que ordenar los videos como un
todo, no trabajar el video en silos." Antes cada capa (subtítulos, "antes", título, porqué, mapa, chips) se ubicaba con
sus propias constantes. Ahora todo pasa por `remotion/src/maqueta.ts`, que reparte cada escena en cajas que no se tocan:

- **Franja de subtítulos reservada** (2 renglones). El texto de la escena y el mapa nunca entran.
- **Mapa y texto en regiones separadas.** Si no entra todo, se recorta en este orden: mapa más chico (hasta 160 px) →
  "porqué" más corto o afuera → título más chico → sin mapa → sin chips. Los renglones se cuentan de verdad (el
  "antes" que se parte en dos ya no se monta sobre el título).
- **Nada dos veces en pantalla:** con voz, el "antes" que repite lo que dice la voz no se dibuja; si se dibuja, va en
  una chapa oscura (no blanco pelado sobre la foto).
- Versus y duelo: un solo plano vertical (el corte sube cuando hay subtítulos para que el nombre de B quepa).
- El gancho sin foto ya no lleva el mapa de fondo detrás del texto.

**Chequeo automático de choques** (`remotion/scripts/choques.mjs`, reglas en `choques-reglas.mjs`): cada capa lleva
`data-capa`; con Chrome de Remotion se miden cuadros cada 0,4 s y se leen los rectángulos reales. Falla si dos capas
de texto/mapa/subtítulos se tocan o si alguna sale de la zona segura. Si una escena choca, baja un escalón de la maqueta
y vuelve a medir. `render.mjs` lo corre antes de renderizar cada video: nunca frena ni demora la publicación (tope de
4 min; si falla, se arma igual y queda un `::warning::` y `choques` en el sello). A mano:
`node remotion/scripts/choques.mjs --todos` (guiones de `remotion/guiones/` + cola de hoy en adelante, con voz de prueba)
o `<archivo> --cuadros 120,360` para además guardar los PNG. La matemática pura la prueba `src/social/maqueta.test.ts`.
Los videos armados con maquetas anteriores se rehacen solos (subió la `version` de zonas) si todavía no salieron.

### Cómo se controla

1. **Medición al dibujar.** `render.mjs` y `formats.mjs` miden cada texto y cada logo cuando arman la placa. Lo que cae
   fuera de la zona queda en el sello (`calidad.json → zonaSegura`) y en un `::warning::` del robot.
2. **Test.** `src/social/zonas-seguras.test.ts` dibuja placas reales (portada, plan con capa gráfica, plan sin foto y
   cierre) en tres estilos, en 4:5 y 9:16, y exige `zonaSegura` vacío. También verifica que Remotion lea los mismos
   números.
3. **Revisión a ojo.** `node scripts/social/sheet.mjs <pieza> --animado --zonas` pinta de rojo lo que tapa alguna
   red. Ningún texto puede quedar sobre el rojo.
4. **Versión del diseño.** `"version"` del JSON. Placas y videos guardan la versión con la que se dibujaron. Si cambia,
   el paso **Adelantar** de `redes.yml` redibuja las placas (`cobertura.mjs --zonas-viejas`) y rearma los videos de hoy
   y mañana que todavía no salieron, sin apuro. En el turno nunca se rehace nada por esto: el video anterior sale igual
   en hora. Para un cambio de zonas, subí `version`.

### Mini-mapa real (08/12/2026, dueño)

El mapa de las placas (abajo a la derecha, dentro de la zona) y de los videos de Remotion (arriba a la derecha en la
ruta y en las tarjetas editoriales; el gancho sin fotos ya no lo lleva de fondo) es el **mapa real** de OpenStreetMap
(`scripts/social/mapa-real.mjs`, datos en `content/social/mapas/`, siempre con "© OpenStreetMap"). Sin datos no hay
mapa; nunca un esquema de referencia.

- **Cómo se arma:** `node scripts/social/mapa-real.mjs --cola` baja de Overpass (gratis, sin cuenta) lo que falte para las
  piezas de hoy en adelante; `node scripts/social/mapa-real.mjs <lugar>` baja uno solo. El robot lo corre en "Adelantar"
  con tope de 4 min (`--tope`), nunca en el turno. Las piezas que salieron sin mapa quedan anotadas (`calidad.json →
  sinMapa`; en video, `remotion.mapa: false`) y se redibujan solas cuando el mapa está.
- **Zoom:** el lugar al centro con unos 450 m de lado a lado (`RADIO_LUGAR`); en las rutas, todas las paradas. Más de ~5 km
  entre paradas (`LADO_MAXIMO`) = sin mapa. Lugares enormes que tapan el cuadro llevan zoom propio en `ZOOM_LUGAR`
  (dueño, 08/12/2026: "aleja un poco el zoom", Cementerio de la Chacarita). Si un mapa se ve como un bloque sin calles,
  sumá el lugar ahí, bajalo con `mapa-real.mjs <lugar>` y mirá la placa.
- **Qué mirar en la hoja:** que se lean calles alrededor del alfiler, que el "© OpenStreetMap" esté y que en video el mapa
  no tape la cartela ni las paradas del recorrido.

## 2. Buenas prácticas por red

> **Video por red (dueño, 20/12/2026).** Las prácticas del VIDEO de cada red (duración objetivo y máxima, gancho, ritmo, voz, subtítulos en su zona segura, cierre/CTA, música, 9:16 y el 16:9 comercial de YouTube) están como datos en `scripts/social/video-por-red.json` (fuente única; los números son nuestra regla de trabajo, no datos de la plataforma). Instagram/Facebook/Threads usan el video principal; TikTok y YouTube, su corte (`cortes.tiktok`, `cortes.youtube`). `scripts/social/video-por-red.mjs` frena un corte más largo que el máximo y, desde el 22/12, una pieza nueva sin cortes. Los textos (captions, títulos, hashtags) siguen en `buenas-practicas.mjs`. TikTok se publica desde la bandeja, lo hace el dueño.

`scripts/social/buenas-practicas.mjs` (`SPECS`) aplica estas reglas de tres maneras:
- **Auto:** se corrige solo al publicar.
- **Aviso:** sale como "⚠" en `validate.mjs`. Se corrige al producir y no frena la publicación.
- **Freno:** `calidad.mjs` no deja publicar.

| Red | Formato | Texto | Cómo se cumple |
|---|---|---|---|
| Instagram | Reel 9:16 de 3 a 90 s; carrusel 4:5 | Caption ≤ 2.200. El gancho en el primer renglón: antes del "más" se ven unos 125 caracteres. De 3 a 5 hashtags específicos. Texto alternativo por placa | ≤ 2.200 y ≤ 5 hashtags: ya eran control. Gancho ≤ 125 y ≥ 3 hashtags: aviso |
| TikTok | Video 9:16 de 3 a 90 s, sin marca de agua; carrusel de fotos | Caption ≤ 2.200 (título de foto ≤ 90). Palabra clave al principio (se ven unos 150 caracteres). De 3 a 5 hashtags (su buscador interno los usa) | Primer renglón ≤ 150 y ≥ 3 hashtags: aviso |
| YouTube Shorts | 9:16 hasta 180 s | Título ≤ 100 con `#Shorts`. En el feed y la búsqueda se ven unos 70 caracteres. Descripción con el link limpio y medido, una sola vez (abajo) | Título cortado por palabra, nunca a mitad: auto. Título ≤ 70: aviso. Link: auto |
| Facebook | Reel 9:16 de 3 a 90 s (límite de la API) | Antes del "Ver más" se ven unos 125 caracteres. De 1 a 3 hashtags. Link limpio y medido, una sola vez (abajo) | Primera oración en su propio renglón y máximo 3 hashtags: auto. Aviso solo si no hay un punto antes de los 125. Link: auto |
| Threads | Texto primero + tarjeta del link | ≤ 500 (usamos ≤ 480); 1 etiqueta de tema. Sin URL en el texto: el link va en la tarjeta (abajo) | `threads.mjs` |
| Pinterest | 2:3 (1000×1500) | Título ≤ 100, descripción ≤ 500 | `pinterest.mjs` |
| Las 5 de video | 1080×1920 | Duración de 3 a 90 s, lo que aceptan todas a la vez | `calidad.mjs` frena el video fuera de rango |

### Cómo se cuenta en cada red (dueño, 22/12/2026)

«No es sólo cortar por cortar u olvidarse las referencias. El relato tiene que mantenerse.» Un mismo tema, un guion por
red. **Cada versión cuenta una historia completa, con frases enteras que se enganchan; nunca palabras sueltas** (dueño,
22/12/2026, desde el jueves 24/12: «el relato como veníamos haciendo antes… Tiene que haber una narrativa»; lo frena
`scripts/social/detalles.mjs`). En todas: nombre completo del lugar en la primera frase, barrio, el dato con su aclaración y el remate.

| Red | La persona viene a… | Cómo se cuenta | Qué se deja afuera | Cierre |
|---|---|---|---|---|
| Instagram (y Facebook, mismo video) | descubrir y pasarle el plan a alguien | Promesa útil → 3 paradas claras → resumen para guardar | Contexto largo | Guardalo o mandáselo a alguien concreto |
| TikTok | entretenerse; se va en 2 s | Empieza por lo más raro o discutible y sigue con la historia completa, sin podar frases; el remate, antes del final | Paradas enteras si no entran, nunca media frase | Pregunta que se responde en comentarios; vuelve al inicio |
| YouTube Shorts | buscar y entender | Dice en voz alta lo que se busca (lugar + barrio) y suma un porqué o un dato más de la misma fuente | Chistes internos y apuro | Suscribite o mirá el próximo |
| Facebook (texto) | leer y opinar | Todo el dato en el texto, con el link y una pregunta concreta | Jerga y exceso de hashtags | Pregunta |
| Threads | conversar | Una observación con el dato y una pregunta; se entiende sin video | El anuncio («nuevo video») | Pregunta abierta |
| Pinterest | planificar y guardar para más adelante | No hay relato: título que se busca + foto que da ganas + lista o dato útil, válido todo el año | Voz, moda del día, fechas que vencen | «Ver la lista» o «Leé la guía», a la página exacta |

**Vigente desde el 23/12/2026 (dueño, 22/12/2026: «queda de ahora para adelante… hasta que sigan cayendo aprendizajes y
seguir iterando»).** Es el punto de partida, no una ley. Cómo cambia:
- **Cuándo:** los lunes, al escribir los «Ajustes de la semana por red» (`BRIEF_AGENTE.md`), con los datos de cada red
  (`LEARNINGS.md`, «Cortes por red» y «Aprendizaje por red»; Pinterest, guardados y clics cuando los pines sean públicos).
- **Con qué:** al menos 6 piezas de esa red con 24 h o más medidas. Con menos se anota como pista y no se toca la tabla.
- **Cuánto:** un solo cambio por red por semana, para saber qué lo causó. Si a la semana siguiente empeora, se vuelve atrás.
- **Qué no se itera:** la veracidad, el nombre completo del lugar y que cada versión se entienda sola.
- **Dónde se anota:** se corrige la fila de esta tabla y se suma una línea acá abajo: fecha, red, qué cambió y el número que lo respalda.

Historial de cambios de esta tabla:
- 22/12/2026 (noche) · TikTok y YouTube · por pedido del dueño, no por datos: relato completo; TikTok pasa de 35 a 45 s de máximo y YouTube de 45 a 55. Mirar retención a la semana.
- 22/12/2026 · todas · primera versión, por criterio del dueño y prácticas de cada red; todavía sin cortes propios medidos.

**Prueba antes de subir:** leer solo ese guion, sin ver los otros. Si falta un nombre, un lugar o el porqué de un dato, se
reescribe. «Mandáselo» siempre dice a quién y toda persona va con nombre y apellido (dueño, 22/12/2026; lo frena
`scripts/social/detalles.mjs`). Ejemplo: «En 2016 hallaron restos arqueológicos» (mal, ¿dónde?) → «Y cerca hallaron, en 2016, restos arqueológicos».

### Pinterest: control de cada pin (dueño, 22/12/2026)

«Material a la altura del producto.» Estrategia completa en `docs/PINTEREST_ESTRATEGIA.md`.
1. Vertical 2:3 (1000×1500) y foto real, nítida y con ganas de ir; la guía lleva foto de un lugar que está en la guía.
2. Lo que se busca, en los primeros 20 a 25 caracteres del título (lo que muestra el feed según el celular); tope 100.
3. Descripción natural con la búsqueda y los nombres; no se ve en el feed, pero Pinterest la usa para decidir a quién mostrarlo.
4. Texto de la imagen corto y con aire; «Buenos Aires» no se parte en dos renglones; marca visible, sin tapar la foto.
5. Link a la página exacta que cumple lo que promete el pin.
6. Nada de «los mejores» ni superlativos sin fuente oficial; ningún dato que venza.
7. Texto alternativo que diga qué se ve.
Fuente (oficial, leída 22/12/2026): ayuda de Pinterest, «Review Pin specs» (https://help.pinterest.com/en/article/review-pin-specs).

### Links limpios y medidos (09/12/2026, dueño)

Dueño: «Quedan horribles las utms en el link de las bios, ¿no hay otra forma?». Vale para todo link que se lee:
ninguno muestra `?utm_…`, y la medición en GA4 sigue (es obligatoria).
- **Facebook:** el texto muestra `https://www.chehagamos.com/fb/<ruta>` una sola vez. Si `facebook.text` ya trae el link
  del plan, el robot lo acorta ahí y no suma "Todo el plan:". Si trae otra página, la acorta y suma el del plan al final.
  Hasta el 09/12 el link salía dos veces, uno sin medir y otro con la UTM a la vista. Por eso en GA4 había 75 visitas
  de `facebook.com` sin campaña contra 65 con UTM (25/11 al 09/12).
- **Threads, post de texto:** el texto no lleva URL y cierra con "El plan completo, en el link de abajo.". El link va en
  la tarjeta (`link_attachment`), con la UTM. Threads la muestra con foto, título y dominio, nunca la URL entera.
- **Threads es todo video desde el 28/12/2026** (dueño: «Ya no más texto»), con copy sin citas de música, fotos ni fuentes.
- **Threads, post de video** (`THREADS_MODE=video`): el video no lleva tarjeta, así que el texto termina con
  `https://www.chehagamos.com/th/<ruta>`.
- **YouTube** (desde el 09/12 a la noche): la descripción del Short muestra `https://www.chehagamos.com/yt/<ruta>` una
  sola vez, con la misma regla que Facebook. Si `youtube.description` (o el texto de Instagram) ya trae el link del
  plan, el robot lo acorta ahí y no suma "Todo el plan:". Hasta ese día salían dos links: el del texto, sin medir, y
  "Todo el plan:" con la UTM a la vista.
- **Cómo mide:** el sitio lleva `/fb/<ruta>`, `/th/<ruta>` y `/yt/<ruta>` con 302 a `/<ruta>` con las mismas UTM de
  antes (`facebook / social / pagina`, `threads / social / perfil` y `youtube / social / shorts`). Conserva los filtros
  y el `fbclid` (`linkDePost` en `functions/_middleware.ts`). Los informes no cambian.
- **Por qué no se mide por referrer:** en GA4, 3 de las 4 visitas de Threads llegaron con referrer de `facebook.com`.
  Sin UTM, Threads se mezclaría con Facebook.
- **Qué pieza trajo a cada persona** (10/12/2026, auditoría RED-30): donde la URL no se lee, el link lleva la pieza en
  `utm_content` (tarjeta de Threads y sticker de la historia: el `stem`; pines: tipo y diseño, como `lugar-b`). En los
  links que se leen no se suma nada: `scripts/social/por-pieza.mjs` reparte esas visitas por página y día (la pieza de
  esa red que llevaba ahí y salió hasta 2 días antes) y cuenta personas desde Argentina. Lo muestra `LEARNINGS.md`.
- **Respaldo:** una ruta que el sitio no aceptaría como link corto (mayúsculas, acentos, puntos, la portada) va larga,
  con UTM. Nunca sale un link corto roto.
- **Se controla en:**
  - `scripts/social/link-medido.mjs`.
  - `src/social/link-medido.test.ts`: cada link de la cola se acorta, el sitio lo resuelve a la misma URL con UTM y la
    ruta existe.
  - `src/seo/redirect.test.ts`: sin redirección abierta.
- **Probar en producción:** `curl -sI https://www.chehagamos.com/fb/agenda/hoy` → `302` con `Location` a
  `/agenda/hoy?utm_source=facebook&…`.

Lo que ya estaba antes y sigue igual:
- Gancho en el primer segundo y subtítulos siempre abajo (`golpe-voz`).
- Sin logo ni marca de agua de otra red.
- Música propia.
- Portada elegida (`thumb_offset` y `cover_url`).
- Contexto calendario.
- Regla de 4 h.

Fuentes de cada número: `docs/investigacion-visual-redes.md` §2 y §7.
