# Serie «Buenos Aires, barrio por barrio»

Micro documentales de YouTube (16:9, unos 4 minutos), uno por barrio, con lista propia. Capítulo de referencia: **San Telmo** (aprobado por
el dueño el 25/12/2026: «Completamente enamorado del vídeo. Me encanta esta saga»). Las reglas cortas están en `docs/REDES_MOLDES.md`,
formato 15; acá está el cómo y el porqué.

## Ritmo y calendario

Un capítulo **cada 3 días** (dueño, 25/12/2026: «uno cada 3 días en vez de cada semana»; reemplaza los viernes y el 01/01 de La Boca).

25/12 San Telmo · 28/12 La Boca · 31/12 Palermo · 03/01 Recoleta · 06/01 Chacarita · 09/01 Belgrano · 12/01 Barracas · 15/01 Retiro.

Todos tienen 14 lugares o más en el sitio. El dueño ve cada video antes de que salga (huella del archivo exacto), así que se le
manda **por chat 48 horas antes de salir** (dueño, 25/12/2026): YouTube, Instagram, TikTok, portadas y textos, para validar. Lo arma la tarea
de la PC `che-hagamos-barrios-48h` (estado de cada capítulo en `HAGAMOS_fuentes/barrios-entregas.json`). Sin su sí no se programa. Si uno no llega con esta calidad, se corre la fecha: no se baja el nivel. El orden se revisa con la retención.

## Estructura fija

| Bloque | Qué va | San Telmo |
|---|---|---|
| Apertura (0:00–0:31) | Plano secuencia ilustrado, sin fotos, igual en todos | Calle de noche → tango → casona → 1816 → túnel → título → años → 5 planes |
| Dónde queda (0:31–1:00) | Mapa animado: límites, tamaño, calle principal, origen del nombre | Al sur del centro, 1,2 km², Defensa, San Pedro González Telmo |
| Historia (1:00–2:51) | 4 o 5 momentos por año, con fuente | 1816, Casa Mínima, 1871, 1970, 1985 |
| 5 planes (2:51–3:44) | Numerados, con ficha en el sitio; sin precios ni horarios | Mafalda, Mercado, El Federal, Parque Lezama y MHN, la feria |
| Remate y cierre (3:44–4:06) | «¿Cuál es para vos?», la respuesta a la pregunta y el sitio | «Las familias ricas se fueron. La historia se quedó.» |

- **Guion de la apertura:** «Hay un barrio de Buenos Aires que…» · una escena de hoy · quiénes vivieron ahí · el giro · un hecho histórico
  con lugar y fecha · un secreto que se resuelve más adelante · «Esto es <barrio>. Esta es su historia. Y al final, cinco planes para vivirlo.»
- **Un dato plantado** al principio que vuelve (el arroyo; el secreto bajo la casa).
- **Albus**: 4 o 5 apariciones de pocos segundos, reaccionando a la escena. Nunca habla ni tapa el dato.
- **Voz** de Elena: +3 % en la apertura, +13 % en el resto. **Música** de Pixabay sin Content ID, cortina fija baja. Mezcla a −14 LUFS.
- **Narración porteña** (dueño, 27/12/2026, desde Recoleta; vale para YouTube, Instagram y TikTok):
  - **Cada idea, una oración completa:** quién, qué hizo, con qué y para quién. Nada de listas colgadas de dos puntos. Mal: «Compra terrenos en
    su barrio, y los regala: una escuela, un museo, un jardín de infantes». Bien: «Con la plata de sus cuadros, Quinquela compró terrenos en
    La Boca, y los donó para que el barrio tuviera una escuela, un museo y un jardín de infantes».
  - **Cada oración se engancha con la anterior** («con eso», «por eso», «y ahí») y vuelve a nombrar a la persona si cambió el tema.
  - **Una historia no se interrumpe** (dueño, 27/12/2026, TikTok de La Boca: «la narrativa queda un poco rota»): si se empieza a contar quién es
    alguien, se sigue hasta decir su nombre y qué hizo. Primero el barrio y después la persona, o al revés, pero nunca la persona en dos partes.
  - **La pregunta se siente pregunta:** `voz.py` sube el final y deja 0,95 s antes de la respuesta. En el guion, la pregunta va entera en su oración
    y la respuesta en otra («¿Esto es una catedral europea? No. Es Almagro.»); si la escena cambia, cambia con la respuesta, no antes.
  - **Los nombres, como los decimos acá:** «Boca Juniors» se dice «Boca Yúniors». Se escribe normal; la pronunciación va en `PORTENO`, en `voz.py`.
  - **Antes de grabar:** leer el guion de corrido, como si se lo contaras a un amigo. Si una frase queda en el aire, se reescribe. Con la voz lista,
    mirar que cada pregunta diga «→ sube» o «→ ya subía».
