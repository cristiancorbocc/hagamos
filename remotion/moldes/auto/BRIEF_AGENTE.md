# Brief para armar una pieza de molde automático (Che, hagamos)

Vas a escribir UN archivo de contenido `remotion/moldes/auto/piezas/<stem>.json` que el robot `moldes-auto.yml` convierte
solo en video. No hagas commit, no pushees, no toques otros archivos salvo el borrador de cola indicado abajo.

## Regla de oro: nada de alcohol (dueño, 02/01/2027)
«Como regla de oro, para que no me manden un warning más, necesito que no utilices nada de alcohol ni a que haga referencia al alcohol en las publicaciones.» Vale para todas las redes y no tiene excepciones, tampoco «con medida» ni «para mayores de 18».
- **No se nombra:** vino, cerveza, tragos, coctelería, vermut, brindis, cava, bodega, botellas, previa, after office, happy hour, speakeasy, bar escondido. En restaurantes se habla de la comida.
- **No se muestra:** copas, botellas, barriles, barras con estantes, carteles de marcas, ni de fondo ni vacías. Abrí cada foto en grande y mirá mesas, estantes y puerta: el 02/01 había vino servido en la foto de un salón y barriles de una bodega en la entrada de una parrilla.
- **No van** coctelerías, cervecerías ni boliches (`kind`), ni planes cuya gracia es tomar (catas, sky bars).
- **En la pieza (desde el 4/1):** `"sinAlcohol"`: qué se ve en las fotos después de mirarlas. Si una foto sirve recortada, `"encuadre"` en esa foto dice qué quedó afuera; miralo en la hoja de cuadros.
- El robot frena al armar (`scripts/social/sin-alcohol.mjs`) y, si algo llega a la cola, en su turno sale una reserva.

## Cómo
0. **Fotos sin apuro (dueño, 21/12/2026: «las fotos no tienen que moverse tan rápido»; quejas en Instagram)**: cada foto queda **al menos 2 s** en pantalla y cambia en el primer golpe después de los 2 s. Lo que va al golpe es la música, el texto, los números y los destellos, nunca el cambio de foto. Regla en código: `FOTO_MIN` y `espaciar()` en `remotion/moldes/src/ritmoFotos.ts` (todo montaje de fotos pasa por ahí). Planificá las fotos con eso: en una parte de 6 s entran como mucho 3 fotos; las que sobran no se ven.
1. Copiá la estructura EXACTA de la pieza modelo del mismo componente (te la indican). Mirá cómo están armados `fotos`,
   `segmentos`, `drop` y `corte`, y respetá los mismos nombres de campos y la misma cantidad de partes. Leé
   `remotion/moldes/herramientas/auto-pieza.mjs` (función `armarSegmentos` y el `resolver` de marcas) para entender las
   marcas `@parte`, `@parte:palabra`, `@parte:palabra#2`, `@parte.fin`, `@foto:k`, `@credito:k`, `@desde`, `@marca`.
   Cada `@parte:palabra` tiene que ser una palabra que la voz DICE en el `texto` de esa parte (números en letras si
   así se leen; si el texto dice «1937» la marca puede ser `@parte:1937`).
2. **Datos:** todo verificado en una fuente abierta y reciente (sitios oficiales primero: turismo.buenosaires.gob.ar,
   buenosaires.gob.ar, sitio oficial del lugar; diarios grandes como respaldo). En `fuentes` poné la URL y entre paréntesis
   «leída 18/12/2026: qué dice». Nada inventado. Sin precios ni horarios garantizados (a lo sumo «gratis» si la fuente lo
   dice). Si un dato no se confirma, sacalo.
   **Orden de fuentes (dueño, 22/12/2026):** oficial primero; sin oficial, dos medios reconocidos e independientes; nunca
   blogs, reseñas ni nuestra ficha como única prueba (`docs/PRINCIPIOS.md`, «Verdad»). En `fuentes` aclará «oficial» o
   «medio». Repasá frase por frase el principal y cada corte: días en que abre, «más de», «cerca de» y quién lo hizo.
3. **No repetir:** ninguna URL de `fuentes` puede estar en `content/social/cola/*.json` de los últimos 14 días (campo
   `sources`). Chequealo con grep antes de terminar.
