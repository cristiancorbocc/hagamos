---
name: hagamos-video-comercial
description: Use to make any COMMERCIAL / brand video of Che, hagamos (format 14 "Che, hagamos: la marca", product and feature spots, launches): world-class motion graphics in Remotion with the real site on a 3D phone, everything cut on the music beat, continuous voice-over that names Buenos Aires, brandbook colors only. Holds the craft rules the owner approved on 14/12/2026 and the pipeline from site captures to the queue.
---

# Video comercial de Che, hagamos

El contenido comercial es **el más importante de todos** (dueño, 13/12/2026: «el nivel de edición y motion graphic
tiene que ser top mundial. Es el contenido comercial»). Vende la marca, el producto y sus funciones. Formato 14 de
`docs/REDES_MOLDES.md`: 1 pieza por día del 14/12 al 31/12/2026 en las 5 redes; cada pieza se puede repetir **una sola vez**.

Pieza de referencia: el manifiesto (v3, sale el 14/12 a las 22:00; ficha completa en `remotion/moldes/piezas/marca-01-manifiesto.md`, una ficha por pieza en esa carpeta) → molde `remotion/moldes/src/Marca.tsx`, armador `armarM14` en
`remotion/moldes/src/Root.tsx`. Partí siempre de ahí.

**Desde el 15/12/2026 también es la vara de TODOS los videos nuevos de redes** (dueño: «los nuevos me gustaría que
tuvieran esa vibra y ese nivel de edición»): lista en `docs/REDES_MOLDES.md` («Vara manifiesto»).

**El manifiesto es LA vibra de la marca (dueño, 14/12/2026 noche):** «Ese vídeo me encanta. Todos los comerciales tienen
que tener esa vibra» y, sobre su versión horizontal, «El vídeo quedó perfecto. Esta es la mood que quiero de la marca».
Todo comercial (y de a poco todo lo de redes) se mide contra él: grilla al beat, golpes de texto, celular real, fotos al
golpe, voz corrida que nombra Buenos Aires, cierre con la web que se escribe. Versión horizontal 16:9 para YouTube:
`remotion/moldes/src/MarcaH.tsx` (texto a la izquierda, celular a la derecha, mismo audio), salió el 15/12 a las 08:00.
**Regla permanente (dueño, 20/12/2026): toda pieza comercial NUEVA sale también en 16:9 para YouTube como video normal (no Short), con su miniatura.** Campos de la pieza: `youtube.formato = "normal"` y `youtube.video = public/redes/v/<nombre>.mp4`; `validate.mjs` avisa si falta (`avisoComercialHorizontal`). Prácticas de cada red: `scripts/social/video-por-red.json`.
**Todo comercial sale también en 16:9 para YouTube (dueño, 16/12/2026: «Aprobados todos»)**, rearmado de verdad
(`MarcaH2/3/4.tsx`: nada importante debajo de y=880, subtítulos abajo) y con miniatura propia (`MiniaturasH.tsx`).
**La cortina acompaña el movimiento (dueño, 16/12: «prestá atención a la cortina… para que haga sentido con los recursos y
movimiento»):** Stylish Beat tiene su corte de bajo en sus golpes 32–35 y el drop en el 36; arrancala de modo que ese
drop caiga en el drop del video (`DESDE_H` = golpe 26 del tema con drop en el golpe 10; si la música entra en el golpe 2,
el drop cae en el 12). Medilo en el render (bajo por golpe), no a ojo.

## Lo que el dueño rechazó (no repetir)

- **v1 (13/12): «Le falta ritmo, no parece entretenido. La edición y los efectos siguen siendo muy básicos».** Celular que
  solo se desplaza, titulares que aparecen, música de fondo casi muda: eso es plantilla, no comercial.
- **Naranja chillón como fondo** (14/12): «No quiero ese naranja chillón». Y tampoco colores fuera de marca (azul noche,
  ladrillo): «mantené los colores del brandbook. Hay que tener coherencia de marca, sólo no uses ese naranja como tono principal».
- **Cifras del día** (14/12): envejecen. «Calcula aprox 1000 planes por hacer con una agenda dinámica de constante actualización».
- **Locución partida** (14/12): «En el segundo 6 la locución se rompe. No mantiene una línea discursiva. Recordá que los
  planes son en Buenos Aires».

## Reglas de oficio (las de la v3 aprobada)

**Ritmo y montaje**
- Todo vive en la grilla de la música (`B = 60/bpm`, `T(b)`). Algo nuevo en **cada golpe** (texto, número, destello); los cortes caen en el golpe
  (el primer cuadro del golpe ya muestra lo nuevo, nunca un cuadro vacío).
- Estructura: gancho (≤3 s) → construcción → **quiebre** (la música se corta medio golpe + subida `subida.wav`) →
  **drop** (el celular cae con sacudón y un solo destello blanco) → funciones una por escena → remate → logo → web.
- Transiciones con dirección y peso, nunca fundidos genéricos: zoom que **atraviesa una letra** (la «O» de HOY revela la
  escena siguiente), látigos con los dos planos en pantalla, revelado circular desde el logo.