- **Fotos** (después de la apertura): Commons, con autor en pantalla y en la descripción, sin repetir de otros largos.

## Reglas nuevas del dueño (30/12/2026, desde Recoleta; mandan sobre lo anterior)

- **Rompecabezas:** si la historia lo permite, sin forzarlo, se nombra el capítulo que ya contó el mismo hecho («hay que volver al capítulo uno, el de San Telmo»),
  se muestra su portada y se invita a verlo, en las tres redes. Antes de escribir, leer los guiones anteriores. El final anuncia el capítulo que sigue.
- **Un hilo:** un mismo objeto o lugar que se sigue en cada bloque (en Recoleta, la huerta). Lo que lo corta se saca.
- **YouTube no nombra el barrio antes del título** («estás spoileando»). Instagram y TikTok sí, en la pregunta.
- **Todo hecho se explica:** qué orden, por qué se fueron, dónde lo repararon, quién era el corredor. La leyenda, como leyenda. «Un cuadro original de
  Vincent van Gogh», nunca «ver un Van Gogh». No se nombra la raza de una persona si la historia no lo necesita, ni se afirma lo que la fuente no dice.
- **Remate de YouTube como San Telmo y La Boca:** dos frases cortas que retoman una imagen de la apertura y la dan vuelta («Llegó con medio pañuelo. Dejó
  un barrio a todo color»). Nunca repetir la pregunta ni resumir el capítulo («queda todo muy redundante»).
- **Placa final en las tres redes:** con aire, sobre el atardecer ilustrado del barrio y una idea por vez (Instagram y TikTok: primero YouTube, después la
  web). Solo chehagamos.com, sin «Che, hagamos.» abajo ni tarjeta blanca sobre negro. Reemplaza el cierre del 27/12 (`recoleta/cierre.tsx`, `BarrioRecoleta.tsx`).
- **Portadas y ganchos con la pregunta completa,** qué y dónde («¿Por qué querían cerrar el cementerio de la Recoleta?»), una por red.
- **Locución frase por frase** (`frases_auto.py` y `voz_frases.py`): ritmo, tono y pausa distintos. La voz de corrido deja 0,85 s iguales entre todas las
  frases y suena robótica. La historia arranca con una pregunta o una imagen, nunca con «Ahora sí, la historia».

## Cómo se arma

1. Investigar: oficial primero (Turismo de la Ciudad, Gobierno, Nación); lo dudoso queda afuera. Ficha en `remotion/moldes/piezas/`.
2. `guion.json` por bloques → `voces.py` → `puntuar.py` (tiempos de cada palabra: todas las escenas se atan a la voz).
3. Fotos con `bajar.mjs` y `prep.py`; escenas en `partes/` → `armar.py` genera el `Doc`. Copias en `remotion/moldes/herramientas/barrios/`.
4. Apertura: `remotion/moldes/src/AperturaBarrio.tsx` recibe los tiempos de la voz, nombre, capítulo, lugar y fecha. **Desde La Boca, cada
   barrio trae su propia apertura y sus dibujos** (`herramientas/barrios/la-boca/`: `Boca.tsx`, `AperturaBoca.tsx`; las escenas de la historia
   en `escenas.tsx`). Copiar esa carpeta para el siguiente.
5. Mirar cuadros (`cuadros.mjs`, `hoja.py`) antes de renderizar; `render.mjs`, `control.sh` y dos pasadas a menos de 100 MB.
6. Mandarle al dueño copia 720p (<30 MB) y miniatura. Con su sí: pieza `AAAA-MM-DD-9`, `lista: "barrio-por-barrio"`, sello y huella.
7. Después de publicado (con su registro en `content/social/publicado/`), borrar el mp4 de `content/youtube/`: el robot ya no lo pide (25/12).

## Bitácora de San Telmo (25/12/2026): qué pidió el dueño y qué cambió