4. **Fotos (dueño, 21/12/2026: «estamos siendo más papistas que el papa»: más fotos, de más fuentes gratis):**
   - **Primero el banco del repo, sin internet:** `node scripts/social/banco-commons.mjs buscar "<lugar o tema>" [--lugar <id>] [--vertical]`
     (miles de fotos de Commons ya filtradas por licencia, autor y tamaño; ✓ = ya mirada en grande, elegila primero; ★ = elegida por la comunidad de Commons).
     Va como `"file": "Nombre.jpg"` (sin «File:»). La misma búsqueda lista abajo las de Pexels (líneas `PX`).
   - **Pexels:** ~1100 fotos miradas una por una en `content/social/banco/pexels.json` (sin crédito obligatorio; ~420
     verticales) van como `"pexels": <id>`: ~880 de Buenos Aires (barrios, Torre Monumental, Barolo, Fragata Sarmiento,
     Jardín Japonés, Planetario, Floralis, Ateneo…) y ~240 de ambiente para planes con tema «Ilustrativa: …» (recital,
     teatro, cine, bar, cerveza, vino, helado, pizza, feria, museo, librería, fiesta); las de vino, cerveza y bar no van en redes (regla de oro). Las de ambiente nunca van en la toma
     que nombra un lugar. Variá: no repitas la misma foto en la semana.
   - **Prensa del organizador (dueño 21/12):** la foto que el organizador publica para difundir su evento o lugar, solo
     en la pieza que promociona ese plan: `"prensa": {"url": "<la foto>", "pagina": "<página oficial donde aparece>",
     "de": "<organizador>"}`. `auto-pieza.mjs` frena si la página no es del sitio de una de las `fuentes` de la pieza o si
     la foto no aparece en esa página; el crédito sale solo («Foto: prensa de X»). Nunca de agencias, diarios ni redes de terceros.
   - **Cuadros de videos de Pexels (21/12):** 55 tomas fijas de Buenos Aires sacadas de videos en 4K/Full HD (Obelisco
     desde el aire, Floralis, Planetario, La Boca, Puerto Madero, Congreso, noche, jacarandás, banderas, mate, empanadas):
     `"cuadro": "pexelsv-<video>-<segundo>"`, ids en `content/social/banco/pexels-videos.json` (aparecen como `PV` en
     `banco-commons.mjs buscar`). El armador saca el cuadro con ffmpeg en el momento; crédito «Foto: Pexels». Hay 10 más
     de Coverr (`"cuadro": "coverr-…"`: Retiro, Obelisco, Diagonal Norte y amanecer sobre el río; «Foto: Coverr»).
   - **Flickr con licencia libre (21/12):** 267 fotos elegidas a mano, con 30 lugares del sitio (Tortoni, Mataderos, Jardín
     Japonés, Botánico, Reserva, milongas, Barrio Chino, Usina, Colón, jacarandás, Parque Centenario, Cementerio de la Chacarita, Parque de la Memoria, Mercado de Pulgas): `"flickr": "<id>"`, salen como `FL` en
     `banco-commons.mjs buscar`. El crédito con autor y licencia sale solo. No busques en flickr.com con un script.
   - También Commons en vivo si abre desde tu entorno (licencia CC0, dominio público, CC BY o CC BY-SA, autor conocido).
   - Lado corto ≥ 1080 px. Gente de fondo o de espaldas está bien; lo que no va es una cara reconocible como protagonista.
   - **Variedad (dueño, 28/12/2026, «chequea todo para los próximos videos»):** una foto distinta cada 3 tomas como mínimo, ninguna más de 3 veces, 2 por lado en «A o B» y 2 por día en «Gratis y bueno» (el robot frena: `problemasDeFotos`). Buscá en Commons por categoría si el buscador falla. Mirá cada foto: lo que se ve tiene que ser lo que dice la voz (una estatua cualquiera no va cuando se nombra a Minujín o Botero; una lápida no va en «seis columnas»), sin carteles de marcas ni afiches con caras.
   - **Sin relleno:** un «detalle más» no repite lo que ya dijo el gancho (el barrio, el año). El mismo tema (tres teatros, tres museos) no llena el día.
   - La toma que nombra o muestra un lugar tiene que ser ese lugar. Las demás (ambiente: ciudad, comida, tango, río,
     público) pueden ser **ilustrativas** con «Fotos ilustrativas» en el texto de la publicación. No cambies de tema
     porque falten fotos exactas de todo. Nunca IA, Google Maps ni Unsplash.