- **Fotos sin apuro (dueño, 21/12/2026: «las fotos no tienen que moverse tan rápido»; quejas en Instagram)**: cada foto queda **al menos 2 s** en pantalla y cambia en el primer golpe después de los 2 s. Lo que va al golpe es la música, el texto, los números y los destellos, nunca el cambio de foto. Regla en código: `FOTO_MIN` y `espaciar()` en `remotion/moldes/src/ritmoFotos.ts` (todo montaje de fotos pasa por ahí). Vale también para el comercial nuevo: nada de pared de fotos al corchea.
- Zooms en escala logarítmica (`logz(a, b, p) = a·(b/a)^p`), nunca lineales.
- `CameraMotionBlur` (`@remotion/motion-blur`, shutter 180, 7 muestras) sobre lo visual; grano y destellos van afuera.
  Si un barrido largo deja "fantasmas", cambiá la transición (revelado o recorte), no subas el barrido.
- Golpes tipográficos: escala de 2,2 a 1 en 0,2 s + separación RGB 0,16 s + sacudón corto. Bombeo de cuadro con el bombo
  (chico antes del drop, más fuerte después).
- Números tipo tragamonedas (`Slot`) solo cuando la cifra no envejece; si no, texto grande en el acento.
- Sonido: golpe en cada palabra fuerte, whoosh en cada transición, pop en tarjetas y etiquetas, tic al tipear la web,
  sello al tachar. Todo sale de la misma lista de tiempos que la imagen.

**Producto real, nunca inventado**
- Capturas del sitio en producción del mismo día: `remotion/moldes/herramientas/capturas-sitio.mjs` (390×844 a 3×,
  barra de abajo aparte). **Bloquear GA4 y Meta** en la captura (`route(/google-analytics|googletagmanager|facebook|doubleclick/)` → abort) para no ensuciar Analytics.
- Lo que se muestra existe: Armá tu salida con sus 3 salidas reales, agenda, mapa, escapadas, juegos. Si una pantalla
  no existe, se cambia el plano.

**Color (brandbook, `DESIGN.md`)**
- Fondos: tinta `#121212` y papel `#f6f5f2`, alternados para dar ritmo. Naranja `#ff4a1c` **solo de acento** (palabras
  clave, logo, botones); texto sobre naranja en tinta. Amarillo `#ffc21a` solo en etiquetas chicas.
- Fotos de Buenos Aires de Commons a todo color, sin caras ni marcas legibles. Como pasan al ritmo, el crédito no va en pantalla: autor y licencia de cada una van en el texto de IG, FB y YouTube (campo `creditos` de la pieza) y en la ficha. Anotá el nombre del archivo en Commons al bajarlo (después cuesta rastrearlo).

**Cifras**
- Nunca el conteo del día. Se dice «casi 1000 planes» y «se actualiza todos los días» (conteo real 13/12 ≈ 880 entre agenda,
  lugares y escapadas: por eso «casi»). Lo demás con atributos que no envejecen: «cerca tuyo», «auto o avión», «desafío diario».

**Locución**
- Elena (`es-AR-ElenaNeural`, `voz.py`, +10 %). Se graba en **tomas enteras con una sola línea discursiva**; si hace falta
  encajar en el ritmo, se corta la toma **solo en sus pausas naturales** (entre oraciones) y cada tramo entra en su golpe.
  Nunca frases sueltas grabadas por separado.
- Siempre dice **Buenos Aires** (y en pantalla también).
- Subtítulos propios siempre prendidos, abajo, en píldora tinta translúcida (se leen sobre papel y sobre foto); se apagan
  al terminar la frase (no quedan pegados durante el drop).

**Música**
- Pixabay Music sin «Content ID Registered», registrada en `banco-musical/pixabay.json`. Tema con pulso marcado.
- Cortina **fija** (nunca sube ni baja con la voz), en el comercial a **−30 LUFS** (unos 10 dB debajo de la voz) porque
  el ritmo es el protagonista; en los moldes de los 12 formatos sigue a −39. TikTok también con música.

**Albus 2.0** (guía de uso: `docs/ALBUS_PERSONAJE.md`; no habla; acciones de actitud `gana` y `llega`): aparece en el cierre con la acción `celular` (toca el celular y saltan tarjetitas de planes): la acción sale del tema.

## Piezas largas horizontales (YouTube 16:9, formato 15; dueño 14/12/2026)

El dueño rechazó la v1 del piloto «5 escapadas»: «el pacing es bastante flat… muy informativo… la gente no va a ver
más allá del segundo 10 o 15. Necesito un editor de video con calidad profesional senior. No quiero más videos básicos».
Molde de la v2: `remotion/moldes/src/Doc2.tsx`. Reglas:
- **Picos cada 5 a 8 s**: número que cuenta en un bloque que entra desde el costado, lista que salta palabra por palabra,
  sello «LO MEJOR», etiqueta «OJO», número gigante a pantalla completa. Nunca más de 8 s con la misma información.