| Versión | Qué tenía | Qué dijo el dueño | Qué cambió |
|---|---|---|---|
| Guion inicial (2:53) | Historia y 5 planes | «Una presentación del barrio primero… un poco de historia, donde queda y finalmente qué se puede hacer. Que sea realmente entretenido pero que enseñe» | Se sumó el mapa animado, el nombre, el río y el bloque de 1985 (El Zanjón) |
| Mismo día | Albus solo en el cierre | «Que apareciera Albus con personalidad, con mejores animaciones… pero tiene que ser un detalle» | Carreta, Casa Mínima, túnel con linterna y cúpula del Mercado |
| v1 (3:54) | Apertura con carteles gigantes y golpes | «Me gusta el video, pero no el inicio. Me gustaría que se presente San Telmo más como un documental» | Relato nuevo y pausado, franjas de cine, planos lentos, título «Capítulo 1» |
| v2 (4:06) | Apertura con fotos | «Me encantó el relato de la presentación. Pero… una visual mejor para el inicio. No quiero que uses fotos» | Plano secuencia ilustrado, sin fotos; la voz no se tocó |
| v3 (4:06) | La publicada | «Completamente enamorado del vídeo. Me encanta esta saga» | Aprobada |

**Aprendido:** la apertura es lo que más pesa; se le muestra primero al dueño. Nada de texto gigante para abrir. Ilustración propia antes que
fotos quietas. El relato y la visual se corrigen por separado.

## Versión vertical para Instagram y TikTok

Dueño, 25/12/2026: «¿podemos tener algo así para Instagram y para TikTok también?». **Es contenido adicional a los 6 videos diarios ya
programados** (dueño, 25/12): nunca reemplaza un turno.

- **Es un mini documental del barrio, no de un caso puntual** (dueño, 25/12: «que haga más referencia al barrio… que mantenga algo más en
  formato documental»). Orden: el barrio hoy, dónde queda (mapa), el nombre, tres o cuatro momentos de su historia, los planes y el cierre.
- **Cierra siempre con chehagamos.com** (dueño: «tampoco está el cierre que tenemos siempre»): fondo oscuro, «Más planes en <barrio>»,
  la web en el bloque naranja, «Che, hagamos.», Albus con la pelotita y una línea chica al capítulo de YouTube.
- **De 70 a 85 s** (dueño: «extender un poquito más, siempre y cuando cumpla con las buenas prácticas»; el tope de `buenas-practicas.mjs`
  es 90). Se alarga con historia, nunca con relleno. Voz de Elena a +4 %.
- **Ilustrado, sin fotos,** con el mundo de la apertura: la cámara viaja de una época a otra. Arriba, la franja «BUENOS AIRES, BARRIO POR
  BARRIO»; cada momento lleva su dato en una placa chica (lugar o año, y una línea).
- **Las dos redes abren con una pregunta que genera intriga** (dueño, 27/12/2026, desde Palermo: TikTok tuvo más repercusión que Instagram
  con San Telmo y él lo atribuye al arranque; reemplaza el «Hay un barrio de Buenos Aires que…» en Instagram). La pregunta va en el segundo 0,
  con el barrio nombrado y el hecho más fuerte a la vista, y se responde más adelante. Cada red lleva la suya: «¿Quién voló esta casa de
  Palermo con dinamita, y con público mirando?» (Instagram), «¿Por qué volaron una casa con dinamita en pleno Palermo?» (TikTok).
- **El capítulo, siempre a la vista** (dueño, 27/12/2026): la franja de arriba dice «BUENOS AIRES, BARRIO POR BARRIO · CAPÍTULO N» todo el video y,
  al presentar el barrio, va el cartel amarillo «CAPÍTULO N» (en Instagram, bajo el nombre; en TikTok, en la placa del gancho). También en la portada.
- **El cierre manda a YouTube y a la web** (dueño, 27/12/2026: «que llame más la atención, que el capítulo completo está en YouTube»): primero, tarjeta
  blanca grande «Mirá el capítulo N completo en», el logo de YouTube y @CheHagamos; después, «Más planes en <barrio>» y chehagamos.com. La voz lo
  dice: «El capítulo completo está en YouTube. Y más planes en <barrio>, en chehagamos punto com». Reemplaza la línea chica del final.
- **Base para copiar desde Chacarita:** `HAGAMOS_fuentes/vertical-recoleta/` y, para YouTube, `youtube-06-recoleta/` (número en `CAP`; voz a +7 %; hasta 90 s). `node_modules` es un enlace:
  recrearlo, no copiarlo.
