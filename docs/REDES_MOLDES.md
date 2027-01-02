# Playbook de moldes de video (redes)

Dueño, 13/12/2026: "El nuevo playbook va a ser esto … a partir de ahora las formas de trabajo de las redes sociales".
Un **molde** es una forma de comunicar aprobada por el dueño. **No es una pieza única**: se repite con contenido siempre
distinto (lugares, datos, planes). Del formato 7 en adelante se suman moldes a este archivo a medida que el dueño los
apruebe.

## Reglas que valen para todos los moldes

### Vara manifiesto: todos los videos nuevos (dueño, 15/12/2026)

«Me gustaría que los videos salgan con la potencia del video comercial que subimos hoy. Los videos que ya están creados y
programados que queden. Los nuevos me gustaría que tuvieran esa vibra y ese nivel de edición.» La referencia es el
manifiesto (`remotion/moldes/piezas/marca-01-manifiesto.md`). Lo ya renderizado y sellado no se toca; desde la próxima
pieza que se arme, cada molde tiene que pasar esta lista antes de ir a la cola:

1. **Acabado automático:** todos los moldes se registran con `conPotencia` (`remotion/moldes/src/Potencia.tsx`):
   desenfoque de movimiento real y grano con viñeta, como el comercial. No hace falta hacer nada; no sacarlo.
2. **Todo al golpe:** pulso medido de la música; cada corte, palabra en pantalla y entrada cae en un golpe (helpers
   `T`, `ent`, `slam`, `temblor`, `rgb` de `Marca.tsx`). Nada flota fuera del tiempo.
3. **Drop:** hacia el 35–45 % la música se corta medio golpe y vuelve con el momento fuerte (el plan, el dato, la foto
   principal) con un recurso visual que **rota entre cinco** (destello con sacudón, barrida naranja, zoom, foco, marco amarillo; `Drops.tsx`),
   uno distinto por pieza (dueño, 29/12/2026: «una rotación de recursos para llamar la atención»).
4. **Tipografía cinética:** titulares gráficos de 1 a 3 palabras que golpean (escala desde grande, separación RGB,
   temblor corto), nunca un texto que solo aparece con fundido.
5. **Látigos entre escenas:** las dos tomas en pantalla a la vez (sale una mientras entra la otra), nunca un fundido a
   negro ni un cuadro vacío en el golpe.
6. **Colores de marca:** tinta y papel alternados, naranja solo de acento y amarillo en etiquetas (dueño, 13/12: nada
   de naranja chillón de fondo).
7. **Algo nuevo cada 2–3 s:** foto, número, captura real del sitio o mapa real; nada de planos quietos largos. Una foto nunca dura menos de 2 s (dueño, 21/12/2026).
8. **Cierre de marca:** logo al golpe, Albus 2.0 con la acción del tema (guía en `docs/ALBUS_PERSONAJE.md`) y la web.
9. **Revisión:** hoja de cuadros cada 0,5 s + tira de cada transición; si algún punto no está, no sale.

### Edición senior (la vara)

Es el piso de cualquier molde; "básica" fue rechazada el 13/12.
- **Arranque y ritmo:**
  - arranque en frío: los textos entran a medio golpe; las fotos no (ver «fotos sin apuro»);
  - gancho en el primer segundo (a contrapelo si se puede: «¿Llueve? ¡Mejor!»), con fuerza y nombrando las cosas tal cual son: sin metáforas que cambien qué es el lugar ("no es un museo, es una feria", dueño 13/12) y sin errores que nadie comete;
  - cambios de texto, números y destellos en cada golpe de la música, con empuje de entrada y barrido;
  - **fotos sin apuro (dueño, 21/12/2026: «las fotos no tienen que moverse tan rápido»)**: cada foto queda al menos **2 s** en pantalla (`FOTO_MIN` en `remotion/moldes/src/ritmoFotos.ts`, lo aplican todos los montajes). La música, los textos y los golpes siguen igual; la foto cambia en el primer golpe después de los 2 s.
- **Texto en pantalla:**
  - titulares gráficos cortos, nunca una transcripción;
  - impactos con flash, sacudida, separación RGB y barrido circular de color.
- **Prueba animada:** mostrar, no contar (diagramas, mapas reales, fichas).
- **Música:** cortina fija, siempre ~22 dB debajo de la voz (ver «Volumen» en Música). Tiene que sonar de moda (afro house, RKT u otro estilo que hoy se viraliza), propia de MusicGen; el electro tango no pasó (dueño, 13/12).
- **Duración:** 25–45 s.
- **Progreso:** barra tipo historias cuando hay varios ítems.
- **Revisión:** antes de mandar, se revisa el video entero con la hoja de cuadros (uno cada 0,5 s).

### Voz, pantalla y textos
- **Voz:** Elena (edge-tts es-AR-ElenaNeural) a +12–16 %, rioplatense, frases cortas pero completas. Preguntas que suben, aire antes de
  la respuesta y nombres a la porteña (dueño, 27/12/2026): reglas en `docs/SERIE_BARRIOS.md`, «Narración porteña»; lo hace `herramientas/voz.py`.
- **Coherencia:** la pantalla nunca contradice a la voz.
- **Subtítulos:** siempre prendidos, abajo, dentro de la zona segura (`scripts/social/zonas-seguras.json`).
- **Sin superposiciones:** el video se piensa como un todo; textos, subtítulos y mapas no se pisan.

### Contenido
- **Nada inventado:** cada dato con fuente abierta (Wikipedia, sitio oficial o perfil oficial del lugar).
- **Precios y horarios:** sin precios («GRATIS» sí) y sin horarios exactos garantizados. No va «Confirmalo en la fuente» en pantalla.
- **Nada repetido en el mes:**
  - un lugar no vuelve antes de 30 días (`scripts/social/sin-repetir.mjs`, que corre en `validate.mjs`);
  - historia, como mucho 2 por semana.
- **Contexto calendario:** día hábil o finde, feriados y clima real (`seleccionar.mjs`, `contexto-temporal.mjs`). Un plan
  tiene que estar abierto el día que se publica.

### Fotos
- **Más fuentes gratis (dueño, 21/12/2026: «estamos siendo más papistas que el papa»):** banco de Commons del repo
  (`content/social/banco/commons.json`, se busca sin internet con `scripts/social/banco-commons.mjs buscar`; lo amplía
  los miércoles `banco-commons.yml`), las fotos miradas de Pexels (`"pexels": <id>`) y Commons en vivo. Crédito chico
  en las de Commons; Pexels dice «Foto: Pexels». Fotos de prensa del organizador (`"prensa"`, dueño 21/12) solo en la
  pieza que promociona ese plan, con «Foto: prensa de X». Cuadros de videos de Pexels de BA (`"cuadro"`, 21/12):
  tomas fijas en 4K mirados a mano en `content/social/banco/pexels-videos.json`, sacados con ffmpeg al armar
  (más 10 de Coverr). Flickr con licencia libre (`"flickr"`, dueño 21/12): 267 fotos elegidas a mano en
  `content/social/banco/flickr.json`, siempre con «Foto: autor / Flickr, licencia».
- La toma que nombra un lugar muestra ese lugar; las de ambiente pueden ser ilustrativas («Fotos ilustrativas» en el texto).
- Nunca IA, Google Maps ni Unsplash.
- Sin caras reconocibles ni marcas legibles, y nunca sacarles color.
- Variedad de fotos (28/12/2026): una distinta cada 3 tomas, ninguna más de 3 veces, 2 por lado o por día; lo controla `problemasDeFotos` (`scripts/social/detalles.mjs`).
- Siempre se miran antes de usarlas.