4c. **Mirá cada foto antes de elegirla (dueño, 29/12/2026: «doble chequea las fotos… tienen que ser las mejores»; había salido la sala de un
   teatro en obra en «3 planes gratis»).** El robot frena sin tu ayuda lo que está en obra, cerrado, descartado o estirado a más del doble
   (`scripts/social/fotos-criterio.mjs`). Lo demás lo ves vos, abriendo la foto en grande:
   - el lugar está **abierto y en uso**: sin andamios, persianas bajas, butacas tapadas ni carteles en blanco;
   - se reconoce **en un segundo y en un celular**: luz buena, el lugar en el centro, sin cables ni autos que lo tapen;
   - es **ese** lugar y no otro que se llama igual (el banco tenía 28 fotos de un parque «Buenos Aires» que está en San Pablo);
   - la que **abre** el video es la más linda de todas, no la primera que apareció;
   - muestra lo que la voz dice en ese momento.
   Desde las piezas del 4/1/2027, una foto de Commons entra si tiene ✓ en el banco (`"apto": true`), si está en `content/social/banco/miradas.json`
   o si la pieza trae `"ve": "<qué se ve: lugar, si está abierto, si es de día>"` al lado de `"file"`. Escribilo solo después de abrirla.
4b. **Si Commons o los sitios oficiales no abren desde tu entorno (20 y 21/12: la rutina de las 06:00 dejó el martes 22 y el
   miércoles 23 vacíos porque no consiguió fotos; dueño 19/12: «Necesito resuelvas y que las cosas pasen según el plan»):** no
   dejes el turno vacío. Armá la pieza con lo que ya está verificado en el repo: el banco `content/social/banco/commons.json`
   (punto 4, desde el 21/12), Pexels, fotos de `src/places/photos.ts` y
   `src/places/gallery.ts` (archivo, autor y licencia ya chequeados), `src/escapadas/photos.ts` o
   `remotion/moldes/auto/salida/*.creditos.json`, y datos de `src/places/details.ts` (campo `source`), de `src/escapadas/`
   (campo `fuentes`) o de la agenda curada (`sourceUrl`). En `fuentes` poné esa URL con «verificada por la curaduría el
   <fecha de la ficha>: qué dice». El robot de GitHub vuelve a chequear licencia y autor de cada foto antes de armar el video
   y frena si algo no cumple. Antes de elegir lugares corré `node scripts/social/sin-repetir.mjs <fecha>`. Lo que no esté en
   el repo con fuente, no va.
5. **Tono (dueño, 18/12):** power, ritmo, energía rockera, algo de rebeldía, motivador; como los comerciales («che,
   hagamos»). Nada naif. Gancho fuerte con «¿» o «¡» en los primeros 2 segundos. Frases cortas. Cierre que invite a
   comentar o guardar. Nunca la palabra «app». Español rioplatense (vos).
6. **Música:** la que te asignan (Incompetech, CC BY 4.0). Guardá una copia de los primeros 2 minutos en
   `remotion/moldes/auto/musica/` (ver LEEME): el servidor se cae y deja videos sin armar. Comprobá que el mp3 existe:
   `https://incompetech.com/music/royalty-free/mp3-royaltyfree/<Título>.mp3` (si el archivo se llama distinto del
   título, poné `"archivo"` como en la pieza modelo). Poné `bpm` real si lo sabés (la página del tema lo dice).