- **Un guion por red.** Instagram pide mandárselo a alguien que ame la Ciudad; TikTok cierra con otra pregunta.
- **Cómo sale:** Instagram lo sube el dueño a mano (cuenta sin API). TikTok va a su bandeja si lo pide (28/12 y 31/12: «dejalo en la bandeja de
  entrada»); llega sin texto y el tope es de 5 sin publicar en 24 h. Pasos: video de menos de 25 MB en `public/redes/v/<fecha>-N.mp4`, subirlo y
  esperar a que el sitio lo sirva; después la cola solo con `tiktok` (modelo `2026-12-31-2`), sello del video, `render.mjs <pieza>` (sin
  `public/redes/p/<pieza>/calidad.json` el robot la frena; `validate.mjs` no lo avisa) y `salir-ya.json`.
- **El día de salida** mandarle por chat, juntos y de entrada: video, portada y texto de cada red (dueño, 31/12: «dame el copy»). Y antes, pasar
  las correcciones de los capítulos nuevos a los que ya estaban aprobados y no salieron.
- **Fuentes:** `remotion/moldes/herramientas/barrios/vertical/` (`Barrio.tsx`; usa los dibujos de `AperturaBarrio.tsx`).

**Cambios de San Telmo vertical (25/12):** v1 de 42 s («No es poco?») → v2 de 65 s, sobre El Zanjón («se basa mucho en el zanjón») → v3, el
barrio entero con el cierre de marca. **Idea guardada:** «El secreto bajo la casa» (El Zanjón, v2) está terminado y el dueño lo quiere como
video a futuro; le falta el cierre con chehagamos.com. Archivos en `HAGAMOS_fuentes/vertical-san-telmo/entregado-zanjon/`. **v3 aprobada** (dueño, 25/12: «Enamorado del contenido. Documenta todo para los próximos
barrios»): **este formato es el molde vertical de todos los capítulos.**

## Bitácora de La Boca (capítulo 2, 28/12/2026)

- **Idea:** ¿quién pintó La Boca? El medio pañuelo y la pintura de los astilleros se plantan al principio y vuelven en el remate. Ficha:
  `remotion/moldes/piezas/youtube-04-la-boca.md`. Aprobado por el dueño el 25/12 a la primera («Amé el de La Boca»): cola `2026-12-28-9`.
- **Nuevo:** doce escenas dibujadas en la historia (antes eran fotos con texto); las fotos quedan para lo histórico real y los planes.
- **Vertical:** cada escena se dibuja centrada y se ubica sola en el orden en que la cuenta la voz: la cámara siempre avanza, aunque Instagram y
  TikTok cuenten en distinto orden (`vertical/BarrioBoca.tsx`). Es la base para los próximos.
- **Aprendido:** la búsqueda de Commons se satura: bajar por categorías (`buscar2.mjs`), y pedir miniaturas de 960, 1280 o 1920 px, porque los
  originales chicos dan 429. Si una foto no baja, se dibuja la escena. Leyendas (colores de Boca) siempre dichas como leyenda.

- **27/12:** Instagram se rehízo con pregunta («¿Qué tiene que ver medio pañuelo con los colores de La Boca?»), pedido del dueño al ver Palermo.

## Bitácora de Palermo (capítulo 3, 31/12/2026)

- **Idea:** ¿quién voló esta casa? El dormitorio de Rosas se planta en 1838 y vuelve en 1900, con el monumento a Sarmiento en ese lugar. Ficha:
  `remotion/moldes/piezas/youtube-05-palermo.md`. Aprobado el 27/12 («Muy buen contenido de Palermo… El resto está ok»): cola `2026-12-31-9`.
- **Pidió cambiar** solo el arranque de Instagram (ver «Las dos redes abren con una pregunta»).
- **Nuevo:** los mismos dibujos sirven para la apertura, el documental y los verticales (`palermo/Palermo.tsx`); `palabras.py` avisa si una escena
  se ata a una palabra que la voz no dice.
- **Aprendido:** revisar que el año del rótulo de la esquina cambie con cada hecho. Un tramo corto se rehace solo (`frameRange`) y se inserta con
  `trim` + `concat`: el ffmpeg de Remotion no trae `setpts` ni `overlay`.
- **31/12:** los verticales salieron con la portada de pregunta completa, el rótulo del gancho completo y la placa final de Recoleta; misma voz.
  Archivos en `HAGAMOS_fuentes/entrega-palermo-v3/`.

## Bitácora de Recoleta (capítulo 4, 03/01/2027)