### Albus
- **Albus 2.0 desde el 15/12/2026 (dueño: «Está muy bien. Me gustaría que lo animarás con esa actitud. Reemplazalo»):**
  canchero, pañuelo naranja al viento, media sonrisa, no habla (como el búho de Duolingo). Personaje y poses en
  `docs/ALBUS_PERSONAJE.md`; dibujo en `remotion/moldes/src/albusCanchero.js`. Acciones de actitud: `gana` (festejo
  tipo Duolingo) y `llega` (entrada canchera); las de siempre se traducen solas al dibujo nuevo (`aDos` en `AlbusAnim.tsx`).
- Solo en la placa final (nunca Bondi).
- Hace una acción distinta en cada molde: pelotita, señala, mariposa, salta, lupa, charco, baila, moneda, paraguas,
  despertador, estrella, tren; `flor` (jacarandá) para árboles y flores (16/12).
- **La acción sale del tema del video (dueño, 13/12/2026: "El contexto del video debe considerar la animación de Albus.
  En este caso, hablaba del tren"):** Albus hace algo del mismo mundo que cuenta la pieza (escapada en tren → maneja la
  locomotora; Guía Michelin → ataja estrellas; llegá temprano → apaga el despertador). Nunca una acción suelta que no
  tenga que ver con lo que dijo la voz. Si la pieza cambia de tema, cambia la acción.

### Música
- **Por defecto (dueño, 13/12/2026: "Sí, sumalo"):** temas de **Pixabay Music** (licencia gratis, uso comercial, sin
  crédito obligatorio), siempre SIN la marca «Content ID Registered» de su página. Se guarda en `banco-musical/pixabay.json`
  la página, el autor y la fecha de descarga de cada tema (prueba de licencia ante un reclamo). Se arranca en un golpe del
  tema, con el pulso medido, y se elige el tramo con energía (el drop). MusicGen queda de respaldo: al dueño no le
  gustó como tendencia.