- **Bucles abiertos**: el intro promete algo que se paga al final («Y al final, te digo cuál elegir según tu plan»), y cada
  capítulo cierra con un gancho a pantalla completa que vende el que sigue («¿Y si lo que buscás es comer?»).
- **Números siempre**: cada capítulo trae de 2 a 4 cifras verificadas (población del censo, año de fundación, km,
  hectáreas). Hilo conductor numérico: el cuentakilómetros desde el Obelisco (km 0 → destino), que rueda en cada capítulo.
- **Decir qué tiene de bueno cada opción** («Lo mejor: …»), no solo qué hay.
- **Locución más rápida** (`RATE=+13%`) y con golpes: frases cortas, el número primero.
- **Montaje al pulso**: medir la fase de la música (`fase.py`) y hacer caer cada corte, número y sello en el golpe; el
  drop del segundo tema cae en el último capítulo.
- **Tomas con látigo** (desenfoque de movimiento al entrar), golpe de zoom con el pulso y fotos más saturadas: el color lo
  ponen las fotos. Los bloques van en tinta y papel; el naranja queda como acento y el amarillo solo en etiquetas.
- **Cierre corto (≤5 s) y como llamado a la acción al sitio**, nunca a comentar: «Más escapadas en chehagamos.com» +
  Albus con la valija (al dueño le gustó). Nada de «¿cuál hacés primero?» ni de pedir interacción.

### Control con las skills `yt-*` (dueño 14/12/2026)

Instaladas solo en la compu del dueño (`C:\Users\ACER\.claude\skills\`, MIT, de Jakeschincariol/youtube-agent-skill;
código revisado: Python estándar, sin red). **Analizan, no deciden estilo: estas reglas mandan sobre cualquier `yt-*`.**
Si no están (rutina en la nube), se sigue sin ellas y nunca frenan una pieza. Se corren con `python -I`.
- **Antes del render** — `python -I C:\Users\ACER\.claude\skills\yt-edit\deadair.py <voz>.srt --floor 0.6`: cero `REPEAT`
  (frase que arranca dos veces) y ningún silencio de más de 0,6 s que no sea una pausa SSML puesta a propósito.
- **Capítulos** — los límites salen de los capítulos del molde (`Doc2.tsx`); se cruzan con
  `python -I C:\Users\ACER\.claude\skills\yt-chapters\chapters.py <voz>.srt --target <n>` y cumplen las 3 reglas de YouTube
  (primero 0:00, 3 o más, 10 s o más cada uno). Títulos reescritos a mano, en rioplatense, 3 a 5 palabras: los que
  propone la herramienta son palabras sueltas.
- **A los 7 días** — el dueño baja la retención (YouTube Studio → el video → Estadísticas → Participación → gráfico de
  retención → ícono de descarga) y se corre
  `python -I C:\Users\ACER\.claude\skills\yt-retention\retention.py <csv> --duration <s> --transcript <voz>.srt`.
  Meta: perder menos del 25 % en los primeros 30 s. La caída más grande y un solo cambio van a
  `content/learnings-log.md` y al molde del viernes siguiente.

## Pipeline

1. Capturas del día (`capturas-sitio.mjs`) → `m-*.jpg`, `m-nav-*.png`, recortes de tarjetas.
2. Guion de locución en 2 o 3 tomas corridas → `voz.py` → cortes en pausas naturales (ffmpeg `atrim`) con su json.
3. Armador en `Root.tsx`: cada tramo entra en su golpe (`enGolpe`), nombres de palabras clave en `w`.
4. Borrador a media escala → hoja de cuadros cada 0,5 s → revisar: texto que se sale, cosas tapadas, subtítulos encima
   de algo, cuadros vacíos. Arreglar los 3 peores y repetir (mínimo 2 vueltas antes de mostrar).
5. Render de los 3 cortes (instagram 260, tiktok 300, youtube 220 de zona abajo), compresión, **medir la mezcla**
   (picos de voz ≈ −17, sin silencios raros).
6. Escribir la ficha en `remotion/moldes/piezas/` (versiones y pedidos del dueño, guion, estructura, materiales con créditos, render) y copiar el proyecto de trabajo, sin `node_modules`, a `C:\Users\ACER\HAGAMOS_fuentes\video-comercial\`: el scratchpad se borra y las fotos, voces y música no van a git.
7. Mandar al dueño. Con su OK: pieza en la cola con `molde: "marca"` y `piezaDelDueno`, `node scripts/social/pieza-molde.mjs <stem> <video>`
   (necesita `ffprobe` en el PATH), `node scripts/social/validate.mjs <fecha>`.
   Si la pieza reemplaza a otra de la cola: pasar la vieja a `content/social/retiradas/` con `retirada.motivo`. Al hacer
   rebase, el robot pudo haber adelantado el video del turno viejo ("videos adelantados"): quedarse con el nuestro
   (`git checkout --theirs` del mp4 y su `.calidad.json` durante el rebase) y revisar que el sello diga `hechoAfuera`.