- **Idea:** la huerta de unos frailes que buscaban silencio termina siendo el cementerio más visitado. Ficha: `remotion/moldes/piezas/youtube-06-recoleta.md`.
  Aprobado el 31/12 en la versión 4; de las correcciones salieron las «Reglas nuevas». Cola `2027-01-03-9`.
- **Aprendido:** el dibujo del gancho no revela la respuesta; retratos y cuadros van enmarcados; nada de torres modernas en 1822; `ts.py` se corre unos
  segundos: los tiempos reales salen de `INICIO`. Cambiar solo el final: `frameRange`, audio completo en wav y `concat`.

### Molde vertical, escena por escena

| Escena | Qué se ve | Qué dice la placa | Qué se cambia en cada barrio |
|---|---|---|---|
| Gancho (0–4 s, desde Palermo) | El hecho más fuerte, ya en acción (la casa explota) | Barrio, año · la pregunta | Hecho y pregunta, una por red |
| Hoy (~8 s) | La calle típica de noche; sube el nombre del barrio; una escena viva | Lugar · qué pasa ahí | Calle, escena (tango) y frase |
| Dónde queda (~4 s) | Mapa de la Ciudad que se acerca, con dos barrios vecinos | «Al sur del centro» · un rasgo | Barrio, vecinos y punto del acercamiento |
| El nombre (~10 s) | El origen, dibujado (el puerto) | Quién era · de qué | Todo |
| Momentos (~33 s) | Tres o cuatro épocas; una misma casa cambia de dueños | Año o lugar · una línea | Todo, con fuente |
| Hoy podés (~7 s) | Cuatro planes que entran cuando la voz los nombra | Plan · dato chico, sin precio ni horario | Los cuatro planes y sus íconos |
| Remate (~7 s) | Atardecer, el nombre del barrio y Albus | — | La frase de remate y el pedido o la pregunta |
| Cierre (~7 s, desde Recoleta) | El atardecer del barrio: primero YouTube, después chehagamos.com | «El capítulo completo, en YouTube» · «Más planes en <barrio>» | El nombre y la escena del barrio |

**Portada:** la escena más viva del barrio, nombre grande y «La historia del barrio»; todo dentro del recorte 3:4 de la grilla.

### Paso a paso del vertical (después del capítulo de YouTube)

1. Trabajar en una copia nueva de `HAGAMOS_fuentes/vertical-san-telmo/`, una carpeta por barrio. Usar solo datos ya verificados del capítulo.
2. `guion.json`, claves `dig` (Instagram) y `dtt` (TikTok), unas 190 palabras cada una. Barrio y ciudad en la primera frase.
3. Voz: `RATE=+4% python ../video-comercial/voz.py "<texto>" public/doc/w-dig` (y `w-dtt`), después `puntuar.py`.
4. `src/Root.tsx`: cada escena arranca en una palabra de la voz (`D('palabra', n)`), así imagen y relato van juntos. `src/Barrio.tsx`: lugares
   de la cámara y luz de cada época en `E`, dibujos, `PLANES`, vecinos del mapa y el nombre en el título y el cierre.
5. `cuadros.mjs` para mirar cuadros sueltos antes de renderizar; después `render-barrio.mjs` y `control-barrio.sh` (−14 LUFS, menos de
   30 MB, una hoja con un cuadro por segundo). Mirar la hoja entera.
6. Mandarle al dueño los dos videos, la portada y el texto de cada red, con los pasos para subirlos.

**Errores ya cometidos, para mirar siempre:** la casa vacía antes de que la voz cuente la mudanza; huecos sin casas cuando la cámara viaja; el
nombre del barrio más ancho que la pantalla o que su dibujo en el mapa; Albus tapando «Che, hagamos.»; subtítulo tapado o ilegible.

### Texto de cada red

- **Instagram:** «<Barrio>, <rasgo>, tiene una historia enorme» + una línea con los momentos + «Guardalo para tu próxima vuelta por el barrio y
  mandáselo a alguien que ame la Ciudad» + «Más planes en <barrio>: chehagamos.com» + 5 hashtags.
- **TikTok:** la pregunta del gancho + una línea + «¿Y vos, qué conocés de <barrio>?» + 4 hashtags.

### Horario del día de cada capítulo

YouTube se hace público solo a las **18:00**. Instagram y TikTok los sube el dueño a las **19:30** (sugerido): el capítulo ya está
público y queda a una hora de los turnos de 18:30 y 20:30.