- **TikTok SE SUBE CON MÚSICA, como todas las redes (dueño, 13/12/2026: "Tik tok se tiene que subir con la música
  también"):** el corte de TikTok lleva la misma cortina que Instagram y YouTube. Nunca se arma un corte sin música.
- **Volumen = CORTINA, en todos los videos (dueño, 13/12/2026, dos veces: "La música tiene que ser una cortina… que no
  vuelva a ocurrir en ningún video"):** nivel fijo, sin subir ni bajar con la voz. La música se normaliza a -39 LUFS (era -42; el dueño 13/12: "subile levemente, ahora es casi imperceptible")
  (`remotion/moldes/herramientas/cortina.mjs` → `<nombre>-cortina.mp3`; componente `Cortina.tsx`) y la voz queda cerca
  de -20: unos 19 dB abajo (medido en la mezcla: pausas planas en -44, voz en -20). Los efectos (golpe, whoosh, sello…)
  van 12 dB más bajos que antes: sonaban como si la música subiera. El robot hace lo mismo en `scripts/social/audio-mix.mjs` (`VOZ_NIVEL` y `CORTINA`, sin
  sidechain). Prohibido volver a subir la música en las pausas.
- **En Instagram (en curso):** un tema en tendencia de la biblioteca de Instagram, pegado por la API al publicar
  (`audio_configuration`; prueba de lectura en `content/social/ig-audio-prueba.json`).
  El tema se elige para ESE video, nunca "un tema por poner un tema" (dueño, 13/12/2026: "tiene que haber una armonía
  entre todos los recursos y elementos del video… todo como uno"). Tiene que coincidir con el video en:
  - energía y ritmo (cortes a 100–122 bpm piden un tema de ritmo parecido);
  - clima emocional (lluvia, juego, historia);
  - letra que no contradiga ni pise a la voz;
  - fecha (nada navideño después del 25/12);
  - tono de marca (sin cantos de cancha ni letras para adultos).

  Si ningún tema de la lista encaja, el reel sale con la música propia.
- **En las demás redes:** música propia. No hay vía legal para usar temas de moda en Facebook, Threads, YouTube, Pinterest ni
  en la bandeja de TikTok (ver DECISIONS.md, 13/12).

### Cierre por red
- **Instagram:** «mandáselo a…» (envíos).
- **TikTok:** cola corta y «comentá».
- **YouTube:** «guardalo».

Mientras los moldes se arman afuera del robot, sale un solo corte para todas las redes: el de Instagram.

## Moldes aprobados

| # | Molde (`molde` en la cola) | Qué es | Estructura | Albus | Música |
|---|---|---|---|---|---|
| 1 | Se termina (`se-termina`) | Planes que terminan pronto: urgencia real | Gancho con la fecha que se acaba → 3 planes con día y lugar → cierre «no lo ves más» | pelotita | propia, ritmo alto |
| 2 | Gratis y bueno (`gratis-y-bueno`) | 3 planes gratis de la semana que «parecen pagos» | Gancho «en otro país lo cobran» → sello GRATIS → 3 días con lugar, mapa real y dato → web | señala | groove house 122 |
| 3 | La historia detrás (`historia-detras`) | Un edificio o lugar y el dato que nadie cuenta | Gancho con el dato («al Cabildo le faltan arcos») → historia en 3 tiempos con diagrama animado → guardalo | mariposa | lofi propia |
| 4 | ¿Mito o verdad porteño? (`mito-o-verdad`) | 3 creencias porteñas con veredicto | Apertura MITO/VERDAD a medio golpe → cada ronda: afirmación, cuenta 3-2-1, veredicto con impacto y prueba animada → puntaje | salta | afro groove 100 |
| 5 | ¿De qué barrio es? (`de-que-barrio`) | Juego: 3 lugares, 3 opciones A/B/C | Apertura con barrios que titilan → revelado desde un detalle → opciones al compás + ruleta 3-2-1 → ✓ y tachadas → mapa real de barrios (BA Data) con pin y 2 datos → puntaje | lupa | afro groove 100 |
| 6 | Plan según el cielo (`plan-segun-el-cielo`) | El pronóstico real como disparador de planes | Gancho a contrapelo («¿Llueve? ¡Mejor!») → pastilla con pronóstico y fuente → 3 planes con verbo gigante (TIRÁ, TREPÁ, ESCAPATE) y dato del día → limpiaparabrisas entre planes | charco | groove house 122 |
| 7 | Armá tu salida (`arma-tu-salida`) | Una noche entera armada en un barrio: 3 paradas a pie (arranque, cena, cierre; sin alcohol desde el 02/01/2027) | Gancho con palabras al ritmo de la voz («¿Viernes y nadie arma nada?») → barrido «TE ARMÉ LA SALIDA» → mapa real (OSM) que se dibuja con 3 pines y el recorrido a pie real → cada parada: momento, verbo gigante, datos cuando se dicen → entre paradas el puntito camina con «N MIN A PIE» → cierre a /arma-tu-salida | baila | electro swing propio 124 (o el que pegue con la noche) |
| 8 | A o B (`a-o-b`) | Duelo de dos lugares parecidos con datos comparables verificados; el que mira elige bando | Gancho con la pantalla partida al medio desde el cuadro 0 (rayo, «VS», A amarilla y B naranja, cada mitad con su pregunta) → sello «SIN TIBIOS» → lado A y lado B (letra, nombre cuando se dice, chips con la voz) → duelo partido fila por fila → «¿Qué porteño sos?» (opinión de la marca) → «Comentá A o B» | moneda (la tira y nunca decide) | cumbia propia 100 |
| 9 | El barrio que no te contaron (`barrio-que-no`) | Un rincón a 20 minutos que parece de otro lado, con dato oficial | Gancho que descoloca desde el cuadro 0 y nombra el lugar entero («¿LA CASA VIACAVA ESTÁ EN MILÁN?»; nunca «acá» ni «esto», dueño 27/12) → sello «NO.» o «SÍ.», el mismo que dice la voz → barrido con el barrio real → nombre y por qué → mapa real (OSM) con las calles que lo encierran encendiéndose con la voz y la zona pintada → protección o dato oficial con su año → algo a pocas cuadras → cierre «Guardalo» | paraguas (paseo inglés) | folk de paseo propio 113 |
| 10 | Cómo hacer X sin sufrir (`sin-sufrir`) | Una guía de 3 pasos + yapa para ir a un lugar o evento sin errores | Gancho literal con dato que sorprende desde el cuadro 0 («UNA FERIA QUE ABRE» → sello «1 DÍA POR SEMANA») → paso 1, 2 y 3 con número gigante, título y chips con datos de la fuente oficial, barra de progreso → «DE YAPA» → lista que se tilda al compás → cierre «MANDÁSELO A TU AMIGO QUE HACE TODO AL REVÉS» | despertador (lo apaga de un manotazo) | reggaetón de Pixabay 97 (sin Content ID), también en TikTok |
| 11 | La ciudad en números (`ciudad-numeros`) | Un número con fuente hecho imagen | Gancho desde el cuadro 0: número gigante que cuenta hasta el dato con la voz («BUENOS AIRES 58 RESTAURANTES EN LA GUÍA MICHELIN») → grilla de puntos (uno por unidad) pintada por grupo cuando la voz nombra cada parte → el dato que sorprende con sello (★★ ARAMBURU) → lista de nombres con su estrella → cierre «¿Y VOS, CUÁNTOS PROBASTE?»; fuente en pantalla | atrapa estrellas que caen | clásica de Pixabay 113 («Elegant Music», sin Content ID) para temas de alto estándar, también en TikTok |
| 12 | Escapada sin auto alquilado (`escapada-sin-auto`) | Un pueblo a ≤4 h que se alcanza en tren o micro (dato del transporte verificado en la fuente oficial) | Gancho desde el cuadro 0: «DESDE RETIRO / SALE UN TREN» y un boleto que se sella con el dato del pueblo («PUEBLO DE 1615») → reveal con el recorrido Retiro → destino (trencito que avanza) y los km → tres paradas con el recorrido arriba que se enciende parada por parada, foto real de cada una y datos que entran con la voz → consejo «MIRÁ EL HORARIO DE LA VUELTA» con boleto de vuelta (nunca horarios) → cierre «GUARDALO PARA EL PRÓXIMO FINDE» con la lista; fuente en pantalla | viaja en la ventanilla de un vagón y saluda | acústica de viaje de Pixabay 120 («Acoustic Road Adventure», sin Content ID), también en TikTok |
| — | Famoso por barrio (`famoso-por-barrio`) | El juego del sitio, una pieza **por día** desde el 01/01/2027 (dueño, 29/12/2026) | Da 3 segundos reales para contestar (dueño, 01/01/2027). Una ronda real: rota «¿En qué barrio nació?» (mapa real), «¿Quién nació primero?» (duelos) y «¿Quién soy?» (cuatro pistas) → captura del juego con ¡GRATIS!, EN FAMILIA y CON AMIGOS → placa final `chehagamos.com/juegos` | gana | Incompetech, la que hace más que no suena |

### Detalles de cada molde

**Famoso por barrio, una por día (dueño, 29/12/2026: «que meta 1 vez por día contenido… que diga que el juego es totalmente
gratuito para jugar en familia y con amigos… que la placa final sea chehagamos.com/juegos»).** Va dentro de los turnos del día,
no suma uno: en enero rota entre 12:30, 15:30, 18:30 y 20:30; desde el 01/02/2027, 15:30 y 18:30. La arma `scripts/social/famoso-del-dia.mjs <fecha>` con los datos verificados del juego
(`src/juegos/famosos.ts`, `hitos.ts`): el robot no inventa ni busca datos. Sin fotos de los famosos: tarjetas, mapa y captura
del juego (`remotion/moldes/base/famoso-juego.png`; si cambia la pantalla del juego, sacarla de nuevo). Nadie vuelve antes de 25
días (`src/social/famoso-del-dia.test.ts`). Molde: `remotion/moldes/src/Famoso.tsx`.

**1. Se termina:** solo planes con fecha de fin verificada.

**2. Gratis y bueno:** gratis confirmado en la fuente oficial. Las visitas guiadas con inscripción se dicen («con
inscripción»). «Este finde» o «esta semana» solo con eventos gratis de la agenda, cada uno con su id (`gratis-con-fecha.mjs`
frena si no); con lugares de siempre, «3 paseos gratis». Abre con foto y título completo desde el cuadro 0 (21/12/2026).
- El gancho no nombra los días (27/12/2026): el robot abre cada día en la primera vez que la voz lo dice. «Entre el viernes y el domingo»
  en el gancho adelantaba el viernes y mostraba el domingo antes que el sábado.

**3. La historia detrás:** cuenta como «historia» para el tope de 2 por semana; el plan pide una cada 7 días como mucho (28/12/2026, menos cultura).
- El robot usa `Detras.tsx`, con la gramática de la pieza aprobada del Cabildo (`Historia.tsx`, dibujada a medida) y los datos de cada lugar.

**4. ¿Mito o verdad porteño?**
- El veredicto puede ser «en duda» si las fuentes no cierran: nunca se fuerza un sí o un no.
- La prueba animada solo muestra lo que respalda la fuente.

**5. ¿De qué barrio es?**
- Barrios oficiales de CABA (los 48).
- La trampa vale: «Abasto» no es barrio, es una zona de Balvanera.
- Gancho de desafío, nunca de examen (dueño, 15/12/2026): «¿Qué tanta cultura porteña tenés?»; nunca «Si sos porteño, las sacás».
- Cierre para mandar (dueño, 15/12/2026): «Mandáselo a quien va a errar en todas»; nunca «¿Cuántas sacaste?» ni «Mandáselo al que se cree más porteño». Vale para la voz, la pantalla y los textos de las 5 redes.

**7. Armá tu salida** (aprobado por el dueño el 13/12/2026, primera pieza: un viernes en Villa Crespo)
- Las 3 paradas abren el día de la salida (verificado en la fuente) y quedan a pie (recorrido real con `herramientas/mapa-salida.mjs`, por el id de cada lugar: calles de OpenStreetMap y ruta de routing.openstreetmap.de).
- Crédito del mapa en pantalla: «© colaboradores de OpenStreetMap (ODbL)».
- Métrica: clics a /arma-tu-salida.

**11. La ciudad en números** (aprobado por el dueño el 13/12/2026, primera pieza: los 58 restaurantes de la Guía Michelin Buenos Aires 2026: 5 con estrella, 11 Bib Gourmand, 42 recomendados; fuente El Cronista, 31/07/2026)
- El número sale de una fuente firme y se muestra en pantalla («Fuente: …»); fotos de referencia marcadas «Foto ilustrativa».
- **El número del gancho es siempre el oficial, nunca el conteo de nuestra guía** (dueño, 15/12/2026: «puede que nuestra guía no tenga todos. Para no generar hate, datos oficiales»). Ej.: teatros → «más de 300 salas, según la Ciudad» (turismo.buenosaires.gob.ar), no «44 teatros». **Todo el video sigue sobre el dato oficial** (desglose, porcentajes, barrios): nunca se compara con la guía (dueño, 15/12/2026 noche: «si son 300 y en la guía tenemos 44, quiere decir que tenemos solamente un 15 %… trabajemos sobre esos 300»). Desglose de la Ciudad: BA Data (data.buenosaires.gob.ar; teatros en «Espacios culturales», 311 salas por barrio y comuna); en pantalla, la fuente con la fecha del archivo. Si no hay número oficial, el tema no va en este molde.
- **Nada cortado ni fuera de cuadro** (dueño, 15/12/2026: la etiqueta amarilla «NACIONAL» al costado de «CERVANTES» se salía): en la lista, la etiqueta va debajo del nombre, y nombres, número y cierre se achican solos para entrar (`Numeros.tsx`, `Puntaje` en `Mito.tsx`). Antes de subir, mirar la hoja de cuadros buscando texto cortado en los bordes.
- Nada de pedidos que no suman: «Contalo en los comentarios» no pasó (dueño). El cierre es la pregunta sola.
- La música acompaña el tema: alta gastronomía → clásica, no reggaetón (dueño, 13/12).
- Métrica: compartidos a 7 días.

**10. Cómo hacer X sin sufrir** (aprobado por el dueño el 13/12/2026, primera pieza: la Feria de San Telmo, datos de Turismo de la Ciudad)
- El gancho nombra la cosa tal cual es y trae un dato que sorprende («una feria que abre un solo día por semana»); nunca metáforas («museo a cielo abierto» no pasó) ni errores que nadie comete («¿un sábado?» no pasó).
- Pasos con datos verificados en la fuente oficial; consejos sin hora garantizada («llegá temprano»).
- Títulos que nunca tocan el borde (tamaño según el largo). Cierre: «Mandáselo a tu amigo que hace todo al revés» (dueño).
- Métrica: guardados y compartidos a 7 días.

**9. El barrio que no te contaron** (aprobado por el dueño el 13/12/2026, primera pieza: el Barrio Inglés de Caballito, APH 46, Ley 2294 de 2007)
- El rincón con fuente oficial (ley, Turismo de la Ciudad) y sin repetir lugares de los últimos 30 días.
- Esquinas reales sacadas de OSM (cruce de calles por nombre) y calles resaltadas cuando la voz las nombra; crédito «© colaboradores de OpenStreetMap (ODbL)».
- Métrica: vistas a 7 días.

**8. A o B** (aprobado por el dueño el 13/12/2026, primera pieza: Don Julio vs El Mirasol de Boedo; el dueño pidió arrancar «bien fuerte con el gancho»: el duelo partido desde el primer cuadro)
- Los dos lados con datos que se pueden comparar y verificados en la fuente (sello, año, barrio); nada de rankings sin fuente firme.
- Fotos reales del lugar cuando hay en Commons; si no, «Foto ilustrativa».
- El remate de «qué porteño sos» es opinión de la marca, nunca un dato.
- Métrica: comentarios.

**6. Plan según el cielo**
- Pronóstico de Open-Meteo, con la fuente en pantalla.
- Cada plan muestra un dato comprobado para ESE día, por ejemplo «abre los lunes»; un lugar que cierra ese día no entra.
- Variantes por clima: lluvia (vidrio mojado), calor (sol que gira) y frío (vaho).
- Sale a la mañana, para el mismo día, solo con tormenta (70 % y 3 mm), 32 °C o más, o 12 °C o menos (`scripts/social/pronostico.mjs`). El número lo pone
  el robot al armar; en el turno se vuelve a mirar y, si el tiempo cambió, entra una reserva en el mismo horario.

### YouTube horizontal (formato 15) — criterio aprobado (dueño, 14/12/2026: «Te quedó hermoso el vídeo. Documentá este criterio»)

Pieza de referencia: «5 escapadas a menos de 2 horas» v2 (molde `remotion/moldes/src/Doc2.tsx`, ficha
`remotion/moldes/piezas/youtube-01-escapadas.md`). La v1 se rechazó por informativa y chata. Todo largo nuevo sigue esto:
- **Tema:** una búsqueda real con su sección o guía en el sitio, 3:30 a 6 min, 16:9. Uno por semana, **viernes 09:00**.
- **Hilo conductor numérico** que recorre todo el video (ej.: el cuentakilómetros desde el Obelisco, km 0 → destino).
- **Primeros 30 s:** el hilo arranca en el cuadro 0, cinco números fuertes en ritmo y un **bucle abierto** que se paga
  al final («Y al final, te digo cuál elegir según tu plan»).
- **Un pico cada 5 a 8 s:** número que cuenta en un bloque que entra de costado, lista que salta palabra por palabra al
  pulso, sello «★ LO MEJOR», etiqueta («OJO: EL FINDE SE LLENA»), número gigante a pantalla completa. Nunca 8 s seguidos
  con la misma información en pantalla.
- **Cada capítulo:** entrada con el hilo (cuentakilómetros que rueda por la ruta), nombre enorme y tiempo, 2 a 4
  números verificados (censo, año, km, hectáreas), «Lo mejor: …» de esa opción y un **gancho a pantalla completa** que
  vende el que sigue («¿Y si lo que buscás es comer?»).
- **Remate** prometido («¿Cuál elegir?»: cada opción según el plan) y **cierre de ≤5 s** con llamado al sitio («Más
  escapadas en chehagamos.com») y Albus con la acción del tema. Nunca pedir comentarios ni «¿cuál hacés primero?».
- **Voz** de Elena a +13 %, frases cortas, el número primero. **Montaje al pulso** de la música (fase medida); el drop
  del segundo tema cae en el último capítulo. Tomas con látigo y golpe de zoom; color de las fotos, no de los fondos.
- **Verdad:** cada número con fuente en la ficha; lo dudoso queda afuera. Sin precios ni horarios.
- **Publicación:** pieza `AAAA-MM-DD-9` de la cola con `piezaDelDueno`, solo YouTube (`youtube.formato: "normal"`), video
  en `content/youtube/<nombre>.mp4` (fuera del sitio: pesa más de 25 MiB) con su `.calidad.json`, miniatura jpg propia
  y `youtube.programar: "09:00"`: sube en el turno de las 08:00 como privado y YouTube la hace pública a las 09:00.
  Después de que salga, borrar el mp4 de `content/youtube/` (queda en el canal y en el respaldo).

**Serie «Buenos Aires, barrio por barrio»** (dueño, 25/12/2026: «Tipo mini documental»; con San Telmo terminado: «Completamente enamorado
del vídeo. Me encanta esta saga»). **Un capítulo cada 3 días** (dueño, 25/12: «uno cada 3 días en vez de cada semana»), con lista propia en
YouTube: 28/12 La Boca · 31/12 Palermo · 03/01 Recoleta · 06/01 Chacarita · 09/01 Belgrano · 12/01 Barracas · 15/01 Retiro. Cómo se hace, paso a paso, y bitácora de cambios: `docs/SERIE_BARRIOS.md`.
Vale todo lo de arriba, con estos cambios:
- **Una pregunta** abre el video y se contesta al final; el hilo numérico son los **años** (del origen a hoy), no un ranking.
- **Conocer el barrio y 5 planes** (dueño, 25/12: «conocer más detalle de cada barrio y dar 5 planes para hacer»): primero la
  historia y los detalles (3 o 4 momentos con fuente, oficial primero); después 5 planes de hoy, numerados y con ficha en el sitio.
- **Orden fijo** (dueño, 25/12: «una presentación del barrio primero… un poco de historia, dónde queda y finalmente qué se puede hacer.
  Que sea realmente entretenido pero que enseñe»): gancho, dónde queda (mapa animado: límites, tamaño, calle principal, de dónde sale
  el nombre), historia y 5 planes. Unos 4 minutos, sin relleno. Un dato plantado al principio vuelve más adelante (el arroyo).
- **Apertura ilustrada, fija en todos los capítulos** (dueño, 25/12: «la apertura se tiene que repetir en todos los documentales de cada
  barrio»; sobre la versión con fotos: «una visual mejor para el inicio. No quiero que uses fotos»; el relato: «me encantó»). Unos 32 s de
  un solo plano secuencia dibujado, con franjas de cine: componente `remotion/moldes/src/AperturaBarrio.tsx`. Sin fotos, sin carteles
  gigantes ni golpes de sonido; voz más pausada (+3 %). Cambian los dibujos propios del barrio, el texto y el número de capítulo.
  Relato, en este orden: «Hay un barrio de Buenos Aires que…» · una escena de hoy · quiénes vivieron ahí · el giro · un hecho histórico
  con lugar y fecha · un secreto que se resuelve más adelante · «Esto es <barrio>. Esta es su historia. Y al final, cinco planes para vivirlo.»
- **Albus como detalle del relato** (dueño, 25/12: «con personalidad, con mejores animaciones… pero tiene que ser un detalle»): 4 o 5
  apariciones de pocos segundos, siempre reaccionando a lo que pasa en la escena. Nunca habla ni tapa el dato (`Albus` en `Doc4.tsx`).
- **Lista propia:** `youtube.lista: "barrio-por-barrio"`. Link a la guía del barrio o a `/barrios/<barrio>`.
- **Sin repetir** fotos de otros largos. Cada video sale solo con el sí del dueño al archivo exacto (huella).

## Cadencia (dueño, 13/12/2026 y 29/12/2026)

- **Del 14/12/2026 al 31/01/2027:** 6 por día (08:00, 12:30, 15:30, 18:30, 20:30, 22:00). Dueño, 29/12: «vamos a mantener las 6 hasta febrero».
- **Desde el 01/02/2027:** 4 por día (08:00, 15:30, 18:30, 22:00), los turnos con más alcance.
- La grilla vive en `CADENCIA` (`scripts/social/validate.mjs`).
- Los moldes entran en esos turnos en lugar de las piezas del robot a medida que están listos. Mientras el robot no los arme
  solo, los turnos que no tienen molde los sigue cubriendo el robot.

## Armado automático (18/12/2026, dueño: «No debe depender de mí»)

- El contenido va en `remotion/moldes/auto/piezas/<stem>.json` (`componente`: gratis, duelo, guia, numeros…; fotos de
  Commons por nombre de archivo; segmentos de voz con marcas ancladas a palabras). `moldes-auto.yml` lo arma solo en
  GitHub (`herramientas/auto-pieza.mjs` + `src/AutoRoot.tsx`) y deja video y hoja en `auto/salida/`.
- **No repetir:** el armador frena si una fuente salió en la cola de los últimos 14 días (dueño 18/12).
- **Tono:** power, ritmo, energía rockera y algo de rebeldía; motivador, como los comerciales (dueño 18/12).
- **Música:** rock distinto en cada pieza del día: Incompetech (CC BY, crédito en el texto de cada red) o Pixabay sin
  Content ID, bajada al renderizar (nunca al repo público).
- **Ningún texto cortado (dueño 18/12: «Que no vuelva a pasar»):** títulos, nombres y sellos se achican solos según el
  largo; igual se mira la hoja antes de mandar el video al dueño.
- **Zona segura (dueño 18/12: «los subtítulos quedan fuera; achicalos»):** en el armado automático la franja de abajo
  es de 420 px como mínimo (`ZONA_ABAJO` en `auto-pieza.mjs`, la de Instagram y TikTok en `scripts/social/zonas-seguras.json`)
  y los subtítulos van a 44 px (antes 52) a 480 px del borde.
- **Subtítulos siempre, de punta a punta (dueño 18/12):** nunca se sacan; si algo los pisa (Albus en el cierre), se
  mueve eso. Albus del cierre subió 260 px en duelo, guía y números.
- **A o B, «¿Qué porteño sos?» (dueño 18/12: «si no, queda muy redundante»):** va a la personalidad o al gusto
  («te va la gala», «cazador de tesoros»), nunca al material del lugar («sos de hormigón»).
- **Desde el 21/12/2026 sin ok del dueño** (dueño 18/12: «A partir de todo el contenido nuevo que se arme debería salir sin
  mi aprobación. El ciclo tiene que ser autónomo y tiene que aprender de lo que posteamos. La finalidad es aumentar
  seguidores en todas las redes»). La rutina de redes (06:00 y 14:00) escribe pieza y cola 48 h antes, mira la hoja de
  cada video armado contra la lista de control y corrige sola (`.claude/commands/social-8x4.md`). La cola lleva
  `revision: { por: "robot", fecha }`. Hasta el 20/12 inclusive, lo aprobado por el dueño.

## Aprender y rotar (19/12/2026, dueño: «Rotá los moldes» y «No quiero que tengas reglas sobre qué poner o qué no poner… quiero que aprendas»)

La idea: conocer de forma acumulativa qué le funciona a nuestra audiencia. Para eso todos los moldes tienen que salir y
medirse; con los datos se ajustan los que flojean y se crean moldes nuevos.

- **Cada día 6 moldes distintos.** Nunca el mismo molde dos veces en el día (`controlarRotacion` en `auto-pieza.mjs`
  lo frena). Ningún molde tiene tope semanal: A o B puede salir todos los días.
- **El plan del día sale por código** (dueño, 21/12/2026; reemplaza a «explorar primero»): `scripts/social/plan-dia.mjs`
  deja en `content/social/plan.md` el molde de cada turno: ~70 % a lo que más rinde, ~30 % a probar (la prueba abierta y
  el molde con menos piezas medidas). Cada molde rota de horario, para separar qué hizo el molde y qué hizo la hora. Los
  pesos aprenden a las **24 h**: a esa altura una pieza ya tiene el 95 a 99 % de su resultado a 48 h (medido en 331
  publicaciones). Las pruebas viven en `content/social/pruebas.json` y se miden y cierran solas.
- **La mitad de cada día es entretenimiento, aunque se pague** (dueño, 28/12/2026: «nuestra propuesta de valor debe ser un
  poquito más total»): `plan-dia.mjs` le pone un mundo (`adrenalina`, `noche`, `comer`, `distinto`) a 2 de 4 turnos (3 de 6),
  rotando; `--control` frena si la pieza no lo lleva o habla de un museo. La otra mitad sigue libre: gratis, cultura, escapadas.
  El análisis de los lunes compara cada mundo contra lo libre. Al conectar un molde, sumarlo también a `MUNDOS_POR_MOLDE`.
- **Al conectar un molde nuevo al robot,** sumarlo a `MOLDES_ROBOT` en `plan-dia.mjs`. Desde el 28/12/2026 están los 12 conectados.
- **Los lunes:** ajustar los moldes que flojean (gancho, ritmo, duración, cierre) y proponer o armar moldes nuevos a
  partir de lo que funcionó. Cada cambio y cada molde nuevo, con su porqué y sus números, en `LEARNINGS.md`.
- **Bombo con medida y sonidos que rotan (dueño, 29/12/2026: «hay que controlar el abuso [de] ese sonido como un bombo, ¡pam!»):** se midieron
  29 videos y había 12,7 bombos por video, uno cada 3 s. Ahora los moldes solo cuentan qué pasa y cuándo (`<Efectos lista={…}>`), y
  `remotion/moldes/src/directorEfectos.ts` decide qué suena: **tres bombos como mucho**, separados 4 s; lo que aparece en pantalla usa tres timbres suaves de
  una paleta de ocho (madera, campanita, papel, burbuja, obturador, cuerda, chasquido, escobilla), tres veces cada uno, y el resto entra callado.
  Dos piezas seguidas no comparten timbres ni golpe visual. Los sonidos son propios (`herramientas/timbres.mjs`). Prueba: `src/social/efectos-moldes.test.ts`.
- **Sonido en sync y letra pareja (dueño 20/12):** cada efecto suena en el cuadro en que aparece lo que acompaña (el tic
  con cada fila del ticket) y las filas de una misma lista van con el mismo tamaño de letra.
- **Lo que dice la voz, lo muestra la pantalla (dueño 20/12: «nombrás sábado, domingo y feriados pero en la imagen
  aparece solo sábado y feriados»):** si la voz enumera, los chips enumeran lo mismo.
- **Ritmo siempre (dueño 19/12: «al principio va muy lento… tiene que tener ritmo»):** voz a +18 %, nada de esperas
  largas al arranque (el ticket de Gratis se imprime en ~1 s), escenas cortas.
- Conectados al robot: Sin sufrir (`guia`), Ciudad en números (`numeros`), Gratis y bueno y Se termina (`gratis`, con
  `etiqueta`, `total` y `remate`), Escapada sin auto (`escapada`), ¿Mito o verdad? (`mito`), A o B (`duelo`) y, desde el 21/12/2026
  (dueño: «Dale»), ¿De qué barrio es? (`barrio`) y El barrio que no te contaron (`rincon`). Desde el 28/12/2026 (dueño: «Dale,
  conectalo»), Armá tu salida (`salida`): solo en turnos de noche, desde el 02/01/2027 y con 3 días entre una y otra, porque usa tres lugares
  que no se repiten en 30 días (`SOLO_EN` en `plan-dia.mjs`). El mismo día (dueño: «Dale, conectá también los dos
  moldes que faltan»), Plan según el cielo (`cielo`) y La historia detrás (`historia`): **los 12 están conectados.**
- Las piezas que salen de la grilla no se borran: quedan en `remotion/moldes/auto/guardadas/`.
- **Cada red, su versión (dueño 19/12: «que no todo el contenido sea lo mismo para todas las redes… una forma diferente
  de armar el mismo contenido para TikTok, para Instagram y para YouTube»).** Ese día Instagram rondaba 80 seguidores y
  TikTok 23. El mismo tema y los mismos datos, armados distinto por red, y medidos por separado para aprender qué
  funciona en cada una. Punto de partida (se ajusta con los números):
  - **TikTok:** relato completo de hasta 45 s (dueño, 22/12), gancho en el primer segundo con texto grande, cortes más rápidos, voz a +22 %,
    pregunta que invite a comentar.
  - **Instagram:** la versión actual (la que viene funcionando), portada cuidada para el feed y cierre para guardar.
  - **YouTube Shorts:** un poco más larga y explicativa (35–50 s), título que se busca, un dato extra y cierre que
    invite a suscribirse.
  - **Cómo funciona (20/12/2026):** la pieza lleva `cortes` (`tiktok` y `youtube`, cada uno con `rate` y un guion
    alternativo en `bloques` o `segmentos`). `moldes-auto.yml` renderiza también `salida/<stem>.tiktok.mp4` y
    `.youtube.mp4` (misma composición, otra voz); `pieza-molde.mjs` los copia a `public/redes/v/` y `publish.mjs`
    sube a TikTok el suyo y a YouTube Shorts el suyo (si falta, cae al principal y el turno sale igual). Instagram,
    Facebook y Threads usan el principal. Cada publicación anota `corte` en su registro y `LEARNINGS.md` («Cortes
    por red») compara los cortes propios contra el principal, por red. Cómo escribirlos: `BRIEF_AGENTE.md`.

## Lista de control de cada video (la pasa la rutina desde el 21/12; 18/12/2026, dueño: «Documentá todo… para no tener yo que corregir otra vez los mismos puntos»)

Todo esto lo corrigió el dueño el 18/12. Una pieza que falle un punto **no sale**: se arregla primero.

**Tiempos**
0. **Rotación (dueño 19/12):** 6 moldes distintos por día, explorando primero los que tienen menos datos («Aprender y rotar»).
1. Contenido listo y revisado **48 h antes** de publicarse, en los horarios pactados (08:00, 12:30, 15:30, 18:30, 20:30 y
   22:00 hasta el 31/01/2027; desde el 01/02/2027 08:00, 15:30, 18:30 y 22:00). Ningún turno vacío.
2. Proceso automático: no depende de la compu del dueño ni de que él haga algo a mano.

**Contenido**
3. Nada repetido: ni planes ni lugares que salieron en los últimos 14 días (la Noche de las Librerías se repitió el 18/12).
   **Nombre completo en cada versión (dueño, 22/12: «Tiene que ser identificada»):** la primera frase del principal, de
   TikTok y de YouTube, y el cartel del gancho, dicen el lugar entero («la Pirámide de Mayo, en Plaza de Mayo»); nunca «la
   Pirámide» ni «este palacio». Cada corte se lee solo, como quien no vio los otros. En `mito-o-verdad`,
   `ciudad-numeros` e `historia-detras`, el campo `nombre` es obligatorio desde el 26/12 (`problemasDeNombre`).
4. Datos verificados en fuente abierta y reciente; si las fuentes no coinciden, se usa la oficial y se atribuye
   («según la Ciudad»), o el dato se saca. Sin precios ni horarios.
   **Doble chequeo (dueño, 20/12):** antes de entrar a la cola, segunda pasada dato por dato (nombre exacto del lugar,
   barrio, días, años, cifras, quién hizo qué) contra la fuente, en voz, placas, caption y Threads. Ojo con mezclar
   dos lugares vecinos: la feria «de Plaza Francia» está en la Plaza Intendente Alvear (el monumento es de la de al
   lado). Nombre popular sí, pero el lugar se nombra con su nombre oficial.
5. Fotos **reales** del lugar en la toma que lo nombra (banco de Commons, Pexels o las ya verificadas del sitio en
   `src/places/photos.ts` y `gallery.ts`). Las tomas de ambiente pueden ser ilustrativas (21/12: ya no se cambia el tema
   por eso). Movidas o pixeladas, nunca. **Miradas una por una (29/12):** abiertas y en uso, nunca en obra ni con la persiana baja (`fotos-criterio.mjs`; criterio en `BRIEF_AGENTE.md`, 4c).
6. Créditos limpios: nombre del autor, sin fechas, sin «I'm the author of this work» ni «(photo)…».

**Tono**
7. Power, ritmo, energía rockera, algo de rebeldía, motivador, como los comerciales («che, hagamos, tenemos esto…»).
   Nada naif.
8. A o B: «¿Qué porteño sos?» va a la personalidad o al gusto, nunca al material del lugar.

**Diseño (vara senior: misma línea estética de los moldes aprobados)**
9. Cada formato con su componente aprobado: Gratis y bueno = `Gratis` (el de Navidad: días y títulos con ese estilo),
   no `Senior`.
10. Ningún texto cortado ni pegado al borde, tampoco durante las animaciones (mirar la hoja **y** cuadros sueltos de
   las escenas con números, nombres largos y sellos).
11. Subtítulos de punta a punta, chicos (44 px) y dentro de la zona segura. Nada los pisa: si algo choca (Albus), se
   mueve eso, nunca se sacan.
12. Música rock distinta en cada pieza del día, sin Content ID, con crédito si es CC BY.

15. **Si el texto promete algo, la foto lo muestra** (28/12: «arte urbano» con dos casas sin murales). Ninguna escena larga
   de solo texto: en `ciudad-numeros`, `corte.desg.planos` pone fotos de fondo en los tres datos.
16. **El audio se controla solo** (dueño, 29/12: «Agrega el control del audio al robot»): `moldes-auto.yml` escribe lo que
    se oye en cada versión (`oir.py`), lo compara con su guion (`control-audio.mjs`) y deja `salida/<stem>.audio.json`.
    «grave» (falta un tramo, no hay voz, 3 s mudos, saturado): se rearma una vez y, si sigue mal, no pasa a la cola. Su turno lo cubre una reserva.
    El transcriptor confunde nombres que están bien dichos («Liceo» → «Oriseo», «Anglicana» → «Anguicana»; el dueño los
    escuchó y aprobó el 29/12): un nombre propio en «revisar» no alcanza para rehacer un video.
    «revisar»: palabras que oyó distinto; no frena. Mirarlas al revisar la hoja: si es un nombre propio o una frase que
    puede entenderse mal, reescribirla (o sumarla a `PORTENO` en `voz.py`); si se equivocó el transcriptor, seguir. Si el
    transcriptor no anda, el video sale igual, con aviso. La entonación y el gusto los juzga el dueño.
17. A o B: dos cosas para **hacer** esta semana, no dos bares por su historia (28/12: no gustó Roberto o Imperio).
**Toda corrección del dueño queda escrita** (dueño, 29/12: «Documenta siempre todas las correcciones que te hago para que no se
vuelvan a repetir»): el mismo día, en esta lista y en el brief, y vale para **todos** los moldes, no solo para el que la motivó. Si
se puede medir, además lleva un freno en el robot con su test. Antes de mandarle un video al dueño se repasa contra esta lista.

18. **El nombre nunca contesta la pregunta, en ningún molde** (dueño, 27/12 y 29/12: «Si vos preguntás por el barrio y el nombre
    lleva el barrio, no hace sentido»). «¿La Basílica de San José de Flores está en Roma? No. Está en Flores» no va. Si el molde
    revela el barrio, el lugar no lo lleva en el nombre. Lo frena `scripts/social/nombre-barrio.mjs` en voz, pantalla y textos.
19. **Tres planes son tres cosas distintas** (dueño, 29/12, Patio de los Lecheros: asado y pastas eran dos veces «comer»; «si
    hacés 1, la 2 se invalida»). Prueba: ¿se pueden hacer los tres el mismo día? Comer cuenta una sola vez.
20. **Se dice qué es el lugar, muy rapidito** (dueño, 29/12, La Ventana): si el nombre no lo cuenta, una frase al principio
    («es una casa de tango: cenás y ves un show en vivo»), en la voz y en la pantalla.
21. **Si se comparan dos lugares, la pantalla dice dónde queda cada uno** (dueño, 29/12): `lados[].donde`, «BARRIO · CALLE 123».
22. **Un listado se lee entero antes de taparlo** (dueño, 29/12): en «Gratis y bueno», el sello espera a los tres planes.

**Salida**
13. Peso del video menor a 25 MiB (el robot recomprime solo).
14. El archivo de la cola y el video entran juntos (hasta el 20/12, con el ok del dueño); si se rearma un video ya aprobado, se borra
   también `public/redes/v/<stem>.mp4*` para que entre la versión nueva (desde el 26/12/2026 en git queda el vale `.mp4.nube.json`; el video está en el Release `videos-redes`).

## Cómo sale un molde hoy (hasta que el robot lo arme solo)

1. **Armar el video:** el contenido nuevo se arma con las plantillas de Remotion de `remotion/moldes/`. Es el fuente de los
   moldes; las fotos y los audios no van a git.
   - Herramientas: `herramientas/voz.py`, `herramientas/hoja.py` (hoja de cuadros), `herramientas/buscar.mjs` y
     `herramientas/prev.mjs` (Commons).
   - Se revisa el video entero con la hoja de cuadros.
2. **Escribir la pieza** en `content/social/cola/<stem>.json`, con estos campos:
   - `molde`;
   - `piezaDelDueno` (`aprobada`: fecha en que el dueño aprobó el molde; `que`; `musica`);
   - `sources` (fuentes abiertas);
   - placas `slides` (portada y cierre);
   - los textos de cada red (`instagram`, `facebook`, `tiktok`, `youtube`; Pinterest y X en `skip`).
3. **Dejar el video listo para el turno:**
   `node scripts/social/pieza-molde.mjs <stem> <video.mp4>` copia el video, dibuja la portada y escribe el sello con
   `hechoAfuera`. El robot no lo rearma y lo publica en hora. Al copiarlo lo lleva a **-14 LUFS** (loudnorm en dos
   pasadas, lineal: la cortina queda igual de abajo que la voz), salvo los comerciales (`marca`), que entran tal cual
   (RED-46, dueño 16/12/2026: «Sí, solo los nuevos»).
4. **Controlar:** `node scripts/social/validate.mjs <fecha>` tiene que dar ✓.
   Desde el 25/12/2026 también frena un video o corte que no se puede abrir (`mp4-sano.mjs`; dueño: «Que no vuelva a
   pasar»): se borra de `public/redes/v/` y se vuelve a pasar desde `salida/`. Un envío publicado a mano se anota en su
   registro con `estado: PUBLICADO_A_MANO`, sin borrar la clave `tiktok`.

## Corregir y reenviar un TikTok que ya está en la bandeja (22/12/2026)

Sirve dentro de las 6 h del turno. Solo toca TikTok: las otras redes conservan su registro y no se repiten.

1. Corregir `cortes.tiktok` en `remotion/moldes/auto/piezas/<stem>.json` y medirlo con `auto-pieza.mjs <pieza> tiktok`:
   frena si pasa de 45 s (dejar un segundo de margen).
2. Borrar `remotion/moldes/auto/salida/<stem>.tiktok.mp4*` y subir: `moldes-auto.yml` lo arma de nuevo (10 a 15 min).
3. Mirar el video nuevo (`git pull` y `node scripts/social/almacen-videos.mjs traer remotion/moldes/auto/salida/<stem>.tiktok.mp4`) y pasarlo a `public/redes/v/<stem>.tiktok.mp4` a -14 LUFS (`copiarConVolumen`, `pieza-molde.mjs`).
4. En el mismo commit, sacar la clave `tiktok` de `content/social/publicado/<stem>.json`. Nunca antes de tener el video
   nuevo: saldría otra vez el viejo o el principal.
5. La próxima corrida de `redes.yml` espera a que el sitio sirva el video nuevo y lo manda. Salió bien cuando el registro
   dice `SEND_TO_USER_INBOX` con la hora nueva.
6. Avisar al dueño cuál notificación publicar: la vieja sigue en la bandeja y la API no la borra.

## Próximo paso

- **Que el robot arme los moldes solo:** la rutina de redes escribe el contenido de cada molde en la cola, y un paso de
  GitHub Actions arma el video con estas plantillas.
- **Moldes en revisión del dueño, uno por uno:** la ficha de abajo es la que pasó el dueño el 13/12/2026 ("Mantené
  estos formatos para ir trabajándolos"). Cada uno se arma a la vara senior y entra a la tabla de aprobados cuando el dueño
  lo aprueba.

## Formatos por trabajar (ficha del dueño, 13/12/2026)

| # | Formato | Promesa | Por qué importa | Redes | Producción | Ganchos de ejemplo | Métrica |
|---|---|---|---|---|---|---|---|
| 7 ✓ aprobado | Armá tu salida: 3 paradas con mapa real y un horario que encaja | El plan ya resuelto | Ahorra el "¿adónde vamos?" | Reel + Pinterest | `/arma-tu-salida` + `mapa-real.mjs` | «Tu amiga del interior tiene 4 horas. Esto hacés.» · «Primera cita, cero riesgo.» · «Salís del laburo a las 18. Llegás a esto.» | Clics a /arma-tu-salida |
| 8 ✓ aprobado | A o B: duelo de dos lugares parecidos | Elegir bando | El porteño opina de todo | TikTok, Threads, IG | Fichas con datos comparables (formato versus) | «¿Pizza al molde o a la piedra? Sin tibios.» · «Dos bares notables, uno solo para hoy.» · «Elegí y te digo qué clase de porteño sos.» | Comentarios |
| 9 ✓ aprobado | El barrio que no te contaron: una cuadra o un rincón | Descubrir algo a 20 minutos | Salir de Palermo | YouTube, TikTok | Fichas por barrio + `BARRIO_INTROS` | «Hay un pasaje en Boedo que parece de otro país.» · «Esto está en Parque Chas y nadie lo filma.» · «No es Palermo, pero tiene esto.» | Vistas a 7 días |
| 10 ✓ aprobado | Cómo hacer X sin sufrir (feria de San Telmo, Tecnópolis, recital grande) | Evitar errores | Ahorra tiempo | YouTube Shorts, Pinterest | Guías del blog | «El error que comete todo el que va a la feria de San Telmo.» · «Llegá a esta hora o hacés la fila.» · «Tres cosas que no sabías del Planetario.» | Guardados y búsqueda en YouTube |
| 11 ✓ aprobado | La ciudad en números: un dato con fuente hecho imagen | Sorprender con un número | Da ganas de compartir | Threads, IG, Facebook | `count.ts` + sellos (Notables, Michelin) | «La Ciudad tiene [N] bares notables. ¿Cuántos pisaste?» · «Cuántos lugares gratis hay este finde.» · «Un barrio, [N] pizzerías con trayectoria.» | Compartidos |
| 12 ✓ aprobado | Escapada sin auto alquilado (hasta 4 h) | Cortar la semana | Feriado largo | YouTube, Pinterest, Facebook | `src/escapadas/` | «A dos horas hay un pueblo donde no pasa nada, y está bien.» · «Finde largo: una laguna que nadie nombra.» · «Volvés el domingo y parece que estuviste una semana.» | Guardados y clics a /escapadas |
| 13 (borradores al dueño 13/12) | Opinión con argumento (solo texto en Threads) | Una postura clara | Genera conversación | Threads, **solo con OK del dueño** | Criterio editorial del sitio | «El mejor plan de diciembre no está en Palermo.» · «Sobrevaloramos los rooftops.» · «La medialuna de barrio le gana a la de cadena. Discutamos.» | Respuestas |
| 14 | **Che, hagamos: la marca (contenido comercial, el más importante)** | Explica la marca, el producto y una función por pieza con el sitio real en pantalla | Comercial de nivel mundial: motion graphics, capturas reales del sitio en un celular animado, tipografía cinética, diseño de sonido. Molde `Marca.tsx` (v2) | Las 5 redes, **1 por día del 14/12 al 31/12/2026** (dueño, 13/12: "Este es el más importante de todos… el nivel de edición y motion graphic tiene que ser top mundial. Es el contenido comercial") | El sitio en vivo. **Cifras: nunca las del día, que envejecen** (dueño, 14/12: «calcula aprox 1000 planes por hacer con una agenda dinámica de constante actualización»): se dice «casi 1000 planes» y «se actualiza todos los días»; el resto, con atributos que no cambian (cerca tuyo, auto o avión, desafío diario). **Color: paleta del brandbook (DESIGN.md)**, fondos tinta #121212 y papel #f6f5f2 alternados, naranja #ff4a1c solo de acento y amarillo solo en etiquetas (dueño, 14/12: «mantené los colores del brandbook… sólo no uses ese naranja como tono principal»). **Ritmo**: todo al beat de la música, algo nuevo en cada golpe, quiebre y subida antes del drop, desenfoque de movimiento real (dueño, 13/12: «le falta ritmo… clase mundial»). **Pieza 1, el manifiesto (v3), sale el 14/12 a las 22:00; ficha completa en `remotion/moldes/piezas/marca-01-manifiesto.md`.** **Pieza 2, Escapadas (auto o avión), sale el 15/12 a las 22:00; ficha en `remotion/moldes/piezas/marca-02-escapadas.md`.** Las funciones con un dato vencido en pantalla no entran hasta arreglarlo (14/12: Armá tu salida espera el arreglo de actividades vencidas). **Créditos de fotos en el texto** de IG, FB y YouTube (campo `creditos`), porque las fotos pasan al ritmo y no entra un © por foto (14/12). **Locución corrida**: el texto se graba en tomas enteras con una sola línea discursiva y se corta solo en sus pausas naturales para caer en el golpe; nunca frases sueltas pegadas (dueño, 14/12: «la locución se rompe. No mantiene una línea discursiva»). **Siempre dice Buenos Aires** (dueño, 14/12: «Recordá que los planes son en Buenos Aires»). Cada pieza se puede repetir **una sola vez** (dueño, 13/12: "Podemos repetir las piezas de sólo 1 vez"); el manifiesto muestra también el mapa y los juegos | Manifiesto (14/12) y una función por día | Visitas al sitio y búsquedas de la marca |
| 15 | **YouTube horizontal: «Buenos Aires en 5 minutos»** (piloto, dueño 14/12) | Una guía con intención de búsqueda por semana, 4 a 6 min, 16:9 | v2 (dueño 14/12: «más ritmo, picos, números, editor senior»): km 0 en el Obelisco, cuentakilómetros que rueda hasta cada destino, un pico cada 5–8 s (número en bloque, lista, «LO MEJOR», etiqueta), gancho que vende el capítulo siguiente, remate «¿Cuál elegir?», cierre de 5 s a chehagamos.com con Albus; molde `Doc2.tsx`, reglas en `hagamos-video-comercial` |

## Video por red y aprendizaje por red (dueño 20/12/2026)

«Quiero que los nuevos tengan el video según la red y que consideren las buenas prácticas de cada red… El aprendizaje del rendimiento tiene que ser por red.» Prácticas en `scripts/social/video-por-red.json`; cada corte respeta el máximo de su red y usa la zona segura de abajo de ESA red. Pesos molde × tema por red en `content/social/datos/pesos-por-red.json` (métrica: seguidores si hay; si no vistas retenidas, vistas o interacciones; sin datos = explorar) y secciones por red en `LEARNINGS.md`. **Comercial: toda pieza nueva sale también en 16:9 para YouTube como video normal (no Short), con su miniatura** (`MarcaH2/3/4.tsx`, `MiniaturasH.tsx`); `validate.mjs` avisa si falta. TikTok sigue en la bandeja (lo publica el dueño).

## Aprendizaje por seguidores (dueño 18/12/2026)

> 18/12/2026, sonda real de Meta: en reels de Instagram no hay seguidores por pieza; la suba del día se reparte según el alcance de cada pieza (`pesos-seguidores.mjs`). Detalle en `DECISIONS.md`.

«El ciclo tiene que ser autónomo y tiene que aprender de lo que posteamos. La finalidad es aumentar seguidores en todas
las redes.» La meta sigue siendo el seguidor nuevo.

- **Desde el 21/12/2026 (auditoría aprobada por el dueño), los pesos salen del rendimiento de cada pieza:** alcance, envíos
  y guardados en Instagram; vistas en TikTok y YouTube. Los seguidores llegan con horas de atraso y repartirlos entre las
  piezas del día le daba el mérito a otras; quedan de respaldo. Cada pieza cuenta una vez, no una por red.
- **Memoria:** `content/social/datos/historial.json` guarda los números de cada publicación (`historial.mjs`): cada red
  devuelve solo las últimas 20 (unos 3 días) y el aprendizaje se olvidaba del resto.

- **Foto diaria:** `scripts/social/aprender-seguidores.mjs` (lo corre `analyze-learnings.mjs`, o sea la rutina de
  redes antes de escribir) guarda los seguidores de cada red en `content/social/datos/seguidores.json`. Datos reales:
  Instagram, Facebook, YouTube, TikTok; Threads solo si el token tiene el permiso de insights; Pinterest sin dato.
- **Atribución:** Instagram da `follows` por pieza; en las demás, el aumento del día se reparte entre las piezas que
  salieron ese día en esa red. Sin dato no cuenta como cero.
- **Puntaje:** molde × tema × turno con shrinkage (pocas piezas → índice cerca de 1). Sale
  `content/social/datos/moldes-pesos.json` y el resumen al pie de `LEARNINGS.md`.
- **Cómo se usa al elegir molde:** ~70 % de las piezas para los moldes con ≥4 piezas medidas e índice >1 (proporcional
  al índice), ~30 % de exploración parejo entre todos: ningún molde se mata con pocos datos. No relaja nada:
  sin repetir molde 14 días y máximo 2 por formato por día. Con poco historial todo es exploración.