7. **Textos en pantalla:** cortos. Nombres de más de 12 letras o chips de más de 18 caracteres se acortan.
8. **Borrador de cola:** escribí también `/home/claude/pendiente/<stem>.json` copiando la forma de
   `/home/claude/pendiente/2026-12-18-7.json` (publishAt, pillar, molde, estilo, portada, link a una página real de
   chehagamos.com que exista en `src/` o `dist/`, piezaDelDueno, sources = URLs de fuentes, slides, textos de
   instagram/facebook/tiktok/youtube con la línea de crédito de música y la línea literal
   «Fotos: Wikimedia Commons (créditos en el video)»; TikTok con 3 a 5 hashtags; título de YouTube con #Shorts).
   `date` y `publishAt` según tu stem (sufijo -3 = 08:00, sin sufijo = 12:30, -6 = 15:30, -7 = 18:30, -8 = 20:30,
   -4 = 22:00).
9. **Cortes por red (dueño 19/12; desde 20/12 TODA pieza nueva los lleva):** agregá a la pieza `"cortes": { "tiktok": {…}, "youtube": {…} }`.
   Instagram, Facebook y Threads usan el guion principal. Los mismos datos verificados: **nada nuevo inventado**.
   - **Las prácticas de video de cada red están en `scripts/social/video-por-red.json`** (fuente única; leelo): gancho, ritmo, voz, cierre, zona segura y duración (objetivo y máximo). Un corte que pasa el máximo de su red NO sale: `validate.mjs` y `auto-pieza.mjs` lo frenan con el motivo (acortá sin romper el relato, ver abajo). Desde el 22/12, una pieza sin `cortes.tiktok` y `cortes.youtube` no valida.
   - **Una historia completa en cada red, nunca palabras sueltas (dueño, 22/12/2026, rige desde el 24/12: «más prolijas, no
     quiero palabras sueltas sino más bien el relato… Tiene que haber una narrativa»):** las TRES versiones se escriben como
     le contarías el plan a alguien: apertura → qué hay → por qué vale la pena → cierre. Cada frase lleva verbo y se
     engancha con la anterior («y a la tarde», «porque desde ahí», «pero guarda», «si seguís por»). Partí del relato
     entero y cambiá la entrada, el ángulo y el cierre para cada red; no lo podes. Mal: «Sábado: Plaza Armenia, en Palermo.
     Calles adoquinadas.» Bien: «El sábado seguí en la Plaza Armenia, en Palermo, entre calles adoquinadas». Mal: «Mito.
     Tardó hasta 1983.» Bien: «Mito. Recién en 1983 lo declararon parque urbano, veintiún años después». `detalles.mjs`
     frena la versión con más de una frase sin verbo. Si no entra en el tope, sacá una parada entera.
   - **Narración porteña (dueño, 27/12/2026; piezas nuevas):** cada idea es una oración completa (quién, qué hizo, con qué y para quién), nunca una
     lista colgada de dos puntos: no «Compró terrenos: una escuela, un museo», sí «Compró terrenos y los donó para que el barrio tuviera una escuela
     y un museo». La pregunta va entera en su oración y la respuesta en otra; `voz.py` sube el final de la pregunta y deja el suspenso solo
     (contá 0,2 s más por pregunta, y hasta un golpe de música más si la respuesta está en el segmento siguiente). Un nombre que Elena diga mal
     («Juniors») se escribe normal y se suma a `PORTENO` en `voz.py`.
   - **El relato primero (dueño, 22/12/2026: «No es sólo cortar por cortar u olvidarse las referencias. El relato tiene que mantenerse»):** cada corte se entiende solo, sin haber visto el principal. Conserva el nombre completo del lugar, su barrio, los números con su aclaración («más de», «unos») y el **remate** de cada dato. Se sacan adjetivos, saludos y repeticiones; nunca la referencia ni el porqué. Mal: «En 2016 hallaron restos arqueológicos», «Seis con la colección», «Fue cementerio.». Bien: «Y cerca hallaron, en 2016, restos arqueológicos». Al terminar, leé el corte entero en voz alta: si una frase necesita el principal para entenderse, se reescribe. Si no entra en el tope, sacá una parada entera (y su anuncio: «tres planes» pasa a «dos»), no media frase de cada una.
   - **Cuándo abre:** si un plan abre solo algunos días (findes, feriados) o queda lejos de la estación en una escapada «sin auto», va dicho en los tres guiones (Brandsen, 22/12).
   - **Navidad y Año Nuevo (24, 25 y 31/12, 1/1):** «abre los feriados» no alcanza. Museos, reservas, jardines y parques con reja
     cierran esos días: buscá el cronograma oficial de servicios de la Ciudad (y el del año pasado si el nuevo no salió) y, sin
     confirmación, elegí un lugar de vía pública. El 25/12 casi sale la Reserva Costanera Sur, que en 2025 cerró (23/12/2026).
   - **Con entrada o reserva:** mirá en la boletería que esa fecha esté a la venta («abre los viernes» no alcanza: Bar Mágico no abría el 1/1). Si el plan es
     para ese mismo día, el video sale antes de que empiece, con tiempo para reservar (La Ventana, 31/12: cena a las 20:00).
   - **Cada paso muestra lo que nombra:** si dice «los carritos», la foto es de los carritos. Las fotos, en JPG: los PNG grandes
     de Commons pesan más del tope y frenan el armado (23/12/2026).
   - **Detalles que se miran siempre antes de publicar (dueño, 22/12/2026):** «mandáselo» dice a quién («a quien no te lo
     va a creer»); si se habla de una persona, va con nombre y apellido de fuente oficial, en la voz, la pantalla y los
     textos (y el cartel final también: `corte.fin.lineas`; «un exrector» → «Guillermo Jaim Etcheverry, exrector de la UBA»; «Reutemann» → «Carlos Reutemann»). Lo frena `scripts/social/detalles.mjs`.
     «Guardalo» se escribe sin tilde; la voz lo dice «guardálo» sola (`voz.py`). Leé cada versión en voz alta: si queda
     una pregunta sin responder (¿a quién?, ¿quién?, ¿dónde?), se completa. Si se anuncia una cantidad («las tres
     plazas», «por tres») o la voz enumera, los carteles las muestran todas (en `ciudad-numeros`, `desg.partes[].nombres`).
     En `barrio-que-no`, si `prot.anio` no es un año, `prot.etiqueta` dice qué es («PASAJE SAN LORENZO» / 380).
   - **Cada red tiene su guion, no un recorte (dueño, 22/12/2026: «Adapta las guías a cada red social para que no queden
     solamente cortadas»):** mismo tema y mismos datos, contados para quien mira ahí. Escribilo de cero desde la pregunta
     de la columna «La persona viene a…» de `docs/REDES_BUENAS_PRACTICAS.md` («Cómo se cuenta en cada red»), no borrando
     palabras del principal.
   - **TikTok:** gancho en el primer segundo y medio y después la historia completa, con frases enteras; `"rate": "+18%"`, objetivo ≈ 35 s, máx. 45 s; cierre en loop natural (una línea que vuelve al gancho + «chehagamos punto com», sin CTA largo). Lo publica el dueño desde la bandeja de TikTok (notificación).
   - **El nombre completo, siempre (dueño 22/12: «¿Pasás por la Pirámide?» no decía cuál):** la primera frase de CADA versión nombra el lugar entero y, si entra, dónde queda («la Pirámide de Mayo, en Plaza de Mayo»); nunca «este palacio» ni «este monumento». También en el cartel del gancho. En `mito-o-verdad`, `ciudad-numeros` e `historia-detras` agregá `"nombre": "Pirámide de Mayo"` a la pieza: obligatorio desde el 26/12, el robot frena si una versión no lo dice.
   - **YouTube Shorts:** un bloque más de contexto útil o de por qué ir (con dato de la misma fuente), `"rate": "+14%"`, objetivo ≈ 45 s, máx. 55 s; cierre «suscribite / mirá el próximo» + web; la búsqueda va en el título.
   - **Instagram, Facebook y Threads** (el principal): cierre «link en el perfil» + guardar o compartir con alguien; máx. 45 s.
   - **Elegí cada corte con lo que rinde en ESA red:** `content/social/datos/pesos-por-red.json` y las secciones «Aprendizaje por red» y «Ajustes de la semana por red» de `LEARNINGS.md` (molde, tema, turno y gancho que más rinde en TikTok, YouTube, Instagram, Facebook). El molde y el tema del día los fija el principal; el corte adapta gancho, largo y cierre con lo que funciona en su red.
   - **Comercial (molde `marca`, formato 14):** además sale en 16:9 para YouTube como video normal (no Short) con su miniatura (`MarcaH2/3/4.tsx`, `MiniaturasH.tsx`; skill `hagamos-video-comercial`); `validate.mjs` avisa si falta.
   - Forma: `"bloques": ["…", "…"]` = un texto por segmento, en el mismo orden y cantidad que `segmentos` de la pieza; o
     `"segmentos": [{ "k": "a", "texto": "…" }]` para cambiar solo algunos (por `k`). Los textos de pantalla y las
     fotos son los mismos, así que la voz no puede nombrar algo que la pantalla no muestre. Sin guion alternativo, el
     corte usa el principal con otro `rate`. El robot arma `salida/<stem>.tiktok.mp4` y `.youtube.mp4`.
10. Validá que el JSON parsea (`python3 -c "import json;json.load(open(...))"`).

**A o B, «¿Qué porteño sos?» (dueño 18/12):** la pregunta va a la personalidad o al gusto de la persona, nunca repite el material del lugar («si te gusta descubrir lo nuevo, sos A»; no «si vas por el hormigón»).
**Sonidos y recursos que llaman la atención (dueño, 29/12/2026: «controlar el abuso [de] ese sonido como un bombo… tener una rotación»):** no se
eligen en la pieza. Los reparte `remotion/moldes/src/directorEfectos.ts`: tres bombos como mucho por video, y timbres, pases, apertura y golpe visual del drop que
cambian de una pieza a la siguiente. Si tocás o sumás un molde, contale lo que pasa con `<Efectos lista={…}>`; nunca pongas `golpe.wav` a mano (lo frena una prueba).

**Rotación (dueño 19/12):** cada día 6 moldes distintos, explorando primero los que tienen menos datos (`docs/REDES_MOLDES.md`, «Aprender y rotar»). Voz a +18 % (es el valor por defecto del armador) y nada lento al arranque.
**Zona segura (dueño 18/12):** el armador ya deja libre la franja de abajo; no pongas `zonaAbajo` menor a 420.
**Ya usados (no repetir música):** Hotrock, Cool Rock, Sax Rock and Roll, Motivator, Power Music, Volatile Reaction, Movement Proposition, Raving Energy, Rocket, Big Rock, Hitman.

**Antes de terminar:** pasá la «Lista de control» de `docs/REDES_MOLDES.md` (fotos reales, créditos limpios, nada repetido, textos cortos).

Al terminar, respondé en 5 líneas: tema, datos clave con su fuente, fotos elegidas, música, y cualquier duda.

**Gratis y bueno, «este finde» o «esta semana» solo con eventos (auditoría aprobada por el dueño el 21/12/2026):** los tres reels que llegaron a ~1.380 personas (15, 16 y 18/12) mostraban eventos con día y lugar. Si el gancho promete el finde o la semana, cada día lleva `"evento": "<id>"` de `content/curated-events.json` o `content/events.json`, con `free: true` y ese día; el robot frena si falta (`scripts/social/gratis-con-fecha.mjs`). Con lugares de siempre, el gancho es «3 paseos gratis». El título sale completo sobre la foto del primer día desde el cuadro 0: esa foto tiene que ser la más fuerte.
**Se termina (28/12/2026):** cada plan necesita una fuente que diga que termina («hasta el…», «última función», «cierre»). La última fecha que lista LINDA no alcanza: muestra solo las próximas dos semanas de un show que puede seguir. Mirá la boletería de la sala: si vende fechas posteriores, no va. «No vuelven» solo si la fuente lo dice; si no, `"total": ["DESPUÉS", "YA FUE"]`.
**Prueba del 29/12 al 9/1:** 6 piezas «gratis este finde» con eventos reales, una por día como mucho. Anda si 4 de 6 superan 180 vistas en TikTok a las 48 h (cambiado el 28/12: Instagram va a mano y no se puede medir solo); si no, vuelve a su peso normal. Está en `content/social/pruebas.json` (`gratis-finde-con-eventos`): el plan le reserva el turno y el robot la mide y la cierra.

**¿De qué barrio es? (`"componente": "barrio"`, modelo `reserva-barrio-casa-rosada-kavanagh-congreso.json`, 21/12/2026):** 3 rondas con 3 barrios **oficiales** cada una («Congreso», «Abasto» u «Once» son zonas, no opciones). Cada ronda lleva `"geo"` (nombre de `remotion/moldes/datos/barrios-svg.json`) y `"punto": [lat, lon]`: el robot comprueba el barrio por coordenadas y frena si no coincide. Si dos fuentes oficiales dan barrios distintos, ese lugar no va. **El nombre del lugar nunca dice el barrio** (dueño, 27/12/2026: «En el nombre del lugar no tiene que estar el barrio, porque si no el juego no tiene sentido»): nada de «Estación Retiro» ni «Bosques de Palermo»; el robot lo frena. Tampoco lo adelantan los textos de las redes. Tres barrios correctos distintos; la voz solo nombra el lugar («Primera: la Casa Rosada») y las opciones se leen en pantalla: si las dice todas, el video pasa los 45 s. El cierre (`fin.lineas`) lleva 2 líneas, no 3.
**El barrio que no te contaron (`"componente": "rincon"`, modelo `reserva-rincon-iglesia-rusa-san-telmo.json`, 21/12/2026):** un rincón que parece de otro lado, dentro de una manzana con cuatro calles. `"rincon": { "centro": [lat, lon] }` y en `corte.mapa.calles` las cuatro calles con su nombre de OpenStreetMap y su lado (n, e, s, o); el robot baja el mapa real y frena si no se cruzan o el lugar queda afuera. El año va con «DESDE»: usá uno sin discusión entre fuentes.
**Repasá las correcciones del dueño antes de dar una pieza por lista (dueño, 29/12/2026):** están numeradas en `docs/REDES_MOLDES.md`, y valen para todos los moldes.
**El nombre no contesta la pregunta, en ningún molde (dueño, 27/12 y 29/12/2026: «Si vos preguntás por el barrio y el nombre lleva el barrio, no hace sentido»):** nada de «¿La Basílica de San José de Flores está en Roma? No. Está en Flores». Si la pieza revela el barrio, elegí un lugar que no lleve ninguno de los 48 barrios en el nombre. El robot lo frena (`scripts/social/nombre-barrio.mjs`).
**Tres planes distintos, no tres veces lo mismo (dueño, 29/12/2026):** asado y pastas son un solo plan, comer: «si hacés 1, la 2 se invalida». Los tres se tienen que poder hacer el mismo día.
**Qué es y dónde queda (dueño, 29/12/2026):** si el nombre no dice qué es el lugar («La Ventana»), una frase cortita al principio lo aclara. En «A o B», cada lado lleva `"donde": "BARRIO · CALLE 123"`.
**La pregunta del rincón nombra el lugar (dueño, 27/12/2026: «¿Borges laburó acá?» no decía dónde):** nunca «acá» ni «esto». La pieza lleva `"nombre"` y ese nombre entero va dentro de la pregunta, en las tres versiones y en `corte.gancho.pregunta` (hasta 4 renglones): «¿La Casa Viacava está en Milán? No. Está en Almagro.». Después de la pregunta la voz contesta «Sí» o «No» y el sello copia esa palabra solo; `corte.gancho.tNo` apunta a ella. El robot frena si falta algo o si la placa y la voz no coinciden (también en «¿Mito o verdad?»).

## Los cuatro mundos (dueño, 28/12/2026)
«Hay láser, hay paintball, hay kartings… obviamente que son pagas, pero el objetivo es ser inspiradores». «Speakeasy, la noche de Buenos Aires». «Planes más innovadores… ferias con asado». La mitad de los turnos trae un mundo en `plan.md`; va en la cola como `"mundo"`.
- **De dónde sacar el tema:** `src/places/places.ts` por `kind`. `adrenalina`: Experiencia, Juegos, Deporte y aventura. `noche`: Música en vivo, Stand-up, Teatro, Milonga, Peña, Heladería o Pizzería que abre tarde (sin coctelerías, cervecerías ni boliches). `comer`: Parrilla, Bodegón, Pizzería, Restaurante, Feria y mercado. `distinto`: lo raro o lo nuevo (Teatro Ciego, vuelo en simulador) y eventos de la agenda (ferias de comida y fuegos, fiestas temáticas). Corré antes `sin-repetir.mjs <fecha>`.
- **Contá qué se vive, no la historia del lugar:** qué hacés al entrar, con quién ir, qué sentís, qué lo hace distinto. Ej.: «Entrás, se apaga la luz y cenás sin ver el plato». Nada de años, leyes ni arquitectos como eje. En `ciudad-numeros`, el número es de la experiencia (metros de pista, cantidad de salas), con fuente.
- **Se paga y se dice:** «con entrada paga» o «se reserva»; sin precios. Nunca lo presentes como gratis.
- **Fuente:** la web oficial del lugar vale como oficial. **Fotos:** las del lugar en su propia web van como `"prensa"`; el ambiente (fuego, luces, platos, escenario), de Pexels con «Fotos ilustrativas».
- **La noche:** es salir a escuchar, ver, bailar o comer. Nada de alcohol (regla de oro, arriba).

## Armá tu salida (`"componente": "salida"`, modelo `reserva-salida-villa-crespo.json`; conectado el 28/12/2026)
Una noche entera en un barrio: arranque, cena y cierre, a pie. El modelo es anterior a la regla de oro: copiá su estructura, no sus bares ni la palabra «previa» (el chip dice ARRANQUE). Va solo en turnos de noche y siempre con `"mundo": "noche"`.
- **Paradas:** `"salida": { "paradas": ["<id>", "<id>", "<id>"] }`, ids de `src/places/places.ts` con coordenadas, en el orden en que se camina y los
  tres del barrio de `corte.gancho.barrio`. Heladería, café o feria para arrancar, lugar para comer, y música en vivo, teatro, milonga o stand-up; tres tipos distintos.
  Ninguno en los últimos 30 días (`sin-repetir.mjs <fecha>`). El robot frena si uno queda en otro barrio, es un museo o no se llega a pie.
- **Mapa:** el robot dibuja las calles y el recorrido real, y pone los kilómetros y los minutos. La voz no los dice. Probalo antes con
  `node remotion/moldes/herramientas/mapa-salida.mjs <pieza>`: guarda el mapa en `auto/mapas/`; subilo con la pieza.
- **Cuándo:** los tres tienen que abrir la noche que decís («¿Viernes…?»), con fuente. Si no se confirma, el gancho no nombra el día.
  Un cierre con agenda (recital, big band) se cuenta como lo que suele haber, salvo que la fuente traiga la fecha.
- **Los tres guiones dicen las palabras que usan las marcas** (`@p2:cenar`, `@p3:bailá`): si un corte cambia una, el robot frena.
- **Cola:** `link` a `https://www.chehagamos.com/arma-tu-salida`, y una placa por parada: `{ "kind": "item", "lugar": "<id>", "title": "<nombre>" }`,
  para que ningún lugar se repita en el mes. Se paga y se dice en el texto, sin precios.

## Plan según el cielo (`"componente": "cielo"`, modelo `reserva-cielo-calor.json`; conectado el 28/12/2026)
Tres planes para el clima de ESE día. `plan.md` lo pide solo si el pronóstico es noticia (tormenta, 32 °C o más, 12 °C o menos) y dice cuál.
- **Pieza:** `"cielo": { "tipo": "lluvia|calor|frio", "planes": ["<id>", "<id>", "<id>"] }` con ids de `src/places/places.ts`, y `corte.clima` igual al
  tipo. `corte.pron` va vacío (`{}`): el robot pone el número real y su fuente. `"ejemplo"` es solo del modelo: en una pieza con fecha no va.
- **La voz no dice grados ni porcentaje** (el pronóstico se mueve). El gancho pregunta y contesta «¡Mejor!»: «¿Te derretís de calor? ¡Mejor!».
- **Los tres planes sirven para ese cielo y abren ese día**, con fuente. Lluvia: bajo techo (el robot frena los de aire libre). Calor: hielo, agua,
  helado, terraza al caer el sol. Frío: adentro y caliente. Cada uno abre con su verbo: PATINÁ, PEDÍ, SUBÍ.
- **Cola:** `"cielo": "<tipo>"`, el `"mundo"` del plan y una placa por plan con su `lugar`. Si el tiempo cambia, en el turno entra una reserva sola.
- Si el armado frena porque el pronóstico cambió, va otro molde con el porqué en `"cambioDePlan"`. Nunca es una reserva.

## La historia detrás (`"componente": "historia"`, modelo `reserva-historia-obelisco.json`; conectado el 28/12/2026)
Un lugar y el dato que nadie cuenta. Una por semana como mucho (el dueño pidió menos cultura) y nunca en un turno con mundo.
- **`"nombre"`** entero en la primera frase de las tres versiones. El gancho es la pregunta y `gancho.sello` es la respuesta que dice la voz.
- **`corte.tiempos`:** 3 o 4, en orden, el último siempre HOY (qué se puede hacer ahí). Tipos: `cuenta` (cuadritos que se encienden hasta `total`: días,
  años, salas; hasta 60), `archivo` (foto vieja enmarcada con `pie`: qué se ve y de qué año) y `foto` (entera). `dato` es el sello que cae con la voz.
- **Fotos:** las viejas, de Commons en dominio público, y `pie` con el año de la foto (no el del hecho que se cuenta, si es otro). Una foto que no es del
  lugar lleva `"ilustrativa": true`.
- **Fuente oficial**; personas con nombre y apellido. Mejor si termina en algo para hacer que en una fecha.
- **Cola:** una placa con el `lugar`; el molde ya cuenta solo para el tope de 2 historias por semana.

## Famoso por barrio (`"componente": "famoso"`; dueño, 29/12/2026)
Una por día. La arma sola `node scripts/social/famoso-del-dia.mjs <fecha>` con los datos del juego: no la escribas a mano.
El control de audio puede pedir revisar «barra juegos»: el transcriptor lo escribe como dirección web. No es un error; no cambies el cierre.

## Ajustes de la semana
Los reescribe la rutina de redes los lunes a las 06:00 a partir de `content/social/datos/LEARNINGS.md` (dueño,
19/12/2026). Aplicalos en cada pieza de la semana, sin romper nada de lo de arriba.
- Semana del 28/12/2026 (fuente: LEARNINGS «Semana contra semana» y «Reglas para el próximo guion»; muestras chicas: pistas, no leyes).
- Semana pasada: (1) gancho con número o lista: se cumple en parte, hoy es el tipo con mejor índice (29.9, n=28), así que se queda. (2) Principal de 40 a 45 s: no se pudo comprobar, LEARNINGS ya no separa ese tramo (25 a 40 s: 16.7, n=46); se deja como pista sin meta. (3) Gratis y bueno a las 08:00: sin dato propio todavía; el molde sigue entre los que mejor rinden (18 %), se queda y arranca la prueba «gratis-finde-con-eventos».
1. **Gancho con número o lista** («3 planes gratis…», «¿A o B?» con dos nombres): índice 29.9 (n=28) contra el promedio 14.3 de la cuenta. Meta: al menos 4 de cada 6 piezas del día abren con número o con duelo; el lunes 04/01 comparar contra 14.3.
2. **Alcance por pieza** (199 por pieza, antes 206; retención 17 %): cada pieza abre con una imagen y un cartel que se entiendan sin conocernos y el primer dato llega antes del segundo 5. Meta: alcance medio por pieza ≥ 210 y retención ≥ 18 % el 04/01.
3. **Turno de noche y barrios:** noche rinde 1.12 (n=41) y Barrios 1.52 (n=3). Meta: «barrio-que-no» al menos 3 veces en la semana, una de ellas a las 20:30 o 22:00, para pasar de n=3 a n=6.
