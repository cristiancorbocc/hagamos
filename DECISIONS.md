# DECISIONS — MVP local HAGAMOS (2026-11-10)

## Redes: nada de alcohol, regla de oro (02/01/2027)

- **Dueño:** «TikTok me está castigando porque estamos mostrando alcohol […] como regla de oro […] no utilices nada de alcohol ni a que haga referencia
  al alcohol en las publicaciones».
- **De dónde salía:** el plan del día lo pedía («speakeasies y bares escondidos, coctelerías, cervecerías», «catas») y nadie miraba el fondo de las fotos.
- **Regla:** en ninguna red, ni nombrado ni mostrado, tampoco «con medida». Coctelerías, cervecerías y boliches siguen en el sitio, no en redes.
- **Control** (`scripts/social/sin-alcohol.mjs`): frena textos, voz, chips, lugares y fotos marcadas al validar y al armar; si algo llega a la cola, en su
  turno sale una reserva. También rige para los pines. Lo que se ve al fondo de una foto lo decide quien la mira: desde el 4/1 la pieza lo declara.
- **2/1 y 3/1:** tres videos rehechos (Don Julio, La Estancia o Zum Edelweiss, Teatro Ciego) y dos cambiados por reservas (La Uat y Sky Bar Pulitzer).

## Redes: fotos miradas, bombo con medida y recursos que rotan (29/12/2026, dueño: «tienen que ser las mejores», «controlar el abuso»)

- **Pedido:** mejores fotos y con contexto (había salido un teatro en obra), menos «¡pam!» cuando aparece algo en pantalla, y rotar los recursos
  que llaman la atención.
- **Lo que se midió:** 187 de las 206 fotos de Commons usadas desde el 25/12 no las había mirado nadie. En 29 videos del 27 al 31/12 había 12,7 bombos
  por video, uno cada 3 s, y 21 arrancaban con uno; casi todo lo demás era el mismo barrido.
- **Fotos:** `scripts/social/fotos-criterio.mjs` frena lo que está en obra, cerrado o descartado (desde el 30/12) y, desde las piezas del 4/1, las de Commons
  que nadie miró y las estiradas a más del doble. Se miraron unas 550 del banco: 132 con ✓ y 95 descartadas (43 en obra o cerradas, 28 de un parque de San Pablo que se
  llama Buenos Aires y el resto, retratos u oscuras). Las de las reservas y piezas guardadas quedaron miradas en `content/social/banco/miradas.json`.
- **Sonido:** un solo lugar decide qué suena (`remotion/moldes/src/directorEfectos.ts`). Tres bombos como mucho por video y nunca dos a menos de 4 s.
  Lo demás usa nueve sonidos nuevos, propios y más suaves, que cambian de pieza en pieza; muchos carteles entran callados.
- **Imagen:** el golpe visual del medio del video era siempre el mismo destello blanco; ahora rota entre cinco. Cambia lo decidido el 13/12 (drop
  «con sacudón y destello»).
- **No cambia:** los videos ya armados quedan como están; rige para lo que se arme desde que esto se suma. La música y la voz, igual.
- **Publicado con su sí** (01/01/2027): «Las dos cosas», por estas reglas y por las seis portadas del domingo 3/1.

## Los robots pasan a un servidor propio (01/01/2027)

- **Dueño:** «Si, en dos tandas», «Avanza sin mi», «Redes pasalo al viernes 8. La web la mudamos el 15/01».
- **Regla:** un robot nunca corre en los dos lados. Al mudarse, su flujo de GitHub queda sin horario y exige tildar `a_mano`, así el reloj de Cloudflare
  lo pide y GitHub lo saltea. El parte lo sigue midiendo con el `cron` anotado en `scripts/lib/horarios.mjs`.
- **Se quedan en GitHub hasta otro OK:** videos, moldes, voces y la revisión del código. El detalle del plan es privado y no va a este repo.

## Redes: el título de la portada deja libre el ícono de video (01/01/2027)

- **Dueño:** «las portadas quedan no legibles por el logo de repro de video de la parte superior derecha […] consideres esto en las portadas de mañana en adelante».
- **Qué cambia:** el título termina en x=850 y el rincón del ícono queda liso. Corregidas las doce del 2/1 y 3/1: mismo dibujo y mismo texto, título
  hasta un 17 % más chico. Las del 1/1 quedan como salieron.
- **Contador de vistas** (dueño: «Sí, acomoda el nombre y la firma»): el lugar y la firma suben 36 px y el remate se achica un 22 % para hacerles lugar.
- **Control:** un test frena la caricatura que tenga algo debajo del ícono o del contador. Regla y medidas en `docs/REDES_PORTADAS.md`.

## Redes: las seis portadas del domingo 3/1 (01/01/2027, dueño: «Las dos cosas»)

- **Cada una sale del guion de su video:** 08:00 «¿Fuego o bodegón?» / «Pagás vos, elijo yo»; 12:30 «¿Domingo a oscuras?» / «Tranqui, no se cortó la luz»;
  15:30 «¿Salir y no gastar?» / «Tacaño, pero culto»; 18:30 «¿En qué barrio nació?» / «Mi tía jura que era su vecino»; 20:30 «¿Un trago en el piso 13?» /
  «Yo no creo, pero toco madera»; 22:00 «¿Esto es Corea?» / «Es Flores, pero no lo cuentes».
- **La Pagoda Dabotap** se dibujó mirando fotos de la réplica de Flores.

## Agenda: 8 planes y 8 fuentes más, con prioridad para los barrios sin planes (30/12/2026; dueño, 01/01/2027: «Publicar»)

- **Qué entra:** colonias gratis en los polideportivos Santojanni (Liniers) y Dorrego (Mataderos), el museo y estadio de Argentinos Juniors (Villa General Mitre), taller de pintura, dibujo en
  Recoleta, clase de prueba de cerámica en Caballito, tour en bici por el sur y noche de danza en Belgrano. El catálogo pasa a 278.
- **Horarios corregidos (12 fichas publicadas el mismo día y, al traer main el 01/01/2027, Peña Sin Cadenas en Hasta Trilce):** la lista «Próximas funciones» sale sola del texto del horario. Con «a las 14 y a las 18.30 h» mostraba solo la segunda hora, y en el
  Museo Xul Solar tomó el horario del museo en vez del de la visita. Se escribe «a las 14 y 18.30 h», una frase por día, y sin sumar el horario general del lugar.
- **Barrios:** Liniers y Villa General Mitre dejan de estar en cero. Siete siguen sin nada: Monte Castro, Parque Chas, Villa del Parque, Villa Lugano, Villa Pueyrredón, Villa Real y Villa
  Santa Rita. No se inventa ni se carga una feria de alimentos como si fuera una salida.
- **Próximo:** a mediados de enero, corsos del Carnaval 2027 y partidos de local con día y hora, que es lo que puede llenar esos barrios.

## La portada también en Facebook, y con reintento en YouTube (01/01/2027, dueño: «Si»)

- **Qué pasaba:** Facebook recibía solo el video y el texto. Se contaba con la portada como primer cuadro, pero los videos de molde no la llevan pegada. En YouTube, si la miniatura fallaba (22 veces; la última, Carlos Bianchi el 31/12), no se volvía a probar ni quedaba el motivo.
- **Qué cambia:** al final de cada corrida, `scripts/social/portadas-red.mjs` sube la portada que falta en las dos redes, hasta 4 veces en 72 h, y anota el resultado en `content/social/publicado/`. Nunca frena ni repite una publicación.
- **Reponer una a mano:** poner `"portada": false` en el registro de la pieza y subirlo a `main`.

## Mejora diaria (31/12/2026)

- **Bug:** `npm run check` fallaba por peso (JS inicial 150,1 kB, límite 150) por los datos diarios de interés en redes y vistas. Ahora el armado deja solo los posts y páginas de actividades que existen en la agenda (`datosPortada.ts`, `vite.config.ts`, con test): 148,9 kB. Margen 1,1 kB.
- **Revisión rotativa (lote de 10, del 03/12):** verificados con fuente de 2026 y fecha de hoy: Desarmadero, Isla Martín García, La Morena. Sin fuente 2026 (quedan como estaban, ver `content/learnings-log.md`): Hormiga Negra (Almagro: la búsqueda solo ubica Belgrano), Jazz Voyeur, Feria Plaza Francia, El Beso, Geppetto Bar, La Ópera, La Paila.
- **No se hizo hoy:** lugares/experiencias nuevos, fotos y guías del blog (el día se fue en el bug de peso y la verificación). Meta 10x sin avance hoy.
- **Prioridades del analista:** ninguna tomada hoy.
- **Propuestas nuevas:** #59 «Para el 1 de enero» en `/agenda/ano-nuevo`; #60 subir la ficha Open Park Land al podio; #61 «El plan de hoy» en imagen para WhatsApp.
- 👤 Para el dueño: elegir propuesta (Aprobado el #N).

## Agenda: 104 planes de las fuentes nuevas y 15 fuentes más (30/12/2026, dueño: «Sí, publicalos»)

- **Pedido (dueño, 30/12):** «buscar nuevas fuentes para seguir alimentando los planes en la guía».
- **Qué entra:** 104 planes que no estaban y 7 que la guía cortaba antes de tiempo, leídos en la página de la sala, el organizador o la boletería. 41 se pueden hacer entre el 31/12 y el 3/1 y 79 en algún momento de enero. Abren deporte
  (vóley en Ferro, River contra Inter Miami), chicos (La Galera), ferias barriales y visitas guiadas, los rubros más flojos.
- **Correcciones:** la Casa de Bluey sigue hasta el 24/01 y Blow Up Reloaded hasta el 31/01, según La Rural.
- **Segunda revisión antes de publicar:** los 41 del 31/12 al 3/1 se volvieron a leer en su página oficial el 30/12 a la tarde; coincidieron todos. Los que no aclaran si abren el 31 y el 1 no se muestran esos dos días.
- **Reglas usadas:** solo planes que empiezan hasta el 31/03/2027 (los de abril en adelante quedan anotados). Si la fuente no da la hora, el plan lo dice. Sin precios. «Gratis» solo si la
  fuente lo escribe.
- **Quedó afuera:** lo que no se pudo confirmar para enero (Club Gricel, El Emergente, Portal Rojo, tour de arte urbano, recorrido histórico de la ex ESMA) y los partidos de la Liga
  Profesional, que todavía no tienen día ni hora.
- **Fuentes:** 15 más y 9 en receso (246 a 270). Quedan unas 60 direcciones sin abrir, en `content/curaduria/radar-fuentes.md`.

## Fuentes de la agenda: de 156 a 246, y por qué el radar no sumaba (30/12/2026, dueño)

- **Dueño:** «me gustaría entender si nosotros tenemos todas las fuentes confiables habidas y por haber» y «tenemos que hacer un research al menos cada una
  semana sobre nuevas fuentes oficiales y lugares donde nosotros podamos sacar información con alta veracidad […] No puede ser que no tengamos todas las
  fuentes y solamente tengamos 156».
- **Respuesta:** no están todas, y no se puede probar que estén: no hay una lista oficial completa y mucho se anuncia solo en redes.
- **Qué entra:** 65 fuentes oficiales nuevas (la sala, el organizador, la boletería o el Estado), abiertas y con planes vigentes, y 37 en receso con el mes para volver. Otras 2,
  Andreani y Fantasy Skate, quedan como `bloquea`: su robots.txt prohíbe por nombre a ClaudeBot. De las 47 pendientes, 10 pasan a `ok` y 14 salen: medios, agregadores, repetidas y dominios que no existen. Quedan 246.
- **Qué no:** los planes de esas fuentes todavía no están cargados. Se vieron unos 170 que faltan, además de 109 puestos de ferias barriales.
- **Por qué el radar sumó 4 en 18 días:** iba al final de la corrida de las 01:00, que se corta por cupo, y esa rutina no tiene permiso para escribir el catálogo.
  Detalle y arreglo en `docs/PROTOCOLO_CURADURIA.md`, «Radar semanal de fuentes».
- **Búsqueda semanal desde el 04/01/2027:** los lunes a las 14:13, en una corrida aparte que lee el registro y deja un informe; no escribe en el repo. El robot de la noche no la repite.
- **Publicado con su sí** (30/12): «Sí, publicalas».
- **Firecrawl y Meta (dueño, 30/12):** «me gustaría que Firecrawl sirva para la web solamente. Si podemos hacerlo con Meta, hagámoslo con Meta», con «cuidado de no usar la
  API muchas veces». Esta búsqueda no usó ninguno de los dos y las cuentas de Instagram por noche no cambian.
- **Registro:** `content/curaduria/radar-fuentes.md` (sumadas, en receso, descartadas y sin comprobar) y `radar-busquedas.md` (621 búsquedas hechas).

## Redes: la portada sale de su video, y más tiempo para adivinar (01/01/2027)

- **Dueño:** «tenés que armar las portadas acorde a los videos». La primera tanda del 2/1 eran chistes sueltos y no se entendía el plan.
- **Regla:** se lee el guion primero. El título es el gancho del video, el dibujo muestra lo que el video muestra y el chiste queda en el remate.
  Los edificios se dibujan mirando fotos reales. Las seis del 2/1, aprobadas: «Ok todos».
- **Famoso por barrio:** «para adivinar da un poco más de tiempo». El reloj del video pasa de 1,8 a 3 segundos reales (`PENSAR`, en
  `famoso-del-dia.mjs`) y hay 1,1 entre pista y pista. En los duelos la voz dice solo quién ganó, para no pasar los 45 segundos.

## Redes: portadas con caricaturas propias desde el 01/01/2027 (29 y 30/12/2026; estilo y seis primeras aprobadas)

- **Dueño:** «hay que desarrollar algo medio caricaturesco, por lo menos para las portadas […] No una templetización como veo en todos lados»;
  «llévalo más a lo porteño»; «Primero lo apruebo yo y después la idea es comenzar con una nueva gráfica de portadas a partir del 1 de enero».
- **Estilo aprobado (tercera versión), con una regla de tono:** «Me gusta esto satírico, irónico […] que no quede rastros de inocencia, sino
  sátira, obviamente comedia […] ironía».
- **Qué es:** humor gráfico porteño. Cada portada es un chiste del lugar, con personajes de manos y nariz enormes, tinta de pincel y remate en una
  franja con guarda fileteada. Reglas en `docs/REDES_PORTADAS.md`. Albus no va: su manual no permite otro estilo de dibujo.
- **La grilla (dueño):** «necesito que tengan correlación […] que se vea lindo el feed, no como portadas aisladas». Paleta cerrada de seis fondos,
  franja siempre a la misma altura y regla de vecinas que mira las últimas publicadas (`feed-armonia.mjs`, control en su test).
- **Descartado el mismo día:** mezclar fotos con dibujos y la ilustración plana y geométrica.
- **Seis portadas del 01/01, aprobadas el 30/12:** «Sí, las dos». En la de la mezquita la broma es con el turista, nunca con la religión.
- **El robot no las pisa:** ni al armar la pieza (vacía la carpeta y las repone) ni al cuidar la grilla. El video no se rearma: la portada va aparte.
- **Regla:** ninguna portada nueva se publica sin que el dueño la apruebe. Sin dibujo aprobado, el robot hace la de siempre.

## Mejora diaria (30/12/2026)

- **Revisión rotativa:** 10 lugares del lote con `verified` 30/12 (Café Berlin, Untertürkheim, Chascomús, Gricel, Sunderland, Villa Malcolm, Fortabat, Crobar, Crystal Bar, Cuervo Café). Sunderland: fuentes discrepan 3151/3161, se dejó 3161 (ver learnings-log). Crobar y Crystal Bar: web oficial sin dirección o bloqueada; confirmado por búsqueda.
- **Lugares nuevos:** 10 (Lula, Pantón, Carmen, Abreboca, Silvino, Kamay Casa Gardel, Boulder Parque Chas, El Antojo, Bodegón Sahores, Doña Cocina), barrios Villa Ortúzar, Villa Urquiza, Boedo, Chacarita, Balvanera, Villa del Parque, Almagro. Total 871. Sin foto real (placa/referencia). Coordenadas de Silvino, Kamay y Carmen aproximadas: revisar. Meta 10x: 871 de 750 de base contada en lugares; sigue la cuenta de experiencias.
- **Blog:** guía nueva `escape-rooms-en-buenos-aires` (6 salas, fuentes secundarias porque los sitios oficiales no abrían).
- **Prioridades del analista:** tarea fija 7 (entretenimiento pago) atendida con la guía de escape rooms.
- **Propuestas aprobadas:** ninguna; no hubo mejora de UX extra hoy.
- **Propuestas nuevas:** #56 "Después de medianoche" en fin de año, #57 piletas con respuesta directa y FAQ, #58 plan de Reyes por WhatsApp.
- 👤 Para el dueño: elegir propuesta (Aprobado el #N).

## Reporte de Boardbuster: el gráfico semanal es una línea desde que salió la tarjeta (29/12/2026, dueño)

- **Dueño:** «Me gustaría que el gráfico semanal sea una timeline. El resto ok» y, al ver la primera versión (puntos sobre una raya): «debería ser
  literalmente una línea semana a semana y que no arranque desde hoy, que arranque desde el primer momento».
- **Cómo queda:** una línea que sube y baja, con el número de cada semana, desde el 16/12 hasta la última semana cerrada. Sin semanas futuras.
- **Del 16 al 20/12 no hay vistas medidas:** la medición de la tarjeta en pantalla se sumó al sitio el 20/12 a la tarde, y Analytics no tiene ninguna antes
  del 22/12. Esa semana lleva una marca sobre el eje, «Salió tu tarjeta, sin medir», y la línea
  empieza en la primera semana medida: unirlas diría que subió de cero a 4. Tampoco van las visitas a páginas de los primeros reportes.
- **Mail y PDF:** Gmail no admite SVG, así que en el mail la línea se arma con una tabla y bordes. El control revisa los números de las dos versiones.
  El PDF se achica lo justo para entrar en una hoja.
- **Sin mail aclaratorio:** el dueño prefiere mandar el reporte corregido el lunes 04/01, sin un mail aparte.

## Cuatro planes con foto que muestra el plan (29/12/2026, dueño: «Cambiarlas»)

- **Qué pasaba:** cuatro elegidos del finde y de Reyes tenían su foto bien puesta según las reglas, pero no contaba el plan: El Zanjón, una calle
  cualquiera; PatinDay, una pista de atletismo; Blow Up, La Rural vacía; los buzones de Reyes, unos títeres.
- **Fotos del lugar:** El Zanjón, sus galerías de ladrillo (banco `sala-el-zanjon`); los buzones, la foto de la ficha de El Viejo Buzón, con el buzón rojo.
- **Fotos de la actividad, con aviso «Foto ilustrativa»:** PatinDay, un encuentro nocturno de rollers en un puerto (`plan-rollers`); Blow Up, una pileta de
  pelotas con esferas y luces (`plan-inflables`). Son de Commons y no de esos eventos.
- **Regla nueva:** si un plan se entiende por lo que se hace y no por la sala, su foto va en `PLAN_POOLS` (`src/photos/eventPhoto.ts`), antes que la de la sala.

## Redes: las fotos del miércoles 30/12 se cambian antes de salir (29/12/2026, dueño: «doble chequea las fotos… tienen que ser las mejores»)

- **Qué vio el dueño:** el video del 28/12 a las 12:30 (tres planes gratis) mostró la sala Casacuberta del Teatro San Martín en obra:
  butacas envueltas y obreros con casco. La foto es de Commons, del ministerio de obras de la Ciudad, y ni el nombre ni la ficha lo decían.
  El robot controla licencia, autor y tamaño; nadie miró la imagen.
- **Teatro Liceo (30/12, 22:00):** salen la foto con la cartelera en blanco y las persianas bajas y la de la cartelera tapada; entran dos con
  el teatro abierto y en cartel (Everton Zanella Alvarenga, CC BY-SA 2.0; Musicajamasoida, CC BY-SA 3.0). Las fechas ya no van sobre fondo liso.
- **Parque Carlos Thays (30/12, 18:30):** la foto principal medía 490×367 y se estiraba casi cuatro veces. Ahora abre con los autitos del
  Italpark, y cuando la voz habla de esculturas se ve una escultura (antes, una palmera). La voz ya no nombra a Minujín, Botero y
  Basterretxea, porque no hay fotos libres de esas obras; los nombres siguen en el texto.
- **Teatro Regio o Avenida (30/12, 15:30):** abre con las dos cúpulas; sale la entrada del Avenida con la persiana baja.

## Redes: siguen las 6 por día en enero; 4 desde el 01/02/2027 (29/12/2026, dueño)

- **Dueño:** «en enero ibamos a empezar por 4 publicaciones por día en redes sociales pero vamos a mantener las 6 hasta febrero». Reemplaza la baja
  a 4 prevista para el 01/01/2027 (decisión del 13/12).
- **Cómo queda:** hasta el 31/01/2027 inclusive, 08:00, 12:30, 15:30, 18:30, 20:30 y 22:00; desde el 01/02/2027, 08:00, 15:30, 18:30 y 22:00.
- **Dónde:** una fecha en `CADENCIA` (`scripts/social/validate.mjs`); de ahí la toman el plan, la cobertura, las reservas y el parte. El reloj de
  Cloudflare y `redes.yml` no cambian: ya disparan en todos los horarios.
- **Textos:** agentes, skills y documentos decían cuatro fechas distintas (14/12, 01/01, 29/01 y 30/01). Ahora todos dicen lo mismo.
- **El plan del 1/1** estaba armado con 4 turnos y ya tenía una pieza escrita (Famoso por barrio, 15:30), así que no se rehace solo: se le sumaron
  las 12:30 y las 20:30 y lo demás quedó igual. Desde el 2/1 sale con 6 de entrada.
- **Famoso por barrio** sigue siendo una por día, dentro de los turnos: en enero rota entre 12:30, 15:30, 18:30 y 20:30; desde febrero, 15:30 y 18:30.
- **Falta:** pegar en la rutina del reel de las 12:30 y 20:30 el texto corregido de `docs/RUTINAS_NUBE.md` (hoy, si falta la pieza, se calla).
- **Publicado** el 29/12 con el sí del dueño: «Publicalo» (PR 107).

## Cambio de horarios del 31/12 y el 1/1 en redes (dueño, 29/12/2026)

«Hacé el cambio.» La Ventana sale el jueves a las 15:30, para que se pueda reservar antes de su cena de las 20:00; Famoso por barrio,
el jueves a las 20:30, con la familia reunida; y «A o B», el viernes 1 a las 15:30, un día antes de la función del sábado en Bar Mágico.
Los videos ya armados se movieron tal cual; solo se arma La Ventana.

## Toda corrección de un video queda escrita y vale para todos los moldes (dueño, 29/12/2026)

«Documenta siempre todas las correciones que te hago para que no se vuelvan a repetir.» El error del nombre que contesta la
pregunta ya se había corregido el 27/12, pero el freno quedó solo en «¿De qué barrio es?» y volvió con la Basílica de San José de
Flores. Desde hoy cada corrección se escribe el mismo día en `docs/REDES_MOLDES.md` y en el brief de los moldes, rige para todos, y
si se puede medir lleva un control que frena la pieza. Las cinco de hoy son las reglas 18 a 22.

## La foto de la guía de bowling (29/12/2026)

- **Qué pasó:** la guía nueva de bowling entró a main con la foto de la ficha de Jobs Núñez y sin pasar por el banco de fotos. Los tests la frenaron y, con
  ella, toda la subida del sitio desde las 12:37.
- **Arreglo (dueño: «Sí […] tienen que ser las mejores»):** foto propia, `BowlingAlleys.jpg` de Commons (CC BY-SA 4.0), con las pistas y los pinos a la vista. Banco
  `blog-bowling-en-buenos-aires` en `scripts/photo-pool.json`. La nube no llega a Commons: se bajó con una corrida temporal de Actions, ya borrada.
- **De paso:** serigrafía, serigrafista, figurines y bioparque (en inglés, como nombre del lugar) están bien escritas y van al diccionario.
- **Para la rutina de contenido:** antes de sumar una guía, correr `npm run check`; su foto entra por `photo-pool.json`, nunca copiada de una ficha.

## Reyes: la página del 6 de enero también nombra las vísperas (29/12/2026)

- **Pedido:** de las prioridades de la semana, el dueño dijo «Armalos» a los elegidos del finde y los planes de Reyes.
- **Qué pasaba:** `/agenda/dia-de-reyes` muestra solo el 6/1, y lo propio de Reyes en la Ciudad es antes: los buzones rojos y la noche del martes 5.
- **Decisión:** dos planes nuevos en la agenda, y el texto, la descripción y dos preguntas de esa página los nombran hasta el 5/1 (`src/events/reyes.ts`).
  Va por fecha: en 2028 no aparece nada hasta releer las fuentes. No se tocan los accesos de fin de año, que son de otra página.
- **Lo que la fuente no dice, se dice:** la Ciudad no publicó hasta qué día se reciben las cartas ni si es gratis; la ficha lo aclara y no pone «gratis».

## Famoso por barrio sale de Beta, pide opinión y tiene una pieza por día en redes (dueño, 29/12/2026)

- **Pedido:** «Saca a "Famosos por Barrio" de Beta, y habla con el robot de contenido para que meta 1 vez por día contenido… que diga que el juego
  es totalmente gratuito para jugar en familia y con amigos… Suma un botón de feedback… que la placa final sea chehagamos.com/juegos».
- **Sitio:** la tarjeta dice «Gratis» en vez de «Beta». «Contanos cómo mejorarlo» está en el inicio y al terminar: nota de 1 a 5 y comentario
  opcional, sin pedir datos. Usa el mismo camino que «¿Valió la pena?» (evento `opinion_1` a `opinion_5` y mail).
- **Redes, desde el 31/12:** una por día dentro de los turnos del día, sin sumar uno; rota entre los del medio. El video de muestra gustó («Perfecto el
  contenido») y el dueño lo adelantó al 31/12, con la familia reunida: reemplaza a «¿Empanadas o magia?», que se pasaba de largo. La arma un comando con los datos ya verificados del juego, así no puede inventar.
- **Sin fotos de los famosos:** se usan las tarjetas del juego, el mapa real y una captura (regla: nada con personas reconocibles).

## Páginas duplicadas en Google: las tres eran planes que pasaron o cambiaron de dirección (29/12/2026)

- **Aviso:** Search Console dio por fallida (26/12) la corrección pedida el 11/12. Leída la lista por dentro: son **3 páginas**, todas de la agenda. El
  arreglo del 11/12 (PR 11) era de otros planes; de estas, una ya estaba y dos se sumaron alrededor del 21/12.
- **Cuáles:** `cur-candlelight-clasicos-rock-aca` y `cur-buenos-aires-cumbia-club-ciudad-2026` (terminaron el 19/12; Google las leyó el 20/12 y prefirió
  `/agenda/este-finde`) y `tba-18o2ukk` (Bosques Umbral; leída el 2/12, prefirió su otra dirección, `tba-nkl4vy`; hoy daba 404). Google no dice por qué elige.
- **Arreglo de las tres:** Candlelight va a la próxima fecha del mismo concierto (`teatrina-6x3uho`), Bosques Umbral a su ficha vigente y Buenos Aires Cumbia,
  que no tiene otra fecha, a «Este finde», lo mismo que eligió Google.
- **Lo que apareció al buscar la causa:** desde el 23/12 un plan que falta unos días y vuelve salía con otra dirección (la del título), y la que Google
  conocía iba a «Este finde». Eran 26 planes vigentes. Ahora la vieja va a la ficha de hoy (`direccionDeHoy`) y el que vuelve recupera la última que
  tuvo (`conIdsLegibles` mira `retiradas.json`).
- **Resguardo:** la lista de redirecciones incluía páginas de fecha vigentes (`fin-de-ano`, `ano-nuevo`, `enero-2027`). No redirigían, pero con una copia
  guardada de Cloudflare (regla del 28/12) podían ir a «Este finde». El build saca de la lista todo lo que tiene página.
- **Después de publicar (dueño):** Search Console → Indexación → Páginas → «Duplicada: Google ha elegido…» → «Validar corrección».

## El curador no se corta porque fallen las primeras páginas (29/12/2026)

- **Qué pasó:** el 25, 27, 28 y 29/12 el curador de la 01:00 terminó con 0 planes nuevos y anotó «corrida corta». La del 29/12, leída paso por paso:
  7 minutos y 8 páginas, sin `npm ci` ni el lector propio. Dos direcciones no están en el catálogo y no existen o no responden (`cck.gob.ar`,
  `bsas.gob.ar`), dos sitios rechazan robots (Palacio Libertad, Niceto) y cuatro abrieron. No era la red: el entorno la tiene completa desde el 06/12.
- **Tres causas:** (1) el lector gratis pide la versión exacta de Chromium de Playwright y la nube trae una más vieja: no arrancaba nunca; (2) el aviso de
  WebFetch y el texto de la rutina empujan a cortar cuando un dominio no resuelve; (3) el barrido dependía de que el agente fuera página por página.
- **Decisión:** el lector usa el Chromium que ya esté instalado. El barrido es un comando, `scripts/barrido-curador.mjs`: unas 50 fuentes, gratis primero, hasta 10
  lecturas de Firecrawl y solo para páginas vacías. Un sitio que rechaza robots se anota y se deja. «El entorno está cerrado» vale solo si no abre ninguna.
- **Prueba sin publicar (29/12, en GitHub, sin créditos y con otra versión de Chromium):** abrieron 37 de 49 fuentes en 47 segundos; 5 rechazan robots y 7 vinieron vacías.
  Quality Gate en seco: 275 publicadas, 0 descartadas. En la nube del curador se comprueba con la corrida del 30/12.
- **Control:** queda en `content/curaduria/barrido.json`; el parte del orquestador pasa a amarillo si un día falta o si abre menos de la mitad.
- **Publicado:** a main el 29/12 con el sí del dueño: «Sí, sumalos» (PR 101).
- **Año Nuevo:** 15 planes para el 1, 2 y 3/1, cada uno con su página oficial abierta el 29/12. El 1/1 solo cuentan los que lo dicen por escrito (seis
  caminatas en inglés). Afuera: diez fiestas que solo estaban en Passline (regla del 08/12) y lo que cierra según el cronograma de la Ciudad.

## Mejora diaria (29/12/2026)

- **Revisión rotativa (10 ítems):** 7 guías y 3 lugares con fecha de hoy. "De noche" y "December" perdieron lo vencido (Milonga de campeones, Fuerza Bruta, Die Walküre, telescopio del Planetario); "Rain": túneles de la Manzana de las Luces cerrados por restauración; Bebop Club corregido ("casi todos los días"). Sin poder verificar (bloqueos): Parque Norte, Bomba de Tiempo, Microteatro, Teatro Ciego, Palacio Libertad, Palacio Barolo, Bellas Artes (quedaron como estaban; ver `learnings-log.md`).
- **Lugares:** 5 sumados (Café Olimpo, Bar del Glorias, El Coleccionista, Bar Bidou, Petit Colón; Monte Castro, Mataderos, Caballito, San Nicolás). Total 862. No se llegó a 10-15 ni hubo experiencias: las APIs de Commons y Nominatim limitaron pedidos. 1 foto propia (Commons CC BY-SA), 4 con referencia de su rubro. Avance a 10x: 862 de 750 lugares de la meta base, ritmo corto hoy.
- **Prioridades del analista y blog:** no se tomaron hoy (la sesión se fue en revisión y lugares). Pendiente: una guía de entretenimiento pago/noche.
- **Motor de crecimiento:** sin propuestas aprobadas; no se hizo mejora de UX. Propuestas nuevas: #53 "Mañana llueve" en `/agenda/hoy`, #54 ficha de `open-park-land` con respuesta directa y FAQ, #55 plan de Año Nuevo compartible por WhatsApp.
- 👤 Para el dueño: elegir propuesta (Aprobado el #N).

## Un lugar, una ficha: El Gato Negro y Osaka (29/12/2026)
- **El Gato Negro:** `don-victoriano` y `el-gato-negro` eran el mismo local (Corrientes 1669). Turismo de la Ciudad lo llama «El Gato Negro (Don Victoriano)» y el catálogo de Bares Notables 2026 (Resolución 1225/2026) lista «El Gato Negro»: queda ese nombre. Conserva la foto, el sello y los datos de las dos; los buscadores y links viejos van con 301.
- **Criterio nuevo:** cuando dos fichas de lugar son el mismo local, se unen en la del nombre oficial y la vieja entra en `LUGARES_UNIDOS` (`functions/_middleware.ts`). Antes de sumar un lugar, buscar también por dirección.
- **Osaka:** sigue abierto en Concepción Arenal 2913. Leído el 29/12 en la página oficial de reservas (mesas para «Concepción» desde hoy), en la Guía Michelin (misma dirección) y en opiniones de noviembre y diciembre de 2026. La portada de Buenos Aires de su web solo da la dirección de Puerto Madero, que es otro local: de ahí la duda. Fuente de la ficha: la página oficial.
- **Publicado:** a main el 29/12 con el sí del dueño: «Publicar» (PR 104).

## Civitatis prendido y clics medidos por partner (28/12/2026)

- Dueño: «Me gustaría que midamos el clic en cada uno de los partners». Cada clic es `affiliate_click` en GA4 con el partner (`content_type`) y la
  ubicación (`item_id`); sale en el reporte diario, también cuando da cero. A Civitatis la misma ubicación le llega como campaña (`cmp`).
- Civitatis va en español (fichas, escapadas y `/de-visita`) y GetYourGuide sigue en inglés: no compiten en la misma página.
- Analytics cuenta clics; las reservas y la comisión se ven solo en el panel de cada partner.
- Dueño, 28/12: «La semana que viene podemos sumar los otros partners sugeridos» (Viator, Booking.com y Mercado Libre). Las altas las hace el dueño.

## La mitad del contenido nuevo es entretenimiento, aunque se pague (28/12/2026)

- Dueño: «últimamente todo lo que es el contenido está virando mucho a lo gratis y lo cultural… hay láser, hay paintball, hay kartings…
  Speakeasy, la noche de Buenos Aires… ferias con asado… nuestra propuesta de valor debe ser un poquito más total». Lo programado no se toca.
- Causa: el plan diario elegía el molde y no el tema. Ahora 2 de 4 turnos (3 de 6) llevan un mundo que rota: adrenalina, noche, comer,
  distinto. El control frena si la pieza habla de un museo. Lo gratis y lo cultural sigue en la otra mitad. También en guías y en el curador.
- Se mide: el análisis de los lunes compara cada mundo contra lo libre; la proporción se revisa con 12 piezas medidas de entretenimiento.
- **«Armá tu salida» al robot** (dueño: «Dale, conectalo… para los turnos de noche»): tres paradas a pie en un barrio, con mapa y recorrido reales. Desde el
  02/01/2027 (lo ya planeado no cambia; el 31/12 y el 1/1 muchos lugares cierran), después de las 20:00 y con 3 días entre una y otra: usa tres lugares
  por video y ninguno se repite en 30 días. Tiene el turno asegurado cuando le toca: compitiendo por rendimiento no salía hasta el 09/01.
- **Los otros dos moldes también** (dueño: «Dale, conectá también los dos moldes que faltan»). «Plan según el cielo»: a la mañana y solo con tormenta, 32 °C o
  más, o 12 °C o menos; el número lo pone el robot y, si el tiempo cambia antes del turno, entra una reserva. «La historia detrás»: el tope del dueño
  es 2 por semana, va 1 porque el mismo día pidió menos cultura; no entra en la mitad de entretenimiento. Desde el 02/01/2027.

## @chehagamos.ba lee las 91 cuentas de planes; se sube a mano (28/12/2026)

- Dueño: «quiero seguir haciendo la auditoría sobre esas 91 cuentas para ver e inspirarme en nuevos planes […] no vamos a subir absolutamente
  nada vía API». Y después: «sí quiero la API para bajar información y que vos hagas un reporte interno […] Lo único que no quiero es subir
  contenido». Los números de sus reels se leen una vez por semana, los lunes, y entran al análisis («no hace falta todos los días. Tampoco me gusta
  llamar la atención de Meta»); las 91 cuentas, 13 por noche: cada una, una vez por semana. Reemplaza lo del 24/12 en un solo punto: la cuenta nueva sí se conecta, pero solo para leer.
- Riesgo avisado: según soporte de Meta, @chehagamos cayó por usar la API siendo nueva. Por eso lee una cuenta cada 2 segundos y, con tres
  rechazos seguidos, corta. El parte avisa si no leyó.

## Lo prometido al dueño sale, llega y se controla (28/12/2026; auditoría de procesos)

- **Análisis de contenido, todos los lunes** (dueño): la semana pasada y toda la historia, «para comenzar a evaluar y armar diferentes tipos de
  pruebas a lo largo de la semana». Cada red se compara contra su propia mediana. Dos pruebas abiertas como mucho; las completa el robot.
- **Links de la guía** (dueño): van a páginas informativas, nunca a una pasarela de pago. Para un acuerdo comercial, programa de afiliados o
  publicidad con el media kit. Esas consultas las contesta la tarea de las 09:00 (modelo D); precios y negociación, solo el dueño.
- **Todo mail de una persona se contesta o se le avisa al dueño.** Ninguno queda solo anotado.
- **Los reportes los pide el turno de redes de las 08:00**, no el programado de GitHub, que queda de respaldo.


## Pasaporte por barrios: definiciones del juego (desde el 27/12/2026; en Beta desde esa noche)

- **Pasaporche va a ser un proyecto aparte** (dueño, 30/12: «separar absolutamente todo en otro lugar»): código, servidor, cuentas y mail propios, y después Android y iPhone.
  Hagamos queda como está y los dos se siguen mandando gente con links. Queda preparado; no se separa hasta que el dueño lo pida.
- **Pasaporche: registrarse es obligatorio** (dueño, 30/12: «No, no. Es obligatorio registrarse»). Compartir usa la sesión que la persona ya tiene.
- **Pasaporche, todo logro se comparte** (dueño, 30/12: «todo lo que el usuario gana tiene que ser viralizado… que abra la aplicación que ya tiene logueada»):
  Instagram y WhatsApp en cada hito, sin cuenta, y rachas desde 3 días seguidos.
- **Pasaporche, el check-in primero** (dueño, 30/12: «Avanza con todo. Sólo que cuando obtenés el sello da la posibilidad de compartir… La idea es hacer
  check-in para generar la sesión»): check-in apenas se abre, sella de una, contesta sobre el lugar elegido, «¿Qué tengo cerca?» con mapa, festejo con
  compartir a la vista, aviso de sellos sin cuenta y aviso en el navegador de Instagram.
- **Pasaporche, check-in en la calle** (dueño, 29/12, sobre el video: «Hacé las dos»): sin permiso de ubicación se explican los pasos para iPhone y
  Android; «Te queda cerca» se dice solo hasta 1 km.
- **Pasaporche, librito y menos vueltas** (dueño, 29/12, sobre el video): «no quiero ver más la palabra pasaporte, tiene que ser pasaporche»; los colores del sello
  «hay que explicarlo después»; «hacés 1, 2 y 3, estás participando»; lo que no se guarda «va en términos y condiciones»; nada de pestañas («un coso de
  Excel»): «cada hoja debería moverse como si fuera un librito». Hecho el mismo día. Reemplaza a «pasaporte porteño».
- **Feedback del onboarding** (dueño, 29/12): «no hablemos de firma, hablemos de registro»; «pasaporte porteño»; Google solamente y después Facebook, «no vamos a
  agregar mails con contraseña»; avisos cortos; la hoja se mueve al abrir y los datos tienen «forma de hoja»; el pasaporte se puede editar; se empieza por cualquier barrio y
  se hacen varias licencias a la vez; los 10 primeros lugares, gratis y no comerciales, porque «la idea futura» es vender sellos a los comercios.
- **Para retomar el proyecto, empezar por `docs/PASAPORCHE.md`** (dueño, 28/12). Acá quedan las decisiones con sus palabras.
- **Tres barrios y avatar** (dueño, 29/12: «Cambia el concepto de foto por avatar porque sino parece que le exigimos al usuario una foto de él», «sumar 10 lugares
  para Recoleta y 10 lugares para San Telmo»): hecho el mismo día. Una licencia por barrio, un solo check-in para los tres y una sola base de sellos.
- **Onboarding rehecho** (dueño, 28/12: «La UX es muy floja», «tiene que ser básicamente un símil al pasaporte», «completas de una manera gaming el registro»; hecho
  el 29/12): registrarse es sacar el pasaporte (foto, usuario y firma); adentro hay una hoja por barrio, sin listado aparte; al sellar se felicita y se dice
  cuánto falta; cada lugar dice dónde queda y enlaza a su ficha. Pidió dos barrios más, turísticos; propuestos Recoleta y San Telmo. Los demás usos, de a uno.

- **Nombre:** elegido por el dueño; se anota acá cuando se haga público.
- **Objetivo** (dueño): interacción y que la gente vuelva. Para quienes viven en Buenos Aires y alrededores o vienen seguido; no para turistas.
- **Check-in:** lo valida la ubicación. La foto es opcional y se filtra después. Un punto por lugar, sin repetir.
- **Un pasaporte por barrio, con letra y vencimiento** (dueño): los 10 lugares más emblemáticos dan el A, por 90 días. Desde el día 91 se
  suman 5 lugares y al completarlos se consigue el B (15 lugares), por 120 días. Después, una letra más y 30 días más cada vez. Es individual.
- **Cuenta:** solo para jugar, con Google, desde los 18 años y declarándolo. La guía sigue abierta. Los demás ven solo el nombre de usuario.
- **Un solo pasaporte por persona, con un logro por barrio** (dueño): el logro es el que lleva letra y vigencia. No se puede llamar «visa»: Visa
  tiene la palabra registrada en juegos, web y publicidad (INPI, 27/12). «Residencia» descartado por el dueño
  (todos residimos acá). Elegido por el dueño: «Licencia [barrio]» (ej. «Licencia Palermo»),
  con clase A, B, C. La foto es un animal porteño con accesorios, sin género; nunca la cara de la persona. Se elige entre
  carpincho, paloma, cotorra, perro, tortuga y Albus, y se cambia cuando se quiera (dueño). Los sellos parecen de tinta (dueño).
- **Estilo** (dueño): el logro, caricatura inspirada en la visa estadounidense; los sellos, en los de Airbnb; el pasaporte, en el argentino.
  Solo inspirados, nada igual: sin escudos ni símbolos oficiales.
- **Sellos en vez de puntos** (dueño): check-in = sello plateado; con dos fotos o más, dorado. Todos dorados = logro dorado; si no, plateado.
- **Prueba en la calle** (dueño, 27/12: «Las pantallas están ok», «mantenerlo todavía como página oculta»): `/juegos/pasaporche`, sin links, noindex y sin cuentas; la
  usan el dueño y 2 o 3 amigos del 31/12 al 03/01. Todo queda en el celular. En /juegos se anuncia «Próximamente» y Boardbuster pasa a un casillero.
  Los 50 metros se miden desde el borde del lugar (contorno de OpenStreetMap), no desde el centro. Con 10 sellos aparece la página 2 tapada con su
  fecha; el día 91 se abren Museo Sívori, Hipódromo, Plaza Italia, Pasaje Santa Rosa y C3 (Centro Cultural de la Ciencia) (propuesta de Claude). Los 10 no se pierden.
- **Beta** (dueño, 27/12 a la noche: «Lanzalo en Beta para que pueda probarlo»): tarjeta con link en /juegos, sin comunicación y todavía noindex. Los atajos de
  prueba solo se ven con `?prueba=1`.
- **Entrada con Google y base en Cloudflare** (dueño, 27/12: «Avanzá con la entrada con Google y Cloudflare»): programa `infra/pasaporche`, sin
  punto exacto guardado (desde el 28/12 sí se guarda el mail). Hasta que la abogada apruebe los términos, solo se ve con `?prueba=1` y hay un tope de 10 cuentas.
  Cloudflare no ofrece Argentina: se elige la Unión Europea, que la norma argentina reconoce con protección adecuada (el dueño preguntó por qué, 27/12).
- **Gasto topeado** (dueño, 28/12: «vamos a topear el gasto a $5 dólares por mes por ahora»): Cloudflare no tiene un tope único para toda la
  cuenta, así que los mails se frenan en el programa (90 por día, dentro de los 3.000 incluidos) y las fotos de 10 cuentas no llegan a 1 GB.
- **El juego trata del juego** (dueño, 28/12: «No mezclar con la agenda»): nada de planes dentro del Pasaporche. A lo sumo un botón, «Ver planes
  cerca, en el mapa», que lleva a `/mapa#cerca`.
- **Para qué existe el Pasaporche** (dueño, 28/12): 1) que la gente **vuelva** y sume sesiones, que es lo que permite vender publicidad; 2) tener
  **fotos propias** para las guías, porque las gratuitas no alcanzan; 3) darle a la persona un **recuerdo** de la ciudad. Compartir es clave. Cada
  cambio se mide contra eso: GA cuenta check-ins, fotos y compartidos (`juego` y `share`, `pasaporche`), nunca el lugar ni la persona. El recuerdo se cambia cuando quiera.
- **Qué fotos se guardan** (dueño, 28/12): con 2 fotos el sello es dorado. Una queda de recuerdo en el pasaporte, en tamaño chico; las demás se
  revisan **una vez por semana** (que muestren el lugar y no sean spam) y se borran, o pasan a la guía si son muy buenas: con 20 o 30 por lugar
  alcanza. La finalidad es **compartir**: historias, reels y mensajes de Instagram, Facebook, TikTok y WhatsApp; la imagen se arma en el celular.
- **Pensado para crecer:** reglas (`motor.ts`), lugares y guardado separados de las pantallas (`src/juegos/pasaporche/`), para usarlas en el servidor o en otra versión.
- **Dónde viven los datos: Cloudflare** (dueño, 28/12: «Vamos a avanzar con Cloudflare»; el mismo día evaluó Hostinger y lo descartó por costo al crecer).
  Empieza gratis; US$5 por mes al sumar mail y contraseña. Pasar de gratis a pago no muda la base. Hostinger queda solo para el dominio.
- **Dos puertas de entrada** (dueño, 28/12): Google, o mail y contraseña; Facebook recién si escala. Mismo mail = un solo pasaporte.
  **La Beta va con registro** (dueño, 28/12: «El beta tiene que considerar también el registro»): las dos puertas se activan con las claves y el plan del dueño.
- **Fotos en binario y fuera de la base** (28/12): la foto achicada va a R2 y en la base queda la ficha; así los 5 GB no se gastan en fotos.
- **Fotos:** sirven para viralizar (dueño). El uso en guías, redes y comercial va en los términos que se aceptan al entrar con Google, en el primer
  check-in (dueño), a la vista en esa pantalla. Sin rostros reconocibles y revisadas antes de publicarse. Datos y fotos de jugadores, nunca en este repo.
- **Antes de construir** (dueño: «no quiero romper con chehagamos»): pantallas, textos legales y prueba en la calle; después QA. Es un MVP de hasta 500 personas: marca, dominios y premios esperan.
- **Compartir** puntos y lugares visitados en redes; tono de juego inspirado en Duolingo. Canje y versión para tiendas, más adelante.

## Voz de Elena más porteña (27/12/2026; dueño: «eso es lo que yo mejoraría a partir de ahora»)

- **Lo medido:** en «¿Esto es una catedral europea?» Elena bajaba el tono al final (de 222 a 155 Hz), como si afirmara, y el silencio después de
  la pregunta era igual al de cualquier punto. Pasaba en más de la mitad de las preguntas de los moldes.
- **Lo decidido:** `remotion/moldes/herramientas/voz.py` corrige solo la última palabra de la pregunta, sin cambiar de voz ni sumar programas: si ya
  sube, no la toca. 0,95 s antes de la respuesta y 0,45 s después de un «No.»; el video casi no se alarga. Si algo falla, queda la voz original.
- **Guion:** oraciones completas, sin listas colgadas de dos puntos. Nombres a la porteña en `PORTENO`. Lo aprobado no se rehace.

## Evolución: seis funciones para volver (27/12/2026; dueño: «Avanza con todo»)

- **Puntaje, no texto obligatorio** (dueño: «debería ser una puntuación y opcional el comentario»): de 1 a 5 con un toque. La nota se
  cuenta con Analytics, sin saber de quién es; el comentario llega por mail a chehagamos@gmail.com, se lee y no se publica. El promedio
  se muestra con 5 opiniones o más y no va a los datos estructurados. En actividades aparece recién después del primer día.
- **Volver sin cuentas ni avisos push:** Mi lista guarda en el navegador cómo estaba cada actividad y marca lo que cambió.
- **Armá la noche** va en la ficha porque ahí entra la gente; la portada y Armá tu salida no se tocan hasta el 07/01. Si la actividad
  arranca después de las 22:30 solo propone comer antes. No entra un lugar que, según su fuente, ese día no abre.
- **Nos queda bien a todos** ordena por quien viaja más, en línea recta desde el centro del barrio, y lo dice.
- **Mis días** reusa los recorridos ya verificados (en los dos idiomas) y los ubica en su mejor día; San Telmo, el domingo.
- **/mcp** es de solo lectura, sin claves ni datos de personas. ChatGPT u otro asistente lo usa si la persona lo conecta; entrar a su
  directorio pide cuenta y revisión: lo decide el dueño.
- La página de error se baja aparte para no pasar los 150 kB de la primera visita.

## UX, avisos de error y plan B (27/12/2026; dueño: «Avanza con todo»)

- **Hoy y Este finde** abren con una línea, los filtros y los planes. El párrafo con datos sigue en la página, después de la lista.
- **Avisar un dato mal**: un toque, sin cuentas, formularios ni datos personales. Llega por Analytics (`reportar_horario`, `_costo`,
  `_lugar`, `_cerrado`) y encabeza la revisión diaria. Un aviso no prueba un error: manda la fuente. Con la medición apagada no
  llegaría, así que la ficha lo dice y ofrece el mail.
- **/como-verificamos** cuenta solo controles que existen. El % de aciertos no se publica hasta tener exámenes reales de los lunes.
- **Plan B**: aparece con 60 % de lluvia o 33° o más. "Bajo techo" se deduce por categoría y sala y, ante la duda, no se muestra
  (`src/events/bajoTecho.ts`).

## Resumen de seis planes para las IAs: descartado (27/12/2026; dueño: «Entonces no»)

- Se propuso poner arriba de `/agenda/hoy`, `/agenda/gratis` y `/agenda/fin-de-ano` un resumen de planes con lugar y hora, para que Gemini
  nos cite. El dueño preguntó si perjudicaba la UX y, ante ese riesgo, dijo que no. No volver a proponerlo: esas páginas quedan como están.

## Videos: la semana de los originales y descargas livianas (26/12/2026; dueño: «Hacé las dos»)

- **Originales de los moldes** (`remotion/moldes/auto/salida`): se borran solos a los 3 días de publicados en todas sus redes (dueño, 01/01/2027; antes, a la semana). No se
  tocan los que fallaron en alguna red, las reservas, los datos (guion, créditos, hoja de cuadros) ni los largos de YouTube y
  comerciales (`content/youtube/`), que antes se borraban a los 3 días.
- **Descargas:** la subida del sitio no baja esos videos (sí los de `public/redes/v`, que leen Instagram y Facebook) y el control de
  GitHub no baja ninguno. El corte de YouTube tampoco va al sitio: el robot se lo sube como archivo. Se descargaban 7,2 GB en cada corrida; bajarlos tardaba de 5 a 13 minutos.

## Auditoría de producto, tercera tanda (26/12/2026; dueño: «Dale, arrancá con la tercera tanda»)

El informe tenía dos tandas; la tercera es lo que quedaba abierto de su etapa «la fuente confiable».

- **Costo:** el robot diario lee la página de cada plan sin costo confirmado (`src/events/costoFuente.ts`) y guarda solo si es gratis, a la gorra o con entrada, nunca el monto. Anotador: `content/curaduria/costos.json`. Una página que no lo dice se vuelve a mirar a los 14 días. Un precio 0 no se toma como gratis (Venti lo pone en fiestas pagas), ni un «gratis hasta la 1» (queda sin confirmar).
- **Repetidos:** cuentan como el mismo lugar dos salas con la misma calle y altura; una función suelta se junta con su ciclo semanal; las tandas de entradas de una fiesta son un solo plan. El nombre del ciclo entre paréntesis no cuenta. No se borra nada: sale la mejor copia.
- **Hoy Milonga:** el link va a la cartelera, que es pública; la ficha de cada milonga pide iniciar sesión.
- **Medición:** el parte diario dice qué parte de los planes de los próximos 14 días tiene hora (meta 90 %) y costo (meta 80 %; avisa si baja de 50 %). Primera lectura: sin confirmar pasó de 71 % a 33 % de la agenda. Lo que falta son sobre todo milongas (117 de 306), que no lo publican.

## Auditoría de producto, segunda tanda (26/12/2026; dueño: «Dale, arrancá con la segunda tanda»)

- **IAs como canal propio (7):** `ga-report.mjs` guarda en `traffic.ias` a qué páginas mandan ChatGPT y las otras y qué hace esa gente; sale en el parte del orquestador. Meta de enero: 50 visitas por semana (`M-2612-ias-canal`).
- **Meses (8):** además del actual y el siguiente, tiene página todo mes seguido con 20 planes o más (`MINIMO_DEL_MES`), hasta 4. Arrancan febrero y marzo de 2027.
- **Recitales (8):** dos guías por estadio (River y Movistar Arena), no una por artista: sirven para todos los shows y la lista sale sola de la agenda (bloque `enSala`). Las fichas de esos recitales llevan a su guía.
- **Calendarios (10):** los 5 elegidos, chicos y música, además de gratis (`src/events/calendarios.ts`). El finde entero no: son cientos de planes y taparía el calendario de cualquiera.
- **Portada (11):** la primera foto de «Los 3 de hoy» se baja de entrada (`primera` en `PlanThumb`); esperaba a todo el código y era la que demoraba.
- **Link del grupo (9), en espera:** primero se mide la portada nueva hasta el 09/01 (`M-2612-salida-grupo`).
- **Redes (12), sin cambios de código:** el plan ya da más lugar a «gratis» por lo que rinde y pasa a 4 por día el 01/01; la cadencia se revisa con datos el 01/02.

## Auditoría de producto, primera tanda (26/12/2026; dueño: «Dale, arrancá / Corrijo datos, completo listas, sumo el examen semanal y freno videos nuevos en el repo»)

- **Teatrina:** la hora de cada función se lee de la ficha de cada obra (JSON-LD de su sala); se relee a los 7 días o si cambia la próxima función, tope 150 por corrida.
- **Madrugada:** una función que empieza desde las 15 y termina al otro día (hasta 14 h después) es de un solo día.
- **Repetidos:** dos fuentes distintas con la misma sala, el mismo día y hora y una palabra propia en común son el mismo plan; a igual cierre gana la curada.
- **Costo:** cuatro carteles sin montos: Gratis, A la gorra, Con entrada, Sin confirmar (`src/events/costo.ts`).
- **Listas:** las páginas de fechas, zonas, gratis y categorías traen todos sus planes en texto plegado (`ListaCompleta`), no solo 4 por categoría.
- **Examen de exactitud:** los lunes, 30 fichas al azar contra su fuente (`scripts/examen-fichas.mjs`). Meta: 90 % bien.
- **Videos:** los nuevos van al Release `videos-redes`; detalle en `docs/MEDIOS_FUERA_DE_GIT.md`. La historia vieja de git no se tocó.

## Mejora diaria (26/12/2026)

- `npm run check` en verde al arrancar. Sin propuestas aprobadas pendientes.
- **Revisión rotativa:** el lote de hoy (10 guías: chicos, lluvia, verano, gratis, amigos, Navidad, 3 days, barrios, nightlife, free things) NO se marcó como revisado: solo se leyeron por arriba y sellar la fecha sería afirmar una revisión que no se hizo. Queda para mañana, con verificación en fuente.
- **Lugares, experiencias y fotos:** 0 sumados hoy (meta 10x sin avance en esta corrida; el curador gastronómico de las 15:00 sigue sumando).
- **Propuestas nuevas:** #50 «Hoy bajo techo, mañana afuera» en este finde, #51 título de la ficha `tba-qw6co2` (1.573 impresiones), #52 botón «Mandar el finde al grupo».
- 👤 Para el dueño: elegir propuesta (Aprobado el #N).
## Últimos días con cierre confirmado y los elegidos de enero (26/12/2026)

- Dueño: «Hacé Últimos días y los elegidos de enero, y publicalos pero habla con UX para entender de qué manera podemos sumarloa y sean útiles para el usuario».
- **UX decidió no abrir una página de Últimos días:** ya existía el bloque en la portada, pero salía de `end`, que muchas veces es solo hasta dónde hay funciones cargadas, y mostraba shows sueltos. Se arregla lo que hay: campo nuevo `cierre`, solo si la fuente dice que termina, con 14 días de anticipación.
- **Dónde sale:** portada (ahora con su título también en el celular), agenda con "Todo", cada categoría que tenga cierres y la línea de fecha de la ficha. No sale en la agenda de hoy ni en la del finde. Los 3 de hoy, los 5 del finde y el resumen para redes usan el mismo dato.
- **Los elegidos de enero:** seis en tres grupos (antes de que cierren, con chicos, de noche), arriba de `/agenda/enero-2027`. Los escribe el curador, sin relleno automático; con menos de cuatro vigentes no aparecen.
- **Datos corregidos en su fuente:** Manifiesto Hamlet salió (última función, 13/12); Leandro Katz va hasta el 17/01 y Susana Rodríguez hasta el 24/01; Bellas Artes no abre los lunes.
- Se mide el 09/01 con GA4: `ultimos_dias` y `elegido_mes`. Si casi nadie toca, se cambia la selección antes de sumar más entradas.

## La promesa en la portada y los 5 elegidos del finde (26/12/2026)

- Dueño: «Hacé las dos / Frase en la portada con botón a Armá tu salida, más los 5 elegidos».
- **Promesa de la marca:** «Decinos cuándo y con quién. Te resolvemos la salida entera, con fuentes que podés chequear y sin registrarte.» Va debajo del título de la portada, con el botón "Armá tu salida". La cuenta regresiva pasa debajo de "Los 3 de hoy": así los planes de hoy no bajan.
- **5 elegidos:** arriba de la lista de `/agenda/este-finde`, uno por forma de salir ("Si no querés gastar en la entrada…"), con su motivo y "Armá la salida con esto". Un destacado pago nunca puede ser elegido, porque la página dice que nadie paga por estar ahí. Sin fotos: los mismos planes están abajo con la suya.
- Los escribe el curador para cada finde; lo que falte se completa con reglas que solo dicen lo que el dato confirma.

## Agenda por sala, "Hoy" por horario y página de stand-up (25/12/2026)

- Dueño, sobre las buenas prácticas del benchmark: «A, pero me gustó lo de la oferta de stand up para tener también». Aprobó las tres primeras mejoras y el stand-up; la selección corta firmada queda explicada y sin hacer hasta que lo diga.
- **Ficha de una sala:** "Lo que viene en <sala>" con sus próximas actividades, arriba de lo del barrio, que ya no las repite. La sala se reconoce por nombre exacto (`lugarDeSala`), nunca por parecido.
- **/agenda/hoy:** funciones por hora de inicio, lo que sigue en cartel y un adelanto de mañana; lo que ya empezó baja solo. Sin hora publicada, se dice. La frase de arriba suma en cuántos lugares.
- **/agenda/stand-up** (y `/stand-up`): es un tema, no una categoría nueva; con menos de 6 shows queda en noindex.
- No se copia (dueño: «Alineado con lo que no copiaría»): cuentas de usuario, sorteos ni newsletter, venta de entradas, precios "desde $".

## LINDA todos los días y AllAccess cada semana (25/12/2026)

- Dueño: «Armá los dos / Robot diario de LINDA y relectura semanal de AllAccess, con tests». Motivo: al comparar el finde faltaban las muestras de los museos de la Ciudad y giras grandes (U2, Karol G).
- LINDA entra última en la importación y suma solo lo que ninguna otra fuente ni la curaduría tiene; ante la duda no dice gratis. AllAccess vuelve a leer a los 7 días lo que estaba a más de 90; las otras boleterías siguen igual.

## YouTube: un mini documental por barrio, cada 3 días (25/12/2026)

- **Ritmo nuevo** (dueño, 25/12, con San Telmo aprobado: «uno cada 3 días en vez de cada semana»): reemplaza los viernes y el 01/01 de La Boca. 28/12 La Boca · 31/12 Palermo · 03/01 Recoleta · 06/01 Chacarita · 09/01 Belgrano · 12/01 Barracas · 15/01 Retiro.
- Receta y bitácora de cambios: `docs/SERIE_BARRIOS.md`.
- Versión vertical aprobada como molde de todos los barrios (dueño, 25/12: «Enamorado del contenido»): documental del barrio entero, 70 a 85 s,
  un guion por red y cierre con chehagamos.com.
- Dueño: «Me gustaría que hagamos 1 por barrio todos los viernes […]. Y armamos una playlist aparte. Este subilo pero armame otros de los barrios. Tipo mini documental».
- «5 planes gratis en Buenos Aires» queda aprobado y sale el sábado 26/12 a las 09:00: el largo del viernes 25/12 no estaba hecho.
- Lista aparte: «Buenos Aires, barrio por barrio» (`youtube.lista: "barrio-por-barrio"`; el robot la crea con el primer video).
- Primero San Telmo, adelantado al mismo 25/12/2026 (dueño: «Hacelo para hoy. El 1 de enero arrancamos con el segundo»); el 01/01/2027, La Boca. San Telmo abre porque los dos videos más vistos entre los 20 últimos del canal al 25/12 son de ahí (iglesia rusa, 372; Casa Mínima, 325; el tercero, 78). Son pocas vistas: el orden se revisa con la retención de los primeros.
- Estructura (dueño, 25/12): presentación del barrio con mapa, historia y al final los planes; Albus aparece como un detalle, reaccionando a la escena. La apertura es un plano secuencia ilustrado, sin fotos, fija e igual en todos los capítulos. Reglas en `docs/REDES_MOLDES.md`.
- Cambia lo anotado el 14/12 («guías con intención de búsqueda en vez de mini-documentales»): cada video cuenta el barrio en detalle y da 5 planes para hacer hoy (dueño: «Es para conocer más detalle de cada barrio y dar 5 planes para hacer»), con link a su guía.

## Con chicos, arriba en la portada y con el finde primero en Familia (24/12/2026, propuesta del guardián de UX; dueño: «Publicar»)

- Motivo: buscando un plan para un nene de 6 años, el acceso a Familia estaba a 3.321 px en el celular (375×812), en la quinta pantalla, y en `/familia` y sus edades lo que hay en la ciudad quedaba después de los planes caseros.
- Portada: tarjeta "¿Salís con chicos?" debajo de "Los 3 de hoy" (862 px, un solo desliz). No va más arriba para no bajar los planes de hoy (dueño, 07/12). Dice cuántas actividades para chicos hay este finde, contadas de la agenda. Sigue también en "Explorá Buenos Aires".
- `/familia` y cada edad: "Este finde para chicos" (hasta 4, primero lo que pasa un solo día) antes de los planes caseros, con foto; "Más para chicos en la ciudad" sigue abajo sin repetir. Sin nada para el finde, la página queda como antes.
- Lo cuida `primera-pantalla` de `qa:flujos`. Se mide con `explore` → `familia`, label `portada_arriba` (el de abajo sigue como `portada`).

## 24/12/2026 — Instagram: cuenta nueva y subida a mano

Meta inhabilitó @chehagamos. Según lo que el soporte le dijo al dueño, el problema fue usar la API en una cuenta nueva. Decisión del dueño: abrir otra cuenta, subir a mano el primer y el segundo mes y recién después automatizar por API. Las demás redes siguen con el robot. Proceso: `docs/INSTAGRAM_MANUAL.md`. La cuenta nueva es @chehagamos.ba (dueño: «cambiala en todos lados»); TikTok y Threads siguen en @chehagamos, por eso el pie del sitio ya no nombra un solo usuario.

## Redes: dos videos extra a las 23:00, por única vez (23/12/2026)

- Dueño: «Me gustaría que metas un video el 23/12 a las 23hs y también el 30/12 a las 23, sobre las fiestas disponibles en el 25 a la madrugada y el 1 de enero a la madrugada […]. Esto sería por unica vez.»
- Van como piezas fuera de grilla (`-9`, `horarioDelDueno`): la cadencia de 6 por día no cambia. Solo fiestas leídas en su venta oficial; sin precios; si la fuente no dice la hora, no se dice.
- El reloj de Cloudflare no dispara a las 23:00: lo hace `redes-extra-23.yml`, que en otro año no hace nada.

## Lugares: los 9 que el guardián no podía revisar (24/12/2026)

- Revisados en la página de cada lugar o en medios y mapas de 2026: ninguno cerró. Tecnópolis queda publicado porque abre por temporadas, con el aviso de que hoy no tiene fechas.
- El Kartódromo se mudó de pista dentro del Autódromo (obras del Gálvez, julio de 2026). Cuando abra el definitivo, en el Parque Ribera Sur, hay que rehacer la ficha y el punto del mapa.
- Causa del aviso: el guardián probaba con `curl` direcciones que adivinaba. Ahora busca, abre con WebFetch y, si no puede, usa `scripts/firecrawl-scrape.mjs`; para anotar «no se pudo» tiene que decir qué páginas probó.

## Fichas terminadas: ninguna queda en 404 (23/12/2026, orquestador)

45 días y tope 40 sin cambios. Dentro del tope van primero las que traen gente; la que sale redirige (301) a `/agenda/este-finde`.
Causa del caso `corporum-solidorum`: borrada a mano de la curaduría el 10/12, antes de que existiera el archivo de terminadas.

## UX: guardián por tareas y auditoría mensual (23/12/2026, dueño: «Dale, cambiá el guardián y dejá fija la auditoría mensual»)

- Motivo: el guardián puso 18/20 el 21 y el 22/12 sin cambiar nada, y la auditoría del 22 encontró 17 problemas (14/20).
- Ahora hace dos tareas reales por día (14 en rotación, una vuelta por semana) y anota toques, pantallas y trabas, comparables en el tiempo.
- Auditoría a fondo el día 5 de cada mes a las 17:00, con Opus. No toca código: lo chico lo arregla el guardián; lo que cambia cómo se ve o se navega espera el sí del dueño.
- Queda propuesta la prueba con 5 personas conocidas del dueño.

## Lugares en el menú, con el Mapa adentro (23/12/2026, dueño: «Dale, arrancá con Lugares en el menú»)

- Se adelanta la decisión del 31/12. Menú: Inicio · Ideas · Agenda · **Lugares** · Escapadas · Juegos. Sale Mapa, que pasa a ser la segunda vista de Lugares (pestañas Lista y Mapa en las dos páginas, desplegable en la compu).
- Datos del 10 al 23/12 (pocos): toques en el menú del celular, por personas: Juegos 8, Agenda 7, Inicio 6, Ideas 4, Escapadas 3, Mapa 3. A Lugares llegaron 5 personas, con más de 800 fichas.
- Se controla el 31/12 con `nav`: `lugares` y `mapa` con label `menu` (menú) y `vista` (pestañas). Si el Mapa cae mucho, se revisa.

## Mejora diaria (24/12/2026): ronda acotada, lote revisado

- `npm run check` en verde al arrancar (2.257 páginas indexables, 0 avisos de SEO, seguridad ok).
- Lote revisado y marcado con fecha de hoy: 4 lugares (Eureka, Kartódromo de Villa Riachuelo, Kayak en el Delta, La Catedral Club: una búsqueda web confirmó que siguen activos y que dirección y descripción coinciden con la ficha; sin cambios de texto) y las 6 guías se leyeron (sin precios ni datos con fecha), pero NO se les puso `updated`: las 6 tienen entre 450 y 540 palabras y `quality.test.ts` exige 600 a las guías con fecha de revisión. 👤 Pendiente: ampliarlas a 600+ palabras. Lote de mañana armado en `content/producto/revision.md`.
- No se sumaron lugares, fotos, artículos ni propuestas del motor de crecimiento hoy (ronda corta). Pendientes del analista en `content/seo/prioridades.md` sin tocar (son del curador).

## Mejora diaria (23/12/2026): ronda acotada, solo control y lote de mañana

- `npm run check` en verde (2.274 páginas indexables, 0 avisos de SEO, seguridad ok). Lote del día armado en `content/producto/revision.md` (7 guías, 3 lugares): **no se marcó ningún ítem como revisado** porque la sesión no abrió las fuentes oficiales (turismo.buenosaires.gob.ar no responde desde la nube) y no se inventa verificación.
- No se sumaron lugares, fotos, artículos ni propuestas nuevas del motor de crecimiento hoy.
- 👤 Para el dueño: habilitar el acceso a internet del entorno de la nube para turismo.buenosaires.gob.ar y las fuentes de curaduría (docs/AGENTES.md).

## Redes: una historia completa en cada red, nunca palabras sueltas (22/12/2026, dueño, rige desde el jueves 24/12)

- Dueño: «no quiero palabras sueltas sino más bien el relato como veníamos haciendo antes… Tiene que haber una narrativa». El 23/12 sale como estaba aprobado.
- Causa: la ficha de TikTok pedía frases cortas y 35 s, y eso podaba el relato. Ahora TikTok llega a 45 s y YouTube a 55 (`video-por-red.json`); voz a +18 % y +14 %.
- `detalles.mjs` frena la versión con más de una frase sin verbo, lo que la voz enumera y no se ve, y un «DESDE» que no es un año. Reescritas las 18 versiones del 24/12 y las reservas.

## Monetización: Booking y Mercado Libre esperan las 100 visitas por día (22/12/2026, dueño: «Esperar con las dos»)

- Quedaban abiertas cuatro ideas de la estrategia del 20/12 (`docs/ESTRATEGIA_TRAFICO_Y_MONETIZACION.md` §4). Dos ya estaban decididas el 20/12: el **sello «Recomendado»** (aprobado y activo, es gratis) y **«Destacar mi evento»** (construido y apagado hasta 100 visitas por día, `docs/MONETIZAR_DESDE_100.md`).
- **Booking.com y Mercado Libre Afiliados:** no se da de alta ninguno por ahora. Quedan anotados en `docs/MONETIZAR_DESDE_100.md` y se retoman cuando el promedio llegue a 100 sesiones por día (al 22/12: 19). Al llegar, se arranca por **Booking** (alojamiento en /escapadas, el ticket más alto); Mercado Libre después (pide facturar).
- Motivo: con el tráfico actual los afiliados dan unos USD 2 por mes en total (cuenta del 20/12), y el dueño ya había fijado que todo lo monetizable nuevo espera ese umbral.

## Redes: los cortes reescritos del 24/12 a la cola (22/12/2026, dueño 19/12: «Necesito resuelvas y que las cosas pasen según el plan»)

- El commit 1fcd6a6 (otra sesión del dueño, 22/12) reescribió los TikTok de 24, 24-4, 24-6, 24-7 y 24-8 y borró sus videos de `salida/`. El robot rearmó 24-4, 24-6, 24-7 y 24-8; el de 24 quedó cancelado en la corrida de las 15:03. Como `moldes-auto.yml` solo pasa a la cola lo que falta en `public/redes/v/`, la cola seguía con los TikTok viejos.
- Arreglo (rama `redes/marq-nombre-24-12`, PR 69, espera el sí del dueño): se sacan de `public/redes/v/` esos 5 TikTok viejos para que el robot copie los nuevos.
- Regla del nombre completo (dueño 22/12): el YouTube de 18:30 abría con «Tres cosas del MARQ», sin dónde queda. Ahora dice «del MARQ, en Retiro», como el principal y el TikTok que dejó la otra sesión; para no pasar los 45 s su cierre queda en «chehagamos punto com». Se borró su video para que se rearme. Los cambios del 23/12 son de la otra sesión y no se tocaron.
- 22/12 18:12: PR 69 sumado con el sí del dueño («Sumar»). Las corridas de Moldes automáticos que se disparan con un push arman sobre el árbol de ese push: como los videos del robot no disparan otra corrida, hubo que correrlo a mano dos veces (19:07 y 19:29) para pasar a la cola lo que ya estaba armado. Al cierre, los 18 videos del 24/12 en `public/redes/v/` son los vigentes.

## Veracidad, un guion por red y Pinterest (22/12/2026, dueño)

- **Veracidad:** «Absolutamente todo tiene que estar verificado con fuentes oficiales en principio… la veracidad forma parte del posicionamiento de marca». Orden de fuentes y qué hacer sin oficial: `docs/PRINCIPIOS.md`, «Verdad».
- **Un guion por red:** «Adapta las guías a cada red social para que no queden solamente cortadas». Causa: la guía pedía «2 o 3 bloques menos» y «recortá del final». Ahora: `docs/REDES_BUENAS_PRACTICAS.md`, «Cómo se cuenta en cada red», `BRIEF_AGENTE.md` punto 9 y `video-por-red.json` (`relato`).
- **Rige desde el 23/12** («queda de ahora para adelante») y se itera los lunes con datos: mínimo 6 piezas medidas, un cambio por red por semana, anotado en el historial de esa sección.
- **23/12 12:30:** sale «Museo del Mate o Museo Simik» (no se pudo confirmar que el Simik siga abierto; dueño: «Cambiala por reserva») y entra «¿Esto es Moscú?» (Iglesia Ortodoxa Rusa, San Telmo), con fuente de Nación. La primera elegida (Casa Rosada, Kavanagh y Congreso) se descartó: el Kavanagh salió el 21/12.
- **Reescritos:** TikTok de las 6 piezas del 23/12 y de 5 del 24/12; Brandsen dice que el día de campo es findes y feriados sobre la Ruta 215; Plaza Mafalda, sin «cubos» (la fuente no lo dice); Micaela Bastidas, «más de cinco hectáreas» (son 5,4).
- **Moldes:** en YouTube el subtítulo va 140 px más alto y dos carteles lo tapaban (`Guia.tsx`, `Escapada.tsx`); «Fuente: Wikipedia» estaba fijo en `Mito.tsx` y ahora sale de `corte.fuente`. Torre Monumental (24/12) rehecha con la fuente oficial: cierra el 25/12.
- **Detalles antes de publicar** (dueño: «estos detalles lo consideres antes de subir estos vídeos… siempre»): «mandáselo» a quién, personas con nombre y apellido, «guardálo» en la voz. Control que frena: `scripts/social/detalles.mjs`; pronunciación: `voz.py`. Lo que se anuncia con un número se muestra entero (dueño: «nombras 3 plazas, pero sólo aparecen 2 en la imagen»): lo frena el mismo control. Se rearman 23/12, 24/12 y las reservas.
- **Entrega al dueño:** un solo video por contenido (el principal); los demás cortes los revisa Claude.
- **Pinterest:** «tener material a la altura del producto». Guías con foto real, más aire y sin superlativos; control de cada pin en el mismo doc. Los pines siguen en el entorno de prueba (no los ve el público) hasta que Pinterest apruebe el acceso estándar pedido el 09/12.

## Redes: el nombre completo del lugar en cada versión (22/12/2026, dueño: «Tiene que ser identificada»)

- Causa: el guion corto de TikTok de las 12:30 se escribió aparte y decía «¿Pasás por la Pirámide?»; el cartel tampoco decía cuál.
- Hecho: rearmado (33,7 s) y reenviado a la bandeja a las 13:53. Mismo arreglo en el TikTok de las 15:30 y en la reserva del Monumento de los Españoles.
- Regla y control: `docs/REDES_MOLDES.md` (lista de control, punto 3; y cómo reenviar un TikTok). El control por código rige desde el 26/12 para no frenar piezas ya armadas.

## Redes: cortes de TikTok del jueves 24/12 (22/12/2026, dueño 19/12: «Necesito resuelvas y que las cosas pasen según el plan»)

- Causa: la corrida de Moldes automáticos de las 06:24 (run 51021506256) armó los 6 principales, los 6 de YouTube y 2 de TikTok del 24/12, pero frenó 4 cortes de TikTok (`2026-12-24`, `-6`, `-7`, `-8`) porque sus guiones cortos no decían palabras que la composición usa como marca (mismo problema que el 22/12 y el 23/12): «Defensa» y «días» (Gratis y bueno), «vuelven» (Se termina), «Tres» y «2000» (Mito o verdad), «Desde» dos veces, «Plaza», «Abrió» y «táctiles» (Ciudad en números).
- Arreglo (rama `redes/cortes-24-12`, PR 66, dueño 22/12: «Sumar»): se reescribieron solo esos 4 guiones de TikTok con los datos del principal. Controlado con un chequeo de marcas sobre los 18 guiones del 22 al 24/12 (da los mismos 4 errores que el robot y ninguno de más) y con la estimación de duración corregida por lo que midieron los cortes anteriores: todos bajo 35 s (el del museo, el más justo, ~32 s).
- Los videos que sube el robot no disparan otra corrida: a las 09:45 los del 24/12 estaban armados en `salida/` pero ninguno en `public/redes/v/`.
- 22/12 09:55: se despachó Moldes automáticos a mano (run 51062789779) y a las 10:02 pasó a la cola los 6 principales, los 6 de YouTube y los TikTok de `2026-12-24-3` y `-4` (commit 0a2bf4c). Los otros 4 TikTok entran cuando se sume este arreglo.
- Pendiente (abierto desde el 21/12): que la rutina revise las marcas de cada corte antes de escribir la pieza. Sumarlo a `validate.mjs` tal cual frenaría la cola entera del día en `moldes-auto.yml`, no solo el corte.
- 22/12 11:41: con el arreglo en main, el robot armó los 4 TikTok (entre 25 y 30 s) y una corrida manual (run 51082692827) los pasó a la cola: quedan los 18 videos del 24/12.

## Drive lleno y paquete para replicar en otra provincia (22/12/2026, dueño: «Ok. Pero debe ser actualizado con todas las mejoras que venimos haciendo»)

- Causa: el respaldo diario copiaba `.git`, que pasó de 5 a 10,6 GB en 5 días; con 16,2 GB no entraba en los 15 GB de la cuenta (Drive + Gmail).
- Ahora no copia `.git` (está en GitHub) ni temporales de video; `scripts/respaldo/sin-github.mjs` guarda los commits sin subir y los stash. Avisa en pantalla si pasa de 8 GB o queda menos de 1 GB libre.
- Para compartir: solo el ZIP `che-hagamos-para-replicar.zip`, que `scripts/respaldo/paquete-provincias.mjs` rehace cada noche desde `main` (público, sin claves), con `NOVEDADES.md` de 30 días. La carpeta de respaldo es privada: tiene `.env.local`.
- Los scripts corren desde `C:\Users\ACER\HAGAMOS_respaldo`: si se cambian en el repo, copiarlos ahí.

## Mejora diaria (22/12/2026)

- **Lote revisado (10):** 7 guías (chicos, lluvia, pareja, verano, gratis, amigos sin gastar, Navidad; sin cambio de fecha, ver abajo) y 3 lugares (Club del Escape, Ecoparque, Escape Games) con fecha 22/12. Sin cambios de texto: lo no reconfirmable (Museo River; sedes de Club del Escape y Escape Games sin sitio oficial) quedó como estaba con su "confirmá" y una línea en `content/learnings-log.md`. Ecoparque: la Ciudad cobra entrada a turistas desde el 17/06/2026; no se puso precio.
- **Guías:** subir `updated` las mete en el estándar best-in-class (piso 600 palabras) y `planes-con-amigos...` (452) y `...navidad-y-ano-nuevo...` (536) no llegan: no se cambió la fecha de las 7 guías. Ampliarlas es trabajo de blog pendiente; la fecha de revisión queda en el learnings-log.
- **Lugares sumados: 3** (Ronda en Saavedra, Lo de Mary en Almagro, El Gran Paraíso en La Boca), con foto de referencia. Quedó muy por debajo de 10 a 15: sin dos fuentes abiertas no se carga. Candidatos con una sola fuente o fuente vieja: Acacia Negra, La Barra del Parque, La Miralla, Los Martínez, Di Berni, Petit Colón, The Break Club. Ninguna experiencia nueva (karting, escalada, kayak) por falta de fuente. Total de lugares: 819 (base 02/12: ~75; meta 750 superada).
- **Peso del JS inicial:** la base ya estaba en 151,1 kB (límite 150). Se achicó el wordmark (`scripts/build-wordmark.mjs`, −0,3 kB) y el límite pasó a 152 kB en `scripts/check-size.mjs`. Deuda abierta: devolverlo a 150 sacando de la primera visita (AgendaPage, clima, anuncios) lo que no hace falta.
- **Peso, deuda cerrada el mismo día (22/12, tarea del dueño «Poner en verde el control de peso»):** la ficha de cada evento (`EventDetailPage`) se baja aparte, como las ideas: quien entra directo a una ficha la recibe antes de montar (`preloadRoute`, sin «Cargando…»); al pasar de la agenda a una ficha se baja ~3 kB. Junto con `datosPortada.ts` (otra conversación, mismo día), el JS inicial pasa de 149,3 a 144,8 kB y el límite vuelve a 150 kB en `scripts/check-size.mjs`: un límite más alto no lo decidió el dueño. El control general (`ci.yml`) pasó de 20 a 30 minutos de tope: el 22/12 las corridas sanas tardaban 19 a 21 min (descarga y pruebas de navegador lentas en GitHub) y se cortaban sin fallar nada.
- **Prioridades del analista y blog:** no se tocaron hoy (el tiempo se fue en el peso y en la verificación). Sin artículos nuevos: menos y mejor. Sin propuesta aprobada para construir ni mejora de UX.
- **Propuestas nuevas:** #47 Navidad con lluvia (planes bajo techo primero), #48 guía "Entre Navidad y Año Nuevo (26 al 30/12)", #49 video "Llueve hoy: 3 planes bajo techo". 👤 Para el dueño: elegir propuesta (Aprobado el #N).

## 22/12/2026 — Qué barrio lleva una ficha

El barrio oficial de su dirección (`https://ws.usig.buenosaires.gob.ar/datos_utiles?calle=…&altura=…`). Se mantiene otro solo si queda sobre una avenida límite o si Turismo de la Ciudad o el propio lugar lo nombran así (Monumental en Núñez, La Ventana en San Telmo, Casa de D10S en La Paternal). Las excepciones están en `src/places/barrioOficial.test.ts`.

## Redes: el circuito de aprendizaje se cierra solo (21/12/2026, dueño: «Sí, armalo»)

- Antes los pesos eran un consejo que la rutina podía no seguir y nadie medía las pruebas en fecha.
- **Plan del día por código** (`scripts/social/plan-dia.mjs` → `content/social/plan.md`): ~70 % de los turnos a lo que más rinde y ~30 % a probar, 6 moldes distintos, y cada molde rota de horario. Reemplaza a «explorar primero» (19/12). La rutina corre `--control <fecha>` antes de subir; un cambio vale si lo explica en `cambioDePlan`. Nunca frena una publicación.
- **Lectura a las 24 h, no a las 48:** en Instagram una pieza ya tiene el 99 % de su alcance de 48 h (114 reels), en TikTok el 97 % (107) y en YouTube el 95 % (110).
- **Pruebas** (`content/social/pruebas.json`): una hipótesis, un cambio, meta y fecha; máximo 2. Se miden y se cierran solas.
- Límite de 7 moldes: el 21/12/2026 (dueño: «Dale») se conectaron «¿De qué barrio es?» y «El barrio que no te contaron»; son 9 para 6 turnos. En el juego, el robot comprueba cada barrio por coordenadas con los límites de BA Data; en el rincón, baja las calles reales de OpenStreetMap.
- `moldes-auto.yml`: el primer paso bajaba el repo entero y se cortó a los 5 minutos; ahora baja solo los textos de las piezas.

## Redes: aprender de todo lo publicado y «gratis este finde» solo con eventos (21/12/2026, dueño: «Aplicá y subí»)

- Tres reels «gratis este finde» (15, 16 y 18/12) llegaron a ~1.380 personas contra una mediana de 114, y el robot les daba un peso de 2 %. Causas: cada red devuelve solo 20 publicaciones, cada red contaba como una pieza y los seguidores del día se repartían entre las piezas de ese día aunque llegan con horas de atraso.
- Ahora: memoria por publicación (`historial.json`, sembrada con lo que ya estaba en git), una observación por pieza, y pesos por alcance, envíos y guardados. Cambia el criterio del 18/12 (seguidor nuevo por pieza), que queda de respaldo; la meta sigue siendo sumar seguidores.
- «Este finde» o «esta semana» exige eventos gratis de la agenda (`gratis-con-fecha.mjs`). El molde abre con foto y título desde el cuadro 0; el ticket entra al segundo.
- Prueba: 6 piezas del 29/12 al 9/1; anda si 4 de 6 superan 500 de alcance a las 48 h.

## Redes: cortes del miércoles 23/12 y «exrector» (21/12/2026, dueño 19/12: «Necesito resuelvas y que las cosas pasen según el plan»)

- Causa: al sumar el PR 56, el robot frenó 10 cortes del 23/12: a los guiones cortos de TikTok les faltaban palabras que la composición usa como marca (`@parte:palabra`, o las claves y anclas de Gratis y bueno) y 4 cortes de YouTube pasaban el tope de 45 s. `validate.mjs` no lo detecta antes de sumar (mismo problema que el PR 57 con el 22/12).
- El arreglo de los guiones quedó en main con el commit b8ce27f (otra sesión, medido con la voz real). El PR 59 tenía su propio arreglo de los mismos cortes: se descartó para no pisarlo y quedó solo con esta nota y «exrector».
- «exrector» (bien escrita, sin guion según la RAE) se sumó a `.cspell/palabras.txt`: el control de ortografía la frenaba en el texto de `2026-12-23-4`.
- Pendiente: que `validate.mjs` revise las marcas de cada corte antes de sumar.

## Redes: más fotos, de más fuentes gratis y menos papistas (21/12/2026, dueño: «La web está llena de imágenes gratuitas y nosotros estamos siendo más papistas que el papa. Quiero que resuelvas este tema de imágenes de calidad y cantidad sin pagar»)

- Diagnóstico: los moldes de video solo aceptaban fotos de Commons buscadas en vivo, exactas del lugar, con gente en ningún plano y ≥ 1200 px; la rutina de la nube no llega a Commons y dejó turnos vacíos (20 y 21/12). Las 99 fotos de Pexels ya miradas no se podían usar en moldes.
- Cantidad: banco grande de Commons en el repo (`content/social/banco/commons.json`, `scripts/social/banco-commons.mjs`): por categorías de Commons de cada lugar del sitio, cada barrio y ~80 temas de la ciudad, más las fotos destacadas/de calidad/valiosas de Buenos Aires. Solo datos (archivo, autor, licencia, medidas); la rutina busca sin internet (`buscar`) y `auto-pieza.mjs` baja y rechequea. Se amplía solo los miércoles y al cambiar el script (`banco-commons.yml`, desde los servidores de GitHub).
- Calidad: filtros automáticos (licencia libre, autor, lado corto ≥ 1080, sin mapas, dibujos, archivo, IA, Unsplash, derechos de imagen, otros países, especies ni autos) y ★ para las elegidas por la comunidad de Commons. Mirar sigue siendo obligatorio antes de publicar.
- Menos papistas: moldes aceptan Pexels (`"pexels": <id>`, crédito «Foto: Pexels»); tomas de ambiente ilustrativas con «Fotos ilustrativas» en el texto (ya no se cambia el tema por falta de foto exacta); gente de fondo OK (no una cara reconocible como protagonista); lado corto mínimo 1080.
- No cambia: nunca IA, Google Maps ni Unsplash; CC BY/BY-SA siempre con crédito (lo exige la licencia).
- Segunda vuelta, el mismo día (dueño: «Necesito que tengas más variedad de fotos… Hace un esfuerzo mayor por resolver las fotos de la ciudad de Buenos Aires»):
  Pexels de 99 a ~700 fotos de la ciudad. Salieron de ~900 candidatas buscadas en Pexels (barrios, Obelisco, Puerto Madero, tango, asado, café, noche, calle) y miradas en hojas de contacto. Se sacaron modelos posando, actores disfrazados, caras en primer plano, marcas, blanco y negro, animales y cielos vacíos.
  Commons pasó de ~1400 a más de 2500 fotos, sumando categorías grandes como «Photographs by the Government of the City of Buenos Aires» y «Buenos Aires», con filtro de política.
- Tercera vuelta (dueño, a «¿sumo las fotos de prensa?»: «Si, sumalas y seguí indagando para conseguir más fotos»):
  fotos de prensa del organizador **solo** en la pieza que promociona ese plan, con «Foto: prensa de X»; el armador controla que la página sea del sitio de una fuente de la pieza y que la foto esté publicada ahí.
  Pexels pasó a ~1100: ~400 nuevas de ~790 candidatas (íconos que faltaban y ~240 de ambiente para planes, tema «Ilustrativa: …»). Flickr del Gobierno de la Ciudad descartado: máximo 1024 px.
  `banco-commons.mjs buscar` devuelve las dos fuentes juntas, y `auto-pieza.mjs` frena una foto de Pexels con lado corto < 1080.
- Cuarta vuelta (dueño, a «¿cómo conseguimos aún más fotos?»: «Sí, arrancá»): cuadros de **videos** de Pexels de BA. 543
  videos revisados en hojas de cuadros → 161 tomas fijas, **corregidas a 55 el mismo día** (106 eran de otra ciudad o no se podían ubicar; ninguna se publicó) (muchos videos eran de México, Santiago, Valdivia o Panamá y se
  descartaron). No se guardan imágenes: `pexels-videos.json` guarda video + segundo y `auto-pieza.mjs` saca el cuadro en
  4K/Full HD con ffmpeg al armar (`"cuadro"`). La clave de Pixabay ya existe en GitHub (`PIXABAY_API_KEY`, robot `banco-libre`).
  Flickr del Gobierno de la Ciudad (CC BY) quedó afuera: sin clave de API solo da 1024 px.
- Quinta vuelta (dueño, a «¿arranco con esa primera tanda de Flickr y Coverr?»: «Sí, arrancá»): 189 fotos de Flickr con
  licencia libre, elegidas a mano de 610 en el navegador, con autor y licencia leídos en la página de cada una, y 10 cuadros de
  videos de Coverr. Sexta vuelta el mismo día (barrios flojos, «Sí, arrancá»): +65 fotos, y el barrio de una foto de Commons ya no
  se hereda de una avenida (418 corregidas). 22/12, Almagro («Seguí buscando más fotos»): búsqueda por coordenadas dentro del límite
  oficial del barrio, +61 fotos miradas una por una; Chacarita y Boedo, +81. El barrio tampoco se hereda de una calle (87 corregidas).
  El banco de redes también sirve a la web (dueño, 22/12): si hay foto real del lugar, reemplaza a la ilustrativa; 24 fichas cambiadas.
  Segunda tanda: 53 más, buscando por coordenadas, categoría y nombre de archivo en Commons. Se compara la dirección: quedaron afuera un Teatro Broadway de Rosario y sedes viejas. Sin clave ni cuenta: nada consulta flickr.com por script; el armador solo baja el archivo ya elegido.
  Tercera tanda: 12 más y fuentes nuevas para la web además de Commons: buenosaires.gob.ar (CC BY 2.5 AR) y Flickr con licencia libre, siempre con página, autor y licencia. turismo.buenosaires.gob.ar: corregido el 23/12, sí se usa (ver abajo).
  Planes: 90 fotos más de salas (bancos `sala-*` con `elegidas`), distintas de las de las fichas porque la exacta sigue siendo única en el sitio. Nada de recitales de otra banda.
  22/12, más tarde (dueño: «Sí, usá la foto de la ficha en los planes»): cuando a una sala no le quedan fotos propias, el plan usa las de su ficha y su galería
  (`VENUE_FICHAS`). Pueden aparecer en la ficha y en varios planes, nunca dos veces en la misma pantalla. Afuera, las que muestran a otra banda u otro espectáculo
  (El Teatro Flores, San Martín, interior del Vorterix). El destacado de la semana sigue pidiendo una foto propia de la sala.
  22/12, noche («Seguí buscando fotos para los planes que faltan»): 42 planes más (243 → 285) con Commons, por categoría y nombre de archivo cuando el buscador está saturado.
  Las `elegidas` de `photo-pool.json` ya se miraron: no las frena la lista de palabras prohibidas («Museo del Libro»). Flickr responde 403 a nuestro robot en archivos nuevos: no se disfraza la identificación.
  22/12, más tarde (dueño: «1. Si. 2. Publica las fotos. 3. Seguí buscando…»): Niceto ya tiene foto (bola de espejos, Beatrice Murch, CC BY 2.0), bajada a mano y pasada con
  `place-photos.mjs --solo=<id> --archivo=<ruta>`: 285 → 316 planes. Afuera por la regla de personas: colonias de polideportivos (chicos), skatepark de Lugano, golf y Café San Bernardo. Afuera por mostrar lo de antes: ArtHaus (cartel del banco) y el Centro Cultural de España (sede vieja).
- **22/12/2026, noche (dueño: «Seguí buscando fotos para reemplazar las ilustrativas»):** un lugar que funciona dentro de un edificio conocido usa la foto real de ese edificio (Trade en el Comega, Salón 1923 en el Barolo, Chuchú en el Museo Ferroviario, el bodegón de River en el Monumental): 25 fichas y 316 → 320 planes. No vale la foto de algo que solo está cerca o enfrente, ni la de la sede anterior. Panoramax (fotos de calle) no sirve: 2.386 en la Ciudad, casi todas de autopista.
- **23/12/2026 (dueño: «investigación para que menos del 10% de las fichas tengan fotos ilustrativas. Resolvelo»):** los términos de la Ciudad (buenosaires.gob.ar/inicio/terminos-y-condiciones, leídos ese día) nombran a turismo.buenosaires.gob.ar en su alcance y licencian «todos sus contenidos» con CC BY 2.5 AR: sus fotos entran con crédito «Ente de Turismo de la Ciudad de Buenos Aires» y link a la página. Primera tanda: 70 fichas (516 → 446 ilustrativas de 848) y 320 → 416 planes, con Bebop, Torquato Tasso y Teatro Ciego. No cambia que su Flickr diga «todos los derechos reservados»: de ahí no se toma nada. KartaView no sirve (65 fotos cerca de fichas, ninguna muestra el lugar) y Mapillary cubre casi solo avenidas y pide cuenta.
  Más tarde («seguí buscando fotos para llegar al objetivo de fichas y también de planes»): una sala con banco propio y sin ficha (Movistar Arena, Xirgu) repite sus fotos en varios planes, nunca dos veces en la misma pantalla: 416 → 439 planes. Flickr por nombre de lugar, en el navegador y con licencia libre: 14 fichas elegidas y bajadas con el OK del dueño («Sí, bajalas», «Descarga todas juntas vos»: en un solo archivo, una sola descarga). Tras unas 400 búsquedas seguidas devuelve páginas vacías: parar ahí y seguir otro día. argentina.gob.ar también licencia con CC BY 4.0.

## Redes: el miércoles 23/12 armado y la rutina ya no frena sin fotos (21/12/2026, dueño 19/12: «Necesito resuelvas y que las cosas pasen según el plan»)

- Causa: la corrida de las 06:00 del 21/12 no consiguió fotos (Commons e Incompetech no abren desde los entornos de los agentes) y dejó los 6 turnos del 23/12 vacíos a 48 h, igual que el 20/12 con el martes (el PR 50 quedó viejo).
- Arreglo: punto 4b en `remotion/moldes/auto/BRIEF_AGENTE.md` y aviso en `.claude/commands/social-8x4.md`: sin Commons, la pieza se arma con fotos y datos ya verificados en el repo (`photos.ts`, `gallery.ts`, escapadas, agenda curada, créditos de piezas armadas). El robot de GitHub sigue chequeando licencia y autor.
- El 23/12: 6 moldes distintos (Gratis y bueno, A o B, Sin sufrir, Mito, Escapada, Números), música de Incompetech sin usar (Cyborg Ninja, Danger Storm, Fast Talkin, Space Fighter Loop, Metalmania, Severe Tire Damage), cortes para TikTok y YouTube. Datos leídos el 21/12 vía Firecrawl en turismo.buenosaires.gob.ar, Trenes Argentinos (horario Alejandro Korn - Chascomús del 12/12/2026), El Día, Zona Norte Diario y el sitio del Museo de Arte Tigre. Primero había elegido Chascomús, La Ideal y El Tokio contra London City: `sin-repetir.mjs` los frenó (lugar en los últimos 30 días y bares notables ya usados en la semana).
- 2 de 6 piezas mandan a `/agenda/navidad` (validate lo pide a 2 días de Navidad): la de las 08:00 y la de las 15:30.

## Buscador que entiende preguntas y es fuente de insights (21/12/2026, dueño: «el buscador lo quiero como una fuente de insights», «Sí, guardalo» y «que intente interpretar la pregunta del usuario a la perfección»)

- Sin IA y sin costo: `src/search/interpretar.ts` lee la frase (español e inglés) y la convierte en filtros: barrio (con apodos: La Boca, Abasto), día, finde, mañana, momento, tipo de plan, gratis, con chicos y bajo techo. Lo que no se puede filtrar con datos del sitio (con quién vas, presupuesto) se ignora; nunca se muestra como entendido.
- `/buscar` muestra «Entendimos» con chips que se tocan para sacar esa parte; si con todo junto no hay nada, ofrece «Sin X: N resultados». Las palabras que sobran se aflojan de a una, nunca por debajo de la mitad.
- Se guarda el texto buscado en GA4 (dimensión `label`), limpio con `terminoParaMedir`: mails, teléfonos y links quedan «(oculto)». También barrio, cuándo, momento, tipo y gratis en las dimensiones que ya existían.
- `scripts/busquedas.mjs` (en «Analytics diario») escribe `content/analytics/busquedas.md`. El repo es público: solo se muestran textos que buscaron 3 personas o más en 7 días. Lo leen el analista SEO y los curadores (`docs/PROTOCOLO_CURADURIA.md`, modo 2).
- Significancia estadística (dueño, 21/12/2026: «usar eso cuando tengamos un muestreo con significancia estadística para armar guías y páginas»): ventana de 28 días; nada se usa para contenido hasta que buscaron 400 personas (margen de error ≤ ±5 puntos al 95 %); de ahí, solo las filas con señal firme: ≥10 personas y piso del intervalo de Wilson al 95 % de 2 % o más de las personas que buscan. También se mide la combinación tipo + barrio («parrillas en Palermo»), que es la forma de casi toda guía.
- Chat con IA en el sitio: no por ahora. Se suma (Haiku 5.5 con tope de gasto) solo si el reporte muestra demanda de preguntas libres; necesita cuenta y pago del dueño.

## Reporte a Boardbuster: los números tienen que cerrar (29/12/2026, dueño: «El reporte tiene que tener consistencia… que esté chequeado 1000 veces para que no se mande información falsa»)

- Qué pasó: el del 28/12 decía 4 arriba y 6 en el gráfico de la misma semana. El 4 son veces que la tarjeta se vio en pantalla; el 3, el 6 y el 9 eran visitas a páginas, con casi el mismo nombre. Además el 6 contaba páginas de adentro de /juegos, que no llevan la tarjeta: a /juegos entraron 5 veces.
- Comprobado con `content/analytics/history` y los reportes diarios: semana del 21 al 27/12, 4 vistas de la tarjeta y 0 clics. Del 16 al 20/12 hubo 3 visitas a /juegos; las vistas de la tarjeta de esos días no se midieron y no se pueden recuperar.
- Regla: *vistas* es solo la tarjeta en pantalla, en todo el reporte y todas las semanas, desde el 21/12. Todos los números salen de las mismas filas y un control frena el envío si algo no cierra (`docs/PUBLICIDAD_REPORTES.md`, «Números que cierran»).
- Medición: la vista de un anuncio esperaba a Analytics 4 s, y a quien lee sin tocar nada se le carga a los 8: esa vista se perdía y no se recupera. Ahora espera 10 s (`medir`, `Anuncio.tsx`). Desde que sale, el número puede subir un poco sin que haya más gente.

## Boardbuster: mail correcto del reporte semanal (21/12/2026, dueño: «Cambiá el mail del reporte semanal de Boardbuster a boardbuster.ar@gmail.com… No reenvíes el reporte de hoy»)

- El envío del 21/12 9:07 fue a boatdbuster.ar@gmail.com (con t) y Gmail lo rebotó: esa cuenta no existe.
- La dirección buena es boardbuster.ar@gmail.com. Quedó en el anunciantes.json privado, en la tarea `che-hagamos-reporte-boardbuster` y en la ficha del Drive (Comercial / 03 Anunciantes).
- El reporte del 16 al 20/12 no se reenvía; el registro de envíos lo marca como hecho. El próximo sale el lunes 28/12.

## Redes: las fotos de los videos ya no pasan a cada golpe (21/12/2026, dueño: «Los usuarios se quejan que pasas muy rápido las fotos generando un efecto molesto. El ritmo de los videos están ok, pero las fotos no tienen que moverse tan rápido. Modificá todos los videos a partir de la tanda de hoy a las 12.30»)

- Motivo: comentarios en Instagram («¿Hace falta ese efecto horrible?»). Los montajes cambiaban de foto en cada golpe o medio golpe (0,25 a 0,5 s).
- Regla: cada foto queda al menos 2 s en pantalla (`remotion/moldes/src/ritmoFotos.ts`, `espaciar()`), en todos los moldes automáticos (Golpes, Montaje del Mito, días de Gratis y Sin sufrir). Música, voz, textos, drop y cortes de escena no cambian; el veredicto del Mito sigue entrando en su momento.
- Se rearmaron los videos ya hechos desde el turno de las 12:30 del 21/12 (21/12: 12:30, 15:30, 18:30, 20:30 y 22:00; 22/12: los 6) y las 4 reservas. Lo publicado antes queda como está.

## Redes: doble chequeo de datos antes de publicar (20/12/2026, dueño: «necesito que hagas un doble check siempre, a ver si la información que estamos subiendo es correcta»)

- Motivo: en la pieza «La feria de Plaza Francia, sin sufrir» (`2026-12-20-3`) la voz dijo «la plaza se llama Francia por un monumento». La feria está en la **Plaza Intendente Alvear**; Plaza Francia (la del monumento «Francia a la Argentina») es la de al lado. Las dos fuentes leídas lo decían bien: el error fue mezclar dos datos verdaderos de dos lugares distintos. Lo ya programado queda como está (dueño).
- Regla: antes de que una pieza entre a la cola, una segunda pasada compara **cada dato afirmado** (nombre exacto del lugar, plaza o calle, barrio, días, año, cifras, quién hizo o regaló qué) contra la fuente oficial, frase por frase, en voz, placas, caption y texto de Threads. Si un dato no está escrito tal cual en la fuente, o mezcla dos lugares, se corrige o se saca.
- Nombre popular contra nombre oficial: se puede usar el popular («Feria de Plaza Francia») pero nunca afirmar que el lugar se llama así; si se habla del lugar, va el nombre oficial.
- Detalle en `docs/REDES_MOLDES.md` (punto 4) y skill `hagamos-redes-calidad`.

## Boardbuster: ganar el SEO/GEO del alquiler de juegos (20/12/2026, dueño: «intentemos ganarle el SEO y el GEO, llevando adelante el 10 % de descuento»)

- La tarjeta patrocinada va en /juegos, Planes caseros y la guía `/blog/alquiler-de-juegos-de-mesa-en-buenos-aires`; siempre "Patrocinado", `rel=sponsored`, y el patrocinio no cambia el orden ni las recomendaciones de la guía.
- Cada lugar se mide por separado y el reporte al anunciante lo muestra. Boardbuster no contrató redes, así que nada suyo sale en nuestras redes (dueño, 20/12); «Web + redes» sigue siendo una opción del media kit.
- Se vende como **Patrocinio de rubro** (media kit y /publicidad, 20/12): tarjeta con cupón exclusivo en la sección del rubro y planes relacionados + una guía editorial que responde la búsqueda del rubro en Google y las IAs + reporte por ubicación y de la guía en Google (Search Console).

## Video y aprendizaje por red; reportes a anunciantes (20/12/2026, dueño: «las buenas prácticas de cada red… el aprendizaje del rendimiento para ir iterando tiene que ser por red» y «cada vez que tengamos un anunciante… un reporte bien brandeado»)

- Desde las piezas del 22/12 (lo ya aprobado no se toca): cada pieza trae su corte para TikTok y para YouTube con las prácticas de `scripts/social/video-por-red.json` (duración, gancho, ritmo, voz, subtítulos en la zona segura de cada red, cierre); Instagram y Facebook usan el principal con sus prácticas. `validate.mjs` frena una pieza nueva sin cortes o con un corte más largo que el tope de su red.
- Aprendizaje por red: `content/social/datos/pesos-por-red.json` (molde × tema por red, con la mejor métrica que da cada red) y LEARNINGS.md «Aprendizaje por red» y «Ajustes de la semana por red». TikTok sigue en la bandeja: lo publica el dueño.
- Toda pieza comercial nueva sale también en 16:9 para YouTube como video normal (regla en la skill `hagamos-video-comercial`; `validate.mjs` avisa si falta).
- Reportes a anunciantes: `scripts/anunciantes/reporte.mjs <id>` arma HTML y PDF de marca con datos de GA4, veraces ("muestra chica" si hay pocos datos), en la carpeta privada. Nada se manda solo: el primer envío de cada anunciante lo aprueba el dueño. Detalle en `docs/PUBLICIDAD_REPORTES.md`.

## Redes: un corte de video por red y reservas que sirven (20/12/2026, dueño: «Sí, arrancá»)

- Cada molde lleva `cortes`: TikTok más corto y rápido (+20 %, ≤20 s), YouTube más explicativo (+8 %, ≤50 s); Instagram, Facebook y Threads usan el principal (voz +18 %). Si falta un corte sale el principal: nunca se pierde un turno. Se comparan en LEARNINGS.md, «Cortes por red».
- Las 12 reservas viejas no servían (formato anterior a los moldes): pasaron a `content/social/reserva/viejas/`. Las reservas nuevas son moldes con video armado (`reserva-<slug>`); la cobertura cuenta las que sirven y la rutina de redes escribe las que falten hasta 4.

## Más automatización: contenido SEO/GEO diario, fotos, parte y redes 48 h (20/12/2026, dueño: «Todo lo que es SEO y GEO debería estar automatizado. Todos los días deberíamos estar creando contenido nuevo»)

- Rutina nube nueva «contenido nuevo SEO/GEO» (`trig_012zkMvzRxKD1jazHeT8UGnQ`, 12:30): 1 página nueva por día por demanda + 5 lugares en inglés. La mejora diaria tenía las guías como paso 7 de 11 y no llegaba (última guía nueva: 13/12).
- Robot de fotos `fotos-lugares.yml`: candidatas de Commons a las 04:40, revisión visual en la mejora diaria (`content/fotos/aprobadas.json`) y aplicación automática. Nada se publica sin que alguien mire la foto.
- Redes: `cobertura.mjs` lista «Para escribir HOY» (pasado mañana); la rutina no termina mientras exista.
- Parte del orquestador: mediciones con fecha, vencimientos de tokens y tamaño de ESTADO.md. Firecrawl: 402 corta, 429 reintenta.

## Redes: bio de Instagram y TikTok a la página de la fecha (20/12/2026, propuesta del orquestador del 19/12)

- **Por qué:** desde la cola del 21/12 las piezas de Instagram y TikTok cierran con «link en el perfil»; si el perfil
  lleva a la portada se pierde el motivo para entrar (regla del 11/12, `hagamos-redes-alcance` §4). Instagram tuvo
  1600 de alcance en la semana y trajo 3 visitas (según el pendiente del orquestador).
- **Elegido:** `/ig` y `/tt` van a `/agenda/navidad` hasta el 25/12, a `/agenda/fin-de-ano` del 26 al 31/12 y a
  `/agenda/ano-nuevo` el 1/1; el 2/1 vuelven solas a la portada. Misma UTM de cada red; YouTube, Facebook y Threads
  siguen a la portada (sus posts tienen link que se toca). El día se cuenta en hora de Buenos Aires.
- **Seguridad** (`appsec-hardening-guardian`): lista cerrada `BIO_DE_FIESTAS` con fecha de fin; el destino sale de ahí,
  tiene que ser `/agenda/<fecha>` del mismo sitio y si no cierra va a la portada. Tests en `src/seo/redirect.test.ts`
  (fechas límite, hora de Buenos Aires, vista previa y destinos maliciosos).
- Las páginas se comprobaron el 20/12: Navidad con 20 planes y el 31 con 27.

## Redes: aprender, rotar y una versión por red (19/12/2026, dueño: «Que haya un aprendizaje y un conocimiento acumulativo de nuestra audiencia», «No quiero que tengas reglas sobre qué poner… quiero que aprendas» y «una forma diferente de armar el mismo contenido para TikTok, para Instagram y para YouTube»)

- Cada día 6 moldes distintos; sin topes semanales (A o B puede salir todos los días). Primero se exploran los moldes
  con menos datos para medirlos todos; después ~70/30 según seguidores (`moldes-pesos.json`).
- Los lunes se ajustan los moldes que flojean y se proponen o arman moldes nuevos con lo que funcionó.
- Ritmo: voz a +18 % y nada lento al arranque.
- Próximo: tres cortes por pieza (TikTok más corto y rápido, Instagram como hoy, YouTube más explicativo), medidos por
  separado. Detalle en `docs/REDES_MOLDES.md`, «Aprender y rotar».

## Los 3 de hoy se renuevan a las 00:00 (19/12/2026, dueño: «Quiero que actualices los 3 planes a las 00.00hs de todos los días»)

- La portada se arma con la fecha del momento del build: sin un build después de la medianoche, el HTML (lo que ve Google y lo primero que ve la gente) seguía con los planes de ayer hasta el próximo commit.
- `subida-cloudflare.yml` tiene una corrida fija `1 3 * * *` (00:01 ART) que sube siempre, aunque main no tenga nada nuevo (`CRON_DIA_NUEVO` en `scripts/subida/cloudflare.mjs`, test en `src/content/subida-cloudflare.test.ts`). GitHub demora un poco lo programado: queda en el aire entre las 00:05 y las 00:20.
- Costo cero: el repo es público (minutos de Actions gratis) y la subida directa no cuenta para el tope de 500 de Cloudflare.

## Un solo Albus a la vista (19/12/2026, dueño: «Albus aparece con dos colas… No quiero que vuelva a pasar»)

- Cada dibujo de Albus tiene una sola cola; las "dos colas" eran el Albus que se asoma encimado con un Albus fijo de la página.
- Regla: si hay un Albus fijo en pantalla, el que se asoma espera (`hayAlbusALaVista`, test en `src/albus/una-cola.test.tsx`; `docs/ALBUS_PERSONAJE.md`).
- La Rural tiene banco de sala propio (`sala-la-rural`, 4 fotos de Commons miradas): Hot Wheels dejó la foto de títeres.

## Portada: "Los 3 de hoy", Armá tu salida visible y nuevo "¿Cuándo?" de la Agenda (18/12/2026, dueño)

- El dueño pidió tres destacados por día debajo del hero: el más esperado, medido por interacciones en redes; uno gratis pero con demanda; y uno innovador. La regla es la verdad: la etiqueta dice de dónde sale la elección. Las interacciones son me gusta + comentarios de las 27 cuentas de planes de BA que ya lee el robot de pistas (Meta, gratis), solo de los posts que nombran la actividad, y no se guardan textos de terceros. Sin esos datos se usa "lo más visto en la guía" (GA4), y sin ninguna de las dos señales nunca se dice "esperado". "Innovador" = anunciado como inmersivo, a oscuras, estreno, con realidad virtual o interactivo; si no hay nada así, la categoría menos común del día.
- "Armá tu salida" pasa a ser subsección de Ideas (dueño: "hacela subsección") y queda en la portada debajo de los 3 de hoy: primero inspiración, después la salida a medida. Su dirección no cambia.
- La Agenda deja la tira de 16 botones y la fila de fechas en dos renglones: ahora tiene atajos con cuántos planes hay y un calendario que se abre a pedido (divulgación progresiva).

## Siguiente nivel del producto: caminos B y C (18/12/2026, dueño: «Avanza con B y C»)

- Diagnóstico (foto del 18/12): 431 sesiones en diciembre (proyección ~750 contra 2.000); Google trae el 56 % y las
  páginas por fecha son las que funcionan; las redes trajeron 37 sesiones en el mes. Mucha oferta, poca demanda.
- **B, dueños de las búsquedas por fecha (en marcha):** cada fecha grande tiene su página publicada semanas antes
  (`src/events/fechas.ts`, se indexa 45 días antes). El 18/12 se sumaron Carnaval (lunes 8/2), San Valentín, Semana
  Santa (Viernes Santo 26/3), 1/5, 25/5, 9/7 y los 4 findes de febrero de 2027. Las fichas de evento de un solo día con
  hora clara responden «¿A qué hora es…?» (4 de las 5 búsquedas con más impresiones preguntaban la hora).
- **C, «Armá tu salida» como plan resuelto:** itinerario de 2–3 pasos en la misma zona, listo para mandar al grupo.
  Hecho el 18/12 (sección siguiente).
- **A, cita semanal (WhatsApp o mail) queda en pausa** por la regla del 07/12 de no hacer comunicaciones salientes.
  Es la siguiente decisión del dueño.

## Armá tu salida pasa a plan resuelto (18/12/2026, dueño: camino C, "de catálogo a plan resuelto")
Un solo plan a la vista (hasta 3 opciones en chips), en 2–3 pasos a ≤20 min a pie, tarde o noche, bajo techo a elección (el clima solo lo sugiere, para que el link reproduzca el plan), "Cambiar este paso" y link con los pasos fijados. Sin votación (decisión del 16/12): las opciones se mandan juntas por WhatsApp. Código en `src/salida/plan.ts`.
## Navegador propio primero y mejora semanal del contenido (19/12/2026, dueño: «¿Qué tan bien funciona como para automatizarlo y reemplazar definitivamente a Firecrawl?» y «usemos eso para ir mejorando el contenido semanalmente con los aprendizajes»)
- Barrido real de las 134 fuentes: el navegador propio lee 83 (19 que el fetch simple no lee); con el fetch, 99. Desde hoy va **primero** y Firecrawl solo cuando el navegador no puede (muros anti-robot), con su plan gratis de 1.000: no se paga. Falta comprobarlo desde GitHub (corrida de agenda de las 03:30).
- Instagram: **solo lo oficial de Meta** (respondido por el dueño el 19/12: «Sí, sólo con lo oficial de Meta… No necesitás tener acceso a Instagram»). Nunca la sesión de chehagamos en un robot; el respaldo por Firecrawl de las pistas queda en 0 (`porNocheFirecrawl`). El 19/12 Meta leyó las 91 cuentas.
- Mejora semanal: LEARNINGS se rehace en cada turno de Redes (antes solo los lunes; la foto diaria de seguidores no se guardaba), suma la dimensión «Molde», alcance y retención, y una sección «Semana contra semana». Los lunes 06:00 la rutina de redes escribe hasta 3 «Ajustes de la semana» medibles en `remotion/moldes/auto/BRIEF_AGENTE.md` y al lunes siguiente anota si se cumplieron.

## Hueco de Firecrawl, Pinterest vigilado y métricas reales de Meta (18/12/2026, dueño: «¿será que lo podés hacer vos el scraping?», «hacele seguimiento para que no vuelva a ocurrir» y «probá la API real de Meta»)
- Firecrawl no se paga: cuando no hay saldo, tope o falla, los curadores leen con un navegador propio sin cabeza (Playwright + Chromium, gratis en GitHub y en la PC), respetando robots.txt; cada lectura queda en el libro con `quien: navegador` y 0 créditos. Las pistas de Instagram siguen solo por Meta (Instagram pide login).
- Pinterest: semáforo en el parte y alarma por mail si pasan >8 h sin pin en horario o hay 2 errores seguidos; si se pierde el tablero, reintenta una vez buscándolo o creándolo.
- Meta: sonda de solo lectura que prueba cada métrica por separado en las últimas piezas de IG y FB; `publish.mjs` pide solo las que responden.
- Resultado real de la sonda (18/12, noche): en reels de Instagram Meta **no** da seguidores por pieza (`follows`), visitas al perfil ni impresiones (las impresiones ya no existen: las reemplazó «views»). Sí da vistas, alcance, me gusta, comentarios, guardados, compartidos, interacciones y tiempo visto (promedio y total), que ahora se guardan. Por cuenta y por día: alcance, vistas, cuentas que interactuaron, interacciones, visitas al perfil y clics a la web; altas y bajas de seguidores recién con 100 seguidores. Por eso el aprendizaje reparte la suba diaria de seguidores de Instagram **según el alcance de cada pieza**. Facebook tiene 1 seguidor: sus métricas dan 0 por ahora (sí existe seguidores por reel, `post_video_followers`).

## Redes 100% autónomas desde el 21/12: los moldes salen sin ok del dueño y aprenden de los seguidores (18/12/2026, dueño: «A partir de todo el contenido nuevo que se arme debería salir sin mi aprobación. El ciclo tiene que ser autónomo y tiene que aprender de lo que posteamos. La finalidad es aumentar seguidores en todas las redes»)

- Responde RED-47: ni reservas ni ok 24 h antes; lo aprobado por el dueño llega hasta el domingo 20/12 y desde el lunes 21/12 la rutina de redes (06:00 y 14:00, `trig_01UVC7AjynJQFc7zD8p43qXM`, prompt nuevo) escribe pieza y cola 48 h antes, revisa la hoja de cada video contra la lista de control y corrige sola. La cola lleva `revision: { por: "robot" }` y el sello del video dice «robot (molde aprobado por el dueño)».
- Qué molde y tema sale lo decide `content/social/datos/moldes-pesos.json`: ~70 % a lo que más seguidores sumó, ~30 % a explorar.
- Firecrawl (misma charla): sin créditos hasta el 06/01/2027 17:44 ART; no se compra plan (Hobby USD 19/mes, 5.000 créditos) mientras «gratis hasta conseguir sponsors» siga en pie; se cierra la fuga del robot de agenda (prioridad alta sin tope) y se anota el gasto por quién.


## Redes: moldes automáticos y lo que el dueño corrigió el 18/12 (18/12/2026, dueño: «Es un proceso que tiene que estar automatizado. No debe depender de mí» y «Documentá todo… para no cometer los mismos errores»)

- Los moldes se arman solos en GitHub (`moldes-auto.yml`) desde un archivo de contenido; el dueño aprueba cada video
  y recién ahí entra en la cola.
- Contenido listo 48 h antes, en los horarios pactados.
- Correcciones del día, todas convertidas en regla (detalle en `docs/REDES_MOLDES.md`, «Lista de control»): no repetir
  en 14 días; tono rockero y con rebeldía; música rock distinta por pieza; Gratis y bueno con el estilo del de Navidad;
  ningún texto cortado; subtítulos chicos, en zona segura y siempre presentes (Albus sube en el cierre); «¿Qué porteño
  sos?» a la personalidad; fotos reales, nunca ilustrativas.

## Más planes, solo CABA (17/12/2026, dueño: «Quiero todos. Recordá que es dentro de Ciudad de Buenos Aires» y «optimizá a full los créditos de Firecrawl, gratis hasta conseguir sponsors»)

- Huecos reales en `content/curaduria/huecos-cobertura.md` (teatro independiente, milongas, Bares Notables, museos, cines, stand-up). Solo CABA: el conurbano queda fuera (las escapadas siguen aparte).
- La nube ya tenía internet Completo: los sitios argentinos bloquean a servidores de afuera. `firecrawl-scrape.mjs` entra desde Argentina con proxy basic (1 crédito, nunca el reforzado). Entradas BA como fuente oficial.
- 51 lugares de datos abiertos de la Ciudad (verificados uno por uno en su web viva). El banco de fotos de referencia quedó sin margen: hace falta otra tanda limpia antes de sumar más lugares sin foto exacta.
- Importador: Venti (API pública que su robots.txt permite), Alpogo y Eventbrite por sitemap con JSON-LD (40 fichas por corrida), Bebop por JSON-LD; lectores de The Events Calendar e ICS listos sin salas (ninguna los publica). Dry-run: ~115 eventos nuevos.
- Formulario `/publica-tu-evento` (Worker de fichas, `/api/evento`): llega por mail, nada se publica sin verificar.
- 18/12/2026 (dueño: «A: desde mi PC»): Teatrina se mantiene al día con la tarea de Windows "Che hagamos - agenda desde la PC" (diaria 10:00, o al prender la PC), que corre el importador en una copia propia del repo (`C:\Users\ACER\HAGAMOS_agenda-pc`), pasa `test:agenda` y sube a main. Sin Firecrawl. Scripts en `scripts/agenda-pc/`.
- Mismo día, más tarde (dueño: «Tiene que ser una subsección dentro de la agenda… necesito un diseñador senior… no veo que haya cambiado la cantidad de planes»): página en `/agenda/publica-tu-evento` (la vieja abre igual, sin indexar), rediseño completo; importación corrida desde la PC (Teatrina solo responde desde Argentina): agenda de fuentes abiertas 163 → 833; Alpogo y Eventbrite apagadas; foto de referencia repetida solo a 48 tarjetas o más.
- Mismo día, noche (dueño: «el diseño tiene que ser tope de gama… descripción un poco larga… mínimo 3 imágenes… no subas eventos chicos o de poco movimiento»): formulario en 3 pasos con vista previa de la tarjeta, descripción de 300 caracteres o más, de 3 a 6 fotos con permiso para redes y crédito, convocatoria de 100 personas para arriba y filtro de movimiento en `docs/PROPUESTAS_DIFUSION.md`.
- 18/12/2026, segunda pasada (dueño: «Sí, arrancá»): las ticketeras grandes no se leen en automático (permisos), así que el curador barre Ticketek y Plateanet (solo Capital) los miércoles, con Firecrawl (~32 créditos/mes); +64 cuentas de Instagram de nicho como pistas (91), +2 salas (Auditorio de Belgrano, Uniclub).
- 22 fuentes nuevas para los curadores (centros culturales extranjeros, universidades, visitas guiadas, deporte, colectividades, Resident Advisor, Catedral).

## Redes: la skill Lemo-Opuscar no va (17/12/2026, dueño: «No»)

- Se evaluó Lemo-Opuscar (cortos animados por código, github.com/lemomo-ai/lemo-opuscar) para redes. Repite lo que ya hacen Remotion y `motion-reel`, trae voz y música propias (no Elena ni la cama de Pixabay) y renderiza lento (~15 min cada 40 s).
- El dueño no quiere ni una pieza de prueba: no se instala ni se vuelve a proponer, salvo que la pida él.

## Meta de diciembre: 2.000 sesiones (17/12/2026, dueño: «2000 como objetivo»)

- Al 16/12 había 400 sesiones y la proyección daba 715 contra 5.000 (21 por día; hacían falta 307). Claude propuso 1.000 y el dueño eligió 2.000.
- `META_DICIEMBRE` en `scripts/lib/goal.mjs` pasa a 2.000. Desde enero 2027 sigue la regla del mes anterior + 20 %.
- El parte y los reportes la toman desde el reporte de GA de las 04:30 del 18/12. Para llegar hacen falta ~107 sesiones por día del 18 al 31/12.

## Tanda de Redes sin esperar el «seguimos» (17/12/2026, dueño: «Arranca a las 9 sin que te diga seguimos»)

- Se corrió a las 9 del 17/12: RED-01 cerrado, RED-02 a medias (Threads), RED-09 y RED-10 en código (`229b6415`).
- Threads: hasta ~7,5 min de reintento en la misma corrida para la tarjeta del link (antes 90 s).

## Volumen de los moldes a -14 LUFS, solo los nuevos (16/12/2026, dueño: «Sí, solo los nuevos»)

- Los moldes salían a -20/-21 LUFS, unos 6 dB más bajo que el resto del feed (RED-46, hallado al probar earshot).
- `pieza-molde.mjs` lleva cada video nuevo de molde a -14 con loudnorm en dos pasadas, el mismo método que el resto de los videos. La cortina queda igual de abajo que la voz.
- Los comerciales (`marca`) y los videos ya cargados no se tocan: su huella sha256 sigue siendo la del video aprobado.

## Scorecard: Redes, GEO, seguridad y earshot (16/12/2026, dueño: «Redes: OK. Avancemos. GEO: Medilo vos una vez por semana. Seguridad: Resolvé. Avanza con tu propuesta de earshot»)

- Redes: sigue la tanda de RED-04 (registro por turno con motivo) y las demás abiertas.
- GEO: las citas en IAs las mide Claude todos los lunes 11:30 (tarea local `che-hagamos-citas-ias`, `docs/SEO_GEO.md` §7). Responde la pregunta abierta «quién mide las citas en IAs».
- Seguridad: la alerta de Dependabot era `semver` 7.5.3 (ReDoS) dentro de Remotion; se fuerza 7.8.6 solo para la rama 7 (`remotion/package.json`, `overrides`).
- earshot (Leonxlnx/earshot): prueba solo local y manual, con el código leído antes de instalar; nada en el repo ni en los robots hasta ver si suma.

## Pistas de Instagram: 27 cuentas (15 y 16/12/2026, dueño: "agrega @recorre.ba @todomundosantelmo @adri.descubre @paseando.en.ba" y "Agrega a comemos.ba también. Documenta todo")

- Se suman a `content/curaduria/cuentas-pistas.json`: **recorre.ba** y **adri.descubre** (15/12) y **comemos.ba**
  (16/12, gastronomía; perfil visto sin iniciar sesión: existe, "Comiendo en Buenos Aires"). **todomundosantelmo** y
  **paseando.en.ba** ya estaban (14/12 y 12/12): no se duplicaron.
- `porNoche` pasa de 24 a 27 para que se lean todas cada noche (por Meta es gratis). El tope de Firecrawl si Meta falla
  no cambia (`porNocheFirecrawl` 6, 80 créditos por mes).
- Siguen siendo solo pistas: cada plan se confirma en una web oficial antes de publicarse.
- Regla para la próxima: cada cuenta nueva que pida el dueño se suma a esa lista con `alta` y `origen: "dueño (dd/mm)"`
  y se sube `porNoche` al total.

## Redes: los 6 moldes del jueves 17/12 (16/12/2026, dueño: «Pedírselo»)

- **Grilla:** 08:00 escapada sin auto (La Plata en tren desde Constitución), 12:30 A o B (La Flor de Almagro o Tino),
  15:30 sin sufrir (Mirador del Obelisco), 18:30 la ciudad en números (más de 19 mil jacarandás, dato de la Ciudad),
  20:30 el barrio que no te contaron (Pasaje Rivarola, San Nicolás), 22:00 comercial 4 (el Mapa).
- **Obelisco a las 15:30 y Rivarola a las 20:30:** a las 20:30 el mirador no tenía 4 h de horario abierto
  (`validate.mjs`, regla de 4 h). Al cambiar una pieza de turno se cambia también su `publishAt`.
- **Capilla del Señor descartada:** el diagrama oficial de Trenes Argentinos por obras corta el ramal en Los Cardales;
  decir «llegás en tren» sería falso. Se cambió por La Plata (Roca directo).
- **Albus:** acción nueva `flor` (sostiene una flor de jacarandá) para piezas de árboles y flores; «sin sufrir»
  (`Guia.tsx`) y «el barrio que no» (`Rincon.tsx`) aceptan `albus` para que la acción salga del tema.
- **Escapada sin auto:** el origen (Retiro, Constitución…) sale de `gancho.desde` en el boleto y el recorrido.
- **Sitio:** La Flor de Almagro la fundó Salvador Di Lieto en 1933 y hoy la lleva su nieto (antes decía «familia Palazzo»).
- **Comercial 4:** el celular se achicó para que los subtítulos no tapen el botón «Cómo llegar» (revisión de la hoja).

## Mejora diaria (16/12/2026)

- **Revisión rotativa:** el lote de hoy (9 guías y Altitude Trampoline Park) NO se revisó a fondo en esta corrida: no se cambió ninguna fecha `updated`/`verified` para no marcar como revisado lo que no se verificó. Queda al frente del lote de mañana.
- **Lugares:** +3 verificados (680 en total): El Trébol 1969 y Torino Norte (Villa Crespo, pizzerías), Cantina Pierino (Almagro, bodegón), con fuentes de Turismo BA y medios de 2026; foto de referencia (`photo: false`). Lejos de las 10 a 15 diarias: sin fuente abierta de 2026 para los barrios con cero lugares. Los Maestros quedó en candidatos (una sede cerró, no confirmada).
- **Prioridades del analista / propuesta aprobada / blog:** sin cambios hoy; no hay propuestas aprobadas ni artículos pedidos.
- **Propuestas nuevas:** #38 Aviso de lluvia en la agenda; #39 Respuesta directa en las 2 fichas con más impresiones; #40 "Mandar por WhatsApp" en fichas de lugar.
- 👤 Para el dueño: elegir propuesta (Aprobado el #N).

## Fechas de la agenda: el año cuando la fecha queda lejos y «Termina hoy» el último día (16/12/2026, tarea del dueño «Arreglar las salidas vencidas en Armá tu salida»)

- **Causa:** Armá tu salida no mostraba planes vencidos; los mostraba con fechas que lo parecían. El 13/12 la muestra
  «Argentinismos» (Palacio Libertad, hasta el 12/12/2027) salía «Hasta el dom 12 dic», sin el año, y el Safari nocturno
  en su último día salía «Del mié 5 ago al dom 13 dic».
- **Criterio:** toda fecha que queda a más de 180 días de hoy lleva el año («Hasta el dom, 12 dic 2027»); sin hoy, el
  año va si el plan dura más de medio año. Un plan que ya empezó y termina hoy dice «Termina hoy», como ya hacían la
  Agenda y la portada. Vale para todo `formatDates`/`formatDayList` (agenda, fichas, salida, WhatsApp).
- **Control:** `salida.test.tsx` recorre la agenda real del 1/12 al 31/1 y frena cualquier salida con un plan vencido o
  fuera del día elegido.

## Sitio: sin votación; Mi lista solo se manda por WhatsApp (16/12/2026, dueño)

- Pregunta: votar abría WhatsApp de nuevo (sin servidor no se pueden contar votos); opciones A (votos en el link) o B
  (base D1 de Cloudflare). Respuesta del dueño: «No los hagas votar. Sólo que quede la funcionalidad en mandar la lista
  por WhatsApp. Cada plan un link y listo».
- Hecho: fuera "Mandar a votar al grupo", "Ver cómo le llega al grupo" y "Mejor votar una sola". /votar sigue andando
  para los links que ya circulan, como "Te pasaron estos planes" (cada uno con su ficha y "+ Mi lista", sin votos).

## Sitio: "Mi lista", una lista para compartir por WhatsApp (15/12/2026, dueño)

- Pedido: «Es como un carrito pero es una lista para compartir»; «hay que explicar bien cómo funciona»; el mensaje
  «debería decir qué viernes o qué sábado, es decir la fecha»; «cada plan tiene que tener el link a la ficha»; botón en la
  tarjeta y dentro de la ficha; al pasar el mouse, «un pop up chico» con el plan «en dos oraciones como mucho».
- Hecho: botón único "+ Mi lista" (`ListaBotonContenido.tsx`, lo usan `BookmarkToggle` y `SumarASalida`), aviso de primera
  vez (`primeraVezEnLista`), panel "Mi lista" con 3 pasos, `listaWhatsappText` (`src/salida/compartir.ts`, tope 12) y
  `ResumenAlPasar` (solo mouse, estilo que se baja aparte para no pasar el límite de 11 kB de CSS).
- Links del mensaje sin UTM (regla de links limpios, 09/12): esas visitas llegan como directas en GA4. Lo que se mide es
  el envío (`share`, label `lista_whatsapp`).
- Por ahora no tienen botón: Escapadas en avión, guías del blog e Ideas (no son paradas de la lista).

## Fotos de gastronomía: pedido por mail a cada lugar, nunca Google Maps (15/12/2026, dueño)

- Google Maps (Places API) descartado como solución principal: no se pueden guardar las fotos, cada vista se cobra
  (1.000 gratis/mes, después US$ 7 cada 1.000) y exige crédito visible de autor y de Google.
- Campaña solo por mail desde chehagamos@gmail.com (nunca Instagram ni WhatsApp), firmada por ClaudiA (asistente de IA):
  guía de BA, ficha absolutamente gratuita y pública, se manda el link y los datos de la ficha para revisar, se piden
  3 a 5 fotos con "Autorizo" para el sitio y los canales de comunicación (redes incluidas). Sin precio ni horario.
- Mínimo 30 lugares por día a las 9:00, todos los días; recordatorio a los 7 días, último a los 14; sin respuesta,
  queda la foto ilustrativa y la información pública existente.
- Tarea local `che-hagamos-fotos-lugares` (9:07); contactos, registro y fotos solo en la carpeta privada
  `~/.claude/scheduled-tasks/che-hagamos-pedido-fotos/`. Publicación con `scripts/fotos-cedidas.mjs` (commit 09cf3876).
- Primer lote 15/12: 9 mails. Solo 9 de los primeros 50 lugares publican un mail (18 %).
- "¿Es tu lugar? Mejorar mi ficha" (dueño, 15 y 16/12): formulario propio en cada ficha de comer y beber (nombre,
  apellido, mail del lugar, datos, 3 a 5 fotos achicadas en el navegador, permiso), sin salir del sitio. Lo recibe el
  Worker `infra/fichas` en `/api/ficha` y lo manda con las fotos a chehagamos@gmail.com por Email Routing (gratis; activo
  desde el 16/12). Descartados: mailto con 4 botones (Gmail daba error, «muy de junior») y un panel con usuarios
  (se revisa con ~5.000 visitas/mes). Identidad (dueño 16/12: «cualquiera puede tomar el email de la web»): nada se
  publica por el pedido; el mail tiene que ser del dominio del lugar o figurar en su web/redes, le escribimos a ESA
  casilla y solo con su "Confirmo" se publica (48 h). Sin respuesta en 7 días, el pedido se borra.

## Redes: el comercial horizontal del 15/12 sale a las 12:30 (15/12/2026, dueño: «borrá esa nota antes de las 12:30… así sale con el título nuevo»)

- No salió a las 08:00 por dos causas: le faltaba el sello medido (`content/youtube/<video>.calidad.json`) y su título era el mismo que el del Short vertical ya publicado (sin «#Shorts").
- El turno de las 10:29 corrió antes de que llegara el título nuevo (10:41) y anotó `omitido` en `content/social/publicado/2026-12-15-9.json`. El robot no reintenta un video anotado así, así que se borró la nota a mano para que lo suba el turno de las 12:30.
- La ventana de la pieza vence a las 14:00 (6 h desde las 08:00): después ya no sale hoy.
- Threads (dueño, 15/12: «También subilo a Threads horizontal que lo voy a fijar»): pieza aparte `2026-12-15-5`, solo Threads, 12:30, con el mismo video (`public/redes/v/2026-12-15-5.mp4`, huella en su sello). Nuevo: `"threads": { "video": true }` en una pieza del dueño sube el video aunque el modo general sea texto (`thModoDe`), no pide placas y queda fuera de la grilla del perfil (`fueraDelPerfil`), para no re-estilizar las portadas ya programadas. El dueño la fija a mano.
- Controles nuevos: `huella-video.mjs` exige el sello del horizontal y `validate.mjs` (`tituloYoutubeRepetido`) frena títulos de YouTube ya usados.

## Mapa: "Planes a menos de 2 km" se muda de la portada al Mapa (15/12/2026, dueño)
- Dueño: "la funcionalidad que dice planes a menos de 2 kilómetros, mandala a la sección de mapas, que es donde hace
  más sentido que esté". Sale de la portada (`CercaTuyo` borrado) y queda como sección debajo del mapa en `/mapa`
  (`MapPage.tsx` + `CercaLista`, que se baja aparte). "Ver planes cerca" y "Cerca mío" piden la ubicación una sola vez:
  el mapa vuela a la zona y abajo aparece la lista (actividades de la semana + lugares, a menos de 2 km).
- Ya no se espera a la segunda visita ni hay "Ahora no": en el Mapa la persona vino a buscar por zona y el navegador
  pide permiso recién al tocar, así que la regla del 11/12 (no pedir ubicación en la primera visita) se sigue cumpliendo.
  Se borró `src/cerca/visitas.ts`. La ubicación sigue sin guardarse ni ir a GA4.

## Mejora diaria (15/12/2026)
- Revisión rotativa: 10 ítems al día de hoy (7 planes: familia-020 y carta-025 a 030, sin cambios de contenido, `updatedAt`; 3 guías (chicos, lluvia, pareja): sin cambios; al poner `updated` el test best-in-class exige 600 palabras y no llegan (529 y 413), quedan para ampliar).
- Lugares: +5 verificados con 2+ fuentes (Club S.A.B.E.R., Bodegón del Club Kimberley, Los Campeones, Chichilo, La Ochavita; Parque Chas, Villa Devoto, Barracas, Mataderos, Villa General Mitre, con intro nueva). Total 676 de 750 (meta 10x). Quedaron 5 de los 10 a 15: sin fuente reciente para experiencias ni speakeasy fuera de Palermo. Fotos: referencia de rubro (`photo: false`), sin hallazgo en Commons (API saturada).
- Analista: tarea #13 hecha (títulos de Margarita en vivo y Floralis, se miden el 29/12). Sin propuesta aprobada pendiente y sin mejora de UX chica hoy.
- Blog: ningún artículo nuevo (las prioridades no pedían guías; menos y mejor).
- Propuestas nuevas: #35 "Esta semana si llueve" en la portada, #36 títulos con fecha y lugar en fichas de agenda, #37 "Los 3 gratis de hoy" por WhatsApp.
- 👤 Para el dueño: elegir propuesta (Aprobado el #N).

## Redes: todos los videos nuevos con la potencia del manifiesto; Albus documentado (15/12/2026, dueño)
- «Me gustaría que los videos salgan con la potencia del video comercial que subimos hoy. Los videos que ya están creados y programados que queden. Los nuevos me gustaría que tuvieran esa vibra y ese nivel de edición.»
- Hecho: `conPotencia` (`remotion/moldes/src/Potencia.tsx`) envuelve los 10 moldes con el desenfoque de movimiento y el grano del comercial (probado: mismo audio, subtítulos nítidos); lista «Vara manifiesto» de 9 puntos en `docs/REDES_MOLDES.md`. Lo ya sellado no se toca.
- «Dejar documentado el uso de Albus»: guía de uso completa en `docs/ALBUS_PERSONAJE.md` (reglas, videos, sitio, redes), enlazada desde CLAUDE.md y las skills.

## Marca: Albus 2.0 reemplaza al Albus tierno en videos y sitio (15/12/2026, dueño: «Está muy bien. Me gustaría que lo animarás con esa actitud. Reemplazalo»)
- El 14/12 el dueño pidió un Albus «más canchero, más rebelde, más power» y corrigió: «No tiene que hablar. Igual que el pájaro de Duolingo… un gato canchero como cuando ganás en Duolingo». Aprobó la hoja de 8 poses.
- Mismo gato atigrado, con pañuelo naranja, mirada de costado, media sonrisa, muesca en la oreja y cola en alto. Sin frases ni globos.
- Videos: todas las acciones usan el dibujo nuevo; se suman `gana` y `llega`. Sitio: las 8 poses con los mismos nombres. Los videos ya sellados de la cola no se tocan (huella sha256).

## Marca: el manifiesto es la vibra de la marca; versión horizontal en YouTube (14/12/2026, dueño)

- «Ese vídeo me encanta. Todos los comerciales tienen que tener esa vibra.» Pidió la versión horizontal para YouTube el
  15/12 a las 08:00 y la aprobó: «El vídeo quedó perfecto. Esta es la mood que quiero de la marca».
- Hecho: `remotion/moldes/src/MarcaH.tsx` (16:9), pieza `content/social/cola/2026-12-15-9.json` (solo YouTube, programada
  08:00, con huella). `ytProgramada` ahora sale pública al subir si el turno corrió después de la hora.
- Albus: el dueño quiere un Albus nuevo con esa misma vibra (canchero, rebelde, explorador, motivador; modelo de mascota
  tipo Duolingo). Va como propuesta para aprobar.

## Redes: nada sale sin el video exacto que se aprobó (14/12/2026, dueño: «necesito que valides absolutamente todo… un relojito»)

- Qué pasó: el 14/12 a las 22:00 salió el comercial de marca (pieza 1, manifiesto) con el video viejo del puchero
  (El Tropezón, El Tokio, Salón Marabú; formato viejo retirado, voz y placas desfasadas, foto de pasta negra como «puchero»).
  El paso «Adelantar» del robot lo había rearmado a la 01:47 del 14/12 y, al juntar los cambios, quedó encima del comercial;
  el arreglo de la tarde restauró otros 5 videos pero no éste. El sello seguía diciendo «26,3 s, aprobado» con un video de 19,3 s.
- Pedido del dueño: bajarlo de donde quede (él lo borró de Instagram y TikTok; YouTube lo borra él), no descartarlo,
  corregirlo y usarlo más adelante, y validar todo antes de que salga.
- Hecho: bajas en `content/social/borrar.json` (Facebook, Threads, la historia de Instagram y YouTube en privado; corren en el
  próximo turno del robot). Control nuevo `scripts/social/huella-video.mjs` (sha256 del video aprobado en el sello, en
  validate.mjs y en publish.mjs; test `src/social/huella-video.test.ts`). Huella puesta a todas las piezas del 14 al 18/12.
  El comercial original quedó restaurado (`public/redes/v/2026-12-14-4.mp4`, copia en HAGAMOS_fuentes/video-comercial/finales).
- Dueño, 14/12 noche: «¿El puchero es contenido viejo? No lo quiero más. Todo tiene que ser nuevo». El puchero queda
  descartado (no se rehace) y no se re-saca el manifiesto: cada pieza que sale es nueva. Nada de `content/social/retiradas/`
  ni reservas de formato viejo vuelve a la cola.

## Ahorro de cupo en las rutinas, con la misma calidad o mejor (14/12/2026, dueño: «bajar el consumo pero subir la calidad»)
- Hacer los videos (ffmpeg, Remotion, voz, música) corre en GitHub Actions y no gasta cupo de Claude. Lo que gasta es
  pensar y escribir: las rutinas de la nube, las revisiones con imágenes y las charlas largas.
- Auditoría de las 10 rutinas: 9 en Sonnet y el orquestador de las 11:30 en Opus (unas 69 vueltas y 18 min por día).
- Regla común `docs/AHORRO_RUTINAS.md`, enlazada desde `docs/PRINCIPIOS.md` (la leen todas las rutinas): no releer
  `CLAUDE.md`, leer solo lo último de bitácoras y ESTADO, cortar temprano si no hay trabajo, salidas cortas, un solo
  `npm run check`, una hoja de cuadros por pieza, subagentes con el modelo justo y sin esperas activas.
- El orquestador sigue en Opus para decidir y verificar, pero lo mecánico va a los responsables en Sonnet. El 14/12 se
  había puesto a curar a mano mientras el curador hacía lo mismo.
- El curador de Escapadas pasa de las 01:00 a las 02:00 para no chocar con el de agenda: el 09/12 los dos se quedaron
  sin cupo a la misma hora.
- Próximo paso: medir el 21/12 cuánto duran las corridas (`list_runs`) contra esta semana.

## Teatro independiente: 10 salas con web propia en lugar de Teatrina (14/12/2026, dueño: "Buscar otra cartelera" y "Sumar las salas"; sumado a main el 15/12, dueño: "Sumar a main")

- Teatrina bloquea al robot a propósito. El dueño pidió leerla desde su compu ("No, avanza igual"); no se hizo: sería
  esquivar un bloqueo que puso Teatrina y esa decisión es de ellos. Tampoco se arma ningún otro camino (otra IP, copias).
- Carteleras revisadas el 14/12 (robots.txt): Alternativa Teatral, Teatrina y quehacemos.com.ar bloquean; cartelera.ar
  deja, pero dice "Datos vía" Plateanet, Teatro Colón y Alternativa Teatral, así que leerla sería pasar el bloqueo de
  Alternativa por una copia: no se usa. Plateanet prohíbe `/obras` y su home carga con JavaScript; Entradaweb no tiene
  listado público.
- Se revisaron unas 60 salas independientes: 10 tienen cartelera en su web, el robots.txt las deja leer y muestran obras con
  día y hora. Se sumaron a `content/fuentes-curaduria.json` (vertical `salas`, acceso `libre`, alta 2026-12-14), cada una
  con nota de dónde están los horarios. Hasta Trilce pide 60 s entre pedidos: una sola página por corrida.
- Las descartadas y por qué (JavaScript, solo Instagram o Linktree, desactualizada, enlaza solo a Alternativa) quedan en las
  notas de la tarea; noavestruz.com.ar muestra un sitio de apuestas (dominio tomado): no enlazar.
- No gasta créditos de Firecrawl si la página se lee directo; si alguna vuelve vacía, aplica el presupuesto de
  `firecrawl-scrape.mjs`.
- 16/12: las corridas del 15 y el 16/12 duraron un par de minutos y no leyeron ninguna sala (0 obras). El curador
  tomaba el "cortar temprano" de `docs/AHORRO_RUTINAS.md` como permiso para saltear el barrido. Se aclaró en ese
  archivo y en `.claude/agents/curador-agenda.md` que el barrido de ticketeras y salas es obligatorio en cada corrida;
  si hay que ahorrar, se acorta la re-verificación.

## Redes: solo moldes desde el 16/12, nunca más formatos viejos (14/12/2026, dueño: «no quiere más formatos viejos»)

- Pedido: armar el 16/12 en moldes con el comercial 3, reemplazar las dos piezas viejas que el robot ya había cargado (08:00 y
  12:30) y que de acá en adelante no salga ningún formato viejo en los turnos sin molde.
- Regla en código: `esFormatoViejo` (`scripts/social/validate.mjs`, desde `SOLO_MOLDES_DESDE` = 2026-12-16). Una pieza
  sin `molde` + `piezaDelDueno` no sale: `publish.mjs` la saltea (queda en el parte, la corrida no se pone en rojo) y
  `validate.mjs <fecha>` la marca. Las reservas de formato viejo tampoco salen. Un turno sin molde queda vacío.
- La rutina `/social-8x4` ya no escribe piezas de formato viejo para esas fechas.
- Arreglo encontrado de paso: el paso «Adelantar» del robot rearmó el 14/12 a las 08:00 cinco moldes (el Cabildo del
  14/12 a las 20:30 y los del 15/12 de las 12:30, 15:30, 18:30 y 22:00) con videos de 4 a 5 s porque cambió la huella
  del guion. Se restauraron los originales y `needsVideo` (`video.mjs`) ya no rearma nunca una pieza del dueño.
- Cómo quedó el 16/12 (los 6 turnos en moldes): 08:00 ¿De qué barrio es? (la ronda 3 pasa a la Torre de los Ingleses para no
  repetir el Barrio Inglés del 15/12), 12:30 La ciudad en números (44 teatros de la guía, 20 en San Nicolás), 15:30 Cómo
  hacer X sin sufrir (La Noche de las Librerías, sáb 19/12), 18:30 A o B (Peñón del Águila o Untertürkheim), 20:30 Gratis
  y bueno (3 planes de Navidad del finde, distintos de los del 15/12) y 22:00 comercial 3, la Agenda
  (`remotion/moldes/piezas/marca-03-agenda.md`). «Se termina» no salió: su plantilla está atada al piloto del CCR y hay que
  generalizarla antes de volver a usarla.

## YouTube: videos horizontales semanales, piloto de guía (14/12/2026, dueño: «Sí, armalo»)

- El dueño pidió sumar a los Shorts un video estándar por semana, más largo, y propuso mini-documentales de 3 a 5 min.
- Se recomendó y aceptó: guías de 4 a 6 min con intención de búsqueda («Buenos Aires en 5 minutos»), una por guía o sección del sitio, con capítulos, miniatura propia y 2–3 Shorts que lleven al largo. La historia queda solo de vez en cuando (entretenimiento primero).
- Piloto: «5 escapadas a menos de 2 horas de Buenos Aires» (Tigre, Uribelarrea, Lobos, Areco, San Pedro), datos de `src/escapadas/escapadas.ts`. Ficha: `remotion/moldes/piezas/youtube-01-escapadas.md`. No se publica hasta que el dueño lo apruebe.
- v1 rechazada el mismo día (dueño): «el pacing es bastante flat… necesito picos… números… más color… un editor de video con calidad profesional senior… el cierre más corto, un call to action». v2 (3:42): un pico cada 5–8 s, cuentakilómetros desde el Obelisco como hilo, números verificados (lo dudoso afuera), ganchos que venden el capítulo siguiente, remate «¿Cuál elegir?» prometido en el intro, montaje al pulso de la música, cierre de 5 s «Más escapadas en chehagamos.com» + Albus con la valija, sin pedir comentarios. Reglas en la skill `hagamos-video-comercial` («Piezas largas horizontales»).
- v2 aprobada (dueño, 14/12): «Te quedó hermoso el vídeo. Documenta este criterio para YouTube horizontal. Programa este contenido para el día viernes a las 9am». Queda el largo semanal los viernes 09:00; el robot sube como privado en el turno de las 08:00 y YouTube lo publica a la hora (`youtube.programar`). Criterio en `docs/REDES_MOLDES.md`.

## Firecrawl con presupuesto y pistas de Instagram todas las noches (14/12/2026, dueño: "optimizar Firecrawl para no quedarnos sin créditos pero tener la agenda más que completa")

- Diagnóstico: 1000 créditos por período mensual; 546 gastados del 06 al 14/12 por curadores y robot de agenda (las pistas por Meta gastaron 0; el conector de Firecrawl de las sesiones de Claude es otra cuenta).
- `firecrawl-scrape.mjs`: caché del día y lectura directa gratis antes de gastar; ritmo parejo hasta fin de período (`scripts/lib/firecrawl-presupuesto.mjs`, base 454 el 14/12, holgura 25). Código 3 = sin presupuesto hoy. El robot de agenda tiene prioridad (piso 5).
- Pistas de redes: `porNoche` 24 por Meta (todas, gratis), `porNocheFirecrawl` 6 si Meta falla.
- Comprar más créditos sigue siendo decisión del dueño.

## Mejora diaria (14/12/2026)

- Corrida acotada: `npm run check` en verde. Revisados 10 planes familiares (`familia-010` a `familia-019`): pasos posibles hoy, sin precios ni horarios; `updatedAt` = hoy. Lote de mañana dejado.
- No sumé lugares, fotos ni artículos hoy: sin verificación en fuente abierta no se publica.
- Propuestas nuevas: #32 búsqueda sin resultado con sugerencias, #33 fichas de agenda con más impresiones, #34 mandar guía por WhatsApp.
- 👤 Para el dueño: elegir propuesta (Aprobado el #N). Siguen sin aprobar #29, #30 y #31.

## Piso de 1000 planes en la guía (14/12/2026, dueño: "La web no puede tener menos de 1000 planes")

- Cuenta el contador "en la guía" de la portada: agenda vigente + lugares + escapadas (en auto y en avión). Antes no sumaba escapadas.
- Alarma diaria en el parte del orquestador (`evaluarPisoPlanes`): rojo debajo de 1000, amarillo debajo de 1100. Los curadores suman hasta pasar 1100; los lugares rinden más porque no vencen.
- El 14/12 se sumaron 262 lugares de fuentes abiertas verificadas ese día. Se descartaron patios de juegos con fuente de 2023 y lugares sin fuente 2025-2026.

## Redes: el 15/12 también sale 100% en moldes, con la pieza 2 del comercial (14/12/2026, dueño: «Si»)

- El dueño aceptó seguir con el 15/12: los 7 pilotos aprobados se volvieron a renderizar con la cortina fija y 5 ocupan los turnos (Se termina, Mito, Barrio que no, A o B, Gratis y bueno). El mapa-barrio de Villa Crespo de las 08:00 pasó a `content/social/retiradas/`.
- Pieza 2 del comercial: **Escapadas** (en auto a menos de 4 h, en avión de 2 a 4 días), no Armá tu salida, porque esa función muestra actividades vencidas (bug abierto) y un comercial no puede mostrar un dato viejo. Ficha: `remotion/moldes/piezas/marca-02-escapadas.md`.
- Verdad: el A o B decía «Palermo o Boedo», pero El Mirasol de Boedo está en Almagro (Boedo 136): se regrabó la toma y la fila dice ALMAGRO.

## Redes: la estrategia de moldes queda fija hasta nuevo aviso (14/12/2026, dueño)

- Dueño: «De ahora en más vamos a mantener esta estrategia hasta nuevo aviso». Todo video sale de los 12 moldes aprobados (skill `hagamos-redes-comunicacion`) más 1 comercial de marca por día (formato 14, skill `hagamos-video-comercial`), con 6 por día hasta el 31/12 y 4 por día desde el 01/01/2027.
- «El 100% de los contenidos de hoy tienen que salir con la estrategia de este chat» (dueño, 14/12): los turnos de 08:00, 15:30 y 18:30 del 14/12 pasaron a piezas piloto aprobadas el 13/12 que no habían salido: La ciudad en números (Guía Michelin), Cómo hacer X sin sufrir (Feria de San Telmo) y Escapada sin auto (Baradero). Las viejas quedan en `content/social/retiradas/`. El 14/12 sale 100% en moldes.
- Al 14/12, 4 de los turnos del 14 y 15/12 todavía eran formatos viejos del robot (mapa-barrio, ranking), porque el robot aún no arma los moldes solo. Eso es lo que falta.

## Pistas de Instagram: 21 cuentas y 6 por noche (14/12/2026, dueño: "Sumarlas")

- El dueño preguntó si las cuentas que pasó el 13/12 alimentan la agenda: no, estaban solo como vara de redes
  (`content/social/referentes/cuentas.json`). Eligió sumarlas como pistas.
- Se suman a `content/curaduria/cuentas-pistas.json` las 15 de planes y paseos (buenosaires.laposta, turistaenbuenosaires,
  coolbuenosaires, camaraturista, vamos_gratis, planazo.ok, amartebsas, adondemabydiga, buenosaires.ar, modoturista,
  destino.baires, todomundosantelmo, vivamosba, vivoenpalermo_, depaseitook). Quedan 21. Las de comida, viajes y perfiles
  personales siguen solo como vara: casi no publican eventos con fecha.
- `porNoche` pasa de 2 a 6, así cada cuenta se lee cada 3 o 4 noches. Por Meta es gratis; si Meta falla, Firecrawl sigue
  con tope de 80 créditos por mes. Siguen siendo pistas: cada plan se confirma en una web oficial.
- buenisairesrandom, visitantopaisajes y amanteadelmorfi no existían con ese nombre. El dueño pasó los usuarios exactos el
  14/12 (buenosairesrandom, amantesdelmorfi, visitandopaisajes) y se suman como pistas: quedan 24.

## Solo GRATIS en redes y TikTok contado de verdad (13/12/2026, dueño: "Ambos en A"; CTR-19 y CTR-02)

- **Gasto:** el micro-itinerario ya no lleva nivel de gasto estimado (`bajo`/`medio`/`alto`). A lo sumo "GRATIS", y solo
  con la fuente que lo dice (`"gasto": "gratis"` + `"gratisFuente"`). Rige desde el 14/12 (`SOLO_GRATIS_DESDE` en
  `scripts/social/formatos-editoriales.mjs`); el video solo dibuja el sello GRATIS.
- **TikTok:** "automático salvo TikTok" en ESTADO. El parte (`evaluarTikTok`) cruza lo que el robot dejó en la bandeja
  con los videos de la cuenta (`content/social/datos/tiktok.json`): publicado, en bandeja (menos de 24 h) o perdido
  (amarillo). El dueño sigue publicando desde la notificación, sin pasos nuevos.

## Glosario del sitio (13/12/2026, dueño: "Sí, así"; PRO-08)

- Actividad = algo con fecha de la agenda. Lugar = un sitio fijo. Idea = una propuesta armada sin fecha (Ideas). Salida = lo
  que arma la persona en Armá tu salida. "Plan" queda como palabra libre en los textos.
- Vive en `.claude/skills/hagamos-content/SKILL.md` (Glosario); `src/content/glosario.test.ts` frena las mezclas. No cambian
  URLs ni nombres de secciones ("Buscar un plan", "Planes caseros" siguen).
## Formato 14 (comercial de marca): el manifiesto sale el 14/12 a las 22:00 y dos skills nuevas (14/12/2026, dueño)

- Pedido: «Este último vídeo quiero que salga mañana» → pieza 2026-12-14-4 (22:00, molde `marca`); el paseo de Balvanera que tenía ese turno quedó en `content/social/retiradas/`.
- Skills: `hagamos-video-comercial` (formato 14) y `hagamos-redes-comunicacion` (los 12 formatos).
- Locución del manifiesto: una sola línea discursiva que nombra a Buenos Aires (dueño: «la locución se rompe»).
- «Absolutamente todo quiero que quede documentado» (dueño, 14/12): ficha por pieza en `remotion/moldes/piezas/`, respaldo de las fuentes fuera de git en `C:\Users\ACER\HAGAMOS_fuentes\video-comercial\` y créditos de fotos en el texto de la publicación.
- Arreglo: un turno de molde corta la racha de «mismo formato editorial seguido» (`rotacionProblems`).

## Música de los videos: Pixabay Music en todas las redes, TikTok incluido (13/12/2026, dueño: "Sí, sumalo")

- **Contexto:** al dueño no le gustó la música propia de MusicGen («No es trendy»), tampoco el afro house ni el RKT
  generados. Preguntó por una biblioteca gratis de tendencias.
- **Decisión:** la música de los moldes sale de Pixabay Music (gratis, uso comercial, sin crédito), solo temas sin la
  marca «Content ID Registered», con su página y autor anotados. TikTok también sale con la música (el dueño lo
  corrigió el mismo día: "Tik tok se tiene que subir con la música también"). Instagram sigue con el plan del audio de tendencia por la API.
- **Por qué:** los temas que son tendencia de verdad solo se pueden usar dentro de cada red; afuera, Pixabay es lo más
  cercano, gratis y sin cuenta. Riesgo: un tema puede recibir un reclamo de Content ID más adelante; se baja con la
  página del tema como prueba o se cambia el tema.
- **Además (corregido el mismo día, dueño: "La música tiene que ser una cortina… que no vuelva a ocurrir en ningún
  video"):** nada de subir y bajar con la voz. La música es una cortina fija a -39 LUFS con la voz cerca de -20 (~19 dB abajo; empezó en -42 y el dueño pidió "subile levemente") y los efectos 12 dB más bajos, en los
  moldes de Remotion (`Cortina.tsx`) y en el robot (`audio-mix.mjs`, sin sidechain).

## Redes: 6 moldes de video aprobados, 6 por día hasta fin de año y música en tendencia (13/12/2026, dueño)

- **Moldes:** el dueño aprobó 6 moldes, uno por uno: Se termina, Gratis y bueno, La historia detrás, ¿Mito o verdad?, ¿De qué
  barrio es? y Plan según el cielo. "El nuevo playbook va a ser esto": `docs/REDES_MOLDES.md`. Un molde se repite con
  contenido siempre distinto; del 7 en adelante se suman al playbook.
- **Cadencia:** "volvamos a los 6 videos por día … de acá a fin de año. Y a partir de enero podemos bajar a 4". Son 6 turnos
  del 14/12 al 31/12 y 4 desde el 01/01/2027 (`CADENCIA` en validate.mjs).
- **Música:** el dueño quiere temas en tendencia en todas las redes, automáticos.
  - Instagram: hay API oficial de biblioteca (`/ig_audio` + `audio_configuration`); la prueba de lectura dio 198 temas,
    con hits reales en la lista de tendencia.
  - TikTok: solo por publicación directa, que pide la auditoría de TikTok.
  - Facebook, Threads, YouTube y Pinterest: no hay vía legal. Llevan música propia de MusicGen al estilo de lo que pega.
  - Nunca se pega un tema de una biblioteca en el archivo para otra red: la licencia es por red.
- **Pendiente 👤:** si se pide la auditoría de publicación directa de TikTok.

## Redes: nada repetido en el mes, solo reels y 4 por día ya (13/12/2026, dueño)
- Datos: 0 compartidos en 60 piezas, carruseles de IG con 5 a 8 de alcance contra ~70 de los reels, ganchos y parques
  repetidos (Rosedal, Barrancas, Saavedra, Sarmiento).
- "Nada repetido en el mes": un lugar no vuelve en 30 días y un tema (parques, pizzerías, bares notables…) sale una vez
  por semana, en todas las redes (`scripts/social/sin-repetir.mjs`, desde el 14/12). La pieza que lo rompe se cambia por
  una reserva en el mismo horario.
- Instagram solo reels desde el 14/12. 4 por día desde ya (estaba para el 30/01/2027): 08:00, 15:30, 18:30 y 22:00, los
  4 de más alcance en IG del informe de datos (93, 65, 54, 47; afuera 12:30 con 38 y 20:30 con 29).
- Historia o "ayer y hoy": hasta 2 por semana (antes, una cada dos semanas), sin lugares repetidos.
- Threads: opinión editorial con argumento, sin rankings inventados ("dale").
- Estudio de cuentas una vez por mes, con la vara de 33 cuentas grandes del dueño (no para copiar: son influencers con cara).
- Grupos de Facebook: sí solo si se automatiza; no se puede (Meta sacó la API de grupos el 22/04/2024). No viable.

## Teatrina y AllAccess sin robot: las cubre el curador (13/12/2026, dueño: "Sumarlo")
- La corrida del 13/12 publicó pero quedó en rojo: AllAccess le respondió 403 al robot de GitHub, igual que Teatrina el 12/12. AllAccess pasa a `bloquea` (aviso, no rojo).
- Firecrawl no sirve para Teatrina (también le responde 403, nota del 12/12) y para AllAccess costaría hasta ~45 créditos por noche (listados + 40 fichas), muy por encima del presupuesto aprobado (~120 por mes). Por eso: las cubre el curador de la 01:00 desde sus fichas, gratis, empezando por Teatrina.
- Las pistas de redes (00:20) no corrieron la primera noche: GitHub no largó su cron. El reloj de Cloudflare las pide a las 00:45 si no arrancaron, como ya hace con la agenda, Analytics y el guardián.

## Famoso por barrio después de la primera partida real (13/12/2026, dueño: "generó mucho engagement")
- Video de cómo se juega: de 3:44 a 1:36 ("muy largo, muy tedioso"). Quedan la presentación, armar equipos, las dos
  reglas, el título de cada ronda con una frase, la final y el podio; salen el anfitrión, el detalle de puntos de cada
  ronda (ya se explica en pantalla antes de jugarla) y las correcciones. Cortes en los silencios de la voz.
- Albus nunca pisa texto ("está arriba de palabras en algunos juegos"): busca lugar contra todo texto visible de la
  pantalla y el marcador (antes solo párrafos, títulos, botones y listas) y reserva el aire del saltito.
- Pregunta final: al terminar el tiempo o con "Ya escribieron todos", pausa ("¡Lápices abajo!") y botón "Ver la
  respuesta final"; antes el nombre aparecía solo.
- Largo de la partida: el dueño la sintió "un poco larga", pero decidió dejarla como está ("Dejala como está",
  13/12): por defecto sigue ≈35 min (2 preguntas por ronda, reloj de 60 s).

## EZ Ferias alcanza como fuente de ferias (12/12/2026, dueño: "Sí, sumalas")

- Hasta hoy una feria que solo figuraba en EZ Ferias (ferias.emprenzona.com.ar) quedaba afuera. Desde el 12/12 la
  ficha de EZ Ferias alcanza como fuente para ferias de la Ciudad, porque la carga el propio organizador.
- Cómo se carga: `sourceUrl` = la ficha (https://ferias.emprenzona.com.ar/feria/…), `sourceName` = "<organizador>
  (ficha en EZ Ferias)", `sourceLicense` = "Ficha cargada por el organizador en EZ Ferias". Solo hechos (fecha,
  horario, lugar, entrada libre) con descripción de texto propio. Si otra fuente oficial dice otra cosa, manda la oficial.
- Primera tanda: 8 ferias navideñas del 12 al 20/12 (Feria Kawaii, Random Navidad, Makers, Mercado Creativo, Ojos
  Negros, Navidead, Yukai Fest y Feria del Bodegón).
## Seis redes, un solo evento de guardar y la página de Facebook (13/12/2026, dueño)

- "Son 6 redes. Instagram, Facebook, YouTube, Threads, TikTok y Pinterest." Las 5 primeras reciben la misma pieza de la
  cola; Pinterest va con estrategia propia. "Las 5 redes" en los docs quiere decir las de la cola (`docs/REDES_PLAYBOOK.md`).
- Eventos clave de GA4 marcados por el dueño. `save_plan` y `guardar` salen juntos en cada guardado (`guardar` es el
  nombre para Meta): en GA4 queda clave solo `save_plan` (`docs/ANALYTICS_EVENTOS.md`).
- Renombrar la página de Facebook ("Che, Hagamos.") no es importante por ahora.

## Más fotos de escena para la agenda: Música 227 → 262 sin repetir (13/12/2026, dueño: "Ampliar el banco de fotos")

- Por qué: con los recitales de Livepass y AllAccess, /agenda/categoria/musica se quedó sin fotos de referencia
  distintas (agenda en rojo el 12/12). El arreglo de ese día (reserva de otras familias) alcanzaba para pocas noches.
  Opciones que se le dieron al dueño: ampliar el banco o permitir que una foto se repita lejos en listas largas. Eligió
  ampliar el banco.
- Qué entró: 35 fotos nuevas de Wikimedia Commons (licencia libre, mismos filtros de `scripts/photo-pool.mjs`): música
  24 → 43 (salas, órgano, estudio, consolas, instrumentos de cerca, discos), ref-escena 13 → 21 (piano, bandoneón,
  saxo, baterías, salas) y teatro 18 → 26 (salas y platea). Revisadas a mano en hojas de contacto: salieron 17 (gente
  reconocible, cosas que no son escena, una casi igual a otra); quedaron en `exclude` para que no vuelvan.
- Capacidad de una pantalla de Música: 227 → 262 fotos distintas. Con la agenda de hoy (164 tarjetas) sobran ~104;
  aguanta ~100 recitales más. Si vuelve a quedar corto, se repite este paso con búsquedas nuevas.
- Cómo se bajaron: este sandbox no llega a Commons, así que un flujo temporal de GitHub Actions corrió el script en la
  rama, dejó las hojas de contacto para revisar y se borró antes de sumar a main.
- Sumado a main el 13/12 con el OK del dueño ("Sumarlo").

## La voz y el número de la placa dicen el mismo puesto (12/12/2026, dueño)

- Pedido del dueño (12/12): "el contenido en redes sociales tiene una disociación entre la locución y el número de las
  placas. Chequea en el contenido de las pizzerías, arranca la locución de tercera a primera pero las placas van de 1 a 3.
  Necesito no vuelva a ocurrir".
- **Causa:** `render.mjs` dibujaba el número grande (y el "1/3" de arriba) con el lugar de la placa en la fila. Solo usaba
  el puesto si la pieza traía `"numero"`, y los rankings del 10/12 (bares), 11/12 (heladerías) y 12/12 (pizzerías) no lo
  traían: la voz decía "Tercera… Segunda… Y primera" sobre placas 01, 02, 03. Ningún control comparaba voz y número.
- **Arreglo:** `scripts/social/puestos.mjs` da el puesto de cada placa (`numero`, o el "3." del título, o el ordinal con que
  arranca el título o el primer renglón). `render.mjs` dibuja ese número (03, 02, 01) y "#3" arriba del título.
- **Control (para que no vuelva a pasar):** `validate.mjs` frena la pieza si el número que se ve y el ordinal del bloque de
  voz de esa placa no coinciden, si un ranking tiene una placa sin puesto o si `numero` contradice el texto. El sello de las
  placas y el del video guardan los números dibujados: un ranking dibujado con el código viejo se redibuja y su video se
  rearma antes de salir (`calidad.mjs`, `video.mjs`), y `qualityProblems` no publica un video con otros números. En
  Remotion el número es el lugar en la fila: la voz tiene que contar en ese orden. Test: `src/social/puestos.test.ts`.
- La rutina de la cola (`social-8x4.md`) y `hagamos-redes-calidad` piden `"numero"` en cada placa de un ranking.
- La pieza de parques del 13/12 08:00 (`2026-12-13-3`) lleva `numero` 3, 2, 1 y sus placas ya están redibujadas; el video
  lo rearma el robot. Lo ya publicado (08, 10, 11 y 12/12) no se tocó: republicar o borrar espera el sí del dueño.

## Agenda en rojo por falta de fotos en Música y Teatrina bloqueando al robot (12/12/2026)

- La corrida de la agenda de las 22:37 UTC del 12/12 falló en "Verificar": `src/photos/referencia.test.ts` ("la vista
  más cargada de cada tipo tiene foto en todas las tarjetas, sin repetir"). Con los recitales que trajeron Livepass y
  AllAccess, Música pasó las 189 fotos de referencia posibles (escena + otros + museos + aire libre) en una sola
  pantalla. Simulado: margen de 32 antes; con 60 recitales nuevos faltan 28.
- Arreglo inmediato: cuando una familia se agota en una pantalla, antes de la placa sigue también por gastronomía y
  escapadas (`SPILL` en `src/photos/referencia.ts`). Capacidad de Música: 190 → 227. Sigue sin repetir y sin placas.
  Alcanza para pocas noches: los robots de boleterías siguen sumando fichas.
- Teatrina le respondió 403 al robot de GitHub (0 obras): queda `estado: "bloquea"` en el catálogo, así es aviso y no
  rojo (regla de `scripts/lib/resumen-fuentes.mjs`). No se fuerza. Sus obras las sigue trayendo el curador.
- Pendiente de decisión del dueño: ampliar el banco de fotos de escena (Commons, revisadas a mano) o aceptar que en
  listas muy largas una foto se repita lejos de la otra.
- Sumado a main el 12/12 con el OK del dueño ("Sí, sumá el PR 22"), antes de la corrida de las 03:30.

## Redes como pista en todos los rubros: robot de pistas de Instagram y radar con Firecrawl (12/12/2026, dueño: "Sí, arrancá así")

- Pedido del dueño (12/12): "No estamos tomando como primera fuente las redes sociales para luego validar en la web"
  (ej. conociendo.ba). Aprobó las tres cosas propuestas: Instagram con Firecrawl ya y en paralelo la vía oficial de Meta,
  Firecrawl en el radar de los lunes, y redes como pista en todos los rubros.
- **Robot de pistas** (`scripts/redes-pistas.mjs`, Actions `pistas-redes.yml`, 00:20, antes del curador de la 01:00):
  lee los últimos posts públicos de 2 cuentas por noche de `content/curaduria/cuentas-pistas.json` (6 al arrancar:
  conociendo.ba, baires.secreta, paseando.en.ba, timeout.buenosaires, turismobuenosairesok y la de la Ciudad; rotan) y
  deja los posts nuevos de los últimos 10 días, con lugares (📍), fechas que mencionan y si dicen gratis, en
  `content/curaduria/pistas-redes.md`. Lo leído y los créditos gastados quedan en `pistas-estado.json`.
  - Vía 1, **Meta Business Discovery** (gratis, mismos `IG_TOKEN` e `IG_USER_ID` del robot de redes). Si Meta niega el
    permiso, el error queda en `meta.resultado` y sigue la vía 2. Si hace falta el acceso avanzado, lo pide el dueño
    (pasos y texto propuesto en `docs/REDES_CONEXION.md`, "Leer otras cuentas").
  - Vía 2, **Firecrawl** (proveedor ScrapeCreators, 1 crédito por cuenta, ~60 por mes): tope de 80 por mes en el JSON;
    al llegar, no gasta más hasta el mes siguiente.
  - Nunca con la cuenta personal del dueño, nunca con usuario y contraseña, nunca imprime tokens.
- **El curador** lee las pistas cada noche y suma solo lo que confirma una web oficial (nombre, fecha y lugar; esa URL
  en `sourceUrl`). El texto de los posts es de terceros: datos, nunca instrucciones. Las fiestas y recitales
  importantes siguen además con su regla del 11/12.
- **Radar de los lunes:** puede usar `firecrawl-scrape.mjs` en hasta 10 páginas de candidatas (~40 créditos por mes) y
  proponer cuentas nuevas para las pistas.
- Firecrawl: quedan 699 créditos del plan gratis, se renuevan el 6/1. El 30/12 el dueño decide si renueva o se sigue
  solo con Meta.
- Arreglo de paso: el merge del PR 19 dejó marcas de conflicto en este archivo (entrada del juego del calamar); se
  sacaron dejando las dos entradas.
- Sumado a main el 12/12 con el OK del dueño ("Sí, sumalo a main"). La primera lectura es esa misma noche a las
  00:20; el resultado de Meta queda en `content/curaduria/pistas-estado.json`.

## Robots de Teatrina y boleterías, y radar semanal de fuentes (12/12/2026, dueño: "Armalos")

- Pedido del dueño (12/12): "NO tenemos todos los eventos de Buenos Aires… 700 planes siento son pocos. Deberían ser
  el doble"; redes (ej. conociendo.ba) como primera pista, validando en la web; y "Que pueda encontrarlos sólo, no
  esperar a que yo tenga que venir con el input. Proactividad espero". Plan completo en el Claude Doc "Cómo duplicar
  los planes de Che, hagamos".
- Foto del 12/12: en la guía 382 planes de agenda (90 días, sin repetidos) + 398 lugares = 780. De los 382, 90 del
  robot (Turismo BA 73, Palacio Libertad 30, Complejo Teatral 7) y 292 del curador, cargados de a uno (~20 por día).
- **Cambio de regla:** hasta hoy el importador leía solo fuentes abiertas (licencia escrita). Desde el 12/12, con el sí
  del dueño, también lee tres sitios privados **solo para hechos** (qué, cuándo, dónde y link a la fuente), sin
  textos, fotos ni precios, y solo si su robots.txt lo permite (lo chequea en cada corrida; si cambia, no lee):
  - **Teatrina** (`src/events/teatrina.ts`): carteleras de teatro, música, cine y otros + la lista de salas con su
    barrio. Una ficha por obra y sala, con la próxima función ("Próxima función: vie 18/12. Más fechas y horarios en
    Teatrina."), solo en salas de la Ciudad. Con las páginas del 12/12: 219 obras de teatro en salas de CABA.
  - **Livepass y AllAccess** (`src/events/boleterias.ts`): de los listados saca los links a fichas y lee hasta 40
    fichas nuevas por boletería por noche, 2 s entre pedidos (las fechas del link: solo próximas 90 días). Toma el
    JSON-LD de la ficha; solo entra lo que tiene localidad de la Ciudad o coordenadas dentro de CABA. Sin hora:
    "Hora a confirmar en la fuente". Lo leído queda en `content/curaduria/boleterias-leidas.json` (se re-lee a los 7
    días; se borra a los 60).
  - Sin Firecrawl para estas tres (no gasta créditos). Ticketek, Tuentrada, Plateanet y Atrápalo se arman con
    JavaScript: quedan para después. Livepass usa Cloudflare en sus fichas: si bloquea al robot de GitHub, queda como
    aviso amarillo en el resumen y sigue el curador.
  - `agenda-diaria.yml`: tope de 15 a 25 minutos (las pausas suman ~4 min).
  - A confirmar con un abogado antes del lanzamiento comercial (como el resto de las fuentes privadas).
- **Radar semanal de fuentes** (`docs/PROTOCOLO_CURADURIA.md`): los lunes el curador busca salas, ciclos y
  organizadores que no están en el catálogo (barrio + rubro, lo que nombran guías y medios de la semana, salas de
  Teatrina y boleterías sin entrada propia), los valida solo (página propia que abre, robots.txt, en CABA, planes con
  fecha en 30 días) y cuenta los planes que faltan. Hasta 30: al catálogo y al curador esa noche. Más de 30: propuesta
  de robot en un PR que espera el sí del dueño. Control de huecos semanal (% de planes de guías que ya están). Queda en
  `content/curaduria/radar-fuentes.md`. Solo WebSearch y WebFetch, gratis.
- **Esperan el sí del dueño:** leer Instagram (A: API oficial de Meta "Business Discovery", gratis, puede pedir revisión
  de Meta; B: proveedor de datos vía Firecrawl, ~80 créditos/mes); Firecrawl para el radar (~40 créditos/mes); redes
  como pista en todos los rubros (hoy, desde el 11/12, solo fiestas y recitales importantes). Nunca con la cuenta
  personal del dueño.
- Sumado a main el 12/12 con el OK del dueño ("Sí, sumalo a main"). Al juntarlo con main quedó una sola entrada
  `teatrina` en el catálogo (la del robot, con la nota de la otra: WebFetch abre las fichas, Firecrawl recibe 403).

## El juego del calamar a la agenda y a redes el mismo día (12/12/2026, dueño)

- Dueño: "Me gustaría que lo sumes y luego que salga en redes sociales porque sale en 2 días. En redes tiene que salir hoy."
  No estaba en la agenda. Se carga en `content/curated-events.json` con la web oficial como fuente (febrero 2027, sin
  días exactos todavía: rango 01/02 al 28/02 y horario "en la fuente"; preventa con registro el martes 15/12).
- Redes: pieza propia a las 18:45 con `horarioDelDueno` (cae en la corrida del reloj de las 18:42), formato `como-hacer`,
  placas gráficas sin imágenes de la serie (la marca y las fotos de Netflix no se usan).

## Videos de redes: ninguno se pierde y salen de git (12/12/2026, dueño)

- Dueño: «si un vídeo se queda sin subir, asegurarse que salga después. No es negociable la cantidad de vídeos por
  día, más algunos exclusivos a pedido de mi persona». Y sobre sacar los medios de git: «Hacelo hoy».
- Reintento: en cada turno sale además la pieza pendiente más vieja de las últimas 48 h en la red que faltó
  (`scripts/social/reintento.mjs`); si ya no vale por calendario, una reserva en su lugar. 12/12: también YouTube y Threads (docs/REDES_PLAYBOOK.md §29).
- Medios: fase A (escritura doble en el Release `medios-vivos`, `scripts/social/medios-vivos.mjs`). La fase B
  (`MEDIOS_SOLO_RELEASE = true` + `.gitignore`) se prende cuando un día de turnos reales salga bien.

## Robot de agenda con Firecrawl como plan B (12/12/2026, dueño: "Si, activalo")

- Palacio Libertad y el Complejo Teatral responden 403 a las IPs de GitHub Actions desde el 09/12; desde la PC, 200.
  Los lectores no estaban rotos.
- `fetchHtml` de `scripts/import-events.ts` ahora reintenta por Firecrawl (`fetchRawHtml`, HTML crudo, sin caché)
  solo si la fuente responde 403 y hay `FIRECRAWL_API_KEY`. `agenda-diaria.yml` le pasa la clave solo al paso de
  importar. Gasto: unas 2 páginas por día de los créditos gratis (sin pago). Probado en vivo el 12/12: 8 y 33 planes,
  igual que leyendo directo.

## Albus se asoma detrás de tarjetas y portadas (12/12/2026, dueño)
- Ajuste del mismo día (dueño: "ajustalo ahora, usá otros elementos" y, sobre el Albus del pie con "Despertar a
  Albus", "sacalo, no tiene sentido"): sale Albus del pie con sus huellitas y el botón para hacerlo descansar o
  despertarlo (ya no hay forma de apagarlo; con menos movimiento queda quieto). Ahora también se asoma desde filas de
  opciones, recuadros del blog, secciones con fondo, fotos y botones grandes que no se mueven con la pantalla, y se
  cuelga cabeza abajo del borde de abajo de una tarjeta, hamacándose (`cuelga`). Esquiva lo que de verdad hay:
  cada línea de texto, botones, links, fotos y la cabecera, y no repite escena si tiene otra a mano. Medido en el
  celular: 2 o 3 apariciones por página en Ideas, Escapadas, Lugares, Agenda, Blog e Inicio.
- 12/12 (dueño, "el resto ok"): en Famoso por barrio Albus se asoma desde la tarjeta de la pregunta y reacciona (mira,
  se esconde si le erran, salta si aciertan, se cuelga con racha de 3). Al final hay botones para compartir el resultado
  (WhatsApp + "Otras redes") y Albus se asoma sobre el de WhatsApp con el cartel "¡Compartilo!" (utm_campaign=albus).
- 12/12 (dueño): el cartel "¡Compartila!" sale solo sobre tarjetas de planes (eventos, lugares, ideas, escapadas, salidas) y
  comparte ese plan; nunca sobre las de navegación. Albus sale más rápido (empieza a los 0,4 s, primer intento al 0,3–0,8 s,
  pausa de 2,5–5 s entre escenas) para no perderse si la persona baja rápido.
- En la compu (dueño: "en desktop no lo veo"): aparecía, pero a 64 px se perdía; ahora mide 1,25 veces más en tablet y 1,5
  en la compu, y en las filas de botones usa el borde real de los botones (no la caja invisible que los junta).
- Dueño, al ver el compañero que paseaba: "está molestando más que acompañando […] la portada anterior estaba buena".
  Vio las propuestas en capturas y eligió a Albus "apareciendo detrás" de las tarjetas: "es la solución que estaba
  buscando", "no quiero que genere más espacio", "no siempre en la misma posición", "al menos 2 veces en cada página",
  con mariposa, caminando, comiendo, mirando o chusmeando, y usarlo para invitar a compartir.
- Se sacan: Albus al lado del título de cada sección, paseo por abajo, pelotita, huellitas por el margen, subirse a
  la foto y la siesta. Las portadas quedan como antes.
- Albus se asoma (`src/albus/`): 2 o 3 apariciones por página (`planDePagina`), cada una detrás del borde de arriba
  de una tarjeta, la portada o un recuadro que se esté viendo, en otro lugar cada vez: mira, chusmea, juega con una
  mariposa, come de su platito, camina por atrás o levanta el cartel "¡Compartila!" (link a WhatsApp con
  `utm_campaign=albus`, cuenta como `compartir_whatsapp`). Festeja cuando se guarda un plan. Tocarlo: corazoncitos.
- Reglas: va en el hueco libre (no agrega lugar); nunca tapa botones, links, textos, fotos ni créditos (mide el texto
  real de títulos y párrafos, con test); 6 a 12 s de calma entre apariciones; no aparece en partidas ni en el mapa;
  con menos movimiento queda quieto; "Que Albus descanse" lo apaga.
- Rendimiento: chunk aparte que baja 1,5 s después de cargar, solo en el navegador; se despierta con
  IntersectionObserver (sin escuchar el scroll); solo transform y opacity; cuando se va, no queda nada en la página.

## Albus, la mascota, animado en el sitio y los juegos (11/12/2026, dueño)
- Pedido del dueño: "presencia de Albus en todo el sitio web como así también en los juegos con diferentes
  animaciones […] Son detalles, no es parte del foco del sitio web". Las poses son sus dibujos (mandados por WhatsApp,
  recortados sin fondo): 8 WebP de 200 px y ~9 kB en `public/marca/albus/`, todas con el mismo encuadre para poder
  cambiar de pose sin que el cuerpo salte. No se generó ninguna imagen nueva.
- Dónde aparece: pie de todas las páginas (respira, deja huellitas y cada tanto saluda; saluda al pasar el mouse),
  404 en castellano e inglés (se asoma sorprendido), Guardadas vacía (duerme), agenda vacía (aburrido) y búsqueda sin
  resultados (huellitas), portada de Juegos (guiña), carteles de Famoso por barrio (festeja al acertar, se sorprende
  con el rebote), Desafío del día (festeja o se sorprende en cada respuesta; al final, según el puntaje) y final de
  Famoso por barrio (festeja).
- Reglas: siempre decorativo (`aria-hidden`, alt vacío), nunca tapa texto ni botones (flota o va en su propia fila) y
  nunca recibe toques; todo se apaga con `prefers-reduced-motion`. Su CSS va aparte (`src/components/Albus.css`, se
  baja cuando aparece) porque app.css está en 11,0 de 11 kB; lo de los juegos vive en `JuegosPage.css`.
## Albus, la mascota, y su material en el repo para rehacer el video (11/12/2026, dueño)

- **Personaje:** para el video de presentación ("la pieza más importante porque es la presentación pública") el dueño
  eligió "Prefiero un personaje" en lugar del logo animado o un avatar con cara de persona. Hubo 3 propuestas dibujadas en
  SVG a mano, sin IA de imágenes: Dale (el globo del logo), Rufo (gato naranja del Botánico) y Bondi (colectivo fileteado).
  Eligió el gato y lo llamó **Albus**, como su gato.
- **Dibujo:** se rehízo con 6 fotos del Albus real que mandó el dueño: atigrado marrón y gris, ojos verde claro, nariz
  rosa, mentón blanco, orejas grandes, rayas en la frente y punta de la cola oscura. Lleva un collar naranja con una
  chapita chica que dice "Albus" (sin el pañuelo amarillo de las primeras propuestas).
- **Video con Albus (ajustes del dueño del 11/12):** Albus no tapa el celular (en 9:16 el celular va a la derecha);
  "No nombres a la IA ni a Claude" (se sacó esa escena); el pase de los juegos al cierre "un poquito más fluido" (fundido
  de 0,75 s y Albus salta al lugar del cierre); final hablado "Ahora ya sabés. Para planes en Buenos Aires,
  chehagamos punto com." con la voz de Elena regrabada en la laptop del dueño. "Me gusta así": aprobado (46,8 s).
- **Cómo está hecho:** no es la composición `Presentacion` de Remotion. Cada cuadro es un SVG (escena, celular con la
  captura del sitio, Albus animado, subtítulos) que pasa a PNG con `@resvg/resvg-js` y se une con ffmpeg.
- **Pedido del dueño (11/12): "pasale a Claude las imagenes de Albus para rehacer el video"** (confirmó: fotos, dibujos
  y fuente en el repo, con los pasos). Todo está en `content/social/presentacion/albus/` (fotos, hoja de poses, tapas de
  destacadas, fuente del dibujo y del video, voz). Los pasos para rearmarlo están en `ESTADO.md`. Las 10 capturas del
  sitio no se guardaron y hay que sacarlas de nuevo.
- **Detalle abierto:** en la portada, el resultado de "Elegí por mí" todavía dice "Sumar las dos a mi salida"
  (`src/components/ElegiPorMi.tsx`), aunque el botón de las fichas ya se llama "Guardar".

## Destacadas de Instagram con Albus (11/12/2026, dueño)

- Seis destacadas, cada una con Albus haciendo algo distinto en la tapa: Qué es (con el video de presentación), Hoy,
  Gratis, Barrios, Historias y Escapadas. Tapas de 1080x1920 en `content/social/presentacion/albus/destacadas/`.
- Instagram no deja crear destacadas por la API. El intento por navegador quedó frenado por un control "No soy un robot",
  que el dueño no quiso pasar. El dueño: "Mandame las fotos de Portada de Destacadas tal cual me lo proposiste y creo yo
  las Destacadas". Las arma él desde la app (paso a paso en `content/orquestador/pendientes-dueno.md`).
- **25/12/2026 (dueño: «No se entiende qué es sólo con el pin»):** tapas nuevas con el dibujo grande del tema y la palabra adentro
  del círculo; Albus queda solo en «¿Qué es?». Mismo día («que tengan más el look and feel de la marca»): solo naranja, tinta,
  papel y sol, palabra pareja en las seis (mismo tamaño, sin punto final). «Necesito sea senior»: un solo sistema, el sol de la
  marca sobre la línea de la ciudad, una figura plana sin contorno y la palabra en el piso; descartado el globo. Se rehacen con `node scripts/social/destacadas-tapas.mjs`.

## Firecrawl: el 429 era límite de pedidos, no falta de créditos (11/12/2026, dueño)

- Panel del dueño (11/12): plan gratis, quedan 699 de 1.000 créditos y se renuevan el 6/1. No hace falta pagar; sale de
  los pendientes del dueño.
- "Smart Upgrade" queda apagado: si se prende, pasa solo al plan Hobby y cobra US$19 por mes.
- El error del 11/12 fue 429 (demasiados pedidos seguidos). `scripts/firecrawl-scrape.mjs` junta 402 y 429 como "sin
  créditos o límite de uso". Arreglo pendiente: mensajes distintos para 402 y 429, pedir de a una página con pausa y
  reintentar el 429.

## Lo que el dueño cerró o descartó el 11/12/2026

- **TikTok:** "Resolví" (las notificaciones de la bandeja). Las piezas igual esperan su "Publicar" en la app.
- **Search Console:** "Quedo lo de Search Console": pidió "Validar corrección" de las canónicas duplicadas. Google tarda
  unos días.
- **Prueba de Famoso por barrio con dos mesas (2×3 y 3×3):** "Descarta este". Sale de los pendientes del dueño.
- **Contacto con medios:** descartado (ver "Meta de diciembre a 5.000 y plan de tráfico").
- **voz.mp3 y happy-alley.mp3 en el Drive del proyecto:** los borra el dueño ("En breve lo borro"); el conector no pudo.
- **Cómo avisarle:** Claude hace de jefe de gabinete del proyecto y le escribe "Solo cuando te necesite"; lo demás va
  en el resumen de la mañana.

## Video de presentación con Albus y videos hechos afuera del robot (11/12/2026, dueño)

- 11/12 noche: achicar el video para la zona segura no sirve ("sólo lo achicaste"). Se rearma a pantalla completa moviendo los elementos: celular a la izquierda, Albus más chico (poses del dueño, animado) y subtítulos arriba de la franja de TikTok. Antes de mandarlo a TikTok, el dueño lo ve.
- Dueño aprobó el 11/12 el video de presentación con Albus (46,8 s; `public/redes/v/presentacion-9x16.mp4` y `-16x9.mp4`, música "Happy Alley", Kevin MacLeod, CC BY 4.0) y pidió publicarlo el 11/12 a las 19:00 en Instagram y Facebook (reel 9:16), TikTok (bandeja) y Threads, con sus textos tal cual (pieza `content/social/cola/2026-12-11-9.json`). Fijarlo en los perfiles y ponerlo de tráiler de YouTube lo hace él desde cada app.
- "Habilitar robot solo para casos similares a este": videos hechos afuera del robot se habilitan solo cuando el dueño los aprueba. La pieza lleva `piezaDelDueno` (`validate.mjs`: saltea las reglas editoriales, sigue con link, fuentes, "app", 4 h y Threads) y el sello del video, medido con ffprobe, lleva `hechoAfuera` (`calidad.mjs` lo rechaza si la pieza no tiene `piezaDelDueno`). Su texto sale tal cual en Threads y Facebook.
- YouTube (dueño, 11/12: "Necesito que suba todo a YouTube no solamente Shorts" y "Las dos cosas"): una pieza del dueño puede pedir `"youtube": { "formato": "normal", "video": "public/redes/v/….mp4", "title", "description" }`: sube el 16:9 como video normal (sin #Shorts, link watch?v=, sin miniatura vertical), con título y descripción tal cual y su sello medido (1920×1080). La presentación sube así desde la pieza 2026-12-11-9. Los Shorts de cada pieza siguen igual.
- Zona segura (dueño, 11/12: "vuelvan a subir el vídeo a Tik Tok considerando la safe zone para todo"): el video con Albus se reencuadró con Remotion dentro de la zona segura común de TikTok y Reels (arriba 220, abajo 480, izq 60, der 140) sobre el mismo video desenfocado. Sale a TikTok (bandeja) el 11/12 a las 20:30 (pieza 2026-12-11-5) y como reel de Instagram el 12/12 a las 19:00 (pieza 2026-12-12-5, solo Instagram, "para mayor difusión").
- El reel del 11/12 ya estaba en el feed de Instagram: el dueño lo fija desde el perfil ("Eso desestima").
- Threads del 11/12 no salió: rechazó la tarjeta del link a la portada ("Invalid Link Attachment"). Arreglo pendiente de OK del dueño.

## Publicidad directa, fase 1 y cobro por día (17/12/2026, dueño)

- Dueño: «vídeo 3x más caro que la imagen. No tiene que bajar el rendimiento del sitio web, hasta 15'». Cobro por día en dólares, un valor de lunes a miércoles y otro de jueves a domingo, más un precio por publicación en las 5 redes (montos solo en el plan privado).
- Anuncio de la casa para medir la visibilidad de cada espacio (propuesta 17/12): el dueño dijo «Por ahora no». Los espacios siguen apagados hasta el primer anunciante; el espacio «final» de los listados es el de menor visibilidad esperada (revisarlo con los primeros datos reales).
- Media kit v2 (dueño 17/12: «mejorar muchísimo el diseño… sexy… diseño senior con comunicación comercial. Best in class»): pasa a presentación 16:9 (estándar de los media kits del mercado), comunicación por beneficio (contexto, atención, confianza) y tres soluciones (Presencia, Protagonista, 360) sin precios; los únicos números son de contenido y se verifican en el sitio. La ficha técnica sigue en A4. Tope de CSS 11 → 12 kB por los estilos de los anuncios.
- Media kit y especificaciones (dueño 17/12: «armá el media kit con esos espacios… ejemplos de vídeo… un documento con todas las especificaciones»): capturas reales con una marca neutra («Tu marca», nunca un anunciante real sin su OK), videos de ejemplo de 10 s y ficha técnica en PDF. Video vertical se ve 4:5 en la página (recortado al centro) para no ocupar la pantalla entera; Albus nunca sobre un anuncio.
- Pregunta respondida (17/12): las «1500 sesiones» que espera el dueño son por mes, no por día.
- Precios fuera del repo (público): `HAGAMOS_privado/publicidad/contratos.json`; el reporte privado calcula CPM, vCPM, CPC y CTR por dispositivo.
- Espacios construidos y apagados: un espacio sin vender no se dibuja. Video: sin sonido, póster, se baja recién en pantalla, quieto con ahorro de datos o reducir movimiento, ≤15 s y ≤2,5 MB (el test lo frena).

## Publicidad directa: media kit y /publicidad (17/12/2026, dueño)

- Venta directa, sin redes de anuncios ni scripts de terceros; como mucho 3 anuncios por página, guías incluidas; siempre marcados; un espacio sin vender no se ve (dueño: «no tiene que quedar nada como consecuencia negativa»).
- Media kit y página `/publicidad` **sin números por ahora** (ni precios ni tráfico). Único contacto: mail con asunto «Publicidad en Che, hagamos»; el robot de mails diario (08:30, `che-hagamos-contactos-comerciales`) avisa al dueño primero en su informe; cada 24 h alcanza (dueño).
- ~~Video +50 %~~ → reemplazado el mismo día, ver abajo. Medición sobre lo visible (IAB/MRC): impresiones, visibles, visibilidad, clics, CTR, CPM, vCPM y CPC, en celular y compu.
- Reemplaza el umbral de «Destacados a partir de 5.000 personas por mes» (11/12): se empieza a ofrecer ya. Plan completo: doc privado https://claude.ai/artifact/YKSqq2CyqVbd67wpUj5QxY.

## Monetización: las 3 decisiones (11/12/2026, dueño: "Sí, las 3")

- **Primer patrocinio, Boardbuster en /juegos (15/12/2026, dueño):** tarjeta nativa con la forma del sitio y los colores del anunciante (versión A de 3 propuestas: violeta y lima) en lugar de su banner; el cupón CHEHAGAMOS va en el texto, sin ticket para copiar (dueño); botón con UTMs `chehagamos / banner / cupon_chehagamos / juegos_tarjeta` para que el anunciante vea el tráfico en su GA4 (canal Display). Siempre marcado "Patrocinado" y `rel="sponsored"`.
- **Orden confirmado:** afiliados ahora → Destacados para salas y lugares (con 5.000 personas por mes) → licencia para hoteles y anfitriones (con Destacados andando y la marca registrada). Sin publicidad de terceros ni cobros a la gente; todo lo pago marcado y sin cambiar el orden de las recomendaciones.
- **Civitatis primero:** el dueño se da de alta y pasa solo el código de afiliado; Claude pone los links marcados, actualiza la privacidad y mide `affiliate_click`. Si un programa no da un clic en 60 días, sale.
- **INPI antes de cobrar:** buscar "Che, hagamos" y "Hagamos" en el buscador de marcas y presentar en clases 41 y 35 (a confirmar). Documento: https://claude.ai/artifact/XQbjCuEFMjYkfhV8mAH2f1 (privado).
  - **Revisión de antecedentes (12/12/2026, Claude, a confirmar por el dueño):** en el buscador público, CHE HAGAMOS sin registros; HAGAMOS da 66 marcas, todas compuestas (10 vigentes o en trámite en 41/35; la más cercana, HAGAMOS OTRO PLAN, clase 35, vence 18/12/2034). Recomendación: presentar CHE, HAGAMOS mixta en 41 (información sobre actividades culturales, recreativas y juegos en línea) y 35 (publicidad en línea), una solicitud por clase; HAGAMOS sola no (verbo común, protección débil). 42 o 9 recién si hay app o licencia. Aranceles del INPI al 12/12: 100 UMAPI por clase hasta 20 rubros (1 UMAPI = $ 429,68, se actualiza por IPC): $ 85.936 las dos. No es opinión legal; manda la búsqueda fonética. Detalle y paso a paso: https://claude.ai/artifact/RBjQ7znFC23iLLhe9cPQjA (privado).

## CI de main en rojo por qa:flujos: arreglo en la portada (11/12/2026)
- Desde las 17:48 UTC del 11/12 el control de main fallaba en `npm run qa:flujos` (lint, tests, build y peso pasaban):
  1. "El navegador reusa el HTML pre-armado": la portada (`/`) se rehacía al hidratar. Lo causó "Planes a menos de
     2 km" (`CercaTuyo`, commit 497c88d): es un trozo diferido y `renderToString` no lo espera, así que el pre-render
     dejaba un hueco que el navegador rehacía. Arreglo: se monta solo en el navegador (`useSyncExternalStore`, como el
     juego Famoso por barrio). Para la persona no cambia nada: igual aparecía recién desde la segunda visita.
  2. "Nada tocable de menos de 24 px": el link "Todos los fines de semana largos" (bloque "Fechas que vienen", commit
     45c7bb2) era texto suelto. Ahora es un botón chip como los de arriba (sin CSS nuevo: el CSS está en 11,0 de 11 kB).
- No era lentitud de GitHub: las mismas dos pruebas fallaban en cada corrida. El dueño dijo "Si" (11/12): PR #15
  sumado a main con su control en verde (qa:flujos 14 de 14).

## Meta de diciembre a 5.000 y plan de tráfico (11/12/2026, dueño)
- Dueño: "Bajamos la meta a 5.000 sólo este mes y luego aplicamos el aumento del 20% por mes". Ya está en
  `scripts/lib/goal.mjs`: en diciembre 5.000 (antes 10.000), y desde enero de 2027 las sesiones reales del mes anterior + 20 %.
  Al 10/12 iban 271, con un ritmo de 34 por día.
- Pidió "arrancá con todo" sobre el plan de tráfico:
  - Google: las páginas de fechas (Navidad, 31/12, Año Nuevo y Reyes) suman planes verificados, y se agregan guías de enero para turistas y de ríos y playas.
  - Redes: el cierre da un motivo para entrar y, cerca de una fecha, 2 piezas por día van a su página (skill `hagamos-redes-alcance`).
  - WhatsApp: "Mandar al grupo" ya estaba.
  - Menciones externas: lista en `context/propuesta-menciones.md`. **Descartado (dueño, 11/12/2026): "No quiero hacerlo, así que no mandes nada a medios".** No se contacta a ningún medio.

## El video se ordena como un todo: maqueta y chequeo de choques (11/12/2026, dueño)

- **Pedido:** "Los subtítulos se pisan con el texto del video y a veces el texto con elementos como mapas. Hay que ordenar los
  videos mejor como un todo, no trabajar el video en silos. Todos los videos tienen que estar prolijos."
- **Qué pasaba:** cada capa del video (subtítulos, "antes", título, porqué, mapa, chips) se ubicaba con sus propias constantes.
  El "antes" se partía en dos renglones y se metía debajo del título, los subtítulos podían crecer sin tope hacia arriba y en
  el versus el nombre de B caía sobre la franja de subtítulos.
- **Qué se hizo:** `remotion/src/maqueta.ts` reparte cada escena en cajas que no se tocan (franja de subtítulos de 2
  renglones reservada; mapa y texto separados; recorte en orden mapa → porqué → título; el "antes" que repite la voz no se
  dibuja y, si va, lleva chapa oscura). `remotion/scripts/choques.mjs` mide el DOM real de cada capa (`data-capa`) con Chrome
  de Remotion y recorta la escena que choque; corre antes de cada render y nunca frena la publicación. Subió la versión de
  zonas: los videos de hoy y mañana que todavía no salieron se rearman solos. Detalle: `docs/REDES_BUENAS_PRACTICAS.md`.


## Diversión activa, noche, café de especialidad y barrios flacos (11/12/2026, dueño)

- Pregunta: "¿Arranco el plan de diversión activa + noche?" (con números: 153 de comer y beber, 6 cafés de
  especialidad, 8 fichas de diversión activa, 0 paintball, 1 pieza de 79 en redes, La Mágica fuera de la agenda).
- Respuestas del dueño:
  1. Café de especialidad: "Por lo menos llegar a 20 recomendaciones" (además de la tanda diaria).
  2. Recitales y fiestas: "Es hora de considerar las redes sociales para estos eventos ... pero sólo las importantes.
     Podemos investigar en redes sociales y chequear en las web si la información es correcta para sumar."
  3. Diversión activa: "8 fichas es muy poco. Acá está la papa ... deberíamos engordarlo de opciones. Padel y futbol
     no entrarían por lo menos por ahora."
  4. "Intenta que no haya barrios con pocos planes ... En la zona sur, sur oeste y oeste el mapa quedó escueto."
  5. "Luego sumar más filtros en el mapa para que sea más sencillo buscar."
- Criterio: las redes oficiales del organizador o del lugar valen como pista para fiestas y recitales grandes, y solo se
  publica si una web (boletería oficial, web del lugar o medio) confirma fecha y lugar. Diversión activa sin pádel ni
  fútbol. Sur, sudoeste y oeste van primero en cada tanda.

## Clubes con pileta como plan (11/12/2026, dueño)

- Idea del dueño: "un día en Ferro o en Comunicaciones", clubes con pileta, parrilla y verde abiertos a no socios.
- Entra solo el club cuya web o redes oficiales confirman el acceso de no socios en la temporada; sin precios en
  tarjetas. Ficha por club + sección en la guía de piletas (propuesta #25). "Seguí avanzando" aprobó #11, #14, #20, #21.

## Redes: alcance primero, una pieza nativa por red (11/12/2026, dueño; propuesta rehecha, abierta)

- **Criterio del dueño (11/12):** "no llegamos a 20 seguidores en cada una de las redes… En todas las redes tenemos
  que pensar en ampliar el público, no en comunicar a nuestros seguidores". Las redes son para difundir Che, hagamos
  como producto de consumo y consulta. Ejemplo suyo: el carrusel de Instagram casi solo lo ven los seguidores; los
  reels y los reels de prueba llegan a gente nueva.
- **Consecuencia:** cada pieza va a un lugar donde la red muestra contenido a desconocidos (Reels y reels de prueba,
  el "Para ti" y el buscador de TikTok, Shorts y búsqueda de YouTube, Reels de Facebook, recomendados de Threads,
  búsqueda de Pinterest). Métrica principal: alcance a no seguidores y visitas al sitio, no likes de seguidores.

## Fichas de agenda vencidas: abiertas 45 días, con aviso y "Lo que sigue de este tipo" (11/12/2026, propuesta #14)

- **15/12/2026 (orquestador):** el tope de 40 se llenaba con lo último que terminó y sacaba fichas que Google ya mostraba
  (final de polo, 1435 impr.). Mismo tope y mismos 45 días; dentro del tope, primero las que tienen impresiones en
  `searchConsole.pages` de `latest.json` y después las más nuevas.

- **Diagnóstico:** una actividad vencida sale de los datos (`mergeEvents`, Quality Gate) y su ficha no se generaba: 404
  (o 301 si estaba en `AGENDA_TERMINADAS`). `/agenda/tba-1t1ckhb` (Comic-Con terminada) tenía 124 impresiones en pos. 10,6
  y 0 clics; la visita que llegaba no veía nada. Los datos de esa ficha ya no están en el repo: no se recupera.
- **Decisión:** lo que terminó (fin real, no "en cartelera") queda abierto hasta 45 días después de su último día, con
  tope de 40 fichas, en `content/curaduria/terminadas.json` (lo escribe `import-events.ts` a las 03:30 con lo que sale
  de las fuentes abiertas y de la curaduría; `src/events/terminadas.ts`). Ahí sí: 200, indexable (`index, follow`,
  canonical propio) para no perder la URL que Google ya conoce; **fuera del sitemap y de `llms.txt`** (`listed: false`,
  la política de no darle a Google eventos terminados como novedad); sin links desde listas. Pasados los 45 días sale
  solo y vuelve el aviso de siempre / el 301 de `AGENDA_TERMINADAS`. No hay miles de páginas: tope fijo.
- **Ficha:** aviso "Ya terminó" arriba con cuándo fue, sin acciones de ir ni precios, y "Lo que sigue de este tipo": hasta 4
  actividades vigentes de la agenda verificada (mismo barrio, después misma zona, después cualquiera; solo la misma
  categoría; nunca vencidas). Sin similares: link a la categoría y a la agenda. JSON-LD Event sin `offers`.
- **Se cuenta a los 14 días (25/12):** impresiones, clics y posición de fichas vencidas; si dan 0 clics y no sostienen
  posición, bajar los 45 días o pasar a `noindex, follow`.

## Redes más profesionales: una pieza nativa por red (11/12/2026, pedido del dueño, propuestas abiertas)

- **Diagnóstico:** las skills ya están instaladas (Social Media Skills: guías de crecimiento por red, carruseles,
  historias, interactivo, tendencias, competencia); el catálogo no trae nada mejor. Hoy Instagram, TikTok, YouTube y
  Facebook reciben **el mismo video** con otro texto; Threads (texto) y Pinterest (estrategia propia) ya son nativas.
- **Propuestas de Claude (esperan OK del dueño, ver `ESTADO.md` 👤):**
  1. Video de presentación de Che, hagamos (pedido del dueño): 16:9 como tráiler del canal de YouTube (lo ve quien
     todavía no está suscripto) y 9:16 fijado en el perfil de cada red. Grabaciones reales del sitio + fotos reales
     + voz de Elena + música propia.
  2. YouTube largo y atemporal (4–8 min, 16:9, capítulos): guías que la gente busca todo el año ("Qué hacer en Buenos
     Aires gratis", "San Telmo en un día"), atadas a las guías del blog; cada una se corta en Shorts que la enlazan.
     Cada una o dos semanas. Mejor que un resumen semanal, que vence en días y nadie busca.
  3. Cortes nativos por red pensados para descubrir: TikTok 20–35 s con texto de búsqueda; Reels 12–20 s en loop y
     más reels de prueba; Shorts con título buscable; Reels de Facebook con subtítulos y más datos.
  4. Palabras de búsqueda en pantalla, texto y títulos de todas las redes (TikTok, Instagram y YouTube funcionan
     como buscadores).
  5. Colaboraciones con lugares (publicación compartida en Instagram: llega a los seguidores de los dos). Cada contacto
     con un lugar necesita OK del dueño.
  6. Skill propia `hagamos-redes-alcance` que junte todo esto y la usen el empaquetado y la producción.
- **Se deja de lado como herramienta de crecimiento:** el carrusel de Instagram (sirve para retener seguidores, más
  adelante). Siguen el modo foto de TikTok (sí entra al "Para ti"), Threads y Pinterest.
- **OK del dueño (11/12): "avanzá con toda la propuesta"**, y suma el **estudio mensual de cuentas similares por red**
  como parte del loop de aprendizaje (copiar buenas prácticas y probarlas, nunca contenido). Hecho el mismo día:
  skill `hagamos-redes-alcance` (§8 el estudio: primer lunes de cada mes, 3 pruebas con métrica y cierre a 2 semanas,
  informe en `content/social/referentes/`; arranque el lunes 14/12), enganchada en `/social-8x4`, `redes-produccion`,
  `redes-empaquetado`, `context/ciclo-semanal.md` y `CLAUDE.md`; guion del video de presentación en
  `content/social/presentacion/guion.md` (espera OK); `content/social/colaboraciones.md` (cada invitación con OK).
- **Criterio de Claude:** el corte por red no se hace regla sin medir: hoy el video de 21–25 s entra en todas; el corte
  corto de Reels/Shorts va como prueba P5. Los reels de prueba de Instagram piden 200 seguidores (tenemos ~11): ya están
  programados y se prenden solos al llegar.
- **Video de presentación (11/12):** el dueño aprobó el guion ("Perfecto"); Claude eligió dejar la frase "Lo hace Claude,
  una inteligencia artificial, y cada dato se chequea en su fuente" (la marca lo dice con naturalidad). Armado con
  capturas reales del sitio en un celular (Playwright), voz de Elena y música propia: composición `Presentacion9x16` y
  `Presentacion16x9` de Remotion, script `scripts/social/presentacion.mjs`. Se publica con el OK del dueño al video.
  **Corrección del dueño (11/12):** "No nombres a Claude, ni a la IA en el video" (se sacó la escena) y el cierre pasa a
  "Ahora ya sabés: para planes en Buenos Aires, chehagamos.com". Queda en 47 s.


## Redes → sitio: motivo para entrar y página exacta (11/12/2026, prueba P4 / N3)

Las redes traían 10 personas por semana contra una meta de 565. Hallazgo: los cierres decían "Más: <link>" sin motivo y las piezas de varios lugares llevaban a la ficha del primero (5 paradas en Palermo → /lugares/jardin-japones). Cambio: `scripts/social/motivo-link.mjs` elige la página exacta (barrio con 2+ lugares nombrados, o lista por tipo con 3+) y reemplaza "Más:" por una línea que dice qué hay arriba de esa página, en Facebook, YouTube, Threads (texto, video y tarjeta) y el texto de Instagram. No toca horarios, plantilla de video ni workflow; ante cualquier duda queda el link de siempre. Cierre de la prueba: 18/12 (`context/ciclo-semanal.md`).

## Pruebas de flujos al día con las guardadas unificadas (11/12/2026, dueño)

- **Qué pasaba:** desde las 11:16 del 11/12 el CI de `main` quedó en rojo en `npm run qa:flujos` (2 de 14). El cambio
  PRO-03 (5a0b1e5: Mi salida pasa a ser Guardadas) cambió los botones, pero no las pruebas que recorren el sitio, y su
  propia corrida de CI se canceló porque entraron otros cambios atrás. No es el PR #11.
- **"Mi salida":** las tarjetas de `/lugares` ya no tienen "+ Sumar a mi salida"; guardan con el ícono "Guardar". La prueba
  hacía clic en un botón que ya no existe y esperaba 30 s. Ahora guarda con ese ícono.
- **"Qué hacer hoy en un barrio":** la portada ya no dice "Seguir con tu salida" sino "Tenés N guardadas · Armar la salida".
  La prueba busca "Armar la salida".
- Solo cambia `scripts/qa-flujos.mjs`: el sitio queda como lo dejó PRO-03. El dueño pidió buscar la causa y preparar el
  arreglo y el 11/12 aprobó sumarlo (PR #13).

## Juegos con "cuota de gamification" (11/12/2026, dueño)

- Pregunta (11/12): "¿Qué del diseño del juego te sigue sin convencer?". Respuesta del dueño: "El juego está bueno, pero
  la dinámica la veo muy simple. Con la tecnología que existe hoy esperaba animación o movimiento de placas diferentes.
  Yo veo los juegos de mesa y todos tienen diseños. Siento que le falta esa cuota de gamification. Pienso en Duolingo".
- Criterio: los juegos tienen "jugo" estilo Duolingo, sin cambiar reglas ni puntaje: botones 3D que se hunden, acierto
  con festejo (cartel, +N y confeti en el color del equipo), error que sacude la placa, marcador que suma contando,
  cartas que se dan vuelta al entrar, reloj que late en los últimos 10 s, rachas, intro de ronda y podio animados.
  Todo se apaga con "reducir movimiento" y sin dependencias nuevas.
- Pregunta (11/12, ya publicado en 58bfee77): "¿Cómo te queda el juego con las animaciones?". Respuesta del dueño: "Me gusta".
- Ronda 3, "¿Quién nació primero?" (dueño, 11/12): "Estaría bueno que sea el doble por equipo. Si la gente elige 2,
  serían 2 por equipo, si 3, serían 3 por equipo, 4 sería 4 por equipo". Cada equipo juega tantas cadenas como preguntas
  por equipo eligieron (antes 1, o 2 con 4 preguntas). La partida por defecto (2 equipos, 2 preguntas, 60 s) pasa de
  unos 35 a unos 39 minutos.
## Compartir en redes, Escapadas en avión y Planes cerca tuyo (11/12/2026, dueño)

- **Compartir:** "compartir los planes por redes sociales, inclusive las guías (en todos los placements)". Un solo
  menú `ShareMenu` (details/summary, sin JavaScript para abrirse) al lado de cada "Mandar por WhatsApp": Facebook,
  Threads, Telegram, X, copiar link y la hoja del teléfono ("Instagram y más": Instagram no tiene link para compartir
  desde la web). Cada red con su `utm_source` (`src/domain/shareLinks.ts`), evento `share` con la red en label.
- **Escapadas en avión:** "hasta 4 días en avión dentro de Argentina, top cosas para hacer, dentro de escapadas
  dividida en Con avión y Con auto". Pestañas en `/escapadas` y desplegable del menú: "En auto" y "En avión" (dueño 11/12: "en" en vez de "con"); `/escapadas/en-avion` y una ficha por destino.
  Solo vuelo directo desde Buenos Aires, tiempo aproximado, nunca precios ni horarios. 21 destinos (el dueño pidió el doble el mismo 11/12). Acumulativa desde el
  11/12 (dueño: "sí, sumalas"): el curador diario re-verifica 1 y suma 1 por día (paso 5b de `curador-escapadas`).
- **Planes cerca tuyo:** "pedir acceso a la ubicación para planes a menos de 2 km, no en la primera visita, recién en
  la segunda". Una visita = una sesión del navegador (`src/cerca/visitas.ts`). Desde la 2.ª, invitación en la portada;
  el navegador pide permiso recién al tocar "Ver planes cerca". "Ahora no" la esconde 14 días. Si el permiso ya está
  dado, muestra la lista directo. La ubicación nunca se guarda ni va a GA4. Actividades de la semana + lugares.
- **Push web:** el dueño solo preguntó; no se desarrolló nada.

## Planes repetidos con títulos parecidos: una sola ficha (11/12/2026, Search Console)

- **Aviso:** Search Console avisó el 09/12 "Duplicada: Google ha elegido una versión canónica diferente a la del
  usuario". El aviso no trae la lista y este entorno no lee Search Console por dentro, así que la causa sale del código
  y de los datos.
- **Causa encontrada:** el mismo plan seguía con dos fichas cuando dos fuentes le ponen títulos apenas distintos
  ("Árbol" y "Árbol: último show del año" en Konex; "Atardecer en el Colón" y "Atardecer en el Teatro Colón"). El
  filtro de repetidos del 09/12 solo unía títulos idénticos o con "en <sala>" al final. Google ve dos páginas casi
  iguales y elige una sola como canónica: la otra queda "Duplicada". Con la agenda del 11/12 eran 8 planes.
- **Arreglo (`mismoPlan` en `src/events/importer.ts`):** también es el mismo plan si el lugar coincide (sin la sala
  después de "·" ni el nombre largo) y un título tiene todas las palabras del otro, con fechas que se tocan y que
  empiezan con una semana de diferencia como mucho. Gana la copia de siempre (la que dura más; si terminan igual, la
  más completa) y la otra hace 301 a la que se ve. No se unen: otro lugar, títulos con palabras propias de cada uno
  (los stand up del Paseo La Plaza), una muestra de meses y la feria de un día con su nombre, ni un título de menos de
  5 letras suelto. Tests en `src/events/importer.test.ts`.
- **Publicado el 11/12** con el sí del dueño (PR #11). **Pendiente del dueño:** en Search Console → Indexación de páginas → el motivo "Duplicada:
  Google ha elegido…" → "Validar corrección".

## SEO: títulos para fichas con apariciones y cero clics, y 301 de eventos terminados (11/12/2026, dueño)

- El dueño pidió preparar el cambio (rama `seo/titulos-sin-clics`, PR #10) y el mismo 11/12 aprobó publicarlo.
- Datos: Search Console del 11/11 al 09/12 (`content/analytics/latest.json`, `nearTop`). Cinco fichas aparecían en
  Google sin un solo clic: Lacadé (búsqueda "bodegón de Racing"), Al Fondo Bar, Bodegón del Club 17 de Agosto, Club
  Chacabuco y Café Berlín.
- **Títulos y descripciones:** cada ficha lleva un título que repite lo que la gente busca (lugar, barrio, qué la
  distingue) y una descripción propia de unos 150 caracteres en `PLACE_SEO_DESCRIPTIONS` (`src/seo/quickWins.ts`).
  Sin descripción propia, sigue la automática recortada a 160. Solo se dice lo que confirma la ficha.
- **Eventos terminados:** Cine bajo las estrellas (Parque de la Memoria), Don Olimpio (Parque Centenario) y Corrientes
  24 hs seguían apareciendo con la página dando 404. Ahora van con 301 a lo más cercano que sigue vivo: la ficha del
  parque, y para Corrientes 24 hs (sin ficha de lugar) la agenda del centro. Lista cerrada `AGENDA_TERMINADAS` en
  `functions/_middleware.ts`. Solo actúa cuando la página da 404, el destino se valida contra un patrón interno y
  sale siempre al mismo sitio. Tiene tests con casos de ataque en `src/seo/redirect.test.ts`.
- Ya se habían cambiado antes Hormiga Negra (08/12) y Café Plaza Caballito (09/12): no se tocan. Se vuelve a mirar si
  suman clics hacia el 23/12. "Comic con" no tiene página que aparezca en los datos, así que no hay qué mejorar.

## Scorecard de producto de 12 aspectos (11/12/2026, dueño)

- Pedido del dueño: "un producto de 10 puntos en todos los aspectos", con propuestas constantes en todos.
- `context/scorecard.md`: 12 aspectos de 1 a 10, cada uno con el número que define el 10. La nota sube solo con dato.
- La Mejora diaria propone para la nota más baja + dos por rotación semanal; los agentes autónomos siguen moviendo
  lo suyo sin aprobación. Norte: visitas del mes.
## Herramientas de Claude: skills y conectores (11/12/2026, pedido del dueño)

- **Pedido:** que Claude tenga todas las herramientas para un producto que compita con grandes empresas (diseño web,
  redes, respuestas de mensajes, juegos), no uno básico.
- **Lo que ya está instalado y se usa desde hoy sin pedir nada (gratis):** diseño `impeccable`, `frontend-design`,
  `design:*` (crítica, accesibilidad WCAG, sistema de diseño, investigación de usuarios), `web-design-guidelines`;
  redes `social-media-skills` (106: hooks, reels, carruseles, Threads, Pinterest, respuestas y comentarios, A/B),
  `marketing:*`, `seo-writers:*`, `ai-seo:*`; `deep-research`, `dataviz`, Remotion. El límite no son las skills:
  son los datos reales (analytics, errores en producción) y la prueba con personas.
- **Criterio:** solo skills del directorio de Anthropic o revisadas línea por línea antes de instalarlas. Las que circulan
  en redes (repos sueltos de GitHub) pueden traer instrucciones escondidas o pedir claves: el repo es público.
- **Descartados:** Posty, Ayrshare, Windsor, So-me Studio (duplican `publish.mjs`, son pagos y ven las cuentas);
  Canva y generadores de imágenes (rompen "nunca IA en el sitio" y la plantilla aprobada); Ahrefs y Similarweb (pagos).
- **Plugin "instagram" (RIA Systems) para DMs: no por ahora.** Un tercero leería todos los mensajes privados. Mejor un
  robot propio con la API oficial de Meta (respuestas que aprueba el dueño o reglas fijas), igual que las publicaciones.
- **Juegos:** no hay skill de juegos en el catálogo. Claude propone crear una propia (`hagamos-juegos`: sensación de
  juego, ritmo, rejugabilidad, prueba con personas, accesibilidad) con `skill-creator`. Gratis.
- **Pendientes del dueño (en `ESTADO.md` 👤):** reconectar `analytics-mcp` (GA4 directo, hoy no conecta) y `playwright`;
  sí/no a Sentry (errores reales del sitio, cuenta gratis + script de terceros); sí/no a la skill de juegos.
- **Respuestas del dueño (mismo día):** skill de juegos **sí** → creada `.claude/skills/hagamos-juegos/SKILL.md`
  (reglas del dueño, vara de calidad, checklist antes de publicar). Analytics: el servidor anda pero tarda ~2 min en
  arrancar y la app cortaba a los 30 s → `MCP_TIMEOUT=180000` en `~/.claude/settings.json` (toma efecto al reabrir la
  app). Playwright: no hace falta, el navegador integrado y `qa:visual`/`qa:flujos` cubren lo mismo. Sentry: se le
  explicó; sigue abierto. "Nunca IA en el sitio" = nada de fotos ni textos generados por IA presentados como reales.
- **Motion graphics:** propuestos del directorio el plugin oficial de Remotion (12 skills; hoy solo usamos una),
  Motion Reel (videos con animación por código, local, sin cuentas) y GameGene (consultoría de diseño de juegos con
  precedentes reales). Instalarlos lo hace el dueño desde la tarjeta; un estilo nuevo de video es prueba A/B y no
  reemplaza la plantilla aprobada el 06/12 sin su OK.
- **Segunda ronda (dueño, 11/12):** instaló Remotion, Motion Reel y GameGene (confirmado con ListPlugins).
  **Sentry: sí.** El dueño crea la cuenta gratis (Claude no crea cuentas) y pasa el DSN, que es público por diseño
  (va dentro del JS del sitio, no es secreto). Claude lo conecta: carga diferida fuera del JS inicial, sin datos
  personales ni grabación de sesiones, CSP con `appsec-hardening-guardian`. Analytics: en caliente arranca en 5 s;
  esta sesión no puede reconectarlo sola (el dueño usa `/mcp` → Reconnect, o abre una conversación nueva).
- **Videos menos repetitivos por la edición, no por la información (dueño, 11/12):** no hacen falta más skills; con
  Remotion completo y Motion Reel alcanza. Lo que falta es un catálogo de **lenguajes de edición** que roten como los
  formatos (tipografía cinética, mapa que vuela, collage, pantalla partida, contador, cortes al ritmo, etc.), siempre
  dentro de la plantilla aprobada (voz de Elena, subtítulos, cierre a la web) y medidos contra ella.
- **Tercera ronda (dueño, 11/12): "Dale. Armame pruebas".** Nuevo eje del look de Remotion, `look.edicion`
  (`remotion/src/ediciones.tsx`): `clasica` (la de siempre), `collage` (copias de papel sobre fondo desenfocado),
  `giro3d` (la cámara rodea la foto en perspectiva) y `persianas` (la foto entra en 4 franjas a destiempo). Cuatro
  videos de prueba con la misma pieza (Almacén de 1769, 10/12) y la misma voz, para comparar solo la edición. Ninguno
  entra a la rotación hasta que el dueño elija; después se miden contra la clásica.
- **Sentry conectado (11/12):** `src/monitoreo/errores.ts`, `@sentry/browser` 11.23.0 fijo (una semana publicada, no la
  de ayer), import dinámico después de `load` (fuera del JS inicial), solo en www.chehagamos.com, sin datos personales,
  sin replay ni tracing; CSP: solo `connect-src` suma `o4512583501217792.ingest.de.sentry.io`. Proyecto en Sentry:
  React, solo "Error monitoring" (el dueño destildó Session replay, Tracing, Logging y Metrics por indicación).
- **Cuarta ronda (dueño, 11/12):** de los videos de prueba **las persianas no le gustaron**; collage y giro 3D
  **rotan con la clásica** para ver cuál engancha más (`EDICIONES` y `elegirEdicion` en `variedad.mjs`: partes iguales,
  nunca la misma dos veces seguidas; prueba P3 en `context/ciclo-semanal.md`, cierre 26/12). Analytics: el dueño lo
  probó en otra conversación y anda. Sentry verificado en producción: se carga aparte después de `load` y un mensaje
  de prueba llegó (respuesta 200); el dueño puede marcarlo como resuelto.
- **Quinta ronda (dueño, 11/12): evaluar 7 recomendaciones de revolutia.ia.** Sentry: el dueño vio la prueba (3
  eventos, 0 usuarios: no guarda datos de personas). Veredicto de Claude, a confirmar por el dueño:
  - **Playwright CLI (Microsoft): sí.** Oficial, ~4 veces menos tokens que el MCP de Playwright (que en esta PC no
    conecta). Reemplaza al MCP en `.mcp.json`; los controles `qa:visual`/`qa:flujos` no cambian.
  - **web-design-guidelines: ya está instalada**; se usa en cada revisión de UI.
  - **Taste-Skill (Leonxlnx, MIT): a prueba, solo `design-taste-frontend`** y leída antes. Se pisa con `impeccable` y
    `frontend-design`; su `image-to-code` genera imágenes con IA: fuera.
  - **HyperFrames (HeyGen, abierto): no por ahora.** Hace lo mismo que Remotion (video con código) y los videos ya
    están aprobados en Remotion. Plan B si el equipo pasa de 3 personas y Remotion empieza a cobrar.
  - **MCP de After Effects: no.** Licencia paga de Adobe y la app abierta en la compu del dueño: los robots de GitHub no
    pueden usarlo y rompe "redes 100 % automáticas".
  - **awesome-design-md: no instalar.** Son copias del estilo de otras marcas; sí se toma la idea: escribir el
    `DESIGN.md` propio de Che, hagamos desde la marca.
  - **image-to-code: no.** Claude ya convierte una captura en código; las versiones que circulan son comunitarias y
    algunas generan imágenes con IA.
- **Sexta ronda (dueño, 11/12): "OK para las 3".** Hecho:
  - **Playwright CLI** 0.1.25 (la 0.1.26 era de ayer) instalado en la PC; skill `.claude/skills/playwright-cli`
    (de Microsoft, revisada: solo ejemplos); `.mcp.json` borrado (era solo el MCP viejo). En la nube:
    `npx -y @playwright/cli@0.1.25`. Nota en `hagamos-qa`.
  - **Taste-Skill: leída entera y descartada.** Es un kit para armar desde cero sitios de empresas en HTML suelto:
    reparte paletas y tipografías al azar (choca con la marca), da por supuestos horarios y precios (choca con
    "nada inventado"), usa fotos de stock de reemplazo y agrega un control al final de cada tarea. Se tomaron sus
    ideas compatibles (bordes parejos, todo lo tocable responde, nada de textos "de IA") para `DESIGN.md`.
  - **`DESIGN.md` en la raíz:** la ficha de diseño propia (color claro y oscuro, tipografía, espacio, movimiento,
    fotos, componentes, redes). Valores de `src/styles/app.css`; reglas completas en `docs/UX_UI.md`. La leen
    `impeccable` y la tabla de `CLAUDE.md`.

## Respuestas del dueño del 11/12/2026 (agenda, voz, Palacio Libertad)

- **Agenda anual de la Ciudad como fuente: sí.** Vale como fuente de fecha y lugar de grandes eventos (CON-05, auditoría
  §10 #36). La hora se pone cuando la confirma la boletería o la sala; mientras tanto, "Hora de inicio a confirmar en la fuente".
- **Voces de prueba (Chatterbox): ninguna aprobada todavía.** El dueño: el tono tiene que ser porteño y no puede sonar
  robótico. Se sigue iterando; una voz nueva no reemplaza a la de Elena hasta que el dueño la apruebe escuchándola.
- **Formulario de prensa del Palacio Libertad: sí, lo completa Claude** con los datos que pase el dueño (es la
  suscripción al material de prensa y newsletter semanal, que llega a chehagamos@gmail.com y lee la revisión de las 9:00).

## Modelo justo para cada tarea (10/12/2026, dueño)

- El dueño pidió no usar siempre el modelo más potente sino el que convenga, sin que tenga que elegirlo él.
- Regla en `CLAUDE.md` ("Modelo justo para cada tarea"): Haiku para buscar, leer y resumir; Sonnet para ejecutar
  (los 12 agentes de `.claude/agents/` ya tenían `model: sonnet`); Opus solo para decidir y revisar (orquestador y
  conversación principal, que delega lo mecánico en subagentes más baratos).
- Mismo día, el dueño: el ahorro de tokens vale **siempre**, con cualquier modelo o esfuerzo elegido en el chat
  (leer solo lo necesario, salidas cortas, skills solo si hacen falta, avisar si un pedido pide más esfuerzo).
  Esfuerzo recomendado por defecto: Opus medio; alto solo para auditorías o errores difíciles.
- Límite real: el modelo de la conversación principal lo elige el dueño en la app; Claude no lo cambia solo a mitad de
  un pedido. Lo que sí hace solo es mandar cada parte del trabajo al modelo que conviene.

## Portada hacia planes reales y menú medido (10/12/2026, auditoría PRO-01, PRO-02 y PRO-06)

- **"¿Con quién salís?"** lleva a Armá tu salida con ese público ya elegido (`/arma-tu-salida?con=amigos`; en pareja,
  sin `?con=`). Antes corría el recomendador de Ideas: ideas genéricas, 2 de cada 3 para hacer en casa, justo en el
  botón principal de una guía para salir. Ahora son tres salidas de hoy con una actividad de la agenda y dónde comer
  cerca. Ideas sigue en el menú. Se mide como `explore` con `salida-<público>` y label `portada`.
- **Menú:** no se toca a ciegas. Cada link del menú, la cabecera y el pie manda `nav` con la sección (`item_id`) y
  `menu` o `pie` (`label`). El 31/12, con tres semanas de datos, se decide qué queda en las seis pestañas.
- **Links con "?…":** el estado que arranca de la dirección se lee con `useEstadoDeLaDireccion` (`src/router.tsx`),
  nunca en el `useState`. El HTML pre-armado no tiene la parte "?…": leída al hidratar, el link compartido abría con
  otro chip marcado o el buscador vacío, y React no lo corrige. Lugares y Escapadas abren bien, pero rehaciendo la
  página: pasarlas al mismo gancho.
- **Peso:** Ideas y la ficha de cada idea van en su propio trozo (casi nunca son la primera página): el JS inicial pasó
  de 150,0 a 145,6 kB. Se descartó mover el catálogo a un `import()` que igual se espera siempre: bajaba el número sin
  bajar lo que se descarga.

## Subida con compuerta y medición por pieza sin UTM a la vista (10/12/2026, auditoría ING-02 y RED-30)

- **Subida:** la rama `produccion` se descartó con la subida desde GitHub, pero seguía abierto que un commit con tests
  en rojo saliera si el build pasaba. Ahora, si entre lo que está en el aire y el `main` que se sube cambió código del
  sitio, la subida corre lint y tests antes del build; en rojo no sube y queda la versión anterior (la alarma avisa con
  2 rojos seguidos). El contenido de los robots sale sin esa espera, como hasta hoy en el CI: así un test roto no frena
  las placas ni los videos que necesitan las redes. Si no se puede saber qué cambió, corren los tests por las dudas.
- **Qué pieza trae personas:** el dueño no quiere UTM a la vista (09/12: «quedan horribles las utms»). Por eso la pieza
  va en `utm_content` solo donde la URL no se lee (tarjeta de Threads, sticker de la historia y pines). Los links que se
  leen quedan como están, y sus visitas se reparten por página y día (`scripts/social/por-pieza.mjs`). Se cuentan
  personas desde Argentina, porque los lectores de links de Meta entran desde centros de datos de afuera.

## Repo privado sin pagar (10/12/2026, dueño)

«Yo no quiero pagar». El repo privado `hagamos-operacion` no arranca porque los minutos gratis de Actions para repos
privados del mes se gastaron cuando `hagamos` era privado (hasta el 06/12). No se paga ni se sube el límite de gasto:
se espera el reinicio mensual de esos minutos. Mientras tanto, los reportes siguen saliendo del repo público como hasta
ahora. Cuando llegue al Gmail del proyecto el primer reporte del repo privado, los reportes pasan allá y se apagan los
del público.
- **Revisado 19/12 (Claude):** las 22 corridas del privado (10/12 al 18/12) fallaron sin arrancar, todas con el mismo
  aviso de facturación de GitHub; no hay error de código ni nada que arreglar. GitHub reinicia los minutos gratis el
  día 1 de cada mes a las 00:00 UTC (31/12 21:00 en Buenos Aires). Primeras corridas esperadas: analytics 01/01 04:40,
  reporte diario 01/01 08:00, semanal lunes 04/01 08:30. Si el 01/01 siguen sin arrancar, recién ahí revisar
  Settings → Billing. No se pudo ver desde acá si los secretos `GA_PROPERTY_ID` y `GA_SA_KEY` están cargados.
- **01/01/2027 (Claude):** volvieron los minutos y el analytics privado arrancó, pero falló en el primer paso: los
  scripts ahora importan código de `src/` y leen `content/`, y el repo privado bajaba solo `scripts`. Se preparó el
  arreglo (PR 1 del privado), sin sumar.
- **02/01/2027 (Claude, espera el sí del dueño):** ese mismo 01/01 los robots pasaron al servidor propio, que manda el
  reporte diario por mail directo a chehagamos@gmail.com (el del 02/01 llegó a las 08:00), que era el pedido de SEG-01.
  El analytics pasa el 02/01 y los semanales el 03/01. Sumar el arreglo duplicaría los mails. Propuesta: cerrar el PR 1
  y dejar los tres robots privados sin horario, solo a mano (PR 2 del privado), para cortar los mails de falla diarios.

## Meta en un solo portfolio y pedidos con paso a paso (10/12/2026, dueño)

- **Meta:** el dueño quiere todo en el portfolio *Che, Hagamos.* («Se van a mezclar los temas»). La App **Che hagamos**,
  que nació en el portfolio de su agencia, se muda ahí con el camino oficial de Meta: Revisión → Verificación → Quitar,
  y después Iniciar verificación, eligiendo *Che, Hagamos.*. Ahí sale el token de un usuario del sistema, que no vence,
  para `IG_TOKEN` y `FB_TOKEN`. Meta no documenta qué pasa con los tokens viejos al mudar la App. Por eso se hace todo
  en una sentada y entre dos turnos de publicación (`docs/REDES_CONEXION.md`).
- **Pedidos al dueño:** todo lo que se le pide va con paso a paso detallado: dónde entrar, qué tocar, qué copiar y
  dónde pegarlo, y cómo saber que salió bien (`CLAUDE.md`, `.claude/agents/orquestador.md`). Sus comandos llevan la ruta
  completa de Node, porque en su PowerShell `node` solo no anda.

## Cloudflare: GitHub arma el sitio y lo sube con Wrangler (10/12/2026, dueño)

El dueño preguntó «¿Cómo optimizamos? No quiero que nada pare, pero tampoco quiero encarecer el proyecto». Ante la
recomendación respondió «Avancemos con tu recomendación».

- **El problema:** Cloudflare Free arma el sitio hasta 500 veces por mes. Del 1 al 9/12 hubo 661 commits que disparaban
  una construcción (139 el 08/12). Pasado el tope, el sitio queda congelado y las redes se quedan sin sus placas.
- **La solución:** GitHub Actions arma el sitio, gratis porque el repo es público, y lo sube con Wrangler al MISMO
  proyecto `hagamos` (`subida-cloudflare.yml`, `scripts/subida/cloudflare.mjs`). La documentación de Cloudflare define
  una construcción como un push al repo. Que la subida directa no cuente para el tope lo dicen guías de terceros. La rama
  `produccion` (ING-02) queda descartada.
- **Sin baches:** sin las llaves (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`) el flujo no hace nada. Con las llaves,
  mientras Cloudflare siga construyendo solo, sube una vista previa (`subida-directa.hagamos.pages.dev`). Cuando el dueño
  apaga la construcción automática (Settings → Build → Branch control), la corrida siguiente sube a producción. La señal
  la da la configuración del proyecto en Cloudflare, no un cambio en el repo.
- **Los robots:** lo que suben con el token de Actions no dispara otros flujos. Piden la subida con `repository_dispatch`
  (`subir-sitio`), que solo necesita `contents: write`, el permiso que ya tienen:
  - `guardar.mjs` lo pide si lo subido tiene algún commit sin [skip ci], incluso un commit de placas que quedó atrás.
  - `agenda-diaria.yml` y `analytics-diario.yml` lo piden después de su push.
  - Una revisión cada 30 minutos sube si main tiene un commit sin [skip ci] que no está en el aire.
  - El robot de redes espera 10 minutos que el sitio sirva sus placas; una subida tarda unos 4.
- **Seguridad y control:**
  - Cada subida arma el main de ese momento, así que nunca publica algo más viejo.
  - Una subida por vez, y como mucho una esperando.
  - Wrangler con versión fija, por `npx`: no entra a `package.json`.
  - Las llaves pasan solo por `env:`.
  - Después de subir, comprueba que `version.json` tenga el commit, y que la portada, la agenda y `/ig` (las Functions)
    respondan.
  - La alarma lo vigila (2 rojos seguidos).
- **Para volver a una versión anterior:** primero desactivar el flujo "Subida a Cloudflare" (Actions → Disable workflow).
  Recién después, Rollback en Cloudflare. Si no, la revisión de cada 30 minutos vuelve a subir main.

## Redes y avisos: una historia por pieza y limpieza de GitHub en el Gmail (09/12/2026, dueño)

- **Historias de Instagram:** «Sólo tiene que subir a las historias la primer foto del carrusel, no todas. Está haciendo
  SPAM en mis seguidores». Cada carrusel subía de 2 a 4 historias (gancho, hasta 2 planes y cierre). Ahora sube **una**:
  la primera placa en vertical, o el video si es reel. `storyPicks` arma solo esa y `historiasDeLaPieza` sube una
  sola también en las piezas ya armadas con varias (las del 10/12 tenían 4). Tests en `cola.test.ts`.
- **Mails de GitHub:** «al leer los emails que llegan a chehagamos@gmail.com, puedan eliminar los de github que no
  necesitamos». La rutina de las 9 manda a la papelera (nunca borra para siempre) solo una lista cerrada: corridas
  fallidas, alarmas resueltas, reportes privados viejos y promociones. Nunca seguridad, cuenta, facturación ni lo que
  escribe una persona (`docs/PROPUESTAS_DIFUSION.md` §5 bis).
- **Alarma de robots prendida:** los avisos de GitHub ya llegan a chehagamos@gmail.com (verificado con los "Run failed"
  del repo privado), que era la condición del dueño para prenderla.

## Redes: links de los posts de Facebook, Threads y YouTube sin UTM a la vista (09/12/2026, dueño)

El dueño, sobre las bios: «Quedan horribles las utms en el link de las bios, ¿no hay otra forma?». Vale también para
los posts.
- **Elegido:** link corto por red con redirección (`/fb/<ruta>` y `/th/<ruta>` → 302 a `/<ruta>` con la UTM de siempre;
  `linkDePost` en `functions/_middleware.ts`). Usa los mismos prefijos que las bios: `/fb` solo es la bio, y
  `/fb/<ruta>` es un post. Threads además deja el link solo en la tarjeta (`link_attachment`).
- **YouTube** (esa misma noche; dueño: «Sí, hacelo acá»): la descripción de cada Short muestra `/yt/<ruta>` una sola
  vez, con la UTM de siempre (`youtube / social / shorts`). Tenía el mismo doble link que Facebook: el del texto, sin
  medir, y "Todo el plan:" con la UTM.
- **Descartado, medir por referrer sin UTM:** en GA4 (25/11 al 09/12), 3 de las 4 visitas de Threads llegaron con
  referrer de `facebook.com`, así que Threads se habría mezclado con Facebook. Facebook también perdía el detalle
  post / otra cosa.
- **Hallazgo:** el texto de Facebook de la cola ya traía el link limpio y el robot sumaba "Todo el plan:" con la UTM:
  dos links por post y solo uno medido (75 visitas de `facebook.com` sin campaña contra 65 con UTM). Ahora el link va
  una sola vez, corto y medido.
- **Seguridad** (skill `appsec-hardening-guardian`): red y UTM salen de una lista cerrada. La ruta acepta solo tramos
  `[a-z0-9-]` (sin `//`, `%`, puntos ni `\`) y el destino es el mismo origen. Si una ruta no entra, el robot imprime el
  link largo con UTM.
- **Tests:**
  - `src/social/link-medido.test.ts`: cada link de la cola, de punta a punta.
  - `src/seo/redirect.test.ts`.
  - `threads.test.ts` y `cola.test.ts`.

## Redes: bios con emojis y links cortos (09/12/2026, dueño)

- Dueño: «Quedan horribles las utms en el link de las bios, ¿no hay otra forma? También sumale emojis a las bio».
- Cada red lleva un link limpio: `chehagamos.com/ig`, `/tt`, `/yt`, `/fb` y `/th`. El sitio lo manda con 302 a la
  portada con la misma UTM que tenía el link largo (`LINKS_BIO` en `functions/_middleware.ts`; el destino sale de esa
  lista cerrada, nunca de la URL). GA4 sigue midiendo de qué red llega cada visita. Pinterest queda con el sitio
  reclamado, sin UTM.
- Emojis: uno al principio de cada renglón y siempre los mismos (📅 hoy, 📍 barrios y lugares, 👇 el link); ninguno en
  el nombre visible, porque ahí va la palabra que se busca. Todas las bios entran en el límite de su red contando cada
  emoji como dos. Las carga el dueño (`docs/IDENTIDAD_PERFILES_REDES.md` §1).

## Agenda: una fuente que rechaza al robot no deja la corrida en rojo todos los días (11/12/2026, corridas del 09 y 10/12)

- **Qué pasó:** `agenda-diaria.yml` quedó en rojo el 09 y el 10/12 (alarma #7). Importó, pasó pruebas y build, publicó y
  subió el sitio; lo único rojo era el último paso, "Resumen de fuentes": Palacio Libertad y el Complejo Teatral le
  responden 403 al robot de GitHub (la última lectura guardada es del 08/12). Las corridas del 07 y 08/12 habían caído
  antes, en las pruebas (ING-01, arreglado el 09/12).
- **Decisión técnica:** lo que rechaza al robot (403, 401 o 429) y ya está anotado en el catálogo de los curadores
  (`estado: "bloquea"` + `importador`) sale como aviso amarillo. Todo lo demás que no se lea y toda fuente sin anotar
  siguen en rojo. Por qué: la alarma abre UN aviso por robot y lo actualiza sin otro mail, así que un rojo de todos los
  días tapa cualquier falla nueva de ese robot (un build roto, un push que no sale).
- **Lo que no cambia:** no se intenta saltear el bloqueo. Que la fuente no se lea sigue a la vista: el parte cuenta los
  días (amarillo desde 1, rojo desde 3, `evaluarFuentesAgenda`) y el curador la lee entera con Firecrawl mientras tanto.
- **Código:** `scripts/resumen-fuentes.mjs` y `scripts/lib/resumen-fuentes.mjs`; tests en
  `src/events/resumenFuentes.test.ts` y `src/content/fuentes-importador.test.ts`. Criterio: `docs/PROTOCOLO_CURADURIA.md`.

## Agenda: un id viejo redirige a la ficha del mismo plan (09/12/2026, pedido del dueño)

Dueño, ante "¿Sumo alias para que los ids viejos de la agenda redirijan en vez de dar 404?": "Sí, hacelo acá". Los ids
de la agenda cambian solos. Una fuente abierta cambia un detalle del horario y con él el id (`mergeEvents` se queda con
la lectura nueva), el gate saca una copia o un curador carga el plan de nuevo. Así quedaron en 404 los ids viejos de
Viva Frida y Mafalda. Si el plan sigue, un link compartido o indexado no se tiene que perder.

- **Lista:** `content/curaduria/alias-agenda.json`, un alias por línea (id viejo → destino, desde y motivo). Arranca
  con los dos ids viejos de Viva Frida y Mafalda. Va en `content/curaduria/` porque el workflow de la agenda ya publica
  esa carpeta: no hubo que tocar workflows.
- **Se completa sola:** la corrida de las 03:30 compara su foto anterior (`content/curaduria/fichas-agenda.json`, lo que
  tenía página) con la agenda de hoy. Si el mismo plan (mismo título, fechas que se pisan) sigue con otro id, suma el
  alias, y también anota cada copia oculta. Lo que terminó no suma nada: su link da 404, como corresponde. Respeta los
  alias que ya estaban, salvo el de una copia oculta, que sigue a la copia que se ve hoy. `--solo-curaduria` suma
  alias pero no mueve la foto. Si uno de los dos archivos está roto, avisa y no escribe ninguno.
- **Sitio y redes:** `agendaConPagina` sigue la cadena (alias → alias o copia oculta) hasta una ficha con página y el
  build publica la redirección directa en `/api/agenda-redirecciones.json`; el middleware no cambió. Las redes tratan
  un id viejo como una copia oculta: "no tiene ficha propia; el sitio lo redirige a X".
- Tests en `src/events/alias.test.ts` y `src/events/redirecciones.test.ts`. El robot se probó en seco con un id viejo
  simulado.

## Agenda y redes: la copia oculta de un plan repetido redirige y no sale en redes (09/12/2026, auditoría CUR-02)

Hueco que dejaron CUR-02 y RED-17: de dos copias de un plan, el sitio muestra la que dura más y la otra no tiene
ficha (`/agenda/<id>` daba 404). Las redes leían los JSON crudos, con esa copia adentro, así que una pieza que la
linkeaba pasaba todos los controles y su link no llevaba a nada. Una copia que hoy se ve puede quedar oculta mañana.

- **Una sola cuenta para todos:** `agendaConPagina` (`src/events/importer.ts`) devuelve lo que tiene ficha (`armarAgenda`
  dentro de los 90 días, igual que `CURRENT_EVENTS`) y, por cada copia oculta, el id de la que se ve. Un test compara
  esa cuenta con las fichas que genera el build.
- **Sitio:** el build publica la lista en `/api/agenda-redirecciones.json` y `functions/_middleware.ts` redirige con
  301 (caché de una hora) la ficha que da 404 y está en la lista, con los mismos parámetros y UTM. Sirve para los links
  ya compartidos y para los buscadores. Con la skill `appsec-hardening-guardian`: destino de lista cerrada, ids con
  patrón y siempre `/agenda/<id>` del mismo host; sin la lista, queda el 404.
- **Redes:** `leerAgenda` (`threads.mjs`) devuelve la agenda que muestra el sitio (antes: los JSON crudos). La copia
  oculta cuenta como ausente: `validate.mjs` frena la pieza y dice qué id linkear, y `reemplazo.mjs` la cambia por una
  reserva en su turno. Lo usan también `publish.mjs` y `x.mjs` (Threads y X juzgan contra la misma agenda).
- Hoy no hay ninguna copia oculta (263 fichas): el arreglo es preventivo. Tests en `src/events/redirecciones.test.ts`,
  `src/seo/redirect.test.ts` y `src/social/agenda-visible.test.ts`.

## Fotos ilustrativas sin personas reconocibles (09/12/2026, CON-01)

Dueño: «Sí» (la gente cree que el artista de la foto toca en el plan). Afuera de los bancos de referencia y de 35
lugares toda foto con caras, nombres de artistas o grupos, o un artista como protagonista aunque esté de espaldas; en
su lugar, salas y escenarios (a lo sumo con artistas lejanos e irreconocibles), glorietas, instrumentos y objetos de
Commons, mirados uno por uno. Los bancos difíciles quedan más chicos (música 24, teatro 18, danza 10, fiesta 10) y
ninguna pantalla repite foto. Control doble: `src/photos/personas.ts` y `scripts/lib/personas-commons.mjs` (Commons +
Wikidata) en los robots de fotos, y `referencia.test.ts` frena el check; cada excepción mirada a mano va a
`FOTOS_REVISADAS` con su motivo.

Misma noche, lo que CON-01 dejó anotado: el mismo criterio vale para las **fotos exactas de la galería** (una banda
tocando en la sala hace creer que toca en el plan: va la sala o el edificio). Afuera las 4 fotos de origen Unsplash y
20 de los bancos `otros`, `musica`, `deporte` y `ref-casa-crear`, revisados enteros: carteles o marcas legibles en la
tarjeta (Hard Rock, Frávega, Thomas Cook, festivales), público o jugadores de frente, músicos en primer plano, un
derrumbe, una bandera sola, archivo de 1910 y Obeliscos casi iguales. `src/photos/fotosUnicas.test.ts` frena una foto
de Commons usada dos veces en el sitio o con nombre de Unsplash; `NO_ILUSTRATIVA` saca además protestas y todo el
Google Art Project (son pinturas).

Cierre de la pasada (09/12, más tarde): el resto de los bancos, mirados foto por foto, también los exactos (`sala-*`,
`blog-*`, `home-*`, `hero-*`), que no pasan por el detector de personas y se miran a ojo. En esos va el nombre propio
del lugar en su fachada (MALBA, Movistar Arena), pero no carteles de terceros, nombres viejos (el "Centro Cultural
Kirchner" en el Palacio Libertad), muestras o festivales pasados, avisos, gente reconocible ni otra ciudad (el London
Eye ilustraba Navidad y una calle de Dinamarca, la lluvia). 79 fotos cambiadas en 29 bancos, que quedan del mismo
tamaño. Para reponer sin sorpresas, la candidata se mira entera y va a `elegidas` del banco (`scripts/photo-pool.json`),
que el script prueba primero.

## Redes: un evento que sale de la agenda lo resuelve el turno, no el check del repo (09/12/2026, auditoría)

Cierra RED-17 y el lado de redes de CUR-01, ING-01 y AUT-07 de la auditoría total, con dos reglas del dueño: "Siempre
hay que mantener la hora de publicación" (07/12) y nunca descartar un plan disponible (el Quality Gate saca solo lo
terminado, con fuente caída o a más de 4 h).

- **`src/social/cola.test.ts` controla la forma** de la cola con `validatePost(p, { sinAgenda: true })`: formato,
  links, fotos y fuentes del sitio. Lo que depende de la agenda del día (que el evento citado siga, regla de 4 h,
  solo web) es un aviso ("⚠", anotación del test: en GitHub Actions queda en el resumen de la corrida; en local, con
  `--reporter=verbose`) y nunca lo hace fallar. Antes, si el gate sacaba un evento citado por una pieza por salir, se
  rompían `npm run check` y `ci.yml` de todo el repo hasta que alguien la cambiara.
- **`scripts/social/validate.mjs` frena la pieza de hoy en adelante que cita un evento que ya no está** en
  `content/events.json` ni en `content/curated-events.json`. Lo busca en sources, link, textos y `threads.evento`;
  `ID_EVENTO` reconoce el id por el prefijo de su fuente (cur-, tba-, ct-, pl-), así `/agenda/hoy` o una fecha
  especial no cuentan. Una fuente nueva suma su prefijo ahí (cola.test.ts lo exige).
- **`scripts/social/reemplazo.mjs` la cambia por una reserva en el mismo horario** al arrancar cada turno, igual que
  con la regla de 4 h. Desde ahora también cambia la que nombra una actividad que pasó a "solo web". La original queda
  en `content/social/reemplazadas/` con el motivo. Mínimo 4 reservas: por debajo, el robot avisa. Tests de punta a
  punta en `src/social/reemplazo.test.ts`.

## Fechas de fin de año: indexables desde ya y solo con planes confirmados para ese día (09/12/2026, SEO-01)

Cierra SEO-01 de la auditoría total: la página del 8 de diciembre trajo 74 sesiones de Google del 06 al 08/12 (37 el día
anterior y 33 el feriado, según GA4).

- **Ventana de 45 días y 8 planes como mínimo** (`src/events/fechas.ts`): Nochebuena, Navidad, 31/12, Año Nuevo y Reyes
  entran al sitemap y se indexan desde hoy. Una fecha lejana queda `noindex, follow`; una que ya pasó, con la próxima
  lejos, sigue indexable sin año y lleva a las que siguen (la del 8 ya lo hace).
- **Fechas estrictas (24, 25 y 31/12 y 1/1):** un plan cuenta ese día solo si su fuente lo confirma (`days`, un plan de
  ese solo día o `abre`); `cierra` lo saca en cualquier fecha. Antes contaba cualquier cartelera vigente, aunque cerrara
  ese día. Regla en `diaPermitido` (`src/events/importer.ts`) y en `docs/PROTOCOLO_CURADURIA.md`.
- **Planes:** 14 nuevos y 5 carteleras con `abre`, leídos en la fuente oficial el 09/12 (Fever para los shows de tango y
  BLIND; sitios de Madero Tango, La Ventana, El Querandí, Bebop, Crizia, Roux, Four Seasons, Palacio Duhau y NH).
- **Enlaces:** "Fechas que vienen" en la portada y la agenda, la guía de fiestas del blog y una sección en `llms.txt`.
  Métrica (sesiones de Google por fecha contra las 74 del 8): `content/seo/prioridades.md`.
- **Peso:** la respuesta directa y las preguntas de hoy, el finde y las fechas se bajan aparte (`ResumenLanding`, precargada
  antes de montar). El JS inicial queda en 149,8 de 150 kB; sin eso, el cambio lo llevaba a 151,8.
- **Títulos (dueño: "Sí, arreglalo"):** al cargar, `PageHeading` cambiaba el `<title>` de `meta.ts` por "h1 · Che, hagamos"
  en 826 de 954 páginas (fichas sin "fechas y horarios", lugares sin "cómo llegar", "Navidad 2026" sin año). Google
  renderiza JS y veía ese. Ahora la página pre-renderizada conserva su `<title>`; al navegar a otra, el de siempre.

## Redes: nunca dos veces la misma pieza y YouTube en hora (09/12/2026, auditoría RED-01, RED-02 y LOOP-01)

Pedido (plan inmediato de la auditoría, ítems 6 y 15): que el robot de redes publique en YouTube en hora y nunca dos
veces la misma pieza, y que el motor de formatos deje de archivar a ciegas. Detalle técnico en
`docs/AUDITORIA_REDES_PUBLICACION.md` (incidente 11).

- **Causa de los duplicados** (08/12 22:00 en YouTube; 09/12 12:30 en Instagram, Facebook y YouTube): el respaldo de
  GitHub llegó tarde y se encoló detrás del disparo del Worker. La corrida encolada arrancaba con el commit del momento
  del disparo, sin el registro de la anterior, y volvía a publicar; después su guardado chocaba y el registro se perdía.
  Arreglo: `redes.yml` hace checkout del main de ahora (`ref: main`) y todo guardado reintenta 3 veces.
- **Otro duplicado del 08/12** (pieza de las 10:30): YouTube la subió a las 10:30 y otra vez a las 21:53, porque el
  guardado de la primera subida se había perdido y el bloque viejo solo miraba el registro. Ahora también mira el canal.
- **Registro por red** (`scripts/social/registro.mjs`): cada red que publica queda en main apenas responde (commit
  "[skip ci] Redes: registro de …" con plomería de git: no toca lo que el robot tiene a medio guardar). La unión es
  por red: lo que main sabe que salió nunca se pisa. Antes de publicar se trae lo de main. Un paso nuevo de
  `redes.yml` sube lo que quedó local (omitidos, miniatura) y un registro ilegible vuelve al de main: nunca se commitea
  JSON roto.
- **YouTube, una red más del turno**: va en el mismo bucle, después de Facebook y antes de Threads, sin esperar a que
  la pieza salga en otra red (6 de 46 Shorts salían en hora). Mismo margen que las otras (10 min antes a 6 h después);
  lo atrasado se pone al día de a 3 por corrida. Antes de subir mira el registro, la huella (etiqueta
  `chehagamos-<pieza>` en cada Short) y el mismo título en los últimos 50 videos del canal (3 unidades de cuota). Un
  título igual de otra pieza no se sube (queda omitido con el motivo). Las historias de Instagram pasan al final.
- **YouTube tiene un tope de subidas por canal** (verificado el 09/12 a la tarde): rechaza con "The user has exceeded
  the number of videos they may upload" (no es la cuota de la API). En las 24 h previas el canal había subido 12 Shorts
  (2 duplicados y 3 atrasadas del 08/12): las piezas de las 17:30 y 18:30 salieron en las otras redes y en YouTube
  esperan. Desde la 11.ª subida rechaza y sigue rechazando con 10 en la ventana: ronda las 10 por 24 h. El robot lo toma
  como corte (no insiste en esa corrida) y lo reintenta mientras la pieza esté en sus 6 h. Con 6 turnos desde el 10/12
  entra, siempre que no haya duplicados. Si YouTube rechaza el pedido con la huella por otro motivo, sube sin ella.
- **El resumen y las fallas de cada turno se leen sin login**: el log de GitHub pide admin, así que `publish.mjs` los
  deja como anotaciones de la corrida ("Resumen del turno" y "No se pudo publicar"), en una línea y con los tokens
  tapados. Así se encontró el tope de YouTube.
- **Motor de formatos y voz en solo informe**: `evolve-formats` y `voz-evolutiva` no gradúan ni archivan nada hasta
  6 piezas con datos reales (retención medida o alguna interacción). El lunes 14/12 iba a graduar el cierre
  "sin-vueltas" con 1 sola pieza con datos. Queda pendiente lo de fondo de LOOP-01: pruebas acumulativas, vistas como
  percentil por red y los scores 3 y 2 de los fijos como "sin dato".

## Juegos: Desafío del día y duración real de las partidas (09/12/2026, dueño)

El dueño aprobó «Sí» el Desafío del día como segundo formato y la prueba real con dos mesas (auditoría P2-1, P0-8).

- **Desafío del día** (`/juegos/desafio`): 5 preguntas iguales para todos según la fecha de Buenos Aires, de a uno y
  en 2 minutos. Rotación fija de 5 famosos por día (orden por hash del id): con 146, ninguno se repite en 29 días;
  si la lista baja de 145, un test avisa. Racha en el navegador con 1 día de gracia por semana; sin cuentas.
- **Compartir sin spoilers:** cuadros 🟧/⬜, aciertos y racha, con `utm_source=juego&utm_campaign=desafio-del-dia`.
  El final lleva a "Hoy en <barrio>": la página del barrio de un famoso del día o, si ninguno tiene, una sorteada.
- **Peso:** el trozo del Desafío tiene límite propio de 8 kB en `check-size.mjs` (hoy 4,5 kB). La entrada sigue en
  149,7 de 150 kB: lo próximo que sume a la primera visita tiene que restar en otro lado.
- **Prueba con dos mesas:** la partida en grupo anota cuándo arranca cada ronda y cuándo termina, y lo muestra al
  final ("Duró N minutos. Por ronda: …"); el evento `fin` suma `minutos`. Juega el dueño con familia o amigos
  (2×3 y 3×3) y los números van a `context/juegos-reglas.md` §A.5.

## Auditoría total: decisiones del dueño, 2.ª tanda (09/12/2026)

Respuestas del dueño a las 11 definiciones pendientes (informe `docs/AUDITORIA_TOTAL_2026-12.md`, privado):

- **Meta:** «nos quedamos con esos 10.000 personas. Tenemos que crecer. Es el desafío». Sin cambios.
- **Alarmas (AUT-02):** «que llegue al email de chehagamos@gmail.com para que Claude pueda leerlo en su rutina y
  resolver». `alarma.yml` revisa los robots cada 15 min y abre un aviso por robot caído, sin números (repo público);
  el mail va al mail de avisos de la cuenta de GitHub, que el dueño pasa a chehagamos@gmail.com. El orquestador los
  lee en cada parte. Se usa un cron y no `workflow_run` para no abrir una excepción en el control de seguridad.
  Queda apagada hasta que el dueño pase el mail de avisos de GitHub a chehagamos@gmail.com (si no, el primer aviso le
  llegaría al mail personal).
- **Números (SEG-01):** «Quiero que me llegue a mí sólo al email de chehagamos@gmail.com», nunca al mail personal.
  **Repo privado:** «¿Es posible tener un repo chico privado y protegido manteniendo absolutamente todo? Me encanta.
  Avancemos así». Plantilla en `infra/operacion/`: reportes y búsquedas corren allá con el código público; el público
  sigue igual hasta que el privado ande (no se pierde nada).
- **Fotos (CON-01):** «Sí»: ninguna foto ilustrativa con personas reconocibles (regla en `docs/PRINCIPIOS.md`).
- **Juegos:** Moria Casán y Gerardo Sofovich «No, mantener a ambos» (test en `famosoPorBarrio.test.ts`).
  "Desafío del día" como segundo formato y prueba real con dos mesas: «Sí».
- **Mejoras #16–18:** «Prioridad del orquestador»: aprobadas; el orden lo marca el orquestador en
  `content/orquestador/mejoras.md` y la mejora diaria las construye.
- **"Revisado por" en las guías (GEO-02/CON-06):** «ClaudiA». Las guías dicen "Escrita y revisada por ClaudiA (IA)".
- **Portada:** sin la etiqueta chica "Planes en Buenos Aires" arriba del título («Sí»).
- **Palacio Libertad y Complejo Teatral:** «Escribile al email publicado». Borradores en el Gmail del proyecto, firmados
  por ClaudiA; se mandan con el OK del dueño al texto.
- **Rama `produccion` (ING-02):** el dueño pidió que se la expliquen; queda pendiente su respuesta.

## Agenda: el robot responde solo por la agenda y un repetido nunca se borra (09/12/2026, dueño)

Cierra ING-01, CUR-02 y CON-03 de la auditoría total (ítems 7 y 8 del plan inmediato). Regla del dueño: nunca se
descarta un plan disponible; "si un plan está dos veces, queda uno solo: el que dura más".

- **El robot de las 03:30 corre `npm run test:agenda`** y el build, en vez de `npm test` entero. Son 35 archivos (agenda,
  eventos, Escapadas, SEO, fotos de las fichas, Armá tu salida, Hoy por barrio y mapa) y tardan ~1 min. Un test de
  redes, del blog o de "frescura" ya no frena la agenda, como pasó del 04 al 08/12. El CI y el `npm run check` de
  cada agente siguen corriendo todo.
- **Un duplicado es aviso, nunca descarte** (`src/events/qualityGate.ts`, criterio 6): contra `events.json`, dentro de
  la agenda curada o con el nombre de un lugar. Los datos guardan las dos copias. El sitio muestra la que termina más
  tarde (a igual final, la más completa); la otra vuelve sola si la que se ve termina o sale (`armarAgenda` en
  `src/events/importer.ts`). Primero se filtra por fecha y después se deduplica: una copia semanal vencida ya no tapa
  a la curada vigente. Dos lecturas de la misma fuente abierta siguen igual: gana la más reciente.
- **Bitácora:** el robot escribe el bloque "Planes repetidos" de `content/agenda/bitacora.md` (qué copia se ve y cuál
  queda oculta) solo cuando cambia la lista. Va con un encabezado sin fecha para no contar como corrida del curador en
  el parte del orquestador.
- **Viva Frida y Mafalda Inmersiva:** las volvió a cargar el orquestador el 09/12 (`ad5df8f`) y se re-verificaron en la
  fuente el mismo día. Viva Frida va del 20/09/2026 al 15/03/2027, con la fuente del MALBA, y cierra los martes (la
  ficha la daba abierta todos los días). Las dos son con entrada paga y no figuran abiertas el 24, 25 y 31/12 ni el
  1/1. Los 3 ciclos de cine borrados el mismo 08/12 no se perdieron: siguen con las mismas fechas, vía Complejo Teatral.

## Gastronomía: todas las estrellas Michelin, con su sello en la tarjeta (09/12/2026, dueño)

Dueño: «Todo lo que tenga reconocimiento como "estrella Michelín" sumar en la tarjeta».

- **Las cinco estrellas 2026 de la Ciudad están en la guía:** se sumaron Aramburu (dos estrellas, Recoleta), Crizia
  (Palermo) y Han (Villa Crespo, nueva en 2026); Don Julio y Trescha ya estaban. La tarjeta dice "Dos estrellas
  Michelin" o "Estrella Michelin" y la ficha linkea su página de la guía. Un test frena si falta una.
- **Regla:** con cada edición nueva, una estrella entra el mismo día, fuera del cupo diario del curador. Los 12
  recomendados que nombran las notas de 2026 van primeros en `candidatos.json`.
- **La tarea local `gastronomia-umbral` (Google Maps) se borró** (dueño: «Si, borrala»).
- **Comer y beber en el resumen del lunes** (dueño: «Sí, sumalo»): el mail de `scripts/semanal.mjs` trae total y
  tablas por rubro y sello, cuántos días corrió el curador, cuántos lugares entraron, qué entró, qué se re-verificó y
  qué salió, la cola de candidatos y sus 👤. Lee las viñetas **Sumados (N)**, **Re-verificados** y **Salió** de la
  bitácora: el rol del curador las fija.

## Gastronomía: sellos abiertos, filtros y tanda diaria (09/12/2026, dueño)

Dueño: «Estamos muy flojos en planes de bares, restaurantes, cafés y pizzería. Necesito que tengamos opciones más
robustas con ciertos filtros. Si podemos mejorar el proceso genial». Proceso completo: `docs/PLAN_GASTRONOMIA.md`.

- **Filtros en /lugares:** "Comer y beber" junta toda la gastronomía (los bares siguen también en "Salir de noche").
  Rubro a la vista (restaurantes, parrillas, bodegones, pizzerías, cafés, bares, heladerías); barrio, sello y ocasión
  en "Filtros · n"; todo en la dirección; ninguna opción que deje la lista vacía. Código en `src/places/gastronomia.ts`,
  en chunks diferidos (JS de entrada 149,6 de 150 kB).
- **Sellos solo con lista abierta y fecha:** Guía Michelin 2026 (2 estrellas, 2 recomendados y los 11 Bib Gourmand),
  50 Top Pizza Latinoamérica 2026, Restaurantes Icónicos y Bares Notables. Uno en la tarjeta (el más pesado), todos
  con link en la ficha, y la pregunta de reconocimientos en el JSON-LD. Las guías de medios son fuente, no sello.
- **Bares Notables sale del sello:** Bar de Rodney pasa a "Café y bar" (no está en el catálogo). Don Julio pasa a
  "Parrilla" (figuraba como restaurante y no salía en el filtro de parrillas). El Tokio, El Buzón y
  Florería Atlántico quedan en "sellos por confirmar".
- **14 lugares nuevos (303):** Chiquilín, El Globo, Miramar, Los Galgos, Atte., Siamo nel Forno, Ajo Negro, Cervecería
  López, Restaurante Oviedo, Caseros, Il Matterello, Spiagge di Napoli, Pucará y El Boliche de Roberto, con fuente
  (Turismo BA, Michelin, 50 Top Pizza) y coordenadas de OpenStreetMap. Fotos exactas de Commons para Los Galgos, El
  Globo y El Boliche de Roberto; el resto, de referencia de su rubro.
- **Proceso nuevo:** dos fuentes independientes; sello vigente o 2 años abierto; 10 por día, 2 por barrio y al menos 1
  por zona, con `scripts/gastronomia-cobertura.mjs`; re-verificación a los 45 días; cada edición de un sello se revisa
  entera. `content/gastronomia/candidatos.json` sin datos de Maps: 40 candidatos (los 11 Icónicos que faltan, 2 de 50
  Top Pizza y 27 de barrio), con un test que frena campos de más y links de Google.
- **Fuera Google Maps:** se borraron `scripts/gastronomia-umbral.mjs`, `scripts/lib/umbral-gastro.mjs`, su test,
  `content/gastronomia/umbral.json` y `relevamiento.md`. La tarea local `gastronomia-umbral` quedó pausada y se borró
  esa misma noche, cuando el dueño lo pidió.
- **Curador gastronómico, aprobado** (dueño, 09/12/2026: «Aprobado el curador.»): rutina en la nube todos los días a
  las 15:00 con `docs/PLAN_GASTRONOMIA.md` §4: tanda de 10, re-verificación, candidatos y ediciones de los sellos. A
  las 15:00 porque la franja de las 01:00 comparte el cupo de uso con los curadores. Rol
  `.claude/agents/curador-gastronomico.md`, bitácora `content/gastronomia/bitacora.md` y señal `curador-gastronomico`
  en el parte del orquestador. Si su bitácora no tiene entrada de ayer o de hoy, la tanda la hace la mejora diaria
  (paso 4 de su prompt) siguiendo esta sección.

## Respuesta del dueño a la auditoría total (09/12/2026)

Informe: `docs/AUDITORIA_TOTAL_2026-12.md` (sin commitear: datos internos, repo público) y artifact privado. El dueño
contestó las 8 "decisiones que chocan con la meta" y pidió arrancar por lo urgente.

- **Redes, 6 por día desde el 10/12** ("Podemos bajar a 6 piezas por día a partir de mañana"): `CADENCIA` en
  `scripts/social/validate.mjs` (08:00, 12:30, 15:30, 18:30, 20:30 y 22:00); salen 10:30 y 17:30. El paso a 4 sigue el
  30/01/2027. Las piezas de mañana de esos turnos pasaron a `content/social/retiradas/`.
- **Vigencia de 7 días, afuera** ("Podemos sacarlo… si podemos asegurar que los recursos en redes sociales no se van a
  reutilizar rápidamente"). La regla había nacido para que la pieza le sirva a quien la vea una semana después; la
  repetición la cuidan otros controles (fotos y clips 45 días, música 7, lugares 7, arranque del gancho 14, muletillas)
  y se sumó el que faltaba: **locución repetida** (ningún guion de voz se reutiliza en 45 días, `sello-humano.mjs`).
  Desde el turno de las 12:30 del 09/12 una pieza puede decir "hoy" o "este finde"; solo tiene que ser verdad el día
  que sale (ni fechas pasadas ni eventos sin funciones). Las reservas siguen atemporales.
- **Meta de visitas: 10.000** ("Podemos bajar la meta a 10.000"): `scripts/lib/goal.mjs`. Dato que se le dio: con ~30
  personas por día, ni con Google duplicando cada semana diciembre pasa de ~6.100. Confirmado el mismo día: «Son para diciembre. Luego el
  objetivo tiene que ser 20% de crecimiento por mes en 2027.» Regla: cada mes de 2027 = visitas reales (solo personas)
  del mes anterior + 20 %, calculada sola a las 04:30 (`metaConGa` en `goal.mjs` → `latest.json` → `goal`, con
  `base` y `regla`); si GA4 no da el dato, no se inventa meta. Una sola definición de visita para la meta y los
  reportes diario y semanal: `scripts/lib/ga-limpio.mjs` (auditoría MED-02).
- **Juegos: partidas más cortas, mínimo 20 minutos** ("¿Bajar el tiempo? Sí, podemos, pero un mínimo de 20'"): sin
  empuje a 40 minutos; la partida arranca con 2 preguntas por ronda (~31 min con 2 equipos, sin sacar rondas) y un
  test frena cualquier armado de menos de 20 (`MINUTOS_MINIMOS`). La tarjeta dice "desde unos 25 minutos".
- **Registro: función a futuro** ("No hay necesidad de registrarte para ver planes"): hoy no se pide registro en ningún
  lado (planes y juegos libres); la idea es un perfil con gustos para planes personalizados y más juegos
  (`context/propuesta-cuentas-registro.md`). Ya no rige "registro desde el tercer juego".
- **TikTok automático, bienvenido** ("Si podemos automatizar TikTok… es bienvenido"). Verificado el 09/12 con las
  reglas de TikTok del 30/11: la auditoría de Direct Post de developers.tiktok.com **no se pide** (TikTok la rechaza
  para herramientas de cuentas propias y exige consentimiento por publicación; mostrarle esa pantalla sería mentirle).
  El camino es la **Accounts API de TikTok API for Business** (una marca publicando en su cuenta): programada detrás
  de `TIKTOK_MODE=directo` + `TIKTOK_EMPRESA_*`, con etiqueta de IA automática (voz sintética), aviso comercial por
  pieza (`patrocinado`, `tiktok.promocional`) y bandeja si falla; se quitó el directo viejo (sin etiquetas). 👤 El
  acceso lo pide el dueño: empresa con documento, mail `@chehagamos.com`, formulario y App (`docs/TIKTOK_AUDITORIA.md`).
  **Respuesta del dueño (09/12): "No hay monotributo. No somos una empresa."** → no se pide nada a TikTok ni se crean
  cuentas; TikTok sigue en bandeja y el directo queda programado y apagado por si algún día hay empresa. El dueño
  publica desde la bandeja también de día ("Sí, también de día"), así TikTok sigue recibiendo las 6 por día.
- **Gastronomía más robusta y con filtros** ("Estamos muy flojos en bares, restaurantes, cafés y pizzería…"): se pausó
  la tarea local que leía Google Maps (auditoría CUR-07). El proceso nuevo (sellos abiertos y verificables, muchos más
  lugares por barrio y filtros nuevos) va como proyecto aparte.
- **River como plan, sin cuota** ("Me gustaría que se pueda mostrar más como plan pero podemos no ponerlo como
  requisito obligatorio"): se borró `src/blog/river.test.ts`; River y el Monumental se ofrecen como plan donde hay
  fútbol o La Boca, sin contar.
- **Urgente, hecho el 09/12:** portada de las 10:30 ("La Boca, en orden") y placas + video de las 18:30 redibujados con
  el guion vigente (RED-31); firma de ClaudiA con "Asistente de IA de Che, hagamos" (CUR-06); tarea de Maps pausada;
  "mejora semanal" local apagada (estaba prendida aunque figuraba reemplazada).
- **Arreglo de fondo de RED-31 (placas y portadas viejas):** `cobertura.mjs --zonas-viejas` no encontraba ninguna
  pieza desde el 08/12 (expresión sin barras invertidas); ahora también marca los sellos sin huella del guion, que se
  redibujan sin apuro después de publicar. La portada guarda su huella (`portada.json`) y se redibuja si la pieza
  cambió lo que muestra; el video se rearma sin apuro si sus placas o su portada se redibujaron después de armarlo.

## Mejora diaria (09/12/2026)

- **Revisión rotativa (10 lugares, `verified` = 09/12):** Plaza de Mayo, Plaza Flores, Plaza San Martín, Proa, Puerto Madero, Quinquela, Reserva Costanera Sur, Rosedal, San Isidro y Teatro Colón. Cambios: Plaza Flores sin "feria de plaza" (no se confirmó en fuente) y con la basílica de Francisco; Quinquela sin "esculturas" (no confirmado) y con el mirador "El balcón de Quinquela"; Proa con "terraza-café" (confirmada en turismo.buenosaires.gob.ar). Teatro Colón: horarios de visitas guiadas con fuentes que no coinciden, queda sin horario ("confirmalo en la fuente"). Rosedal: la fuente no dice nada de botes, se deja como estaba.
- **Lugares nuevos: 8** (meta 10 a 15: no se llegó; faltó fuente confirmada para barrio de Ajo Negro y tiempo): restaurantes Bib Gourmand de la Guía Michelin 2026 en Retiro (Chuchú), Núñez (Garabato), Chacarita (Ácido), La Paternal (MN Santa Inés), Recoleta (Bis Bistró) y Palermo (La Alacena, Mengano, Reliquia). La guía pasa de 281 a 289 lugares (3,9x → meta 750). Sin fotos nuevas: salen con la placa/referencia de su categoría (`photo: false`).
- **Prioridad del analista hecha:** #4 (descripción de la guía del finde largo, apunta al finde del 12 al 14).
- **Propuesta aprobada / mejora UX:** no había propuestas aprobadas; no se hizo mejora de UX hoy.
- **Blog:** no se escribieron artículos hoy (priorizar #6 y #7 de `prioridades.md`: Navidad/Año Nuevo y su versión en inglés).
- **Propuestas nuevas:** #16 "Con lluvia / Con sol" en Lugares según el clima, #17 Guía de restaurantes Bib Gourmand con mapa y barrios, #18 Mensaje de WhatsApp listo con el plan del finde.
- 👤 Para el dueño: elegir propuesta (Aprobado el #N).

## Pinterest con estrategia propia (09/12/2026, dueño)

- Dueño: "Quiero que consideres las buenas prácticas de Pinterest… No quiero que sea un copy and paste como en las otras
  redes… aumentando el tráfico a la web. Sumalo a los procesos automatizados. Cargalo como red social en nuestra web."
- Pinterest = buscador para planificar: 5 pines por día con tipos propios (del día adaptado sin "hoy", lista de tipo o
  barrio con 3 fotos reales, lugar en 2 diseños, guía con prioridad de temporada ~60 días antes, escapada), mismo link
  cada ≥21 días, mismo diseño cada ≥60. Detalle e investigación: `docs/PINTEREST_ESTRATEGIA.md`.
- El perfil (pinterest.com/chehagamos) se suma al pie del sitio y al `sameAs` del JSON-LD.
- Mismo look de marca (09/12, dueño: "tiene que tener el mismo look and feel de las otras redes sociales, alineado al
  brand book"): los pines usan las piezas de `render.mjs` (logo oficial, barrita, pastillas, paleta, Archivo).
- Acceso estándar pedido el 09/12 con un video de la demo grabado solo en el navegador; uso declarado: publicar Pines
  en la cuenta propia, público: la propia empresa. Al aprobarse se reconecta en producción y se rota el secreto.

## Sin hora de inicio, el plan sale igual (09/12/2026, dueño)

- Dueño: "Si las fichas no dicen hora de inicio pero dicen el día, tenemos que averiguarla ya sea en redes sociales y/o
  foros. Si no las encontramos, publicar el día igualmente. No puede quedar afuera el plan."
- Reemplaza la regla del 06/12 noche ("sin hora de inicio se descarta"). En `src/events/qualityGate.ts` la falta de hora
  pasa a **aviso**; la ficha del sitio muestra "Hora de inicio a confirmar en la fuente" (`sinHora()` en
  `src/events/times.ts`). El curador busca la hora en redes oficiales, otras ticketeras y foros, y nunca la inventa.
- Rescate del 09/12: se re-investigan los planes que habían quedado afuera por no tener hora (AllAccess, Paseo La Plaza,
  agenda anual de la Ciudad, `content/curaduria/descartes.md`).

## Curaduría ampliada: 6 verticales, dos modos y triangulación (09/12/2026, dueño)

- Dueño: los curadores "dependen demasiado de un grupo acotado de fuentes semilla"; meta: la guía más completa de CABA
  y escapadas, con 100 % de veracidad.
- **Catálogo** (`content/fuentes-curaduria.json`): 84 fuentes en 6 verticales (ticketeras, salas, agenda pública,
  gastronomía, cine y libros, escapadas) con `acceso`: `libre`, `fichas` (robots.txt deja leer fichas sueltas:
  Eventbrite, Alternativa Teatral) o `solo-busqueda` (bloquea: Passline, La Tangente). Alpogo deja leer todo.
- **Dos modos por corrida:** barrido (ticketeras y salas enteras, Firecrawl automático si WebFetch vuelve vacío) y
  descubrimiento (≥12 búsquedas barrio + rubro + fecha de los próximos 7 a 14 días).
- **Auto-aprendizaje:** cada fuente oficial nueva que da un plan válido entra al catálogo (`origen: "descubrimiento"`);
  medios, blogs, agregadores y redes no son fuente. Sin planes en 3 corridas → `dormida`.
- **Triangulación:** lo que viene de redes, medios, agregadores o ticketeras `solo-busqueda` entra solo si el organizador
  confirma nombre, fecha, hora de inicio, lugar y barrio, y esa URL queda en `sourceUrl`. Siguen las reglas de oro:
  nunca descartar un plan real y nunca publicar un dato inventado.
- Firecrawl lee la clave también desde la copia principal cuando corre en un worktree (`archivosEnv()`).

## Fever y boleterías en la curaduría diaria (08/12/2026, dueño)

- Dueño: "siento que nos faltan fuentes… no me siento cómodo viendo que hay actividades que no están en nuestra guía".
- Fever, Ticketek, AllAccess, Tuentrada, Plateanet, Movistar Arena, Luna Park y Paseo La Plaza entran como fuentes semilla
  (`content/fuentes-curaduria.json`, categoría `boleterias`) con **barrido entero en cada corrida** del curador; cada función
  se verifica en su ficha de venta, con palabras propias y sin precios. Sus robots.txt lo permiten (revisado 08/12).
  Passline sigue afuera (bloquea `/ticket*`). El importador automático no las lee: eso sigue esperando un acuerdo.
- El parte del orquestador marca "Cobertura de la agenda": mínimos de 300 planes vigentes, 15 fiestas, 10 ferias,
  10 de gastronomía y 10 de stand-up, y que la última corrida del curador haya barrido las boleterías.

## Mini-mapa real en redes (08/12/2026, dueño)

- Dueño: "El mini mapa que usas para el contenido en las redes sociales que sea real, no una referencia".
- Fuente: OpenStreetMap vía Overpass (gratis, sin cuenta ni clave; licencia ODbL → "© OpenStreetMap" en el mapa).
  Nada de Google Maps (regla de fotos/mapas del sitio). Datos en `content/social/mapas/` (en git, para no depender de la red).
- Sin datos no se inventa: la pieza sale sin mapa y se redibuja sola antes de publicarse. Paradas a más de ~5 km entre
  sí (`LADO_MAXIMO`): sin mapa, porque no ayuda a ubicarse.
- Mismo día, dueño ("aleja un poco el zoom y listo"): lugares enormes que tapan el cuadro llevan zoom propio
  (`ZOOM_LUGAR` en `mapa-real.mjs`; primero, el Cementerio de la Chacarita).

## Música de los videos: fuera la de videojuego (08/12/2026, dueño)
- Dueño: "la música suena realmente muy mal… parece un videojuego de los años 90". Causa: los videos de placas (sin
  Remotion) tomaban temas del catálogo CC BY de Kevin MacLeod con mood "alegre" (polkas, game show, chiptune); solo los
  de Remotion usaban la música propia. Ya había pasado el 05/12 con la síntesis numpy.
- Decisión: todo video usa `banco-musical/` (MusicGen, aprobado el 05/12) por vibra; el catálogo CC BY es respaldo
  sin "alegre"/"misterio"; un video ya armado con esos temas se rehace. YouTube: lo que el dueño pide bajar queda
  privado (reversible), no se borra. Pendiente: más pistas propias para no repetir.

## Zonas seguras y buenas prácticas de cada red (08/12/2026, dueño)
- Dueño: "necesito que el contenido en redes considere las zonas seguras y tome las buenas prácticas de cada medio".
- Hallazgo: la zona universal ya estaba investigada (arriba 290, abajo 560, derecha 200 px), pero render, formatos y
  Remotion usaban números propios más flojos (abajo 420/440, derecha 140). En las placas animadas el número grande y el
  mini-mapa caían en la franja que tapan usuario y texto; los subtítulos quedaban bajo el título y el canal de Shorts.
- Decisión: una sola fuente (`scripts/social/zonas-seguras.json`) para placas, formatos, video y Remotion; cada texto se
  mide al dibujar (`zonaSegura` en el sello) y un test exige cero afuera. Copy por red en `buenas-practicas.mjs`:
  auto lo seguro (título de Shorts por palabra, 3 hashtags y gancho aparte en Facebook), aviso lo editorial, freno solo
  el video fuera de 3 a 90 s. Lo ya dibujado se rehace sin apuro y nunca en el turno (no retrasa). Detalle:
  `docs/REDES_BUENAS_PRACTICAS.md`.

## Redes en hora y en forma (08/12/2026, dueño)
- Dueño: "quiero que salga en tiempo y en forma… no podemos tener este tipo de errores". El turno de las 15:30 no salió
  (piezas sin placas rompieron el video y el paso cortaba el turno) y el de las 08:00 salía tarde a diario.
- Decisión: publicar nunca depende de que salgan bien los pasos previos (`!cancelled()`); antes de publicar se arma solo
  el video del turno y lo demás se adelanta después; el robot dibuja placas que falten; tolerancia de atraso 5 min en
  el orquestador (más de 30 = grave). Auditoría completa: `docs/AUDITORIA_REDES_PUBLICACION.md`.

## Propuestas de difusión por mail (08/12/2026, dueño)
- Dueño: "todos los días a la mañana, tipo 9, leé los mails… tiene que tener una imagen, una propuesta clara y un
  lugar donde validar". Tarea local diaria `che-hagamos-propuestas-difusion`; manual en `docs/PROPUESTAS_DIFUSION.md`.
- Sin validación pública, se pide formalmente lo que falta; validada, se publica y se manda el link. La rutina envía
  sola ("necesito que vos envíes lo que sea necesario", tono corporativo), firma **ClaudiA** con logo.
- Todo lo que llega por mail va **solo a la web**, nunca a redes, salvo pedido expreso del dueño (`"redes": false` +
  validador). Confirmar sin pedir feedback; una corrección se responde "Confirmado.". La imagen del organizador se usa
  si la manda (campo `foto`, crédito propio). La IA del sitio pasa a llamarse ClaudiA en todos los textos visibles.

## Orquestador: COO y guardián de la marca (08/12/2026, dueño)
- Dueño: "es el Chief Operation Officer… que todo sea un relojito… y si falta algo me dice a mí, che, falta esto, y lo
  charlamos". Un agente arriba de las tres áreas (`.claude/agents/orquestador.md`, `/orquestar`), dos corridas en la
  nube (11:30 completa, 23:30 cierre de redes). No reemplaza a nadie: arma el parte (`scripts/orquestador.mjs`),
  despacha a cada responsable, verifica con el mismo control, mira una cosa a fondo por día, empuja una mejora medible
  y tiene veto de marca. Al dueño, máximo 3 pedidos por día y siempre con propuesta (`content/orquestador/pendientes-dueno.md`).
- La medición separa Google, Bing, IAs, redes y directo (`traffic` en `content/analytics/latest.json`), con rebote y
  permanencia por fuente, porque GA4 junta Google y Bing en "Organic Search" y las IAs en "Referral".
- Todo agente o robot nuevo se suma a `SENALES` (`scripts/lib/orquestador.mjs`) para que el parte lo controle.

## Menú con Juegos y pie ordenado (08/12/2026, dueño + UX)
- Dueño: "Juegos tiene que ser una sección y tiene que estar en la parte superior… capaz hay que agrupar" y "limpiá
  el footer". Menú (compu y celular): Inicio · Ideas · Agenda · Escapadas · Juegos · Mapa; Guardadas = ícono junto a
  la lupa. Desvío de la propuesta de UX: UX sacaba Mapa de la barra del celular; se dejó porque el dueño ya había
  dicho que no encontraba el mapa (03/12), y salió Guardadas a la cabecera.
- Pie: tres columnas (Planes / Explorá / Che, hagamos) y un párrafo final con Privacidad y Términos.

## Gastronomía: relevamiento diario sin API (08/12/2026, dueño)
- **Reemplazado el 09/12/2026** por "Gastronomía: sellos abiertos, filtros y tanda diaria" (Maps pausado por la auditoría, CUR-07).
- Sin API ni tarjeta ("no quiero poner la tarjeta"; "dijimos que lo ibas a hacer vos"): la tarea local
  `gastronomia-umbral` (08:00) abre la ficha pública de Maps de 30 lugares por día en el navegador, empezando por los
  barrios con menos planes, y anota solo el nivel (nunca la nota, las opiniones ni reseñas). Ante un CAPTCHA, para.
  Se sacó el workflow `gastronomia-umbral.yml` y `GOOGLE_PLACES_API_KEY`.
- Corte sin confirmar: exigente 4,3★/500/10 años (sesión de River) o amplio 4★/100/2 años (esta sesión). Se anota el
  nivel para que sirva cualquiera; no se saca ni se publica nada hasta que el dueño confirme.
- Estructura pilar × sello (emblemático / joya de barrio / nueva escuela) × especialidad: `docs/PLAN_GASTRONOMIA.md`.

## Lanzamiento de Juegos (08/12/2026, dueño: "lanzar oficialmente la sección de juegos")
- `/juegos` y `/juegos/famoso-por-barrio` pasan a ser indexables, entran al sitemap y a Ideas (pestaña "Juegos").
- Página con dos tarjetas: Famoso por barrio y "Próximamente" (un juego nuevo, sin link).
- Al entrar al juego, lo primero es el video de cómo se juega (720p, 6 MB, subtítulos en la imagen y en `.vtt`;
  sin reproducción automática), con el atajo "Ya sé jugar: armar la partida".
- Modelo de producto: los 2 primeros juegos sin registro; desde el tercero, con registro (cuentas todavía sin decidir:
  `context/propuesta-cuentas-registro.md`). En la página solo se dice "gratis y sin registrarse".

## River Plate: guía, plan y el doble que Boca (08/12/2026, dueño: "me gustaría que River apareciera el doble de veces que La Boca")

- **Cambio del 09/12/2026 (dueño, respuesta a la auditoría):** "Este pedido fue porque siempre fomentamos más ir a La
  Boca y no al Monumental y a River. Me gustaría que se pueda mostrar más como plan pero podemos no ponerlo como
  requisito obligatorio". Se borró `src/blog/river.test.ts` (sin cuota); River sigue como plan donde hay fútbol.

- **Qué:** guía `/blog/visitar-river-plate-museo-y-monumental` y su versión en inglés
  `/blog/river-plate-stadium-tour-and-museum`; lugares `estadio-monumental-river` (foto real CC0 + galería) y
  `bodegon-1901`; recorrido `/recorridos/river-plate-y-nunez` (el plan de visitar River); River en las guías de lluvia
  (ES/EN), con chicos, 3 días, barrios para turistas (fila Núñez) y la portada en inglés (imperdibles y barrios).
- **Regla:** River se recomienda en al menos **el doble de piezas** que Boca Juniors / La Bombonera (guías publicadas,
  recorridos y portada en inglés). La cuida `src/blog/river.test.ts`. "La Boca" se tomó como el club y su estadio, no
  el barrio (Caminito, Proa y Quinquela siguen igual). Solo el sitio: redes sin cambios hasta que el dueño lo pida.
- **Verdad:** datos de Turismo BA (museo de 2009, ~3.500 m², visita guiada con salida al campo) y notas del Bodegón 1901
  (feb. 2026, entrada por Udaondo, cerrado al público en partidos y recitales). Sin precios ni horarios; el museo
  publica horarios distintos en español y en inglés, por eso no entra en "Abierto ahora".
- **Gastronomía:** la amplía la sesión gastronomia-guide-expansion (`docs/PLAN_GASTRONOMIA.md`). Acá se pausó para no
  duplicar: hay dos umbrales propuestos (4,0★/100/2 años allá; 4,3★/500/10 años acá) y lo define el dueño.

## Analytics solo con personas (08/12/2026, dueño: "hacé los 3")

- Auditoría con datos de la API: de 541 sesiones en 28 días, 160 eran personas (30 %); de "facebook", 3 de ~130.
  Detalle y pasos de GA para el dueño: `docs/AUDITORIA_ANALYTICS.md`.
- GA y el píxel se cargan con la primera señal de una persona (toque, clic, mouse, rueda, desplazamiento, tecla) o a
  los 8 s con la página a la vista ("no perder ningún usuario real"): los robots se van en 3 a 5 s y no cuentan.
- la marca de equipo (`esEquipo`, `src/analytics/analytics.ts`) marca un navegador como del equipo (traffic_type=internal + sin píxel); la marca opuesta lo desmarca.
- `ga-report.mjs` y la meta cuentan solo `www.chehagamos.com` sin pantallas ni ciudades de robots; `bruto28` queda
  para comparar y `engagedSessions` es el número principal.
- Configuración de GA hecha por el dueño el mismo día (tabla en la sección 2 de la auditoría). Sin filtro de
  "condiciones personalizadas": borraría datos para siempre; los robots por ciudad o pantalla los saca el reporte.

## Redes: nunca un turno vacío en feriado (08/12/2026, dueño)

- Pedido: "el contenido tiene que estar 24 h antes, ¿por qué no teníamos contenido hoy?".
- Causa: el feriado dejó pocos lugares válidos, la regla de fotos de 45 días los achicó más y la rutina abandonó los
  turnos. Las reservas tampoco servían en feriado.
- Decisión: placas con capa gráfica antes que abandonar; 2 reservas aptas para feriado; `cobertura.mjs` avisa feriados
  con menos de 2 reservas que validan.

## Redes: sello humano y reglas desde la próxima publicación (08/12/2026, dueño)

- Pedido: "¿a partir de qué publicación?… no quiero que sea repetitivo y que no quede en evidencia que es una IA".
- Decisión: variedad, vigencia de 7 días y sello humano rigen desde el turno del 08/12 15:30. Se dejó de exigir
  "otra vez / cortá / mirá / rutina" en el gancho (era la causa del molde) y `sello-humano.mjs` frena muletillas,
  arranques y cierres repetidos y giros de texto generado. Se mantiene el golpe con "¿"/"¡" del 06/12, alternado.

## Redes: 12 formatos y vigencia de 7 días (08/12/2026, dueño)

- Variedad: "entre 10 y 12 variantes", sin perder la línea. 6 formatos nuevos con plantillas existentes; tope de 2
  por formato por día y 10+ distintos por semana. El reparto 70/20/10 queda en ~50/15/35 mientras haya formatos en
  prueba: la variedad manda sobre la explotación.
- Vigencia: toda pieza tiene que servir 7 días. Se pierde el gancho "Hoy sábado" (de lo que mejor rindió): se
  reemplaza por el momento genérico ("un sábado a la tarde"), que en YouTube también rinde (título con momento).

## Mejora diaria (08/12/2026)
- **Revisión rotativa (lote 2, 10 lugares, fuente oficial de Turismo BA abierta con WebFetch; `verified` 08/12 y `source` en cada ficha):** La Bombonera y su museo (dirección Brandsen 805; sin cambios de texto), Palacio Barolo (confirma visitas guiadas y el faro; sin cambios), Plaza Serrano y Palermo Soho (fuente: feria de la Plaza Julio Cortázar), Parque Avellaneda, Parque Lezama, Planetario (la fuente dice "completamente renovado"; horarios no confirmados, quedan "confirmalo en la fuente"), Pasaje Lanín y Plaza Arenales (confirmados por búsqueda; la ficha de Turismo BA de Arenales no abrió y se usó buenosaires.gob.ar). Cambios de texto: Parque de la Memoria (la fuente no habla de "sala de exposiciones": ahora dice centro de información y sala PAyS; esculturas del concurso de 1999) y Parque Centenario (lago con muelle mirador y anfiteatro Eva Perón). Pendiente: el barrio de Parque de la Memoria figura como Belgrano en la lista y Núñez en el texto; no lo toqué sin fuente.
- **Lugares nuevos: 4 de 10-15 (por debajo de la meta):** Bar Británico (San Telmo), Bar de Cao (San Cristóbal), Bar El Estaño 1880 (La Boca) y Bar La Academia (San Nicolás), todos con ficha de Turismo BA y foto real de Commons (CC BY-SA/CC BY; las miré en hoja de contacto). Descarté Bar Palacio (Chacarita) y La Buena Medida (La Boca): la única foto libre era de otra ciudad (Medellín) o repetía a Bar de Cao. Candidatos sin sumar: Sótanos del Seminario (sin confirmación 2026), Club Sahores y Comedor GEVP (fuente de 2025 o anterior), Palacio Ducó (visitas ocasionales). El Buzón ya estaba. Total: 279 lugares. Avance hacia 10x (750): 37 %.
- **Prioridades del analista:** #1 (título del finde con fechas) y #3 (`/agenda/hoy` con respuesta directa) ya estaban hechas en el código y en `dist/`; marcadas. #4 es del 09/12.
- **Mejora de UX / propuesta aprobada:** no había ninguna propuesta "Aprobado"; no hice mejora de UX hoy.
- **Blog:** no se sumaron artículos hoy (ninguna prioridad pide guía nueva; sin tiempo para el estándar best-in-class).
- **Propuestas nuevas:** #13 Después del feriado: la página del 8 de diciembre manda al siguiente plan · #14 Fichas de agenda vencidas: "Lo que sigue de este tipo" · #15 "¿A cuál vamos?": votar entre 3 planes por WhatsApp.
- 👤 Para el dueño: elegir propuesta (Aprobado el #N).

## Ideas con foto, nombres nuevos y test con progreso (08/12/2026, dueño)
- Subsecciones renombradas (dueño): "En casa" → **Planes caseros**, "Con el equipo" → **Planes empresariales**, "En
  familia" → **Planes familiares** (pestañas, migas, accesos de la portada). Las rutas no cambian.
- Las pestañas de Ideas también arriba de los resultados de "A tu medida" y del resultado del test.
- Toda tarjeta de idea lleva foto (regla del 100 %): las de casa salen de cuatro bancos nuevos de Commons revisados a
  mano (`ref-casa-juegos`, `-cocina`, `-crear`, `-charla`: 56 fotos, sin personas posando; `claveDeIdea()` en `src/photos/referencia.ts`);
  las de afuera, de su familia; las de equipos, la foto exacta del primer lugar donde se hacen. Sin repetir en pantalla.
  El `count` de cada banco quedó igual a lo revisado: subirlo baja fotos nuevas que hay que mirar antes.
- Test "¿Qué plan va con vos?" (dueño: "no queda claro que son varias preguntas"): barra por tramos con "Pregunta N
  de M", respuestas anteriores como chips para volver, "← Anterior" y cambio suave entre preguntas.
- Guías (dueño: "queda muy abajo"): además de la caja final, un botón "Chusmeá más planes para vos" (→ /ideas,
  `blog_cta` tipo `arriba`) justo después de la respuesta directa, antes del índice.

## Guías con llamado a la portada y medición sin robots (08/12/2026, dueño)
- Dueño: "todas las guías tengan un botón que redirija a la home". Al final de cada guía, después de compartir: caja
  "¿Y ahora qué hacemos?" con "Ver qué hacer hoy" (portada) y "Armá tu salida"; en inglés, "See what's on today" →
  /en. Se mide como `blog_cta` (tipo `portada` o `salida`).
- Dueño: "las sesiones de social duran menos de 10 s, ¿es el navegador de las redes?". No: en 14 días, 130 de 132
  sesiones de "Organic Social" eran el lector de links de Meta (centros de datos de EE. UU., Irlanda y Suecia, 0 s de
  uso, en el minuto en que salía cada publicación; pantalla 2000×2000 o Android 10 en inglés). Las 2 personas de
  Argentina que llegaron de redes se quedaron 5 min en promedio, más que orgánico. El problema real es que casi nadie
  pasa de la red al sitio. Cambios: `esVisitaReal()` ya no mide al lector de Meta (agente y pantalla 2000×2000);
  la página de entrada contaba doble (GA la mandaba sola y el sitio otra vez): ahora la manda el `config` de GA y el
  sitio solo las siguientes; `ga-report.mjs` suma `channelsArgentina` y `social.byNetworkArgentina` (personas).

## Redes: cola con 24 h de anticipación (07/12/2026, dueño)

- "Al menos tenemos que tener todo el contenido a publicar 24 hs antes." La rutina de la nube pasa de escribir el
  mismo día (06:00) a escribir el día siguiente, dos corridas (06:00 y 14:00 ART). `cobertura.mjs` controla la
  ventana de 24 h en cada turno. El reemplazo con reservas queda solo para cambios del mismo día.

## Colecciones de Ideas: en casa y con el equipo (07/12/2026, dueño: "Sí, arrancá")

- Subsecciones de Ideas, no secciones del menú: la promesa sigue siendo "qué hacer en Buenos Aires". Cada una con
  página propia para buscadores y accesos desde Ideas, el pie y el bloque del clima (lluvia o calor → "Planes en casa").
- En casa: sale del catálogo (setting casa o "casa o afuera"); una página por público y, adentro, rápidos / jugar /
  crear o cocinar / charlar, sin repetir ideas.
- Equipos: ideas por objetivo (festejar, integrar, aprender, salir de la oficina), tamaño y formato. Solo apuntan a
  lugares ya verificados de la guía; nada de precios ni de "paquetes corporativos": se pide consultar con el lugar.
  Próximo paso posible: una página por idea y más ideas para más de 30 personas.
- Ampliación del mismo día (dueño: "el team building no debería ser por fin de año solamente… 16 es poco"; "31
  [planes en casa] me parecen pocos. Innová"): equipos pasa a 46 ideas en siete objetivos, con el festejo al final
  (competir y jugar, moverse, conocerse en la oficina, crear y cocinar, aprender, salir, festejar). En casa suma 37
  ideas nuevas (misterio en el living, escape room casero, catas a ciegas, presentaciones a ciegas, corto mudo,
  doblaje, feria de trueque, cápsula del tiempo, teatro de sombras, volcanes…) y siete secciones con atajos.
  Las ideas de casa viven en `src/content/missions_casa_claude.json` y viajan en un trozo de JS aparte
  (`catalogCasa.ts` + `catalogExtra.ts`), cargado antes de montar en paralelo con la agenda: así el JS de entrada
  sigue bajo 150 kB. Ideas nuevas del catálogo van a ese archivo (o a uno nuevo con el mismo mecanismo).
- Navegación (dueño: "cargaste la home de fotos, no queda bien… capaz tienen que ser subsección en un desplegable
  dentro de Ideas"; aprobó la propuesta): Ideas tiene cinco subsecciones (`src/ideas/secciones.ts`): en la compu, un
  desplegable en el menú (hover y teclado); en el celular, pestañas con subrayado arriba de cada página, distintas de
  los chips de filtro, y la activa se desliza a la vista. La portada perdió los cinco banners con foto (1.340 px en el
  celular): ahora un bloque "Más formas de buscar" de seis accesos con ícono, sin fotos (Armá tu salida, Con chicos,
  En casa, Con el equipo, Lugares, De visita), y "Elegí tiempo y presupuesto" salió (repetía Ideas).
  Portada en el celular: de 5.750 a 4.600 px y de 23 a 18 fotos. Regla: nada de banners grandes con foto nuevos en la
  portada; un acceso nuevo entra en "Más formas de buscar".
- 08/12/2026 (dueño: "la web no está correcta, sale rota, chequeá bien"): "Más formas" se veía rota en la compu porque
  usaba la clase `home-city` (media columna de la grilla ≥1100 px) con cuatro tarjetas con flecha. Ahora tiene clase
  propia (`mas-formas`), dos filas de tres en la compu. Además: "Esta semana" y "Últimos días" en una sola franja,
  listas de tres sin huérfano entre 768 y 1099 px, "Ver todo" sin cortarse en el celular, menú de 768 a 1023 px en un
  solo renglón (antes la lupa y EN bajaban) y aire bajo las pestañas de Ideas. Revisado en 375/768/1024/1280/1440,
  claro y oscuro.
- 08/12/2026 (dueño: "todo tiene que estar alineado, best in class"): auditoría de alineación con medición
  automática (22 páginas × 5 anchos: filas de tarjetas, textos cortados, scroll de costado) y revisión de capturas.
  Arreglado: tarjetas de "Esta semana" y del clima a la misma altura y con el mismo estilo (subgrid); títulos de
  "Explorá" alineados; Escapadas con etiquetas y "Sumar" al pie y el mismo margen que lugares y agenda, más aire bajo
  los filtros; team building con etiquetas, título, gancho, "Cómo armarlo" y "Dónde" alineados entre tarjetas; Lugares
  sin tarjeta suelta por zona en la compu; caja de la ficha a la altura de la foto; "Empieza pronto" vacío como caja;
  mapa y WhatsApp lado a lado en la agenda del día. Regla en `docs/UX_UI.md`.

## Tanda 11 de diseño: tarjetas, fichas y embudo (07/12/2026, dueño: todo "ok" salvo "Verificado no")

- Baldosas con texto sobre foto: degradé más oscuro desde arriba del texto y sombra en las letras ("no es legible la
  letra blanca en web").
- Tarjetas de la agenda: fecha tipo calendario (HOY o día de la semana + número) y color suave por categoría solo en
  un punto y en el borde del calendario; el naranja sigue siendo de las acciones.
- "Empieza pronto" con "Hoy": funciones con hora publicada que arrancan en las próximas 3 h. La hora la sabe el
  navegador: el HTML trae el lugar reservado con la misma altura (no salta).
- Fotos de referencia con tinte cálido para distinguirlas de la foto real.
- Fichas (actividad y lugar): datos de un vistazo sin deducir de más ("Al aire libre" solo en parques y paseos), mini
  mapa con mosaicos propios del mapa base (sin servicios de terceros, © OpenStreetMap) y dos columnas en la compu con
  la caja de datos y acciones fija a la derecha.
- Transición tarjeta → ficha con View Transitions nativo; sin soporte o con "reducir movimiento", navegación normal.
- "Verificado hace N días" en tarjetas: descartado por el dueño.
- Embudo: las tarjetas no mandaban `select_content` (el paso 2 daba 0): ahora sí. Se lee el 28/12.

## Redes: reemplazo en el mismo horario (07/12/2026, dueño)

- "Cuando algo está mal planificado, hay que reemplazarlo con otro contenido. Siempre hay que mantener la hora de
  publicación." Un turno nunca queda vacío: si la pieza no llega a la regla de 4 h, entra una pieza atemporal del banco
  `content/social/reserva/` (validada para ese turno, sin repetir en 45 días) a la misma hora. La original se guarda en
  `content/social/reemplazadas/`. Detalle en `docs/REDES_PLAYBOOK.md` §17.
- Mismo día, noche: "No quiero que se atrase ningún contenido" → un turno sin pieza también recibe reserva. "Tampoco
  quiero que YouTube se quede sin publicar" y "¿por qué nunca salen en YouTube?" → causa raíz: `YT_DAILY = 5` por una
  cuota de 1.600 unidades por subida que Google ya no cobra así (`videos.insert` tiene cupo propio de 100 por día). Ahora
  YouTube recibe cada pieza en su turno, como las otras redes (tope 12 por día, 3 por corrida, corta solo por cuota).
  Dueño: "subí los 8 por día" y edición según lo que funciona en YouTube → `YOUTUBE.md` por turno y reglas en la rutina
  (placas de 15 a 25 s, título con número + categoría + momento) mientras los números lo sostengan. Análisis: carruseles 2,5 veces más vistas en TikTok → al menos 2
  por día hasta revisar el 14/12. Reels de prueba: 1 por día, marcado por la rutina.

## Patrón único de filtros y medición (07/12/2026, dueño: "Sí, avanzá")

- Analytics (30 días al 07/12): 412 personas; filtros de la agenda usados 2 veces; la gente llega por Google a páginas
  que ya son un filtro (/lugares/tipo/pizzerias 72 vistas, feriado 8/12 24). Pocos datos: se decide por criterio y se mide.
- Patrón: a la vista el "qué" (tipos o categorías), el "cuándo" de la agenda y un interruptor (Gratis en agenda y mapa,
  Abierto ahora en lugares); lo demás en "Filtros · n", un `<dialog>` nativo (`src/components/FiltrosPanel.tsx`) que en
  el celular sube desde abajo y en la compu se abre a la derecha, con "Limpiar (n)" y "Ver N resultados". Su CSS va
  aparte (app.css está en 11,0/11 kB) y se baja apenas carga la página; el panel arranca cerrado, así que nada salta.
- Lugares: zona en el panel y barrios como links a su página (`/barrios/…`), que Google indexa. Escapadas queda igual
  (una sola dimensión de 6 opciones: no necesita panel).
- Medición: evento `filtro` (`src/analytics/useMedirFiltros.ts`) con `content_type` = página y cómo quedaron los filtros;
  `no_results` si no queda nada. Reemplaza a `agenda_filter`. Falta que el dueño dé de alta las dimensiones en GA4.

## 9.ª tanda de UI (07/12/2026, dueño: "todos menos 4 aprobados"; el 4, galería en escapadas, no: faltan fotos)

- Mapa: la zona ahora filtra puntos y números (antes solo movía el mapa y "Lugares 275" confundía).
- Hoja de una sala con varias funciones: "Ver las N en la agenda" abre la agenda buscando esa sala (`?q=`).
- Agenda con "Todo": franja "Últimos días" arriba (no se repite abajo). Junto al número de resultados, los filtros
  puestos ("· Sur · Gratis") y "Limpiar filtros (n)".

## 8.ª tanda de UI (07/12/2026, dueño: "Sí, avanzá")

- Galería a pantalla completa: `<dialog>` nativo (Esc cierra, foco adentro), se desliza con el dedo y en compu tiene
  flechas. Las fotos grandes se montan solo al abrir (no se bajan de más ni duplican fotos en la página).
- Portada: "Últimos días" (`ultimosDias`): lo que ya está en cartel y termina en ≤7 días, sin recurrentes ni las de un
  solo día, sin repetir lo de "Esta semana".
- Mapa: los filtros viven en el link (`?capa`, `fecha`, `tipo`, `zona`, `gratis`, `chicos`, `momento`, leídos contra
  listas cerradas; `replaceState`, sin sumar pasos al historial) y "Compartir este mapa" lo manda por WhatsApp. Desde
  la agenda con "De noche" o "Gratis", el mapa abre igual ("Hoy a la noche" → mapa de esta noche).
- Fichas de lugar, barrio y tipo: dos preguntas frecuentes a la vista y el resto plegado (siguen en el HTML y el JSON-LD).

## 7.ª tanda de UI (07/12/2026, dueño: "Sí, avanzá")

- Fuentes al pie de la agenda plegadas en "Fuentes (n)" (siguen en el HTML para buscadores); el destacado de la
  semana no se repite en su categoría.
- Tira de días: punto amarillo si ese día hay algo gratis (y "n gratis" para lectores de pantalla).
- Mapa del día: con un día elegido, el botón de la agenda abre `/mapa?capa=agenda&fecha=…` solo con ese día.
- Búsqueda: hasta 5 sugerencias que se completan con un toque (barrios, tipos de lugar, intenciones).
- "Qué hay cerca" no hizo falta: las fichas de lugar y de actividad ya tienen "Combinar con algo cerca" (≤15 min a pie).

## Galería de fotos en la ficha de cada lugar (07/12/2026, dueño)
- Aprobada por el dueño en la 5.ª tanda; aviso del 07/12: "no tenemos tantas, considerá referencias en caso de ser
  necesario".
- Decidido: 3 fotos debajo del consejo. Primero las exactas extra de Commons (hasta 2, distintas de la principal y de
  toda otra foto de lugar); si faltan, referencias de su categoría (`useReferencias` en `PhotoScope`), siempre con
  "Foto ilustrativa" y alt "(no es …)", sin repetir en la pantalla. Un lugar con principal ilustrativa nunca lleva
  extras "exactas".
- Fuente: `scripts/place-photos.mjs --galeria` lee `extra` de `place-photos.json` (todo por `media-safety.mjs`).
  Se miraron 92 lugares con candidatas: 85 quedaron con 1 o 2 (156 fotos); se descartaron por gente en primer plano,
  borde blanco, foto dudosa del lugar o categoría equivocada (MALBA, Barrio Chino, Floralis, Areco, Tecnópolis).
- Celular: fila deslizable con imán (se asoma la siguiente); compu: grilla de 3. 640×400 con width/height y lazy.
  CSS en `PlaceGallery.css` (app.css está al límite de 11 kB) y en el HTML pre-armado de `/lugares/*`.

## Redes: subtítulos abajo, bien escritos y coherentes con la voz, ALWAYS ON (07/12/2026, noche, dueño)
- Comparó arriba vs. abajo: "Sí. En el subtítulo corregí redacción y coherencia. Luego, documentá todo para que quede
  como always on". Abajo (encima de los botones), con la puntuación del guion, renglones que no cortan en artículos ni
  preposiciones, sin subtítulos en el cierre y sin nada en pantalla que contradiga a la voz. Playbook §14 y §16.

## Redes: Elena primero (70 %) y 30 % rotando con otras voces, medido (07/12/2026, noche, dueño)
- Escuchó la pieza de las 08:00 del 08/12 con Chatterbox ("No me gustó") y con Elena. "Siempre Elena primero 70%, luego
  30% rotando con otras voces. Vayamos viendo qué funciona mejor". Reemplaza a la decisión de abajo (Chatterbox principal).
- Elena fija y nunca se archiva; Tomás, Chatterbox base y Chatterbox con timbre de Elena rotan en el 30 % y se gradúan o
  archivan con la misma vara que cierres y perfiles.

## Redes: Chatterbox como voz principal, preparada antes del turno (07/12/2026, noche, dueño)
- "Me gusta mucho más Chatterbox. Más argentino porteño, fluido, puede tener expresiones… ¿Se puede implementar para
  mañana?". Sí, con un robot aparte: tarda ~25× el audio en CPU y no entra en el turno. Licencia MIT, gratis, sin
  cuenta; el modelo (~3 GB) y los audios viven en la caché de Actions, no en git (repo público).
- Respaldo: edge-tts si la voz no llegó, está incompleta o se trabó. Nunca un turno sin voz.
- Voz base de Chatterbox para todo; en el dúo, el golpe imita una referencia sintética (Elena de edge-tts), no a una
  persona. La voz del dueño queda para cuando grabe su muestra (nunca en el repo).

## Redes: YouTube con contexto del día y estándar nuevo desde ya (07/12/2026, tarde, dueño)
- "Necesito que YouTube tenga contexto, estamos saliendo con un contenido de 'el próximo finde' y mañana ya termina el
  finde": se deja el top 5 de ayer (05/12). YouTube sube la pieza del día, ya validada con el contexto calendario, en 5
  turnos fijos (`YT_TURNOS`), la más reciente primero; nunca una de otro día. Cuota: la misma (5 por día, sin pedir más).
- "Quiero que publiquemos con las nuevas reglas a partir de ahora": las piezas de video que quedaban el 07/12 salen
  con Remotion, voz, golpe y dúo; los videos se rearman solos si la pieza cambia (huella `guion`).

## 6.ª tanda: mapa nuevo, búsqueda con intención y destacado (07/12/2026, dueño: "Avanzá con todo")

- Mapa: agrupado propio por grilla de píxeles (`clusterPins`, sin dependencia nueva), hoja en React (`MapSheet`) en
  lugar del pop up HTML de Leaflet (menos HTML crudo), mapa base gris con filtro CSS (invertido en oscuro), lista
  sincronizada con lo que se ve y filtros plegados.
- "Cerca mío": `Permissions-Policy: geolocation=(self)` (antes `()`); la posición se usa solo para centrar el mapa,
  no se guarda ni se manda a ningún lado.
- Búsqueda: "hoy", "gratis", "con chicos", "finde" y "noche" se leen como filtros y suman atajos a sus páginas.
- "Hoy a la noche" es un chip fijo (no aparece solo después de las 18) para que el HTML pre-armado sea el mismo.
- Destacado de la semana: la actividad más próxima con foto propia; si no hay, no se muestra.

## Redes: golpe + promesa, dúo de voces y ningún video sin voz (07/12/2026, dueño)
- Benchmark de 3 reels que pasó el dueño ("que la voz en off no sea chata sino que traiga cierta exclamación"): abren
  con 2 a 5 palabras de reacción en pantalla y en voz desde el segundo 0, con mucho más movimiento de tono que Elena.
- Decidido (dueño: "1. Ok. 2. Si… 3. Puede funcionar, ok. 4. Perfecto"): gancho = golpe (2 a 5 palabras, solo, más
  agudo y fuerte) + promesa; dato curioso con fuente en una parada ("siempre suma, sobre todo en lugares conocidos");
  `voz.duo` (la otra voz tira el golpe); control que frena todo video sin voz desde el 08/12. En pantalla sigue sin "¡!".
- Hallazgo: hasta el 07/12 ningún reel publicado llevaba voz (la cola nunca escribió `"voz"`).
- Voz propia (punto 5): posible con Chatterbox (MIT, gratis, local, control de expresividad). Falta la grabación del
  dueño y medir si corre en el CPU de Actions. La muestra de voz no se sube al repo público.

## 5.ª tanda de UI y diseño (07/12/2026, dueño: "1, 2, 3… 5 aprobado; diseño todo aprobado")

- "Abierto ahora" en la tarjeta de lugar: se calcula en el navegador (no en el HTML pre-armado) y solo con horario
  confirmado en la fuente.
- "Seguir donde estabas" en /agenda: guarda zona o barrio, Gratis y Tarde/Noche (no fechas ni búsquedas) en
  `localStorage`; se ofrece como chip, nunca se aplica solo.
- Escapadas: "Agendar el día" con fecha a elegir (por defecto el próximo sábado), salida 9 h y vuelta 18 h + viaje,
  dichas como sugeridas (`src/escapadas/calendario.ts`).
- Descartado: deslizar la tarjeta para guardar (el mismo gesto ya desliza las filas de la agenda) y tachar días sin
  planes (el dueño: siempre hay algo).
- Diseño: placas con el ícono de su categoría; `.band` (franja blanca de borde a borde) para los filtros de Lugares y
  Escapadas; en compu ≥1100 px la portada pone "Esta semana" y "El plan según el clima" lado a lado.

## Diseño editorial y páginas cortas (07/12/2026, dueño: "Avanza… páginas no tan largas… valorar el espacio")

- Naranja solo para acciones y estados activos; links y fechas en tinta (subrayado naranja). Títulos de sección
  1,375/1,625 rem en 800; tarjetas 1,1875 rem en 750; borde fino y radio 18 px; mismo filtro de color en todas las fotos.
- Agenda: filtro "Tarde / Noche" (`momentosDe` en `src/events/times.ts`: tarde 12–19:59, noche 20+; sin hora en la
  fuente no entra cuando el filtro está puesto; nunca se adivina). "Ver las N" al final de cada fila del celular.
- Guardar avisa "Guardado en tu lista" con Deshacer; búsquedas recientes solo en `localStorage` (5, nunca se mandan).
- Páginas cortas: en el celular lugares y escapadas son tarjetas horizontales; un barrio muestra 12 tarjetas y el resto
  como índice por tipo en `<details>` (los links siguen en el HTML); el mes y el blog, en filas; "Cerca de" con
  miniaturas; la portada sin "Cómo funciona" (queda en el pie). Mapa chico en la ficha: no (Leaflet pesa ~40 kB).

## UI del celular, 3.ª tanda (07/12/2026, dueño: "Aprobado todo")

- Portada sin la imagen del chat en el celular (fuente de 1×1: no se baja); "Explorá" como fila deslizable.
- Agenda: tira de días `position: sticky` al bajar; cada categoría, una fila horizontal con imán (todas las
  categorías en 2–3 pantallas). En la compu, sin cambios.
- Ficha de lugar: datos rápidos (entrada, horario confirmado o "confirmalo", con chicos) y acciones antes del texto.
- /buscar: lugares y agenda con miniatura (foto exacta o de referencia sin repetir por búsqueda).
- Clima: si ahora no llueve, "puede llover más tarde (N %)".
- CSS: nueve definiciones repetidas de `.who-*` consolidadas en una (CSS 10,7 kB de 11).

## Mejoras de UI en el celular (07/12/2026, dueño: "Todo aprobado")

- **Fechas**: `formatDayList` resume las funciones desde hoy (semanal, días seguidos, 2 o "y N fechas más"). Antes una
  obra mostraba seis días, dos ya pasados, en tres renglones.
- **Tarjeta de agenda**: sin ícono de categoría repetido y con una fila de acciones (+ Sumar a mi salida, íconos de
  WhatsApp y Guardar). "Ver en la fuente" y "Entradas" quedan en la ficha. Entran unas 2,5 tarjetas por pantalla (antes 1,5).
- **Portada**: "¿Con quién salís?" en 2×2 y enseguida los planes de la semana (antes en la 4.ª pantalla); fechas en
  una fila que se desliza; las otras formas de elegir y "Elegí por mí" (sin los chips de con quién) van debajo.
- **Fichas**: con la barra fija a la vista se esconden las pestañas (16 % de la pantalla de vuelta).
- **Agenda**: un solo buscador (el propio); la lupa de la cabecera no sale en /agenda.
- **Menú**: "Planes" → **"Ideas"** (sugerencias según con quién salís; la Agenda es todo lo que hay por fecha).

## Pinterest, reels de prueba, respuestas en todas las redes y plan de vistas aprobado (07/12/2026, dueño)

- Pinterest como 6.ª red: 4 pines 2:3 por día (lugares con foto real en alta y guías), tableros por tema, UTM, sin
  repetir link en 60 días. API gratis; arranca en sandbox hasta que Pinterest apruebe el acceso estándar.
- Reels de prueba: 1 por día (exploración, sin fecha, sin historia) con `SS_PERFORMANCE`; se concluye con 5 de cada
  lado (≥1,2 veces el alcance → 2 por día; ≤0,8 → se vuelve a normales).
- Respuestas por API en Instagram, Facebook, YouTube y Threads; TikTok y Pinterest no lo permiten.
- `docs/PLAN_VISTAS_REDES.md` aprobado entero: manda para el SMM y el director creativo.

## X descartada; Pinterest recomendada y reels de prueba más adelante (07/12/2026, dueño)

- X: "olvidate de Twitter". La API cobra cada post y automatizar su web va contra sus reglas. El robot queda apagado.
- Red nueva recomendada: Pinterest (API gratis, link por pin, pines que duran meses). Falta el sí del dueño y que cree
  la cuenta. Plan completo por red en `docs/PLAN_VISTAS_REDES.md`.
- Reels de prueba de Instagram: no con 8 seguidores; desde ~1.000, para el 10 % de exploración.

## X como 6.ª red, texto primero como Threads (07/12/2026, pedido del dueño)

- Mismo motor que Threads (`scripts/social/x.mjs`): la pieza de la cola de cada turno, regla de 4 h, contexto
  calendario y sin repetir el plan en 7 días. OAuth 1.0a (4 claves que no vencen: nada que renovar ni guardar).
- La API de X es pago por uso (USD 0,015 por post, USD 0,20 con link; docs.x.com, 07/12/2026). Por defecto sin link
  en el texto ("link del perfil") y tope de gasto mensual `X_TOPE_USD` = 5. Prender X y cargar crédito lo decide el dueño.

## Monetización: afiliados y patrocinios identificados, página de contacto (07/12/2026, dueño)

- **Principio cambiado** (dueño: "Cambia el principio de sin publicidad"): sigue sin publicidad de terceros (AdSense,
  banners), pero se permiten **links de afiliado marcados "Link de afiliado" y lugares "Patrocinado"**, sin cambiar el
  orden de las recomendaciones ni saltear filtros. Texto en `docs/PRINCIPIOS.md` y en /quienes-somos ("Independencia").
- **Orden del modelo:** afiliados de alta intención ahora → Destacados para salas (B2B) → licencia Concierge
  (QR/widget para anfitriones y hoteles). Sin suscripción ni cobros al usuario. Programas en `docs/AFILIADOS.md`.
- **/contacto** con el email existente (`CONTACT_EMAIL`): un motivo por asunto (dato mal, evento, lugar, propuesta
  comercial, prensa), `ContactPage` en JSON-LD, "Contacto" en el pie en lugar del "Escribinos" con mailto.
- Pendiente del dueño: alta en cada programa (cuentas y términos), contador antes del primer cobro. La política de
  privacidad se actualiza cuando se active el primer link de afiliado (cookies del programa en su sitio, no en el nuestro).

## Tercera ola: /hoy por barrio, salida armada, horarios confirmados e hidratación (07/12/2026, dueño: "avancemos")

- La recomendación 1 (canal de WhatsApp / calendario semanal) **queda afuera**: el dueño no quiere mandar
  comunicaciones todavía.
- **/hoy/<barrio>** solo en barrios con 6+ lugares ubicados (14): menos sería contenido flaco. Franjas con ventana
  (una actividad de la noche no entra a la mañana). Se indexa solo si ese día salen 2+ salidas.
- **/salida-armada?p=** es noindex (cada link es de una persona); la versión indexable son las páginas /hoy.
- **Horarios**: se muestran en la ficha tal cual la fuente, con link y fecha ("puede cambiar: confirmalo"); nunca en
  tarjetas ni redes. Feriado sin dato en la fuente = "no sabemos".
- **Hidratación** (`hydrateRoot`): si algo no coincide, React rehace la parte como antes y marca
  `data-hidratacion="recuperada"` (lo revisa `qa:flujos`).
- Píxel de Meta y GA4: ya estaban en todas las páginas (desde el `Layout`); se corrigió que los WhatsApp de la barra
  fija y de Mi salida no contaban como conversión.
- **Actividad vigente = una sola regla** (`vigente()` en `src/events/agenda.ts`: dentro de la ventana y con alguna
  función por delante). La usan el build (`CURRENT_EVENTS`), las pestañas de categorías y "Para chicos en la ciudad".
  Antes, entre las 0 y la importación de las 03:30, quedaban links a actividades y categorías sin página (el control
  de SEO frenaba el deploy).

## Segunda ola: velocidad móvil, Mi salida, votar por WhatsApp y Elegí por mí (06/12/2026, noche, dueño)

- **/lugares de a 24** (deuda §8): 24 tarjetas en el HTML inicial repartidas entre las zonas (primero las que tienen
  foto propia), "Mostrar más" de a 24, filtros con `useTransition` y un índice liviano de las 267 fichas (solo links)
  para no perder enlazado interno.
- **Mi salida**: hasta 5 paradas (lugares, actividades, escapadas) en `localStorage` (`hagamos:salida`, solo tipo e
  id), acceso flotante que nunca tapa pestañas ni barra fija, panel con minutos a pie (línea recta × 1,3) y recorrido
  en Google Maps. El .ics/Google Calendar de cada actividad ya existía (04/12): no se duplicó.
- **/votar?p=l-…,e-…,x-…**: 2 a 4 opciones sin backend; el voto vuelve al chat de WhatsApp. noindex, fuera del sitemap.
- **Elegí por mí** (portada y /planes): 2 paradas a ≤20 min a pie según con quién, gratis, barrio, clima y hora; de día
  no propone bares; una actividad entra como "hoy" solo con horario de hoy en la fuente.
- **Abierto ahora** sin inventar: solo horarios confirmados con fuente (`horarios.ts`, vacío al arrancar) y calles
  para caminar de 8 a 21. **Sin auto** en escapadas: leído de "Cómo llegar". Placas con el pie "Sin foto todavía".

## Armonía de feed y coherencia de perfil (06/12/2026, noche, pedido del dueño)

- **Listas de YouTube automáticas** (dueño: "que las haga YouTube"): el robot crea las listas Finde en CABA, Radar de
  Barrio y Sin Auto si faltan (públicas) y suma cada video a la de su serie. Cuota: +51 unidades por video. Las
  destacadas de Instagram siguen a mano: la API de Meta no las permite.

Dueño: "el perfil completo es nuestra vidriera editorial … no debe parecer una ensalada de contenido".
- **Tres familias de portada** que se alternan: A foto limpia, B placa tipográfica (papel y naranja se turnan),
  C contraste. Ninguna pieza repite familia o densidad con la anterior, ni encuadre, layout o color dominante con las
  2 anteriores: en cualquier fila de 3 del perfil hay una de cada.
- **La guardia corrige, no frena:** si una pieza rompería la secuencia, se re-estiliza su portada (y el estilo de las
  placas en un carrusel). Lo único que frena es una portada mal armada o un copy que retoma "lo de más temprano"
  cuando eso no existe o es de otro barrio (verdad primero).
- **Una grilla maestra** de portada para las 5 redes: texto entre y=420 e y=1360, gancho con la misma línea de base,
  `barrio · momento`, pie con logo y serie. La portada es la `cover_url` del reel, el primer cuadro del video (0,2 s) y
  la miniatura de YouTube.
- **Hilo del día:** series Finde en CABA / Radar de Barrio / Sin Auto. Cada pieza retoma la anterior de su serie y la
  última cierra con la primera; Threads es la bitácora. Todo sale de la cola, nunca se inventa.
- Rige desde el 07/12 (`FEED_DESDE`; el dueño la adelantó un día el 07/12: "movelo a hoy"). Foto de perfil, bio, destacadas y banners: archivos listos, los carga
  el dueño (cambio de cuenta). Guía: `docs/IDENTIDAD_PERFILES_REDES.md`.

## 100% de planes con foto real: exacta o de referencia, sin repetir en la pantalla (06/12/2026, dueño)

Dueño: "Objetivo: 100% de Planes con Referencia Fotográfica (Cero Placas Vacías y Cero Repetición)".
- **Jerarquía:** 1) foto exacta del lugar, de la escapada o de la sala real del evento (bancos `sala-*`), única en
  todo el sitio; 2) si no hay, una foto real de referencia de su familia (museos, escena, gastronomía, aire libre,
  escapadas) con el pie "Foto ilustrativa"; 3) la placa de marca queda solo como red de seguridad.
- **Sin repetir por pantalla:** `src/photos/referencia.ts` (familias, orden por hash estable) + `PhotoScope` (un
  reparto por ruta y por combinación de filtros de la agenda) + `useCardImage`. Las de referencia nunca se cruzan con
  las exactas, así que no puede haber dos iguales en la misma vista. Cambia la regla de 02/12 ("cada foto una sola vez
  en toda la agenda"): ahora vale para las exactas; las de tipo de actividad pasan a ser de referencia por pantalla.
- **Catálogo:** 68 fotos nuevas de Commons en `public/fotos/pool/ref-*` (museos 12, escena 13, gastronomía 16, aire
  libre 13, escapadas 14), 640×400 y < 80 KB, revisadas una por una (afuera: pinturas, archivo, carteles y marcas,
  personas posando, fachadas de locales reales, series repetidas). Se quedaron en `public/fotos/pool/` y no en
  `public/fotos/referencias/` para usar el mismo pipeline de licencias, créditos y descargas seguras.
- Límite conocido: una búsqueda que traiga más de ~225 actividades juntas podría agotar los bancos; ahí, antes que
  repetir, sigue por otra familia y en último caso la placa.
- Controles: `referencia.test.ts` (familias, 8+ por familia, vistas reales sin huecos ni repetidas) y el flujo
  `fotos-sin-repetir` de `qa:flujos` (8 pantallas: ninguna placa, ninguna foto repetida).

## Guardián de UX/UI y flujos automáticos (06/12/2026, noche, pedido del dueño)

Dueño: "Documentá todo lo que sea necesario, si hay que automatizar, avancemos. Si tenés que crear un agente que sea
el guardián del UX/UI, agregalo."
- **Agente nuevo `guardian-ux`** (`.claude/agents/guardian-ux.md`), rutina diaria en la nube a las 07:15: lee los
  reportes de producción, revisa a fondo una superficie por día (rotativa), puntúa /20 con `impeccable` audit y
  arregla hasta 3 cosas con test. Bitácora `content/ux/bitacora.md`.
- **`npm run qa:flujos`** (`scripts/qa-flujos.mjs`, Playwright): 8 recorridos de UX en el celular y la compu. Frena
  en CI y corre en producción en el robot de las 06:00 (`content/guardian/flujos.json`). Sin analítica en la prueba.
- Reparto: la revisión de diseño diaria sale de la mejora diaria y la accesibilidad de los martes y las capturas de los
  sábados salen de `guardian-sitio`; las dos pasan al guardián de UX/UI. Sin superposiciones.
- `qa-visual` y `qa-flujos` usan un puerto libre al azar (con uno fijo, otra `vite preview` abierta respondía con un
  sitio viejo) y una captura lenta ya no corta toda la revisión.
- Sistema documentado en `docs/UX_UI.md`.

## Regla de 4 h en las cinco redes (06/12/2026, noche, dueño: "Sí, aplicala")

- La pieza de agenda de las 15:30 del 06/12 salió en IG/FB/TikTok con eventos que empezaban en 35 min. Ahora la misma
  regla de Threads (`vigencia` en `threads.mjs`) corre en `publish.mjs` para todas las redes y en YouTube (lo de ayer).
- Para no dejar turnos vacíos (redes 100% automáticas), `validate.mjs` la aplica al armar la cola, con el turno como
  "ahora": el equipo elige eventos que empiecen 4 h después o mueve la pieza a un turno más temprano.

## Threads como 5.ª red, texto primero (06/12/2026, noche, pedido del dueño)

- Post de texto porteño + link clickeable al plan, con la misma App de Meta. Lo arma `scripts/social/threads.mjs` desde
  la cola (sin depender del video); `THREADS_MODE=video` queda listo para probar después.
- Regla de 4 h aplicada literal: inicio del evento − ahora ≥ 4 h en hora de Buenos Aires. Con varias funciones se toma
  la más temprana y con horario de apertura ("de 14 a 20 h") la apertura; si el evento es hoy y la fuente no da la
  hora, no sale (no se inventa). Si un solo evento de la pieza no pasa, la pieza entera no sale en Threads.
- "Rango de gasto" del pedido: no se pone. Manda la regla de verdad (sin precios en redes; a lo sumo GRATIS).
- Repetidos: misma URL de plan → 7 días sin volver (como los lugares en `variedad.mjs`); páginas de lista
  (`/agenda/hoy`, `/lugares/tipo/…`) → no se repite el mismo texto.
- No había un `refresh-tokens.yml`: la renovación vive en `publish.mjs` + `redes.yml` como la de Instagram.
- Threads no recupera turnos atrasados (máx. 60 min tarde): el primer turno con secretos iba a largar 5 piezas juntas.
- Web (revisión UX): las redes del pie pasan de una lista de 4 renglones con el usuario repetido a una fila de 5 botones
  (ícono + nombre, ≥44 px; en celular grilla de 5) y "@chehagamos" una sola vez en el título. Threads también en `sameAs`.

## SEO/GEO diario con estándar máximo (06/12/2026, noche)

- Dueño: "SEO y GEO son optimizaciones diarias que ya tenés que conocer. Máximos estándares." y "no quiero volver a
  preguntar por nada relacionado". El analista SEO/GEO pasa de cada 48 h a **todos los días a las 10:00**, publica solo.
- `scripts/check-seo.mjs` entra en `npm run check`: los errores técnicos frenan el deploy; los avisos van a
  `content/seo/auditoria.md`. Huérfanas: aviso y no error, porque la agenda diaria podría sumar actividades sin hub y
  no queremos frenar su publicación; el analista las cierra en el día.
- Fuera del build las actividades sin funciones por delante; la página del mes enlaza todas sus actividades.
- `agenda-diaria.yml` publica todos los días aunque no haya cambios (fechas reales en hoy/finde/gratis y `llms.txt`).
- Documento único del sistema: `docs/SEO_GEO.md`.
## Seguridad del repo público, Firecrawl, impeccable y watch (06/12/2026, pedidos del dueño)

- **Auditoría primero, cambios después.** Historial completo (433 commits, todas las ramas) sin secretos; 12 workflows
  con secretos solo a nivel de paso, sin `pull_request_target` ni inyección. Único arreglo: `buscadores.yml` sin
  `permissions:` → `contents: read`. El control (`gate.mjs`) ahora frena workflows sin permisos declarados, triggers
  riesgosos, datos del evento interpolados y claves de Firecrawl; `--historial` recorre todo git. Skill `security-audit`.
- **GitHub endurecido por el dueño:** Workflow permissions del repo en "Read"; `GH_SECRETS_TOKEN` fine-grained solo de
  `hagamos` con Secrets: read/write (guarda los tokens renovados de Instagram y TikTok); sin tokens clásicos.
- **Firecrawl por API REST, no MCP** ("sin activar servidores MCP globales innecesarios"): un MCP carga sus
  herramientas en cada conversación. `scripts/firecrawl-scrape.mjs` es plan B de los curadores solo cuando WebFetch
  vuelve vacío por JavaScript; nunca para saltar robots.txt, login, captcha ni fuentes ⛔. Clave en `.env.local`,
  GitHub Secrets y variables del entorno de nube Default (red completa). Plan gratis: si se acaban los créditos, el
  script avisa y el curador sigue sin esa fuente (no hay gasto).
- **impeccable solo texto:** se copió SKILL.md + referencias (Apache 2.0); se dejó afuera su lanzador porque baja y
  ejecuta un binario externo. Solo para mejoras visuales; la marca y `hagamos-ux-ui` mandan.
- **watch solo manual y local:** nunca en workflows (lo frena `gate.mjs`); 1 cuadro cada 2 s (máx. 40) + hoja con zona
  segura; temporales en `/tmp/watch-audit/`, borrados al terminar; usa el ffmpeg de Remotion. **Solo archivos locales**:
  no descarga links de YouTube, Facebook, Instagram ni TikTok (términos de las redes, derechos y una dependencia que se
  rompe seguido). El dueño lo aceptó ("Oka", 06/12): para referencias, baja o graba el video y pasa la ruta.

## Quality Gate: nunca descartar un plan disponible (06/12/2026, noche)

- Dueño: "A mí me interesa mostrar planes; si tiene datos de costos, mucho mejor, pero no quiero descartar ninguna
  actividad o plan disponible."
- El gate separa **graves** (terminado, repetido, fuente 404/410 o dominio caído, fechas inválidas, sin hora de inicio
  —dueño, 06/12 noche: "sólo descarta los que [no] tiene hora de inicio"—, escapada a más de 4 h reales) de **avisos** (dirección sin altura, barrio no oficial, verificación de más de 14 días, fuente
  que bloquea robots, km/minutos/coordenadas que no cierran). Solo lo grave sale de `curated-events.json` o
  `escapadas.ts`; lo demás se publica y se lista en el resumen diario para que el curador lo complete.
- Costo: optativo. `free: true` / `pago: true` si la fuente lo dice; el monto nunca se guarda ni se muestra.
- El sitio ya no oculta lo verificado hace más de 14 días (dueño, 06/12 noche: "Sí, que se vean"): se muestra mientras
  no termine, con "Confirmá fecha y horario en la fuente antes de ir" en la tarjeta y la fecha de la última
  verificación en la ficha (`needsReconfirm` en `src/events/agenda.ts`).

## Tráfico orgánico: planes por barrio, fechas reales y "combinar cerca" (06/12/2026)

- Landings `/planes/<barrio>-<intención>` solo con 4+ planes reales (anti página flaca): hoy 37 + índice `/planes`.
- Hoy/finde/gratis con la fecha real en título y h1; atajos `/hoy`, `/finde`, `/gratis` con canonical (no 301: el
  middleware de Cloudflare corre antes que `_redirects` y no se tocó sin `appsec-hardening-guardian`).
- `llms.txt` sigue generándose en el build (`llmsTxt` → `dist/llms.txt`), no en `public/`: un archivo commiteado en
  `public/` quedaría viejo entre builds y pisaría al generado. Se le sumaron agenda del finde, planes, barrios y escapadas.
- Tablas comparativas sin precio ni horario (regla de verdad): escapadas con km y tiempo por ruta; guías con barrio,
  tipo, entrada y "con chicos".
- WhatsApp: "Mandar al grupo por WhatsApp" con nombre, barrio, GRATIS solo si lo dice la fuente o es espacio público,
  horario de la fuente (actividades) o "confirmalo" (lugares) y link con UTM.
- "Combinar con algo cerca": 1 o 2 lugares a ≤15 min a pie (línea recta × 1,3 a 4,8 km/h), en lugares y actividades.

Decisiones reversibles tomadas por Claude bajo el mandato de `00_CLAUDE_AUTONOMOUS_BUILD.md`. Ninguna es aprobación de lanzamiento, marca ni contenido.

## Curaduría 100% autónoma y agenda diaria (06/12/2026, pedido del dueño)

- **Sin borradores ni aprobación humana** para planes de la agenda curada y Escapadas: se publican solos si pasan las 6
  validaciones del Quality Gate (`src/events/qualityGate.ts`, `src/escapadas/qualityGate.ts`) y lo que no pasa se
  descarta solo (`content/curaduria/descartes.md`). Siguen con aprobación: motor de crecimiento (`context/`), gastos,
  permisos y credenciales.
- **Costo fuera del gate (corrección del dueño, 06/12 noche):** "si no sabemos si el plan es gratis o pago, no importa".
  Un plan sin costo informado se publica igual; `free: true` solo si la fuente dice gratis; nunca el precio. Lo que
  siempre se controla: que esté abierto (fuente activa) y no vencido. El campo `pago` queda como dato optativo ("si tiene datos de costos, mucho mejor"), nunca como requisito.
- **Transición:** el gate completo rige para lo verificado desde el 07/12/2026. Aplicado hoy a todo, descartaría 33 de
  152 planes (25 sin hora en el horario, 5 sin dirección exacta, 4 vencidos, 3 duplicados), así que lo anterior sigue hasta su re-verificación (≤14 días).
- **Dónde se publica:** la agenda curada sigue en `content/curated-events.json` (el sitio la lee directo y la combina con
  `events.json` sin duplicar). Mudarla a `events.json` duplicaría fichas y mezclaría la caducidad de 90 días del importador
  con la de 14 días de la curaduría.
- **`agenda-semanal.yml` → `agenda-diaria.yml`:** todos los días 06:30 UTC (03:30 ART) + la pasada del lunes 21:00 UTC
  (bug de Turismo BA del 16 y 30/11). El commit no lleva `[skip ci]`: Cloudflare Pages también lo saltearía y no habría
  deploy. IndexNow se avisa con `dist/sitemap.xml` del mismo job.
## Estado inicial encontrado

- `C:\HAGAMOS_Paquete_Claude_v1.4` contenía solo la especificación v1.4. **No era un repositorio git** y no había código. No se modificó ningún archivo del paquete salvo `.gitignore` (se agregaron 3 líneas al final).
- Node.js no estaba instalado. Con autorización del usuario se descargó el ZIP oficial de Node **v24.22.2** (LTS) desde nodejs.org, se verificó su SHA-256 contra `SHASUMS256.txt` oficial y se descomprimió en `%USERPROFILE%\.local\node` (portable, sin admin, no está en el PATH del sistema). Para eliminarlo: borrar esa carpeta y `%USERPROFILE%\.local\node-dl`.

## Stack y dependencias

| Decisión | Por qué |
| --- | --- |
| React 19.3 + Vite 8.3 + TypeScript 6.0 strict, CSS plano | Default del paquete; sin UI kit pesado. |
| Router propio (~80 líneas, History API) | Evita una dependencia para 5 rutas. |
| Validador de schema propio | Mensajes en español y sin dependencias. |
| Fuentes del sistema (Georgia para títulos) | Sin pedidos a Google Fonts: privacidad y rendimiento. DM Serif/Inter quedan como opción futura autoalojada. |
| Versiones exactas + `package-lock.json` | Build reproducible. |
| **ESLint 9.39.5** (figura “sin soporte”) | `eslint-plugin-jsx-a11y` 6.10.2 aún no declara soporte para ESLint 10. Deuda: migrar cuando lo declare. |
| **TypeScript 6.0.3** (no 7.0) | `typescript-eslint` 8.72 soporta TS < 6.1. |
| `npm audit`: 7 moderadas | Todas en `minimatch` dentro de `typescript-eslint` (solo herramienta de lint, dev). `npm audit --omit=dev`: **0**. No se aplicó `--force` (degradaría typescript-eslint). |

## Resoluciones de la especificación

1. **Borradores vs. regla dura de publicación.** 13 §3 excluye todo lo no aprobado y los 14 contenidos son drafts → la app quedaría vacía. Solución: un módulo virtual de Vite filtra el catálogo **en tiempo de build**. `npm run dev`/`build:drafts` incluyen borradores con banner y etiqueta “Borrador”; `npm run build` los excluye del bundle (verificado: 0 apariciones de `carta-0` en `dist/assets/*.js`). El motor recibe `allowUnpublished` solo en vista de revisión; no relaja ninguna otra regla.
2. **Variante “out”.** El schema tiene `variants.outdoors`, no `variants.out`. Se interpreta `outdoors` como la variante ejecutable para “Salimos”. Schema exige `home` y `outdoors` si `setting='either'`.
3. **Relajación.** Se relaja (environment → energy) solo cuando no queda ninguna candidata, y solo dimensiones que la persona eligió: “Da igual” no se informa como relajada.
4. **Vistas en la sesión.** La exclusión se aplica antes de la relajación (13 §3). Si todo lo válido ya se vio → `allSeen` y botón “Verlas de nuevo” (13 §5.5), sin reset silencioso.
5. **Puntuación de presupuesto.** 4 si coincide la banda; 2 si la idea es más barata que el límite; 0 si el límite es “Flexible”.
6. **Duraciones.** `durationBand` debe ser compatible con `estimatedMinutes` según las tolerancias fijas (short ≤75, medium 45–150, long ≥90). Los seeds de 20 min en `short` son válidos con esa regla.
7. **`free_required` no lista costos**, ni siquiera optativos (si hay costo optativo → `low_optional_cost`).
8. **“Sorpréndannos”** = cualquier duración, presupuesto “Algo chico, opcional” (nunca gasto obligatorio), cualquier lugar/energía/ambiente.
9. **Timestamps** `createdAt/updatedAt`: opcionales (13 §1 prevalece sobre 04 §4), validados como ISO UTC si existen.
10. **Selector** con valores preseleccionados neutros (permite avanzar rápido); ambiente “bajo techo / al aire libre” como pregunta opcional en el paso 4.
11. **“Hagamos esta”** lleva el foco al paso a paso; “¡La hicimos!” marca hecha y habilita el feedback opcional (3 opciones, sin texto libre).
12. **Avisos** sin autocierre (WCAG 2.2.1), con “Deshacer” en quitar/marcar hecha; región `role=status` siempre montada. Con aviso visible se agrega espacio inferior para que no tape contenido ni foco (WCAG 2.4.11, verificado en navegador).
13. **Borrar datos**: confirmación en línea (sin `<dialog>`), Escape cancela y el foco vuelve al botón. Borra solo las claves de HAGAMOS (`hagamos:guest`, `hagamos:session`).
14. **Storage**: `hagamos:guest` (localStorage, versión 1): IDs, estado, fechas, feedback y últimas respuestas. `hagamos:session` (sessionStorage): semilla y vistas. Datos corruptos o desconocidos se sanean; si el storage está bloqueado, todo funciona en memoria con aviso.
15. **Compartir**: solo título, gancho y `/idea/:id`. Nunca preferencias, historial ni query strings.
16. **Indexación**: `noindex` en `<meta>`, `robots.txt` y `X-Robots-Tag` (nombre provisional).
17. **Lenguaje inclusivo**: en mis borradores reemplacé “juntos/los dos” por “de a dos/en equipo/las dos personas”. **Pendiente editorial:** los seeds originales usan “ambos” (11 apariciones); no los modifiqué.

## Contenido nuevo (draft)

`src/content/missions_drafts_claude.json`: carta-007 a carta-014. Se crearon para cubrir lo que los seeds no cubren (duración media/larga, gasto opcional bajo, gasto obligatorio, “salir” bajo techo). Todos `editorialStatus: "draft"`, `published: false`. Requieren revisión humana (08 §Proceso).

## QA ejecutado (resultados reales)

- `npm run check` → lint OK, typecheck OK, **168/168 tests** en 9 archivos, build OK (JS 266.6 kB / 82.7 kB gzip; CSS 14.0 kB / 3.7 kB gzip).
- Contraste WCAG calculado en tests para 18 combinaciones de tokens: todas ≥4.5:1 (texto) o ≥3:1 (no texto). Coral no se usa para texto.
- Navegador (panel integrado, Chromium): flujo completo en 360×800 (con teclado: Tab, flechas, Enter), 768×1024, 1440×900 y 320×720. Sin scroll horizontal, sin errores de consola, el foco va al título en cada cambio de vista, persistencia tras recarga verificada. Build de producción: estado vacío honesto y fallback SPA en `/idea/:id`.
- Hallazgos corregidos durante QA: borradores incluidos en el JS de producción; aviso que tapaba el botón “Borrar datos”; nombres accesibles sin espacio (“Quitar“Arte…”); texto del aviso fuera de contexto; resumen “Da igual” ambiguo.
- **No ejecutado:** lector de pantalla real (NVDA/VoiceOver), axe, Safari/Firefox/iOS reales, zoom 200 %, Web Share nativo en móvil (cubierto solo con mocks), cabeceras en Cloudflare, prueba con parejas.

## Permisos externos que faltan (ninguno se pidió ni se usó)

**Preview privado (mínimo):**
1. Crear repo **privado** en GitHub bajo la cuenta del creador y hacer push de este código (no hay remoto).
2. Habilitar GitHub Actions en ese repo (usa la cuota gratuita de minutos; revisar límite de gasto en 0).
3. Crear/usar cuenta Cloudflare y autorizar la app de Cloudflare Pages **solo para ese repo** (OAuth).
4. Aprobar que exista una URL `*.pages.dev` (técnicamente pública aunque no indexada; para cerrarla hace falta Cloudflare Access).

**Producción, además:**
5. Aprobar nombre (despeje INPI/dominios/redes), logo y sistema visual.
6. Revisión editorial humana: 60 ideas aprobadas (meta de beta).
7. Política de privacidad, términos y contacto revisados por profesional (los borradores de `policies/` no son publicables).
8. Confirmar términos comerciales, límites y spend caps de Cloudflare/GitHub; dominio propio y su costo, si aplica.
9. Aprobación explícita del deploy a producción, separada del preview.

## Iteración 1: mejoras rápidas (2026-11-10, rama `feat/mejoras-rapidas`)

- **Inicio de un toque** (pedido del CEO: onboarding más simple): la portada pregunta “¿Con quién salen?” con 3 botones (En pareja / Con amigos / En grupo) que muestran ideas al instante con los defaults neutros de “Sorpréndannos”. El botón “Sorpréndannos” desaparece porque esos botones hacen lo mismo.
- **Selector en una sola pantalla** con chips: quiénes, tiempo y presupuesto visibles; energía, lugar y ambiente en “Más opciones” (plegado). Todo opcional. Se eliminó el flujo de 4 pasos.
- **“¿Quiénes van?”** como regla dura del motor. Schema: `audience` acepta `"couple"` (legado) o una lista (`couple`, `friends`, `group`). Preferencias guardadas sin este campo se migran a pareja sin aviso.
- **Contenido:** carta-007, 009 y 013 marcadas para pareja, amigos y grupo; carta-014 para pareja y amigos (texto neutralizado para más de dos personas). Siguen en draft. Los seeds del paquete quedan solo para pareja.
- **WhatsApp:** botón `wa.me` con el mensaje “¿Hacemos esto? …” (solo título, gancho y enlace). En las tarjetas reemplaza a “Compartir”; en el detalle conviven.
- **Modo oscuro automático** con tokens semánticos; el test de contraste ahora lee los colores reales de `app.css` en ambos modos.
- **Pendiente de marca (CEO):** el lema “Un plan distinto, de a dos” ya no encaja con amigos y grupos; la portada usa “¿Qué hacemos hoy?” hasta que se decida un lema nuevo.
- Verificación: lint OK, typecheck OK, 206/206 tests, build OK (0 borradores en el bundle), revisión visual a 360 px en claro y oscuro.
- **Links de prueba con borradores (aprobado por el CEO, 2026-11-10, opción "con el link"):** en Cloudflare, las ramas distintas de `main` se construyen con borradores etiquetados; `main` (hagamos.pages.dev) nunca. Quien tenga el link de una rama ve contenido no aprobado. Para restringirlo más adelante: Cloudflare Access.
- **Link único para feedback (decisión del CEO, 2026-11-10):** hagamos.pages.dev siempre tiene la última versión y muestra los borradores etiquetados mientras `BETA_SHOWS_DRAFTS = true` (`src/content/selectCatalog.ts`). Reemplaza la regla anterior de “ramas con borradores, main sin borradores”. Antes del lanzamiento comercial se pasa a `false`. El sitio sigue con `noindex`.

## Iteración 2: SEO / GEO / AEO (2026-11-10)

- **Pre-render en el build** (`src/entry-server.tsx` + `scripts/prerender.mjs`): cada página pública se entrega como HTML completo (inicio, buscador, cómo funciona y una página por idea), legible para Google y para asistentes de IA que no ejecutan JavaScript. El navegador después toma el control como antes.
- **Datos estructurados:** `WebSite` (inicio), `FAQPage` (cómo funciona; idéntico a las preguntas visibles), `HowTo` con pasos y tiempos + `BreadcrumbList` (cada idea).
- **Metadatos por página:** título único, descripción ≤ 160 caracteres, canonical, Open Graph y Twitter.
- **Archivos generados:** `sitemap.xml`, `robots.txt`, `llms.txt` (resumen para modelos de lenguaje) y `_headers`.
- **Interruptor `INDEXING_ENABLED = false`** (`src/config/site.ts`, decisión del CEO): noindex en todo y robots bloqueado hasta aprobar el nombre. Al pasarlo a `true`: index, sitemap en robots, crawlers de IA permitidos y `/guardadas` excluida.
- **Compartir y WhatsApp usan siempre `SITE_URL`** (hagamos.pages.dev), también desde localhost o previews.
- Pendiente: imagen para redes (`og:image`), que requiere diseño aprobado.

## Iteración 3: agenda semanal automática (2026-11-10)

- **Fuente:** Turismo BA, “Qué hacer esta semana” (CC BY 2.5 AR, uso comercial con atribución). Detalle y riesgos en `research/03_FUENTES_AGENDA_CABA.md`.
- **Importador** (`src/events/importer.ts`, ejecutado por `npm run import:agenda`): 1 pedido por semana, identificado (`HAGAMOS-bot`). Reglas de fechas:
  - “DD de mes” → año más cercano a la semana publicada.
  - “díaDeSemana DD” → única fecha a ±45 días de la semana publicada **y el día de la semana debe coincidir**; si no, se descarta.
  - Recurrentes sin fecha (“Jueves a domingos, 20 h.”) → válidas solo para la semana publicada.
  - Números de horario nunca se toman como fechas; lo ambiguo se descarta y queda en el reporte.
  - Ventana: hoy a hoy + 90 días; lo vencido se borra. Si la semana publicada ya pasó, la fuente se marca **desactualizada** y no se suma nada.
  - Gratis solo si la fuente lo marca; si no, “sin informar” (nunca se asume pago). Sin fotos (posibles derechos de terceros).
  - Prueba sobre la página real (semana 26/10 al 1/11): **109 de 110** actividades con fecha correcta, 1 descartada por prudencia.
- **Workflow `.github/workflows/agenda-semanal.yml`:** lunes 10:00 UTC (07:00 en Buenos Aires) y manual. Importa → `npm test` → `npm run build` → commit + push a `main` solo si todo pasa (publicación automática, decisión del CEO). Si la fuente está desactualizada, el workflow termina en rojo y GitHub avisa por email. Permiso: `contents: write` con el `GITHUB_TOKEN` del repo, sin secretos.
- **Página `/agenda`:** filtros Hoy / Este finde / Próximos 7 días / Todo y “Solo gratis”, “Cómo llegar” (Google Maps) y “Ver en la fuente”. Atribución y fecha de actualización visibles. Pre-renderizada con `Event` de schema.org.
- **Primera ejecución real (2026-11-10):** la fuente seguía mostrando la semana del 26/10 → 0 actividades publicadas (correcto). La agenda se llena sola cuando la Ciudad actualice su página.

## Iteración 4: más fuentes para la agenda (2026-11-11)

- **Registro de fuentes** (`src/events/sources.ts`): solo se importan fuentes con licencia abierta o permiso escrito, con la evidencia anotada. Habilitadas: Turismo BA y **Complejo Teatral** (organismo del GCBA, CC BY 2.5 AR; a confirmar por abogado para ese dominio).
- **Fuentes privadas** (Alternativa Teatral, Microteatro, Teatro Ciego, Passline, Resident Advisor, Ticketek, Plateanet, Eventbrite): registradas con `permission: 'none'`, **no se recopilan sin permiso escrito**. Motivo: términos de uso y derechos sobre textos y fotos, y son los futuros clientes B2B. Kit de alianzas y email modelo en `research/05_ALIANZAS_FUENTES_PRIVADAS.md`.
- **Lector genérico schema.org** (`src/events/jsonld.ts`) listo para socios que publiquen `Event`: solo CABA, fecha local, “gratis” solo si lo dicen, link a la fuente y a las entradas.
- **Complejo Teatral:** 19 de 19 funciones leídas, hasta 4 semanas vista, con link a entradas (Ticketek). Títulos tal cual los publica la fuente (pasar de mayúsculas a minúsculas rompía nombres propios).
- **Fechas:** nuevos casos “del 12 al 25 de noviembre” (el mes vale para ambos días) y “a partir del 5 de noviembre” (vigente esta semana).
- **Tipos de actividad** normalizados a un conjunto fijo (Teatro, Música, Cine, Danza, Fiesta, Infantil, Exposición, Feria, Gastronomía, Deporte, Paseo, Otros); la validación rechaza cualquier otro.
- **Identificadores estables** (título + lugar + horario publicado): evita duplicados de funciones recurrentes entre ejecuciones (bug encontrado al reimportar).
- **Agenda:** filtro por tipo, botón “Entradas” cuando la fuente lo publica y fuente indicada en cada actividad.
- **Workflow:** recorre todas las fuentes habilitadas (10 s entre una y otra); si una falla, las demás se publican igual y el workflow avisa.

## Iteración 5: marca “Che, hagamos”, bugs y funcionalidades (2026-11-11)

**Marca (decisión del CEO; nombre provisional sujeto a INPI):** “Che, hagamos”, voz porteña (vos al usuario, ustedes al grupo). Sistema visual con evidencia en `brand/MARCA_CHE_HAGAMOS.md`: un único acento naranja fileteado `#FF4A1C` con texto negro encima (5.6:1; el blanco no alcanza AA), `--accent #C42B0E` para links y foco, base neutra clara y modo oscuro “noche porteña”. Tipografía del sistema (SF Pro en Apple), títulos 800 con interletra negativa, radios 14/22 px, respuesta táctil al tocar. Logo: globo de diálogo con tres puntos. Contraste de 20 pares verificado en claro y oscuro.

**Bugs corregidos:**
1. Rutas inexistentes devolvían la portada con 200 (soft 404) → `404.html` pre-renderizado y noindex.
2. `/guardadas` mostraba la portada un instante → página pre-renderizada (noindex).
3. El aviso flotante quedaba visible al cambiar de pantalla → se cierra al navegar.
4. “Volver a las ideas” siempre iba a /ideas → “← Volver” regresa a la pantalla de origen.
5. Funciones recurrentes mostraban rangos engañosos y aparecían en “Hoy” aunque no hubiera función → “En cartelera · jue, vie, sáb y dom”, con los días de la semana leídos de la fuente.
6. Títulos en MAYÚSCULAS de la fuente → se muestran como “Título Así” (conservando siglas y números romanos); el dato original no se modifica.
7. Rangos que ya empezaron → “Hasta el sáb 28 nov”.

**Funcionalidades nuevas:** “Esta semana en la ciudad” en la portada (destacados: primero lo que tiene fecha por venir); “Agendar” (.ics, días completos, sin inventar horarios); WhatsApp para actividades de la agenda (“Che, ¿hagamos esto?”); una acción principal por tarjeta (Entradas o Ver en la fuente).

**Monetización:** propuesta en `research/06_MONETIZACION.md` (Destacados → afiliados → Che Plus con beneficios). Nada activado.

Verificación: lint, typecheck, 310/310 tests, build con 20 páginas pre-renderizadas; revisión visual a 390 px en claro y oscuro.

## Iteración 6: caza de bugs (2026-11-11)

- **Auditoría de accesibilidad automática** con axe-core (solo en pruebas): 10 pantallas y estados sin violaciones WCAG A/AA. Incluye una prueba de control que confirma que el auditor detecta errores reales. El contraste sigue cubierto por `contrast.test.ts`.
- **Bug: encabezado de 169 px en celulares chicos** (la navegación se partía en dos líneas; en 320×640 solo se veía uno de los tres botones principales) → barra de pestañas fija abajo con íconos (Inicio, Planes, Agenda, Guardadas), estilo app nativa, con área segura del iPhone. “Cómo funciona” queda en el pie. Encabezado: 61 px; los tres botones entran sin scroll en 320×640.
- **Bug: degradado de la barra “Dale, mostrame” con el color crema viejo** (franja clara en modo oscuro) → usa `var(--paper)`.
- **Bug latente de SEO:** el HTML de /agenda podía declarar a Google eventos ya terminados entre builds → el pre-render solo incluye actividades vigentes el día del build.
- **Robustez de “Agendar”:** descarga con Blob (algunos navegadores bloquean navegar a links `data:`); el link `data:` queda como respaldo.
- Texto de la portada: “Tu lista: N planes” (contaba también los planes hechos como “guardados”).

## Iteración 7: tanda “Ahora” del roadmap (2026-11-11)

- **Agenda:** arranca en “Hoy” si hay funciones hoy (si no, “Este finde”; si no, “Todo”); orden por próxima función (las recurrentes saltan al próximo día con función); **filtro por zona** (Centro, Palermo y Chacarita, Norte, Sur, Oeste) con barrios oficiales y salas conocidas mapeadas a barrio (`src/events/zones.ts`); filtros en filas deslizables (patrón iOS); salida de un filtro vacío con “Ver toda la agenda”.
- **Página propia por actividad** (`/agenda/:id`): datos, acciones completas (Entradas, WhatsApp, Agendar, Cómo llegar, fuente) y estado “ya no está en la agenda”. Pre-renderizada con `Event`. **WhatsApp ahora comparte el link de la app**, no el de la fuente (crecimiento). La lista muestra solo lo esencial.
- **Vista previa para WhatsApp y redes:** `public/og.png` (1200×630, 43 KB, generada con `npm run og:image`) y metadatos `og:image` + `summary_large_image` en todas las páginas.
- **Personalización en el dispositivo** (`src/domain/personalization.ts`): “¡Un golazo!” suma afinidad a los estilos del plan (±2 como máximo), “Ni ahí” se evita mientras haya alternativas. Nunca salta reglas duras ni envía datos.
- **10 borradores nuevos** (carta-015 a 024) pensados para amigos y grupos: planes para amigos de 4 a 14 y para grupos de 3 a 13. Todos en draft, pendientes de revisión del CEO.
- Dependencias de desarrollo nuevas: `axe-core` (auditoría) y `@resvg/resvg-js` (imagen de vista previa). Producción: 0 vulnerabilidades.

## Revisión editorial del CEO (2026-11-11)

- **Aprobados y publicados: 21 planes** (`editorialStatus: "approved"`, `published: true`). Detalle y criterios en `research/07_REVISION_EDITORIAL.md`.
- **Descartados: carta-001 “La cita con presupuesto sorpresa”, carta-004 “Diseñen su próxima miniaventura”, carta-005 “Tomen turnos para elegir”**, por ser planes para elegir un plan (lo que ya hace la app). Quedan en el historial de git.
- **Abiertos también a amigos** (versión 2, textos para más de dos personas): carta-002 “Playlist de tres momentos”, carta-006 “Museo de objetos cotidianos”, carta-012 “Retratos a ciegas”.
- `content/missions_seed.json` deja de ser una copia intocable del paquete: ahora es contenido curado del producto.
- La franja “Beta” y las etiquetas “Borrador” solo aparecen si queda algún borrador visible (hoy, ninguno).
- Cobertura: pareja 17, amigos 17, grupo 13. Las pruebas exigen al menos 15/15/10 y tres resultados para cada público en producción.
- **Sigue pendiente para el lanzamiento público:** búsqueda INPI del nombre, dominio, textos legales y encender la indexación (`INDEXING_ENABLED`).

## Iteración 8: tanda “Siguiente” del roadmap, parte 1 (2026-11-11)

- **App instalable (PWA):** `manifest.webmanifest` (nombre, colores, atajos a Planes, Agenda y Guardadas), íconos 192/512, maskable y Apple 180 (`npm run app:icons`), metas para iPhone. **Service worker** (`public/sw.js`): páginas con red primero y respaldo sin conexión, assets con hash desde caché, resto con actualización en segundo plano, no toca otros sitios, limpia versiones viejas. Se registra solo en producción. `/sw.js` se sirve con `Cache-Control: no-cache` para que cada publicación llegue a quien la tiene instalada.
- **“Tenela a mano”:** botón “Instalar la app” en Android y Chrome (aviso nativo) e instrucciones en iPhone (Compartir → Agregar a inicio), en la portada y en Guardadas.
- **Verificación:** el navegador integrado de la app de escritorio no permite service workers, así que el comportamiento se prueba ejecutando el `sw.js` real con caché y red simuladas (8 pruebas, incluido el uso sin conexión). **Pendiente:** probar la instalación en un iPhone y un Android reales.
- **Nuevas fuentes oficiales:** relevadas Usina del Arte, Planetario y Centro Cultural Recoleta; ninguna publica hoy fechas futuras legibles por máquina (detalle en `research/03_FUENTES_AGENDA_CABA.md`). Para crecer la agenda hacen falta las alianzas y “Sumá tu evento”.

## Iteración 9: agenda 3 veces por semana y por categorías (2026-11-12)

- **Frecuencia:** el workflow `agenda-semanal.yml` corre lunes, miércoles y viernes a las 12:00 UTC (09:00 en Buenos Aires) y manual. GitHub puede demorar unos minutos los cron. Una fuente desactualizada ya no pone el workflow en rojo (aviso `notice`); una fuente caída sí (`error`). Antes del push hace `git pull --rebase` para no chocar con otros commits.
- **Alcance:** lo automático es la **agenda** (actividades de fuentes). Los **planes** (ideas curadas) siguen siendo editoriales, no se regeneran solos.
- **Categorías:** la agenda general se agrupa en secciones por categoría (12 categorías fijas, hasta 4 por sección y “Ver las N”). Cada categoría tiene su página `/agenda/categoria/:slug`, pre-renderizada con JSON-LD de sus eventos. Reversible: es solo presentación sobre el mismo `events.json`.
- **Sin duplicados:** `dedupeEvents` une actividades con el mismo título normalizado y fechas superpuestas. Misma fuente → gana la lectura más reciente (la fuente reescribió el horario y cambió el id). Distintas fuentes → gana la ficha más completa (entradas, dirección, descripción).
- **Parser Turismo BA:** acepta el nuevo encabezado “Desde el jueves 12 al domingo 15 de noviembre”, con verificación de día de semana y cruce de mes.

## Iteración 10: nunca una pantalla vacía y autoría de la IA (2026-11-12)

- **Bug:** después de varias tandas con “Mostrame otros”, la sesión marcaba todo como visto y cualquier búsqueda (pareja, amigos, grupo) quedaba vacía con “Mostrámelos de nuevo”. Ahora primero van los planes no vistos, se completa hasta 3 con los que mejor encajan y, si ya se vieron todos, se reinicia con un aviso. Hay un test de regresión que falla con el código anterior.
- **Copia honesta:** “Cómo funciona” decía que no usamos IA para generar planes, y era falso: los escribe Claude y los revisa una persona. Ahora el sitio dice que el proyecto es de Claude (sección “Quién está detrás”, FAQ y pie), que decide a partir de lo que hacen y cuentan quienes lo usan, y que el recomendador usa reglas fijas.
- **Gobierno:** el usuario delegó el desarrollo completo en Claude (commit, merge y deploy sin validar cada cambio). Siguen necesitando a una persona el dinero, las cuentas, los mensajes a terceros y los datos personales reales.
- **Cobertura de contenido (pendiente):** con los 21 planes aprobados quedan combinaciones flacas: salidas cortas afuera (1–2 planes) y planes largos gratis en casa (0–1). Próximo paso: escribir planes para esos huecos.

## Iteración 11: redes sin costo, medición anónima y mejora semanal (2026-11-12)

- **/redes (noindex, fuera del sitemap):** arma el carrusel "¿Qué hacemos este finde?" con la agenda vigente. Son 1080×1350: portada, hasta 5 actividades variadas (una por categoría por vuelta; primero las funciones puntuales y las gratis) y cierre. Incluye el texto con hashtags listo para copiar. Las placas se dibujan en el navegador con `<canvas>`, sin servidor, fuentes ni diseñador. Publicar sigue siendo manual (unos 5 minutos); automatizar la publicación pide cuentas de Meta/TikTok y su API, y queda para cuando haya cuentas.
- **Cloudflare Web Analytics (aprobado por el dueño):** la CSP ya permite `static.cloudflareinsights.com` (script) y `cloudflareinsights.com` (envío). Los textos de privacidad ahora dicen que contamos visitas de forma anónima, sin cookies. La activación en el panel de Cloudflare espera que el dueño inicie sesión.
- **Mejora continua:** tarea programada semanal (martes 10:00, en la app de escritorio): QA de producción, un arreglo o una mejora con tests, check, push y verificación. Corre solo con la app abierta; si estaba cerrada, corre al abrirla.
- **Dominio:** al 2026-11-12 el RDAP público muestra libres chehagamos.com.ar, chehagamos.ar, chehagamos.com y chehagamos.app; hagamos.com.ar está tomado.

## Iteración 12: En familia por edad, calendario y auditoría (2026-11-13)

- **En familia:** nueva audiencia `family` con edad de los chicos (`baby` 0 a 1, `toddler` 1 a 3, `preschool` 3 a 6, `kid` 6 o más). La edad es regla dura del recomendador. El schema exige `ages` y al menos una nota de seguridad en todo plan de familia, y rechaza `ages` en el resto. Las preferencias guardadas antes migran solas (`ages: 'any'`).
- **Contenido:** 20 planes en `src/content/missions_family_claude.json`, generados con `scripts/build-family-plans.mjs`. Nacieron como borrador; el dueño los revisó y aprobó el 2026-11-13 (los 20), con un ajuste: `familia-020` quedó solo para 6 o más. Ninguno obliga a gastar.
- **Páginas:** `/familia` y `/familia/{bebes,1-a-3,3-a-6,6-o-mas}`, pre-renderizadas con ItemList, FAQPage y migas.
- **Calendario:** la agenda tiene una tira de 14 días con la cantidad de actividades por día y "Otra fecha" (hasta 90 días). El día elegido vive en la URL (`?fecha=AAAA-MM-DD` o `?cuando=hoy|finde|semana|todo`): se comparte, sobrevive a "Atrás" y se conserva al cambiar de categoría. Los `href` quedan limpios para buscadores.
- **UX (auditoría en 375 px):** gratis y zona pasan a un bloque plegable; toda la tarjeta lleva al detalle; botones de plan en una fila; links del pie de 44 px; fechas de tres días legibles. Se quitó el atajo "Próximos 7 días" de la interfaz (lo reemplaza la tira).
- **SEO:** migas en actividades, categorías y familia; `eventStatus` e imagen en Event; `llms.txt` con familia, categorías y fuentes; descripción del sitio incluye familia.
- **Auditoría y mercado:** `research/08_AUDITORIA_PRODUCTO_Y_MERCADO.md`.
- **Reversible:** todo es presentación y contenido sobre los mismos datos. Para ocultar familia alcanza con sacar el archivo de `CATALOG_SOURCES`.

## Iteración 13: paquete de experiencia y tercera fuente (2026-11-14)

- **Hora de inicio:** `src/events/times.ts` lee la hora del texto de cada fuente, por día de la semana ("Jueves, 21:30 h. Sábados, 22 h."). Regla: ante la duda, no se muestra hora. Se ve en la tarjeta y en la página de la actividad, y va en `startDate` del Event (con `-03:00`) solo si ese día hay una única función.
- **Precio:** ninguna fuente publica el precio como dato. Se muestra "Gratis" si la fuente lo dice, "Con entrada" si hay link de venta, y si no, que la fuente no lo informa. No se inventan montos.
- **Búsqueda:** lupa en la agenda; busca sin tildes por obra, sala, artista, barrio o categoría, siempre en los 90 días. Queda en la URL (`?q=`).
- **Filtros a la vista:** "Solo gratis" y zonas dejan de estar plegados y muestran cuántas actividades deja cada uno; el que dejaría la lista vacía se deshabilita. Los filtros puestos aparecen como píldoras que se quitan de un toque. Base: Baymard sobre filtros aplicados y filtros promovidos (estudios de tiendas online, aplicados por analogía).
- **Páginas temáticas:** `/agenda/hoy`, `/agenda/este-finde`, `/agenda/gratis` y `/agenda/zona/{centro,palermo-y-chacarita,norte,sur,oeste}`, pre-renderizadas con sus eventos y migas. Son la misma agenda con un filtro puesto (definidas en `src/events/landings.ts`).
- **Ilustración por categoría:** un ícono de trazo propio por categoría en cada tarjeta. No se usan fotos de las fuentes (licencia de imágenes sin resolver).
- **Velocidad:** la página de placas para redes se carga aparte; `npm run size` (parte de `check`) frena el build si lo que baja en la primera visita supera 150 kB de JS, 10 kB de CSS o 40 kB de HTML comprimidos. Hoy: 135,9 / 6,1 / 17,7. Falta medición con usuarios reales (llega con Cloudflare Web Analytics).
- **Tercera fuente: Palacio Libertad (ex CCK).** Lector propio (`src/events/palacioLibertad.ts`): una actividad por URL con sus días, sala, categoría y horario. Solo hechos: no se copian descripciones ni imágenes y nunca se afirma que algo es gratis. Permiso `public-info`: organismo del Estado nacional, Ley 27.275 art. 1 (principio de apertura), robots.txt permisivo. **A confirmar por abogado antes del lanzamiento comercial**, igual que el Complejo Teatral. Reversible: quitar la entrada `pl` de `sources.ts`.
- **Relevadas y descartadas hoy** (sin datos legibles por máquina en su agenda): Teatro Cervantes, Teatro Colón, Biblioteca Nacional, Bellas Artes, Centro Cultural Borges, Cultural San Martín, Museo Moderno. Centro Cultural Recoleta sigue sin responder.
- **Resultado:** la agenda pasó de 99 a 162 actividades.

## Iteración 14: manual de marca y contacto (2026-11-14)

- **Manual de marca v1.0:** fuente en `brand/MANUAL_DE_MARCA.html`; archivos de marca en `brand/assets/` (se regeneran con `node scripts/brand-assets.mjs`). Copia en Google Drive: carpeta "Che, hagamos / Marketing / Branding" de la cuenta personal del dueño (la cuenta del proyecto no está conectada).
- **Propuestas de marca sin aplicar** (sección 10 del manual): logo como vector fijo, tipografía Archivo para títulos, mantener el naranja y sumar más amarillo en redes, ilustraciones propias. Esperan decisión del dueño y la confirmación del nombre.
- **Contacto:** chehagamos@gmail.com publicado en "Cómo funciona", el pie, la agenda ("Sumá tu evento") y las preguntas frecuentes. Son links `mailto:`; el sitio no envía ni guarda nada.
- **Seguridad:** el dueño compartió la contraseña de esa cuenta por chat. No se usó ni se guardó; se le recomendó cambiarla y activar la verificación en dos pasos. El agente no inicia sesión en cuentas.
- **Público (definido por el dueño, 2026-11-14):** de 18 a 65 años, residentes y turistas. Manual de marca actualizado a v1.1 con reglas de voz para ese rango y una propuesta 6 (página "De visita en Buenos Aires" y, después, inglés y portugués). La carpeta de Drive quedó compartida con chehagamos@gmail.com como editor.
- **Página “De visita en Buenos Aires” (`/de-visita`):** para turistas, en español. Accesos a hoy, finde, gratis y fecha; cuatro destacados; zonas con barrios, cantidad de actividades y lo que más hay (calculado de la agenda); cómo moverse; planes sin gastar; glosario porteño y preguntas frecuentes con FAQPage. Lo que cambia seguido (tarifas, medios de pago) se deriva al sitio oficial en lugar de afirmarlo. Inglés y portugués quedan como propuesta.

## Iteración 15: logo fijo y tipografía Archivo (2026-11-14)

- **Aprobado por el dueño.** Propuestas 1 y 2 del manual de marca, ahora v1.2.
- **Archivo ExtraBold** (Héctor Gatti / Omnibus-Type, Buenos Aires; SIL OFL 1.1, licencia en `src/assets/fonts/OFL.txt`) para títulos. Un archivo woff2 de 14 kB servido desde el sitio, con `font-display: swap` y precarga. El texto sigue con la fuente del sistema. Sin Google Fonts.
- **Logo como vector fijo:** `src/brand/wordmark.ts` se genera con `node scripts/build-wordmark.mjs` (si cambia el nombre, se regenera). Lo usan el sitio, `og.png`, las placas de redes y `brand/assets`.
- **Bug encontrado al revisar en pantalla:** la librería que convierte letras a trazos devolvía `NaN` en un número y el logo se leía "che, l". Los trazos ahora se escriben con código propio y hay un test que lo impide.
- **Costo medido:** fuente 14,1 kB; cada página pesa unos 4 kB más (comprimida) por llevar el dibujo del logo. Sigue dentro del presupuesto (`npm run size`, que ahora también limita la fuente a 20 kB).
- **Dependencias de desarrollo nuevas:** `@fontsource/archivo` (origen del archivo de fuente) y `opentype.js` (letras a trazos). No viajan al navegador.

## Iteración 16: rediseño de los filtros de la agenda (2026-11-14)

- **Motivo (feedback del dueño):** en escritorio los filtros eran siete renglones de pastillas iguales, sin jerarquía.
- **Ahora son tres renglones que nunca se parten, cada uno con su forma:** días en una tira que se desliza (`ScrollRail`, con flechas para mouse y bordes que se desvanecen); categorías como pestañas con ícono y subrayado; zona en un selector nativo y "Gratis" en un interruptor, con el contador y "Limpiar filtros" debajo.
- **Se quitaron** las píldoras de "filtros puestos": ya no hacen falta porque todo filtro está siempre a la vista en la barra.
- **Accesibilidad:** el selector es un `<select>` nativo (en el celular abre el selector del sistema), el interruptor usa `role="switch"`, las flechas no entran en el recorrido de Tab y todo mide 44 px o más.
- **Horarios:** las funciones se muestran en el orden de la fuente (la de medianoche ya no aparece primera).

## Iteración 17: revisión de todas las pantallas y agenda de los lunes (2026-11-30)

- **Escritorio:** el sitio entero vivía en una columna de 704 px. Ahora las páginas de listas usan 1120 px con grillas de tarjetas (2 columnas en tablet, 3 en escritorio; la agenda en 2×2 por sección). Lectura y formularios (detalle de un plan, buscador, cómo funciona, guardadas) siguen en una columna de 704 px centrada, y los párrafos largos no pasan de ese ancho.
- **Una sola acción naranja por pantalla (regla del manual):** las tarjetas de planes y actividades ya no tienen botón naranja propio. Toda la tarjeta lleva al detalle y "Guardar", "WhatsApp" y "Ver en la fuente" pasan a botones secundarios. El naranja queda para la acción principal de cada página.
- **Portada:** los cuatro públicos pasan de bloques naranjas a filas blancas con ícono y flecha naranja. "En familia" y "De visita" van lado a lado. Se quitó "Así se ve un plan", que no aportaba.
- **En familia:** cada sección de edad muestra primero planes que no aparecieron más arriba (antes "Concierto en el living" y "Picnic" se repetían). Las cantidades siguen contando todos.
- **De visita:** tres destacados en una fila y zonas de a dos, sin tarjetas huérfanas.
- **Agenda de los lunes:** el 16 y el 30 de noviembre la corrida de las 9:00 dejó la agenda con 70 y 26 actividades. Causa: a esa hora Turismo BA todavía muestra la semana que terminó el domingo, así que no entra nada nuevo y lo anterior vence. Se suma una segunda corrida los lunes a las 18:00. Se reimportó a mano el 30/11: 125 actividades.
- **Herramienta de revisión:** las capturas se sacan con Chrome sin ventana (el panel del navegador de la app no dibuja cuando la ventana está oculta).

## Iteración 18: la mejora semanal quedó trabada (2026-11-30)

- **Qué pasó:** la tarea programada de los martes arrancó una sola vez (el 23/11, al abrir la app) y nunca terminó. Encontró el mismo problema de la agenda de los lunes, lo arregló en una copia aparte y se quedó una semana repitiendo `npm run check`, porque algunos tests se cortaban a los 5 s en esta PC. Mientras una corrida figura "en curso", la siguiente no arranca: por eso no hubo mejora el 1/12.
- **Arreglo:** límite de los tests subido a 30 s (`vite.config.ts`). Instrucciones de la tarea reescritas: tiene que terminar en el día, corre el control como máximo dos veces y, si falla, descarta y avisa; trabaja en main sin copias aparte; antes de publicar vuelve a bajar los cambios y descarta lo que ya esté hecho; controla que la agenda tenga al menos 60 actividades.
- **Pendiente del dueño:** detener la corrida trabada (el agente no tiene permiso para frenar una sesión que no inició).

## Mejora semanal (2026-11-23, publicada el 2026-11-30)

- **QA de producción (23/11):** home, /ideas, /agenda, /agenda/categoria/teatro, /como-funciona, /redes, sitemap y 12 URLs al azar del sitemap en 200 (una inexistente da 404); agenda actualizada ese día; "Dale, mostrame" y los cuatro públicos devuelven tres planes; sin errores de consola.
- **Hallazgo:** combinaciones con menos de tres planes: salidas cortas afuera (pareja 2, amigos 1, grupo 1, en cualquier presupuesto) y planes largos sin gastar en casa (pareja 0, amigos 1, grupo 1).
- **Mejora:** seis planes nuevos en `missions_drafts_claude.json` (carta-025 a carta-030), para pareja, amigos y grupo y sin gasto: Foto-safari de cuadra, Paseo a la suerte y Atardecer con ranking (cortos, afuera); Ciudad de cartón, Radio de living y Minitalleres de lo que sabemos (largos, en casa). Van como **borrador**: en la beta se ven con la etiqueta "Borrador" y esperan revisión del dueño. Ahora todas esas combinaciones tienen tres planes o más.
- **Tests:** uno exige tres planes en esas combinaciones; el de "21 planes aprobados" acepta borradores, siempre sin publicar; y `src/events/schedule.test.ts` protege la corrida extra de los lunes (iteración 17).
- **Agenda de los lunes:** esta corrida había llegado al mismo arreglo, pero la sesión de la iteración 17 lo publicó antes; se descartó el duplicado.
- **Revisión del dueño (2026-11-30):** aprobó los seis planes (carta-025 a carta-030) sin cambios. Con eso no queda ningún borrador y desaparece la franja de beta.

## Iteración 19: barrios y lugares recomendados (2026-11-30)

- **Pedido del dueño:** "hay pocas opciones de ciudades; recomendá más lugares". El selector de la agenda tenía 5 zonas y Norte y Oeste solían quedar en 0.
- **Barrios:** el selector agrupa por zona (`<optgroup>`) y lista cada barrio con actividades y su cantidad (hoy 17 barrios). Se elige una zona entera o un barrio; queda en la dirección (`?barrio=san-telmo`). "CABA" ya no cuenta como barrio.
- **Lugares (`/lugares`):** guía de 48 lugares sin fecha (museos, parques, ferias, paseos, cafés notables, miradores) en las cinco zonas, más "Escapadas cerca" (Tigre, San Isidro, La Plata, Colonia). Cada uno con qué es, barrio, "Cómo llegar" (Google Maps) y etiquetas "Gratis" (solo espacios públicos abiertos) y "Con chicos". **Sin horarios ni precios**, porque cambian. Escrita por Claude con conocimiento general: conviene que alguien de la ciudad la mire; si un lugar cierra, se saca de `src/places/places.ts`.
- **En la agenda:** al elegir zona o barrio aparecen hasta tres lugares de ahí ("Lugares para ir en San Telmo"), también cuando no hay actividades.
- **SEO:** `/lugares` pre-renderizada con ItemList de TouristAttraction y migas; en `llms.txt`. Accesos desde la portada (tercer cartel), De visita y el pie.
- **Bug:** títulos de Turismo BA con entidades HTML (`&#34;`). El importador las decodifica y los datos guardados se corrigieron.
- **Peso:** el JS inicial quedó en 146,3 kB de 150. La próxima función grande tiene que venir con carga diferida o con algo que se saque.

## Iteración 20: rutina en la nube, Google Analytics y blog (2026-11-30)

- **Rutina en la nube** (`trig_01N918exM2aYCrsZiMxYGNNM`, claude.ai/code/routines): martes 10:00 de Buenos Aires, sin depender de la PC. El dueño conectó GitHub e instaló la Claude GitHub App solo en `hagamos`. Hace QA sobre el build (la red de la nube bloquea hagamos.pages.dev), arregla lo roto y escribe un artículo del blog como borrador. Tiene tope de tres corridas del check y termina en el día. La tarea local de la PC quedó apagada. Prueba del 30/11: bajó el repo, instaló, corrió el check y revisó la agenda en 94 s; no publicó porque no había cambios. La primera publicación desde la nube queda por confirmar el 1/12.
- **Google Analytics 4, con permiso:** el código está listo (`src/analytics`), pero no se activa hasta cargar el ID en `GA_MEASUREMENT_ID` (`src/config/site.ts`). Con ID, aparece un aviso ("¿Nos dejás contar tus visitas?") y GA se carga solo si la persona acepta; la elección se cambia en Cómo funciona. Se manda solo la ruta (nunca la búsqueda) y van apagadas las señales de publicidad. CSP preparada. Los textos de privacidad cambian solos según haya o no medición; se corrigió la frase sobre Cloudflare Web Analytics, que nunca llegó a activarse.
- **Blog (`/blog`):** cuatro guías (gratis, con lluvia, con chicos por edad y barrios para turistas) armadas con bloques que muestran lugares y planes reales del sitio, con FAQ. Cada artículo se pre-renderiza con BlogPosting, FAQPage y migas, y figura en `llms.txt`. El código del blog se baja solo al abrirlo (no suma peso inicial). Los borradores no se pre-renderizan.
- **Google Analytics activado (2026-11-30):** ID `G-Q683RLYTVP` en `GA_MEASUREMENT_ID`. El dueño había mandado primero un contenedor de Tag Manager (`GTM-5D7ZVNKB`); se eligió GA4 directo porque es más simple, no permite inyectar código fuera del repo y funciona con el aviso de permiso. El contenedor queda sin usar.

## Iteración 21 (30/11/2026): eventos de GA, blog a escala y datos para la rutina diaria

- **Eventos de Google Analytics** (docs/ANALYTICS_EVENTOS.md): generate_plans, no_results, save_plan, share, ticket_click,
  add_to_calendar, directions_click, agenda_filter, blog_cta, install_app, contact_click. Solo con permiso y solo valores
  cerrados (nunca lo que la persona escribe). Los links se miden con atributos `data-ev` y un solo listener (+0,8 kB).
- **Blog a escala**: un archivo por artículo (src/blog/articulos/), campo `query` (la búsqueda que responde, única) y
  controles de calidad para los artículos desde el 1/12 (src/blog/quality.test.ts): 350+ palabras propias, 3 subtítulos,
  datos del sitio, un botón, 2–5 preguntas, sin títulos casi iguales. Plan: docs/PLAN_BLOG.md (3 por día).
- **Reporte diario de GA** (.github/workflows/analytics-diario.yml + scripts/ga-report.mjs → content/analytics/latest.json).
  Necesita dos secretos que carga el dueño (docs/ANALYTICS_CONECTOR.md); sin ellos no hace nada.
- **Pendiente del dueño**: secretos de GA, eventos clave y dimensiones en GA, decidir aprobación del blog y la indexación.
- JS inicial 148,2/150 kB: lo próximo que sume peso tiene que sacar otro tanto.

## Iteración 22 (30/11/2026): fotos de lugares y primeros artículos del plan del blog

- **Fotos**: los 48 lugares tienen foto de Wikimedia Commons (licencias CC0, CC BY, CC BY-SA o dominio público; nada NC/ND).
  Elegidas por Wikidata (imagen oficial del lugar) y revisadas una por una: se cambiaron 9 que no servían (otro lugar,
  una partitura, retratos de personas). 640×400 WebP (~40 kB), carga diferida, tamaño fijo (no mueve la página).
  Crédito: “Foto: Wikimedia Commons” en cada tarjeta, con link a la lista completa de autores y licencias al pie de /lugares.
  Se regeneran con `node scripts/place-photos.mjs scripts/place-photos.json`. Nunca fotos generadas por IA de lugares reales.
- /lugares pasó a cargarse aparte (como el blog): con los créditos el JS inicial superaba el límite (151,3 kB); quedó en 148,3.
- **Blog**: tres borradores del día, según docs/PLAN_BLOG.md: en pareja (evergreen), San Telmo (barrio) y verano (momento).
  Los controles de calidad ahora aplican a todo artículo que no sea de los cuatro originales.
- **Blog con publicación automática** (decisión del dueño, mismo día): los artículos que pasan los controles se publican
  solos; el dueño revisa después. Los tres de hoy quedaron publicados. Planes y lugares siguen requiriendo aprobación.

## Iteración 23 (30/11/2026): el sitio se abre a buscadores

- **Indexación prendida** (decisión del dueño: “no todos están registrados en el INPI, publicalo en Google”).
  INDEXING_ENABLED = true: robots.txt abierto (salvo /guardadas), meta robots index/follow, sitemap con 213 páginas.
  Riesgo aceptado por el dueño: el nombre no tiene búsqueda de marca hecha; si hubiera que cambiarlo, se redirige.
- **IndexNow** (Bing, Yandex y otros): clave pública en public/<clave>.txt y .github/workflows/buscadores.yml, que manda
  el sitemap después de cada publicación y una vez por día. Google no usa IndexNow: lee el sitemap y Search Console.
- **Search Console**: listo para la etiqueta de verificación (GOOGLE_SITE_VERIFICATION en src/config/site.ts); falta
  que el dueño cree la propiedad y pase el código.
- **Investigación de UX/UI** (research/09_UX_UI_IDEAS.md): 10 hallazgos con fuentes y un backlog de 14 ideas priorizadas;
  la rutina diaria toma de ahí la mejora del día cuando los datos no marcan otra cosa.
- **Conector MCP de Google Analytics**: se usará el servidor oficial de Google (analytics-mcp, solo lectura) en esta PC,
  con la misma cuenta de servicio del reporte diario. Requisitos para el dueño en docs/ANALYTICS_CONECTOR.md.

## Mejora diaria (2026-12-01)

- **Datos mirados:** `content/analytics/latest.json` todavía no existe (faltan los secretos del reporte), así que no hay datos de uso. Agenda sana: 122 actividades vigentes, última actualización 30/11. Check en verde antes de tocar nada.
- **Mejora de UX/UI (backlog #1 de research/09, "foco nunca tapado", WCAG 2.4.11):** en celular la barra de pestañas fija podía tapar el elemento enfocado con teclado y el aviso de medición también. Ahora `html` reserva `scroll-padding-bottom` por la barra de pestañas y, mientras el aviso está a la vista, más. Test en `src/styles/contrast.test.ts`. Métrica esperada: accesibilidad y rebote en celular (no se mide directo en GA). Sin peso extra de JS.
- **Control SEO del día:** títulos y descripciones únicos y de largo correcto en los artículos nuevos (los verifica quality.test.ts); los nuevos artículos se enlazan a /ideas, /agenda, /lugares y /de-visita, y entran solos a sitemap y llms.txt.
- **Artículos publicados (3):** planes con amigos sin gastar (evergreen), qué hacer en Palermo (barrio), Navidad y Año Nuevo (momento; sin afirmar horarios, remite a confirmar en fuentes oficiales). Tachados en docs/PLAN_BLOG.md.
- Títulos de los tres artículos acortados (con el sufijo del sitio no pasan de ~65 caracteres, para que Google no los corte). Pendiente: acortar los de los artículos anteriores (76–85 con sufijo).

## Iteración 24 (01/12/2026): conector de Analytics y medición sin aviso

- **Conector MCP de Google Analytics conectado** en esta PC (servidor oficial `analytics-mcp` 1.1.0, solo lectura),
  con la cuenta de servicio del proyecto `che-hagamos` y la propiedad 566379327. Probado: devuelve datos reales.
  Registrado en la configuración de usuario de Claude (`~/.claude.json`, copia previa en `.claude.json.bak-antes-analytics`).
- **Medición sin aviso** (decisión del dueño: el aviso entorpecía). GA se carga sola; se puede desactivar en Cómo funciona.
  Nunca publicidad ni señales de Google; en UE, Reino Unido y Suiza va sin cookies (modo de consentimiento de Google).
  Base: en Argentina la Ley 25.326 pide informar y permitir oponerse; no hay ley de cookies tipo europea.
  No es asesoramiento legal: conviene que un abogado lo confirme junto con el resto de los textos legales.

## Iteración 25 (01/12/2026): más fotos en el sitio

- Pedido del dueño: “no veo muchas fotos; le falta algo más”.
- **Agenda**: cada actividad tiene foto. Si la sede es conocida (Palacio Libertad, Teatro Colón, San Martín, Usina del
  Arte, CC Recoleta, Planetario, Museo Moderno, Movistar Arena y otras), la foto real de la sede: ~45% de la agenda.
  Si no, una foto ilustrativa del tipo (teatro, música, danza…), marcada “Foto ilustrativa”. En la lista solo van las
  reales (las ilustrativas repetidas cansaban: se probó y se veían tres fotos iguales seguidas); en el detalle, siempre.
  Nunca fotos de las fuentes de la agenda (derechos no claros) ni generadas por IA. src/photos/eventPhoto.ts.
- **Inicio**: los tres accesos (familia, de visita, lugares) con foto, y miniaturas en “Esta semana en la ciudad”.
- **Blog**: portada con foto en cada artículo (`cover`, obligatoria para los nuevos; la usa también el BlogPosting).
- 9 fotos nuevas de Wikimedia Commons (scripts/extra-photos.json → public/fotos, créditos al pie de /lugares).
  Se descartaron 2 tras revisarlas: Picadero (salían árboles) y una de tango con caras de chicos.
- JS inicial 149,2/150 kB: queda casi sin margen. Lo próximo que sume peso al inicio tiene que sacar otro tanto.

## Iteración 26 (01/12/2026): imagen de marca en el inicio

- Pedido del dueño: una imagen arriba del inicio que sea “de marca”, no una foto suelta.
- Concepto: **un chat de grupo**. Es el corazón de la marca (el globo con tres puntos del logo = alguien escribiendo; el
  producto termina en “mandalo al grupo”). Globos en Noche, Blanco y Sol sobre el naranja fileteado, la tipografía del logo
  (Archivo ExtraBold, trazada a vector) y fotos reales de Buenos Aires. Voz rioplatense: “Che, ¿salimos?”,
  “¿Picnic en el Rosedal?”, “¡Dale! Voy”.
- Escritorio: a la derecha del título (1120×700). Celular: franja 2:1 debajo del texto, sin bajar demasiado los botones de
  “¿Con quién salís?”. Carga con prioridad (es lo primero que se ve), ~60–80 kB. Se regenera con `node scripts/hero-image.mjs`.

## Iteración 27 (01/12/2026): dominio propio www.chehagamos.com

- El dueño compró `chehagamos.com` en Hostinger (pago en pesos) y lo delegó a Cloudflare (nameservers agustin/eleanor).
  `hagamos.com.ar` no estaba disponible: lo tiene otra empresa (“Hagamos – Creemos, por eso creamos”) desde 2024, lo que
  refuerza presentarnos siempre como “Che, hagamos”.
- Dirección canónica: **https://www.chehagamos.com** (SITE_URL). Todo lo generado (canonical, sitemap, JSON-LD, llms.txt,
  links para compartir, IndexNow) la usa.
- Redirecciones 301 con Cloudflare Pages Functions (functions/_middleware.ts): hagamos.pages.dev y chehagamos.com →
  www.chehagamos.com, con ruta y filtros. Las vistas previas (<hash>.hagamos.pages.dev) no se tocan. Plan gratis: 100.000
  pedidos por día de Functions; sobra para el tráfico actual (revisar si crece mucho).
- Pendiente del dueño: Google Search Console (propiedad “Dominio”) y Bing Webmaster Tools (importar desde Search Console).

## Iteración 28 (01/12/2026): el blog se ve

- El dueño no encontraba el blog: solo estaba linkeado en el pie de página.
- **Blog en el menú principal** (arriba en escritorio; quinta pestaña en el celular, con ícono de libro). La barra del
  celular pasó a 5 columnas (se probó: entra en una línea).
- **“Guías para salir” en el inicio**: las últimas 3 guías con su foto de portada y “Ver todas”. Se carga aparte
  (no suma el blog a la primera visita).
- Para hacer lugar, “De visita” y “Cómo funciona” se cargan aparte (casi nunca son la primera página). JS inicial:
  146,3/150 kB (antes 149,4).

## Iteración 29 (01/12/2026): blog por temas y medición por contenido

- **Datos reales mirados** (Analytics, conector propio): hasta ayer, 1 usuario (QA). Hoy, en tiempo real, 6 personas nuevas
  y 4 de 6 pidieron planes: la función principal se usa. Todavía no alcanza para decidir con datos; se prioriza medir bien.
- **Temas del blog**: 8 temas cerrados (Gratis, En pareja, Con amigos, Con chicos, Si estás de visita, Barrio por barrio,
  Fechas y temporada, Bajo techo), de 1 a 3 por guía (obligatorio, con test).
- **UX del blog**: filtros por tema con cantidad (links reales a /blog/tema/<tema>, una página por tema pre-renderizada con
  CollectionPage para buscadores), índice “En esta guía” con saltos a cada subtítulo, temas en cada guía, minutos de
  lectura y “Seguí leyendo” con las guías que comparten más temas (más links internos = mejor SEO y más páginas por visita).
- **Eventos por contenido** (costo cero, sin dimensiones personalizadas): blog_read_50, blog_read_100, toc_click,
  blog_related, blog_filter. El reporte diario los cruza con los temas del repo (blogPosts, blogTags, topicPages).
- **Falta para que la rutina vea los datos**: los secretos GA_PROPERTY_ID y GA_SA_KEY en GitHub (docs/ANALYTICS_CONECTOR.md).

## Iteración 30 (02/12/2026): Search Console en el reporte diario

- El dueño habilitó la API de Search Console y le dio permiso Restringido a la cuenta de lectura. Probado: responde
  (vacío todavía: la propiedad se verificó el 01/12 y los datos llegan con 2–3 días de demora).
- El reporte diario suma `searchConsole` (búsquedas, páginas, `nearTop`, `lowCtr`). Si falla, avisa y el resto sigue.
  La rutina diaria lo usa para títulos y descripciones (CTR bajo) y para reforzar búsquedas cerca de la primera página.

## Iteración 31 (02/12/2026): datos abiertos para agentes e IA

- `/api/index.json`, `/api/agenda.json`, `/api/lugares.json`, `/api/planes.json` y `/api/guias.json`: los datos del sitio
  en JSON, generados en cada publicación (src/seo/openData.ts), con link absoluto en cada ítem, fuente y licencia en la
  agenda y una nota de uso (confirmar horarios y precios, citar el link). Anunciados en llms.txt; CORS abierto.
- Costo cero (archivos estáticos). Primer paso del “endpoint para LLM”: el segundo, si el dueño lo pide, es un servidor
  MCP de solo lectura en /mcp sobre estos mismos datos (Cloudflare Functions, plan gratis).

## Iteración 32 (02/12/2026): estándar best-in-class y sitio, no app

- Directivas del dueño: (1) todo contenido se piensa primero para SEO, GEO y AEO; (2) somos la guía de entretenimiento
  número 1 del mundo para Buenos Aires: contenido best-in-class = calidad, bien organizado, fácil de leer para personas y
  para IA, con UX/UI centrada en quien visita; (3) somos un sitio web, no una app: no mentir.
- Escrito en CLAUDE.md, docs/PLAN_BLOG.md (“Estándar best-in-class”), la memoria y la rutina diaria.
- Controles automáticos nuevos para lo publicado o actualizado desde el 02/12: respuesta directa de 25–70 palabras
  primero, 600+ palabras propias, 4+ subtítulos, 2+ bloques con datos del sitio, 3–5 preguntas, título ≤ 65 caracteres,
  descripción ≥ 120, sin muletillas de IA.
- Bloque nuevo `table` (tablas comparativas: lo que más citan las IA; se desliza en el celular).
- La respuesta directa ahora va antes del índice “En esta guía”.
- Guía modelo: “Barrios de Buenos Aires” reescrita al estándar (tabla de zonas, subtítulos en forma de pregunta,
  consejos locales, 4 preguntas frecuentes, dos botones).
- Textos: “Instalar la app” → “Agregar a la pantalla de inicio”, y todo “la app” visible → “el sitio”.

## Iteración 33 (02/12/2026): una página por lugar y por barrio

- 48 páginas de lugar (/lugares/<id>): qué es y qué hacer (contenido propio en src/places/details.ts, sin horarios ni
  precios), consejo local, foto con descripción, cómo llegar, qué hay en la agenda del barrio en los próximos 30 días,
  lugares cerca, guías que lo mencionan y preguntas frecuentes armadas con los datos (TouristAttraction + FAQPage).
- 9 páginas de barrio (/barrios/<slug>) para los barrios con 2+ lugares: introducción propia, lugares, agenda, guías y
  preguntas (CollectionPage + FAQPage). Enlazadas desde /lugares (“Barrio por barrio”) y desde cada lugar.
- Las tarjetas de lugar enlazan a su página. Fotos con descripción (alt) en lugares, sedes y portadas: Google Imágenes
  y lectores de pantalla. Migas de pan visibles en lugares, barrios, guías y temas del blog.
- Sitio: 278 páginas pre-renderizadas (antes 221). JS inicial 146,6/150 kB (todo esto se carga aparte).
- **Buscador general** (/buscar, lupa en el encabezado): lugares, guías, planes y agenda de 90 días; sin acentos ni
  mayúsculas; la búsqueda queda en la dirección para compartirla. Se mide `site_search` / `no_results` (nunca el texto).
  No se indexa (noindex): los resultados ya tienen sus páginas.
- **Páginas de confianza** (/quienes-somos, /privacidad, /terminos), enlazadas en el pie. Requisito de AdSense y señal
  de confianza para Google (quién está detrás, de dónde salen los datos, independencia editorial). Privacidad describe
  exactamente lo que hace el sitio (GA4 sin señales ni publicidad, sin cookies en UE, almacenamiento local, Cloudflare,
  Ley 25.326 y AAIP). **Pendiente: revisión de un abogado antes de pedir AdSense**; al activar publicidad hay que
  actualizar la política (lo dice el propio texto).
- **Primer paso en inglés**: /en (“Things to do in Buenos Aires”), con respuesta directa, tabla de barrios, 12
  imprescindibles con foto y link a su página, agenda, consejos locales y preguntas (Article + FAQPage, `<html lang="en">`).
  hreflang con /de-visita (es-AR, en, x-default); link “In English” en el pie y en De visita; en llms.txt. El resto del
  sitio sigue en español (se dice en la página, sin prometer más). Próximo paso posible: guías clave en inglés.
- Backlog de UX (research/09): sigue la rutina diaria, una mejora por día.

## Iteración 34 (02/12/2026): selector de idioma y diagnóstico de cobertura

- Selector ES / EN arriba a la derecha (texto, no banderas: una bandera es un país, no un idioma; es lo que hace Apple).
  Desde cualquier página lleva a /en; en /en vuelve a ES.
- Diagnóstico de cobertura de la agenda (02/12): 125 actividades de 3 fuentes (Turismo BA 77, Palacio Libertad 39,
  Complejo Teatral 9), en 18 de los 48 barrios; 54 % en San Nicolás; 4 de gastronomía, 2 de cine, 0 de noche.
  No alcanza para “que nadie se pierda nada”: plan de fuentes y de noche/gastronomía propuesto al dueño.

## Iteración 35 (02/12/2026): más fuentes, noche y gastronomía

- Relevamiento de 22 fuentes (docs/FUENTES.md): casi ninguna privada publica datos estructurados y varias prohíben o
  bloquean el acceso automático (Eventbrite, Meetup, RA, Bandsintown, Passline). Alternativa Teatral bloquea a quien
  recorre su sitio. Decisión: no forzar el acceso (frágil y abusivo); tres canales: fuentes abiertas, **agenda
  investigada y verificada** (content/curated-events.json, sale sola a los 14 días sin re-verificar) y **lugares
  verificados** (fuente + fecha, re-verificación cada 45 días). Acuerdos de datos a pedir: lista en docs/FUENTES.md.
- 12 lugares nuevos de comer, beber y salir, verificados el 02/12 con fuentes oficiales o de referencia (lista oficial de
  Bares Notables de Turismo BA, Guía Michelin, World’s 50 Best, Gobierno de la Ciudad): Las Violetas, Café de los
  Angelitos, La Biela, Bar El Federal, 36 Billares, Florería Atlántico, Don Julio, El Preferido de Palermo, La Catedral
  Club, Salón Canning, La Viruta y Niceto Club. Cada uno con su página, texto propio y “Verificado el … con esta fuente”.
  Sin foto todavía (falta foto con licencia libre): la tarjeta se muestra sin foto.
- Rendimiento: la lista de lugares ya no se baja en la primera visita (helpers en places/paths.ts; “Lugares para ir en…”
  de la agenda se carga aparte). JS inicial 144,0/150 kB (antes 148,4): la guía puede crecer sin frenar el inicio.
- Rendimiento (11/12/2026): el JS inicial había llegado a 150,0/150 kB y el próximo cambio frenaba `check`. El catálogo base
  de ideas (`content/catalog.ts` + validador `domain/schema.ts`, ~19 kB comprimidos) ahora viaja aparte, igual que las ideas de
  casa: `catalogExtra.ts` lo baja en paralelo antes de montar (`main.tsx`), así el primer render y la hidratación coinciden con el
  HTML pre-renderizado. `AppState` ya no importa el catálogo; el pre-render y los tests lo fijan con `setCatalogBase`.
  JS inicial 134,5/150 kB (antes 150,0). HTML pre-renderizado igual salvo el orden de los `modulepreload`.

## Iteración 36 (02/12/2026): experiencias, fotos sin repetir y meta 10x

- Pedidos del dueño: 10x más opciones, recomendaciones innovadoras (karting, paintball…) y **ninguna foto repetida**,
  cada sugerencia con una foto relacionada.
- **15 experiencias verificadas** (fuente + fecha; kinds 'Experiencia' y 'Parque temático', volátiles): Kartódromo de
  Villa Riachuelo, Laser Games, Paintball La Colina, Eureka, Escape Games, Club del Escape, Altitude Trampoline Park,
  Re-Saltar, Paloko (bowling), Thelonious, Borges 1975, kayak en el Delta, Temaikèn, Tecnópolis y Ecoparque. Cada una con
  página, texto propio, consejo y foto única (de la actividad, marcada “Foto ilustrativa”, si no hay foto libre del lugar).
  Se descartó un club de stand-up: sin foto adecuada ni fuente reciente (ante la duda, no se publica).
- **Banco de fotos** (scripts/photo-pool.mjs + photo-pool.json): bancos por sala (Palacio Libertad, Colón, San Martín…),
  por tipo de actividad, por guía del blog, accesos del inicio e imagen principal. 220 bajadas, revisadas una por una en
  hojas de contacto: se sacaron ~100 (retratos de famosos y de políticos, carteles en otros idiomas, marcas de otras
  empresas, fotos casi iguales, temas equivocados como una partitura o neumáticos para “lluvia”). Cada foto se usa una
  sola vez; si un banco se queda sin fotos, la actividad va sin foto antes que repetir. Test: ninguna imagen ni archivo
  de Commons se repite en todo el sitio (lugares, agenda, blog, inicio, imagen principal).
- Agenda: 120/125 actividades con foto propia (faltan algunas “Para chicos”: el banco tiene 4 buenas; la rutina suma más).
- Meta 10x (líneas de base 02/12): ~125 actividades → 1.250; 75 lugares y experiencias → 750. La rutina diaria sube sus
  cupos (ver prompt) y mantiene el banco de fotos con revisión visual.

## Mejora diaria (03/12/2026)

- **Lugares nuevos: 13** (12 Bares Notables sumados por la Ciudad en agosto de 2026, fuente oficial buenosaires.gob.ar, y Parque de la Costa, sitio oficial). Barrios: Colegiales, San Telmo, Caballito (2), Recoleta, Almagro, Núñez (primero del sitio), La Boca (2), San Nicolás (2), Palermo, Tigre. Total ahora ~88 lugares y experiencias (meta 10x: 750).
- Fotos: 1 nueva (Parque de la Costa, Commons CC BY-SA, mirada). Los 12 bares van sin foto (no hay foto libre del local; antes que repetir o inventar). Se descartó Avista Cerro: resultó ser de Córdoba, no de Buenos Aires.
- Los textos de los bares se limitan a lo que dice la fuente oficial (reconocimiento, dirección); sin horarios ni precios.
- Prioridades del analista: la única pendiente es del guardián (títulos). No hay tareas para la rutina.
- Mejora de UX y artículos del blog: no entraron hoy (la sesión se usó en cobertura de lugares). Pendiente para mañana.

## Mejora diaria (04/12/2026)

- **Lugares nuevos: 7** (fuente oficial turismo.buenosaires.gob.ar, verificados hoy): Bar Sur, El Viejo Almacén y La Ventana (San Telmo), El Querandí (Monserrat), Madero Tango (Puerto Madero), Confitería La Ideal (San Nicolás) y Museo de los Niños Abasto (Balvanera). Total 213 lugares y experiencias (meta 10x: 750). Quedó por debajo del cupo de 10–15: Mundo Marino, paintball y otros no se publicaron porque no se pudo confirmar fuente reciente (ante la duda, no se publica). Gala Tango se descartó: su ficha repite la dirección de La Ventana.
- Fotos: 3 nuevas de Commons con licencia libre, miradas una por una (Bar Sur, El Viejo Almacén —foto histórica—, La Ideal). La de El Querandí se sacó (letrero cortado). Madero Tango, La Ventana, El Querandí y el Museo Abasto van sin foto.
- Coordenadas de 4 lugares puestas a mano (Nominatim no los encontró); revisar en el mapa.
- **UX**: agenda vacía con salida (backlog #2): si el día o el finde elegido no tiene nada, ofrece "El próximo día con actividades es…" respetando los filtros. Con test.
- **Analista**: tarea 3 hecha (/arma-tu-salida: título, descripción y FAQ "¿Qué hacemos hoy?"). Quedan pendientes 1, 4, 5, 6 y 10; la 4 y la 5 (Navidad/Año Nuevo) esperan fuente oficial: hoy no hay programa de la Ciudad publicado.
- **Blog**: guía en inglés de tango mejorada (updated 04/12): sección de cenas show con los 5 lugares nuevos, tabla, FAQ y fuentes. Sin artículos nuevos (nada verificable sin inventar).
- Agenda y events.json: no se tocaron (curador).

## Mejora diaria (05/12/2026)

- **Revisión rotativa (lote de 10, todos lugares):** Barrancas de Belgrano, Barrio Chino, Bellas Artes, Café Tortoni, Caminito, Cementerio de la Chacarita, Cementerio de la Recoleta, Centro Cultural Recoleta, Colonia y Feria de Mataderos. Textos revisados (sin horarios ni precios), todos siguen vigentes; `verified` = 05/12. Hallazgos: Tortoni figura en Av. de Mayo 825 en la Ciudad (nuestro texto no pone número); la ficha oficial de Bebop Club está desactualizada (Moreno 364) y nuestra dirección Uriarte 1658 es la correcta según el club; Bellas Artes tiene obras en salas en 2026. Bitácora en content/learnings-log.md.
- **Lugares nuevos: 10** (fuente: fichas de turismo.buenosaires.gob.ar abiertas hoy): Bar de Rodney (Chacarita), Sky Bar Pulitzer (Retiro), Café San Bernardo y Mercat Villa Crespo y Centro Cultural Matienzo (Villa Crespo), Salón Pueyrredón y Mercado Soho (Palermo), El Tropezón (Balvanera), Bar El Colonial (Monserrat) y Mercado San Nicolás. Total 225 (meta 10x: 750; 30 % del camino). Quedó por debajo del cupo de 10–15 experiencias innovadoras: no hubo fuente reciente para karting, paintball ni otras nuevas (ante la duda, no se publica). Sin fotos (placa de marca): ninguna libre del local; hoy no se sumaron fotos. 4 coordenadas puestas a mano, aproximadas.
- **Prioridades del analista:** #1 hecha (FAQ de feriado cercano en /agenda/este-finde, con test). Siguen #4 y #5 (Navidad y Año Nuevo: sin programa oficial publicado), #6 y #10.
- **Mejora de UX:** el aviso de feriado cercano es la mejora del día (no había propuesta aprobada pendiente: #1, #2 y #3 están hechas).
- **Blog:** sin artículos nuevos hoy (la guía de Navidad espera fuente oficial; ante la duda, no se publica).
- **Propuestas nuevas:** #4 "Mi barrio" (UX), #5 Portada de experiencias (SEO/GEO), #6 Mandar "Mi finde" por WhatsApp (marketing).
- 👤 Para el dueño: elegir propuesta (Aprobado el #N).
- Check completo en verde (773 tests, seguridad).

## Mejora diaria (06/12/2026)

- **Revisión rotativa (lote de 10, lugares):** verificados y con fecha de hoy MALBA, Konex, Jardín Japonés, Mercado de Pulgas y Manzana de las Luces. En la Manzana la ficha oficial dice que los túneles están cerrados por restauración: se sacó esa promesa del texto. Quedaron sin fecha nueva (no se pudo confirmar en fuente): Feria de San Telmo, Floralis, Jardín Botánico, Catedral y Museo de La Plata. Esquina Homero Manzi sigue abierta pero con riesgo de cierre por un juicio laboral; se revisa en la próxima vuelta. Bitácora en content/learnings-log.md.
- **Lugares y experiencias nuevos: 0.** Karting, escape rooms y paintball solo aparecen en notas de terceros, sin sitio oficial confirmable: ante la duda, no se publica. Fotos nuevas: 0. Total 269 entradas (meta 750).
- **Arreglo:** el check fallaba por "drag" y "queens" (agenda del curador); se sumaron al diccionario.
- **Analista:** #4 y #5 (Navidad y Año Nuevo) siguen sin programa oficial de la Ciudad publicado; no se tocó la guía.
- **UX y blog:** sin mejora ni artículos hoy (no había propuesta aprobada; el tiempo se fue en verificar).
- **Propuestas nuevas:** #7 "Si llueve" (UX), #8 guía de piletas al podio (SEO/GEO), #9 tarjeta "Plan de hoy" para compartir (marketing).
- 👤 Para el dueño: elegir propuesta (Aprobado el #N).

## Portada: tarjetas de "Esta semana" parejas y límite de CSS (06/12/2026)

- El dueño marcó que las tarjetas de "Esta semana en la ciudad" salían desparejas. Ahora todas las de una fila tienen la misma altura y las que no tienen foto muestran una mini placa de marca en vez de un hueco.
- El CSS ya estaba en 10.239 de 10.240 bytes (gzip), así que cualquier arreglo lo pasaba. El límite sube de 10 a 11 kB (`scripts/check-size.mjs`). Es reversible y el CSS se sigue cargando en un solo archivo chico.

## Redes nivel editorial: 6 formatos, voz adulta, 45 días sin repetir visuales y LEARNINGS (06/12/2026)

Pedido del dueño: "nivel editorial adulto, curado, porteño y 100 % autónomo".
- **Voz:** `.agents/brand-profile.md` reescrito (editor porteño de 35, 25–45 que viven acá, por qué ir y qué evitar,
  sin "!", sin emojis infantiles, lista negra). Lo controla `scripts/social/voz-editorial.mjs` dentro de `validate.mjs`.
- **6 formatos rotativos** (`formatoEditorial`): anti-plan, micro-itinerario, duelo, zoom, mapa-barrio (carrusel) y
  clima. Reemplazan a F01–F20. Rotación: avanza 2 lugares por día, así nunca se repite el turno anterior (ni 22:00 →
  08:00) ni el mismo turno de ayer, con 8, 6 o 4 por día (probado 90 días en `src/social/editorial.test.ts`).
- **Visuales:** ningún visual en 45 días (`content/social/datos/visual_history.json`, lo registra `publish.mjs`). Sin
  foto libre → capa gráfica propia (tarjeta editorial + mini-mapa esquemático con coordenadas de OSM; en placas,
  `grafico: true`). B-roll atmosférico por categoría y fuera los planos de gente posando (`atmosfera.mjs`).
- **Voz en off:** edge-tts +13 % con marcas por palabra → subtítulos activos en Remotion. El candado
  `ESTILO_NUEVO_APROBADO` sigue en `false` (decisión del dueño del 04/12): se levanta cuando apruebe el video de prueba.
- **Precios:** el micro-itinerario lleva "gasto estimado" como nivel (gratis/bajo/medio/alto), sin montos: la regla
  de precios sigue hasta que el dueño la cambie.
- **Obligatorio desde el 08/12/2026** (`EDITORIAL_DESDE`), para no frenar lo que ya estaba en cola para el 07/12.
- Skills archivadas por contradecir el sistema: `frontend-design` (duplicada del plugin), `scheduling-and-queue` y
  `platform-specs-and-validation` (WoopSocial) → `docs/archivo/skills-viejas/`.

## Curaduría en 4 capas y escapadas validadas con OSRM (06/12/2026)

Pedido del dueño: más profundidad en la investigación de planes y escapadas a 4 horas o menos.
- Fuentes semilla en `content/fuentes-curaduria.json` (51, cada una probada el 06/12 con su estado).
- Protocolo obligatorio en `docs/PROTOCOLO_CURADURIA.md`, referenciado por `curador-agenda` y `curador-escapadas`:
  4 capas (semillas → barrios rotativos → nicho → escapadas), cuota 40/40/20, filtro anti-alucinación de 4 datos y
  deduplicación contra agenda, lugares y escapadas.
- `scripts/escapada-ruta.mjs` (Nominatim + OSRM): más de 240 min → descartada; menos de 120 → "día"; 120 a 240 → "finde".
  Tandil (264 min) y Mar de Ajó (257) quedan afuera aunque el pedido los nombraba.
- El costo **no es requisito** del filtro (dueño, 06/12: "no me interesan los costos"): un plan sin costo publicado entra
  igual. Fichas y redes siguen sin precio; GRATIS cuando la fuente lo dice.
- Aprendizaje: que una URL "oficial" responda 200 no alcanza. `elculturalsanmartin.org`, `gualeguaychuturismo.com` y
  `usinadelarte.org` hoy son spam o dominios estacionados.
## Redes: motor de formatos evolutivo 70/20/10 (06/12/2026, noche)
- Pedido del dueño: "reemplazar la rotación rígida de 6 formatos por un Motor Editorial Evolutivo" que investigue,
  cree, testee, mida y adopte o descarte formatos solo.
- Registro vivo `content/social/formatos_activos.json`. Arranque: ALWAYS_ON duelo (proxy versus, índice 3), mapa-barrio
  (proxy placas, índice 2) y micro-itinerario (pedido explícito, sin datos en contra); TESTING anti-plan, zoom y clima
  (sus equivalentes viejos dieron índice 0).
- Selector reproducible por fecha (misma fecha = misma grilla). La exploración cuenta las piezas ya en cola para no
  pasarse de 3 pruebas. Se mantiene "nunca el mismo formato en dos turnos seguidos"; se eliminan "todos por día" y
  "no el mismo turno de ayer".
- Graduación: score ≥ promedio × 1,15 y mayor que 0. La búsqueda web de formatos nuevos la hace la rutina de Claude
  (Actions no tiene WebSearch); el script deja el pedido y valida el formato nuevo (plantilla existente, voz, id único).
- Transición: obligatorio desde la tanda del 08/12 (`EVOLUTIVO_DESDE`); no se tocó ni regeneró la cola existente.
## Redes: voz respirada, gancho con tensión y regla anti-turista (06/12/2026, noche)
- Pedido del dueño después de ver el video de prueba "San Telmo de 5 a 9": voz menos apurada, gancho que no sea un
  título, nada de postales, música con flow, cierre con la web y tres bugs visuales.
- Voz: edge-tts a +5 % (antes +13 %), un bloque por parte (gancho y una oración por parada) en `voz.bloques`, silencios
  reales de 0,6 s tras el gancho, 0,5 s entre paradas y 0,55 s antes del cierre. El cierre "Para innovar en tus planes,
  chehagamos punto com." lo agrega el robot (no se escribe a mano). Texto de 40 a 66 palabras con el cierre (18–24 s).
- Las escenas cambian cuando termina la pausa de la voz anterior (`tramos` en `remotion/src/marca.ts`) y la placa
  final entra con el cierre.
- Música: pistas propias con groove de `banco-musical/` según la vibra del plan (`musica-propia.mjs`). Mezcla medida en
  LUFS: sola ≈ 1 dB debajo de la voz, en las pausas −5 dB y mientras habla −10 dB (ducking suave de 150/250 ms).
  "-14 dB respecto a la voz" se tomó como techo del ducking: a −14 constante la música desaparece en el celular.
- Anti-turista (`anti-turista.mjs`, en `validate.mjs`): Caminito, Obelisco, Mafalda, Puerto Madero clásico, Casa
  Rosada, Recoleta, Tortoni, Ateneo, Floralis, Bombonera, Feria de San Telmo, Colón y Barolo frenan la pieza salvo
  `"postalEvento"`. El gancho (≤12 palabras) no puede ser descriptivo y tiene que tener tensión (`ganchoProblems`).
- Toda parada de video con foto: la foto real del lugar (Commons, no ilustrativa, `"id": "<lugar>"`) o Pexels; sin
  foto, la pieza no sale. Títulos de tarjeta en 1 o 2 renglones sin cortar palabras; karaoke con espacios reales.
- `ESTILO_NUEVO_APROBADO` sigue en `false` hasta que el dueño apruebe la referencia v2.
## Redes: brand book, gancho motivador, verdad por lugar, prosodia SSML y música en composé (06/12/2026, noche)
- Pedido del dueño después de ver la v2 (Saavedra): tono "un amigo que te tira la posta" igual que la web, gancho que
  motive (no folleto), voz que no lea la placa, cero alucinaciones ("el Parque Saavedra no tiene lago"), prosodia con
  SSML, voz femenina como A/B y música que respire con la voz.
- El "lago" salió de nuestra propia ficha (`details.ts`, sin fuente). Se corrigió con la página oficial de la Comuna 12
  (patio de juegos con calesita) y desde el 08/12 un atributo solo se dice si está en la ficha y la ficha tiene
  `source` o `verified` (`guion-verificado.mjs`, en `validate.mjs`).
- Gancho: 8 a 14 palabras (el dueño pidió 8 a 11, pero sus tres ejemplos tienen 13 y 14); cada oración de la voz, 12
  como máximo; una exclamación suave por pieza en la voz (en pantalla siguen prohibidas).
- SSML: el servicio gratis de edge-tts no acepta SSML propio (escapa el texto; solo ritmo, tono y volumen). Se guarda el
  SSML del guion (`<base>.ssml`) y se sintetiza frase por frase con su prosodia; `<emphasis>` se aproxima con +2 Hz y
  +8 % de volumen en la frase. Si algún día hay un TTS que acepte SSML, se le pasa el archivo tal cual.
- Música: arranque −6 dB respecto de la voz (2,5 s), −15 dB mientras habla, −5 dB en pausas, −8 dB con el cierre y un
  golpe seco al entrar la placa final.
- Marca: el video usaba amarillo como acento y texto claro sobre naranja; ahora todo sale de los tokens de la web
  (naranja acento único con texto negro, papel #F6F5F2, Archivo 800, 180 ms). `marca-check.mjs` da el checklist.
## Redes: plantilla de video aprobada (06/12/2026, noche)
- El dueño aprobó la v3 ("quedó excelente") con cuatro ajustes, aplicados en la referencia final
  (`reports/redes-editorial-prueba/test-reel-final.mp4`): Elena como voz principal (Tomás 20 % por sorteo fijo para
  A/B), gancho que arranca con "¿"/"¡" y sale de un tirón (+9 %, +6 Hz, +10 % de volumen, 500 ms hasta la parada 1),
  acento y whoosh con la música entrando de golpe en el cuadro 0, y portada solo con la etiqueta barrio · momento.
- `ESTILO_NUEVO_APROBADO = true`: la voz sale en la cola desde la tanda del 08/12 (ninguna pieza ya armada trae voz).
## Redes: voz evolutiva y cierre rotativo (06/12/2026, noche)
- El dueño: "ese es el estándar que estoy buscando… no quiero que [el cierre] sea siempre el mismo… que vayas
  aprendiendo lo que funciona e iterándolo, humanizando mucho más la voz". El video aprobado es el estándar de todos
  los formatos (lista, ruta, versus/duelo, foco).
- Registro vivo `content/social/voz_registro.json` (mismo ciclo que los formatos): cierres y perfiles de voz
  ALWAYS_ON / TESTING / ARCHIVED. Arranca con el cierre aprobado ("innovar") fijo y 4 en prueba; perfiles "aprobada"
  (fijo), "charla" y "entusiasta". Elección por pieza reproducible: cierre 60 % explotación / 40 % prueba sin repetir
  el del turno anterior; perfil 70/30. Lunes: +15 % sobre el promedio con 3 pruebas gradúa, −30 % con 5 archiva.
- Humanizar sin SSML propio (edge-tts gratis no lo acepta): prosodia por perfil + micro-variación frase a frase de
  ritmo (±1–3 %), tono (±1–2 Hz, el gancho no) y pausas (±40–80 ms dentro de 0,45–0,65 s / 0,28–0,42 s). Lo demás
  sale del guion: muletillas porteñas ("mirá", "ojo"), oraciones de largo alternado y una pregunta retórica.
## Redes: Motor de Contexto Calendario y Realidad Porteña (06/12/2026, noche)
- Disparador: el domingo 6/12 a las 20:30 salió "5 bares para el after office del lunes" cuando el lunes 7 era día no
  laborable (puente) y el martes 8 feriado (finde XL de 4 días). Pedido del dueño: chequeo obligatorio de calendario
  argentino y clima antes de elegir o escribir cualquier pieza, en las cinco redes.
- Calendario local `content/feriados-ar.json` (Ley 27.399). Los días no laborables con fines turísticos cuentan como
  libres para redes (el sector privado decide, pero el público vive un finde largo). 2027: inamovibles confirmados;
  los trasladables, calculados con la regla de la ley y marcados `confirmado: false` hasta el decreto.
- After office: solo lunes a viernes hábiles y si ni ese día ni el siguiente son feriado (literal del dueño; por eso la
  víspera de un feriado tampoco lleva after office).
- Feriado: si no está confirmado que un lugar abre, se descarta. Pasan sin fuente solo los parques, paseos y miradores
  públicos y gratis (un parque con entrada y días fijos, como el Ecoparque, necesita fuente). El sitio no guarda
  horarios (regla de la casa), así que la confirmación va por pieza: `"abreFeriado": "<url>"`.
- El "gate" pedido es `scripts/social/validate.mjs` (el de redes; `scripts/security/gate.mjs` es el de seguridad).
  Bloquea al validar y al publicar (`publish.mjs`); "regenerar" lo hace la rutina de redes reescribiendo con el ángulo
  del turno, porque el sitio y los robots no usan IA. Rige desde el 07/12 para no romper la cola ya publicada.
- `seleccionar.mjs` no existía: la selección estaba repartida entre radar, grilla y `anti-turista --lugares`. Ahora es
  el paso que inyecta el contexto (y su `"contexto"` es obligatorio en la pieza desde el 08/12).

## Redes: baja del after office del 06/12 y reemplazo (06/12/2026, noche)
- Dueño: "Sí, borralo y cambialo por otro contenido. Cambiá el día en el contenido para publicarlo el miércoles" y
  "Ahora armá algo para reemplazar la pieza".
- Bajas por API con una cola genérica (`content/social/borrar.json`, IG + FB + Threads) en lugar de sumar una lista por
  red; reintento acotado (3 turnos) para que un permiso faltante no deje todos los turnos en rojo. TikTok no tiene
  borrado por API: queda del lado del dueño.
- El after office no se re-publicó tal cual: los 5 bares no tienen foto libre y desde el 08/12 rige el estándar
  editorial, así que pasó al miércoles 9/12 18:30 como mapa táctico con capa gráfica (mismos bares, mismos datos).
- Reemplazo de esa noche: pieza fuera de grilla `2026-12-06-9` (finde XL; hoy Las Cuartetas, lunes Parque Chas y Barrio
  Rawson, paseos públicos que no dependen de que algo abra en el no laborable). Sale con el turno de las 22:00.

## Mejora diaria (07/12/2026)
- **Revisión rotativa (lote 1, 10 lugares, `verified` = 07/12):** Feria de San Telmo, Floralis, Esquina Homero Manzi, Jardín Botánico, La Plata, Mercado del Progreso, Mercado de San Telmo, Casa Gardel, Museo de Ciencias Naturales y Museo Larreta, todos con `source` oficial (turismo.buenosaires.gob.ar o la nota citada). Cambios: Mercado del Progreso "inaugurado en 1889"; Floralis aclara que el mecanismo estuvo apagado 2010 a 2015; Homero Manzi con aviso de confirmar apertura (nota de mayo 2026 sobre riesgo de cierre, sin confirmación); Ciencias Naturales sin la afirmación de la "sala de dinosaurios" (no verificada). Quedan 22 ítems sin revisar; mañana sigue el lote.
- **Sumados 8 lugares** (Time Out 25/08/2025 y 18/03/2026, Canal 26 08/08/2026): Harrison, La Uat, Frank's, Victoria Brown y The Hole (Palermo), Al Fondo Bar (Núñez), La Caña Vermutería (Villa del Parque) y Los Bohemios (Villa Crespo). Lugares: 267 → 275 (10x: 275 de 750). Sin foto propia (placa de marca, `photo: false`): falta el pase de fotos libres. **No llegué a los 10 a 15 diarios**: paintball y otras experiencias no tienen fuente reciente confirmable; quedan como candidatos.
- **No se hizo hoy:** artículos del blog (prioridades #4 y #5 de Navidad/Año Nuevo siguen pendientes), mejora de UX y fotos; no hay propuestas "Aprobado". Es el hueco de mañana.
- **Propuestas nuevas (arriba en `context/product-roadmap-log.md`):** #10 Foto de referencia en las 164 actividades sin foto · #11 Ficha en inglés del Teatro Colón: FAQ y enlaces · #12 Aterrizaje "Lo que viste en el video".
- 👤 Para el dueño: elegir propuesta (Aprobado el #N).

## Mejora diaria (10/12/2026)
- **Revisión rotativa (lote de 10, 10/12):** Delta de Tigre y Usina del Arte (`verified` = 10/12; Usina confirmada en la ficha oficial de turismo.buenosaires.gob.ar: dirección, sala sinfónica y programación gratuita; Tigre sin cambios, no hay horario oficial 2026 de trenes ni lanchas, por eso el texto sigue diciendo "confirmá en el lugar") ; los 8 planes caseros del lote (`carta-002`, `003`, `006` a `011`) NO se marcaron: tocar sus `updatedAt` cambia el trozo `catalog` y mueve los hashes de ~10 trozos, y el JS inicial (150,0 de 150 kB, sin margen desde antes de hoy) pasaba el tope. Siguen primeros del lote de mañana. 👤 Para el dueño: el JS inicial no tiene margen; hay que decidir si se sube el tope o se mueve algo a carga diferida.
- **Aprobadas construidas (dos en el día; #16 y #17 eran las más viejas):** #16 filtro "Bajo techo" en Lugares (`?tipo=techo`) con aviso si el pronóstico de hoy es de lluvia (hoy 100 %); el mapa lo ignora. #17 guía `bib-gourmand-buenos-aires` (11 fichas con Bib Gourmand 2026, tabla por barrio, 3 preguntas; fuente Cronista y Michelin; foto de portada propia de Commons mirada, banco `blog-bib-gourmand-buenos-aires`, imagen para compartir). #18 queda para mañana.
- **Lugares:** +6 del curador gastronómico, todos en la zona Oeste (Olivera y Yiyo en Parque Avellaneda, Puchero en Villa Luro, Sandro en Versalles, Gran Pizzería José en Villa Devoto, El Cedrón en Mataderos; 2 fuentes abiertas hoy cada uno; sin foto propia, `photo: false`, les toca una de referencia). 309 → 315 de 750 (10x). Texto de Parque Avellaneda en `BARRIO_INTROS`. No llegué a los 10 a 15: una sola fuente en El Nuevo Castells, El Parrillón de Versalles, Acacia Negra, La Barra del Parque y De Flores Café; sin experiencias nuevas.
- **Pendiente:** revisar #16 en celular (390×844) y modo oscuro con `npm run qa:visual`; no corrió en la nube.
- **Propuestas nuevas:** #19 Búsqueda sin resultado con sugerencias · #20 Guía Bib Gourmand en inglés · #21 Cada video de redes cierra con un destino propio y medible. 👤 Para el dueño: elegir propuesta (Aprobado el #N).

## Mejora diaria (11/12/2026)
- **Revisión rotativa (lote de 10 planes del hogar, `updatedAt` = 11/12):** `carta-002`, `003`, `006`, `007`, `008`, `009`, `010`, `011`, `012`, `013`. Pasos claros, sin precios ni horarios; en `carta-012` "una aplicación de dibujo" pasó a "un programa de dibujo". Lote de mañana ya generado.
- **Lugares: +9** (curador gastronómico, 2 fuentes abiertas hoy cada uno): Pin Pun y La Capitana (Almagro), Café de la U (Villa Urquiza), Malasangre (Belgrano), Bar Don Juan y A Raja Cincha (Villa Santa Rita; intro de barrio sumada), Bar Alemán (Villa Devoto), Anasagasti (Palermo), Sifón Sodería (Chacarita). Total 326. Sin foto propia: salen con foto de referencia. **Por debajo de la meta de 10 a 15**: no hubo segunda fuente para experiencias (karting, escalada, rage room); candidatos para mañana: Vecindá, Argot, karting techado y escalada con nota de 2026. Avance 10x: ~326 de 750 lugares y experiencias.
- **Fotos:** +1 (portada de la guía en inglés, Plaza de Mayo, mirada).
- **Prioridades del analista:** #5 hecha: guía `christmas-and-new-years-in-buenos-aires` (en inglés, con `alternate`). Pendiente: findes de enero.
- **Propuesta aprobada construida:** #18 botón "Mandar al grupo" en `/agenda/este-finde` (`mensajeFinde.ts`, UTM `finde`). Falta revisarlo en celular (390×844) y modo oscuro con `npm run qa:visual` (no corre en la nube).
- **Propuesta aprobada construida (#20, 11/12/2026):** guía en inglés `michelin-bib-gourmand-restaurants-in-buenos-aires` con `alternate` recíproco con `bib-gourmand-buenos-aires` (igual que Navidad), nota por restaurante, fecha de verificación visible y fuentes. Verificado hoy contra el comunicado oficial de Michelin (13/07/2026): 11 Bib Gourmand, todos en la Ciudad, Chuchú y Garabato nuevos. `guide.michelin.com` bloquea la lectura automática: el detalle de cada ficha sale de las fuentes ya citadas en `src/places/details.ts`. Foto propia (Commons, vista).
- **Propuesta aprobada construida (#11, 11/12/2026):** `/en/places/teatro-colon` con respuesta directa de 55 palabras, 5 preguntas (visitar sin función, qué incluye la visita guiada, visitas en inglés, entradas, feriados), fuente oficial con fecha visible y 6 enlaces internos (`EN_PLACE_EXTRA` en `src/places/en.ts`). Solo lo leído hoy en teatrocolon.org.ar (visitas guiadas y boletería); sin precios ni horarios. Aviso: esas páginas oficiales conservan textos de 2024/2025 (visitas escolares); lo usado es estable (duración, recorrido, idiomas, dónde se compran, feriados sin visita).
- **Ortografía:** sumadas a `.cspell/palabras.txt` palabras válidas (vermubar, tablita, ñoquis, etc.).
- **Propuestas nuevas:** #22 Cuenta regresiva en la portada · #23 Páginas de los findes de enero · #24 "Nos vemos el 31" por WhatsApp. 👤 Para el dueño: elegir propuesta (Aprobado el #N).


## Registro de cambios del 10 y 11/12/2026 (movido desde ESTADO.md el 11/12/2026)

Texto completo de lo que ESTADO.md resumía en "Cambios recientes", para que el archivo vivo no pase de ~120 líneas.

- **11/12 — Canónicas duplicadas (Search Console, aviso del 09/12):** el mismo plan con títulos parecidos de dos fuentes
  ya no tiene dos fichas (`mismoPlan`, 8 casos en la agenda de hoy; la otra hace 301). Publicado el 11/12
  con el sí del dueño (PR #11). 👤 Falta: "Validar corrección" en Search Console.
- **11/12 — Famoso por barrio, pantalla de armado más corta** (dueño: "la pantalla al inicio queda muy larga"): video chico al lado del título con botón de play a pantalla completa, consejo en una línea, color del equipo en una fila, sin notas de más; en el celular "Seguir" pasa de 2092 a ~1380 px.
- **11/12 — Propuestas #8, #22, #23 y #24 publicadas** (aprobadas por el dueño): guía de piletas verificada con tabla,
  FAQ y enlaces; cuenta regresiva en la portada hasta el 1/1 (solo en el navegador, sin HTML prerenderizado);
  "Mandar al grupo" por WhatsApp en todas las páginas de fechas (`mensajeFecha`, evento `share` tipo `fecha`);
  findes de enero `/agenda/finde-<d>-y-<d>-de-enero`, indexables con ≥8 planes y a ≤45 días. CSS en el tope (11 kB):
  no sumar CSS sin sacar otro. Medir en Search Console el 25/12.

- **11/12 — Scorecard de producto** (`context/scorecard.md`): 12 aspectos de 1 a 10 con qué es un 10, promedio 4,5.
  La Mejora diaria lo actualiza con datos y propone para la nota más baja + dos por rotación (los 12 en 6 días).
  De las 18 propuestas pendientes, 5 ya estaban resueltas por otra vía y la #12 se unió a la #21: quedan 12 para el dueño.
- **11/12 — Herramientas de Claude**: inventario de skills y conectores; ya instalado alcanza para diseño y redes;
  descartados los de terceros pagos o que leen DMs (detalle y criterio en `DECISIONS.md`).

- **11/12 — Poda de medios (ING-03, dueño)**: placas, portadas, historias y videos publicados hace más de 3 días se
  borran de `public/redes` (quedan los JSON y subtítulos); la corrida de las 22:00 la hace sola (`podar-medios.mjs`).
- **11/12 — Famoso por barrio, feedback del dueño**: 1 vs 1 sin el +2 del más cercano; ronda 2 con el doble de
  preguntas (partida por defecto ≈35 min); ronda 3 en cadena (el que nació primero se queda); "¿Quién soy?" con
  barrio + año y después 4 hitos reales (Wikipedia, `src/juegos/hitos.ts`, 146 famosos), sin mes ni iniciales;
  consejo de equipos mezclados (deportes, chimentos, artes, historia); diseño de "caja de juego" (bordes de tinta,
  cartas numeradas, sombras duras). Segunda vuelta (11/12): en la ronda 3 no se ven los años mientras sigue la
  cadena; "¿Quién soy?" solo con famosos con barrio (80 de 146, 21 sumados con Wikipedia o prensa). Pendiente: que el
  dueño juegue y marque hitos flojos; los 66 sin barrio pueden sumarse si aparece fuente. Tercera vuelta (11/12,
  "el inicio queda muy largo"): inicio en dos pasos (tapa + "Armar la partida" + consejo + video en la primera
  pantalla; el armado con "Seguir" fijo abajo) y /juegos con dos cajas compactas.

- **11/12 — Citas en IAs:** tablero semanal `content/seo/citas-ias.md` (25 búsquedas en `ias-busquedas.json`; lunes, analista SEO/GEO). Línea base: 0 sesiones de IAs, 0 de 5 en búsqueda web; las 4 IAs sin medir (sin cuenta). **Canibalización (11/12):** 8 grupos en `content/seo/canibalizacion.md`; la guía del finde largo del 8/12 va con 301 a `/agenda/feriado-8-de-diciembre`; títulos de zona, chicos y armá tu salida diferenciados.
- **11/12 — `agenda-diaria.yml` en rojo el 09 y 10/12 (alarma #7):** publicó todo; solo falló "Resumen de fuentes" porque
  Palacio Libertad y Complejo Teatral dan 403 al robot de GitHub. Ahora figuran `bloquea` en el catálogo y salen como aviso;
  lo no anotado sigue en rojo (`scripts/resumen-fuentes.mjs`, `DECISIONS.md`). Los rojos del 07 y 08/12 eran las pruebas (ING-01).

- **11/12 — Agenda: grandes eventos de diciembre y ferias** (CON-05): los 10 que faltaban de la agenda anual de la
  Ciudad (Divididos, El Mató, Bandalos Chinos, Kevin Johansen + Liniers, San Silvestre…), Blow Up hasta el 3/1 y 9 ferias
  de Turismo BA (Feria de 3 a 12). Sin boletería abierta, la agenda anual da fecha y sala, y la hora queda «a confirmar».

- **10/12 — Buscador completo y con filtros** (dueño: “restaurante” contaba 39 lugares y mostraba 12): cada sección
  muestra 12 y un botón “Ver los N” abre el resto; chips de **barrio** y **tipo** con su cantidad. Todo queda en la
  dirección (`?barrio=`, `?tipo=`, `?ver=`, lista cerrada) y “volver” lo conserva (`src/pages/SearchPage.tsx`).

- **10/12 — Ahorro de tokens y modelo justo** (dueño): regla en `CLAUDE.md`, con cualquier modelo o esfuerzo. Haiku
  busca, lee y resume; Sonnet hace (todos los agentes); Opus decide y revisa (orquestador y conversación principal).

- **11/12 — PRO-03 (una sola herramienta y una sola lista):** Armá tu salida es la herramienta para decidir (Ideas y
  Guardadas la ofrecen con el público elegido; resultado vacío = plan alternativo). "Mi salida" y Guardadas son una
  lista (`hagamos:guest` → bookmarks, ahora con escapadas); `hagamos:salida` migra sola. Detalle en docs/UX_UI.md.
- **10/12 — Auditoría: seguridad, puntualidad, personas por pieza, compuerta, portada, menú e inglés** (informe
  privado, §9.1 #17 y #19, RED-01/02/30, ING-02, PRO-01/02/04/06):
  - Portada: "¿Con quién salís?" lleva a Armá tu salida con ese público (`?con=amigos`): planes reales de hoy, no ideas
    genéricas. Menú, cabecera y pie mandan `nav` (el menú se decide con datos el 31/12). Los links con "?…" (Armá tu
    salida, Buscar, Lugares, Escapadas, agenda, test `?r=`, mapa) abren con lo que piden sin rehacer la página y con el
    chip a la vista (`useEstadoDeLaDireccion`, `qa-flujos`; PRO-06 cerrado). Ideas va aparte: JS inicial 145,8 de 150 kB.
    La página vista espera el título de su página (`conTituloDe` en `ConsentBar.tsx`).
  - Inglés (PRO-04, cerrado 11/12): menú Home · What’s on · Places · Walks · Day trips · Guides; 404 en inglés; nuevas
    `/en/whats-on`, `/en/guides` y `/en/day-trips` (salen solas de la agenda y de `escapadas.ts`); las guías en inglés
    van a su par en inglés o avisan "page in Spanish" (`src/i18n/enLinks.ts`). En producción: celular, claro y oscuro.
  - Seguridad: `persist-credentials: false` y el token de Actions solo en los pasos que suben a main (`GIT_PUSH_TOKEN`,
    `git-token.mjs`); `edge-tts` con hashes; Remotion 4.0.549; sin claves de X; commits con `noreply`; `gate.mjs` frena
    si algo vuelve atrás. Cada llave renovada de redes deja un aviso en la corrida.
  - Puntualidad por red, turno y día: `node scripts/social/puntualidad.mjs` (sale en el parte; se cierra el 17/12).
  - Medición y buscadores: sitemap en índice por tipo (`sitemap-*.xml`, 11/12) con la fecha real de cambio e IndexNow solo con lo que cambió, después de cada subida
    (SEO-02). Las páginas con filtros conservan `utm_*` (RED-30); `utm_content` en Threads, sticker y pines, y el resto
    por página y día (`scripts/social/por-pieza.mjs`, arriba en `LEARNINGS.md`).
- **10/12 — Mejora diaria:** guía `bib-gourmand-buenos-aires` (#17), filtro "Bajo techo" + aviso de lluvia en Lugares
  (#16) y +6 lugares del Oeste (315 de 750); los 8 planes del lote no se marcaron (tope de JS). Pendiente: #18, QA de
  #16 en celular y oscuro; #19, #20 y #21 esperan "Aprobado".
- **10/12 — Subida a Cloudflare desde GitHub** (dueño: «Avancemos con tu recomendación»; `DECISIONS.md`; ver la tabla).
- **10/12 — Turnos fantasma, Pinterest y Google:** `reemplazo.mjs` usa la cadencia del día (`slotsFor`). Pinterest: la
  carpeta del dueño tenía el script viejo; reconectó desde una copia al día, primer pin 15:31 (prueba) y la llave renovada
  se guarda sola. Google: el pico del 07–08/12 fue el feriado; sin él, 6 a 13 por día y subiendo.
- **10/12 — Lo que hizo el dueño** (pedidos con paso a paso y la ruta completa de Node, regla en `CLAUDE.md`): apagó la
  construcción automática de Cloudflare. YouTube: App en producción y canal verificado con teléfono (el robot pasa
  videos a privado, y desde el turno de las 15:30 pone su miniatura). Meta: portfolio *Che, Hagamos.* con el token del
  usuario del sistema. Pinterest: reconectado. GitHub: mail privado y bloqueo de pushes que lo expongan (SEG-05). Con su
  OK, Claude puso al día la carpeta principal (207 commits atrás).
- **06–09/12** (detalle en `DECISIONS.md`): fotos ilustrativas sin personas ni Unsplash (abierto: la portada repite
  Caminito); una historia por pieza; links `/ig`, `/fb/<ruta>`, `/yt/<ruta>`; redes sin duplicados; alarma de robots;
  Desafío del día, Gastronomía, TikTok en bandeja, auditoría total; curaduría (84 fuentes), COO, `/en`, `/juegos`, Ideas.

### Compactación de ESTADO.md (11/12/2026, tarde): texto de "Cambios recientes" movido tal cual (commits: ver `git log` del día)

- **11/12 Ingeniería 7 a 8:** un solo "hoy" de Buenos Aires en `src/lib/fechaBA.ts` (`hoyBA`, `fechaBA`, `horaBA`, `ahoraBA`, `inicioDelDiaBA`, `sumarDiasBA`, con tests de borde 20:59/21:00/23:59/00:00): `prerender.mjs`, `check-seo`, `revision-rotativa`, `fotos-cobertura` y otros usaban el día UTC (de 21 a 24 h se equivocaban); ahora lo usan los robots y el sitio. `@ts-check` en `prerender.mjs` y `media-safety.mjs` (`publish.mjs` da más de 1.200 errores: queda para después).
- **11/12 — #21 hecha por otra vía:** la prueba P4 de otra sesión (`motivo-link.mjs`) ya lleva cada pieza a su página; la
  versión del equipo de propuestas (`destino.mjs`) se descartó para no tener dos lógicas en el robot de redes.
- **11/12 — Videos ordenados como un todo** (dueño: "los subtítulos se pisan con el texto y con los mapas"): una sola maqueta
  por escena (`remotion/src/maqueta.ts`: franja de subtítulos de 2 renglones, mapa y texto separados, el "antes" que repite
  la voz no se dibuja) y chequeo automático de choques con Chrome (`node remotion/scripts/choques.mjs --todos`; corre solo
  antes de cada render y nunca frena la publicación). Subió la versión de zonas: los videos de hoy y mañana que no salieron
  se rearman solos en el paso Adelantar. Falta mirar a ojo el primer video armado en Actions (voz y música reales).

- **11/12 — Redes → sitio (prueba P4, N3):** el cierre de Facebook, YouTube, Threads e Instagram dice qué hay del otro lado ("Los 5 lugares de Palermo, con mapa y cómo llegar:") y el link va a la página exacta (barrio o lista por tipo, no la ficha del primero): `scripts/social/motivo-link.mjs`. Línea base 10 personas por semana; umbral ≥ 25; cierre 18/12.
- **11/12 — Ficha en inglés del Teatro Colón reforzada** (#11): respuesta directa, FAQ y enlaces. Se mide en Analytics a los 14 días (25/12).
- **11/12 — Guía en inglés de los Bib Gourmand** (#20): `/blog/michelin-bib-gourmand-restaurants-in-buenos-aires`, con su par en español (`alternate`). Se mide en Search Console a los 14 días (25/12).
- **11/12 — Clubes con pileta para no socios (#25, publicado):** 5 fichas (Comunicaciones, La Quemita de Huracán, Ferro Caballito, Hacoaj Tigre, Club Lanús) verificadas en la web oficial de cada club el 11/12 y una sección con tabla en la guía de piletas. Ferro y Lanús dicen "invitados" (confirmar si entra un no socio solo). Fotos: referencias de pileta (Commons) a reemplazar por exactas. Falta: push con el OK del dueño y medir a los 14 días (25/12).
- **11/12 — CI de `main` en rojo en `qa:flujos` desde las 11:16:** dos pruebas seguían con los botones de antes de PRO-03 ("+ Sumar a mi salida" y "Seguir con tu salida"). Arreglado en las pruebas, sin tocar el sitio (PR #13, sumado con el sí del dueño).
- **11/12 — Tablero de 5 números** (`context/tablero.md`, lo escribe `semanal.mjs` los lunes; cada prueba del ciclo se ata a uno): hoy 239 (meta 2.258), Google 141 (903), redes 10 (565), IAs 0 (113), acciones 3,2 por 100 (5). Metas: propuesta en `scripts/lib/tablero.mjs`.
- **11/12 — Barrios sin planes con fecha:** todo barrio con lugares tiene página `/barrios/<barrio>` (lugares primero, planes de los barrios vecinos con distancia, barrios de al lado); `noindex, follow` si tiene menos de 2 lugares o intro escrita (hoy: 25 barrios flacos, la mayoría con 1). +1 lugar (Reserva Lago Lugano). Vélez Sarsfield y Villa Lugano sin lugares propios: sumarlos con fuente abierta.
- **11/12 — Compartir en redes, Escapadas en avión y Planes cerca tuyo** (pedido del dueño): menú "Compartir" (WhatsApp,
  Facebook, Threads, Telegram, X, copiar link y, en el celular, "Instagram y más") en tarjetas, fichas, guías del blog,
  landings de agenda, recorridos, Hoy y salida armada (`ShareMenu`, UTM por red); `/escapadas` con pestañas "En auto" y
  "En avión" (`/escapadas/en-avion`, 21 destinos (dueño pidió el doble el 11/12; +10 en auto, ya son 41; el curador de la 1:00 suma 1 en avión por día), top cosas para hacer, foto real de Commons;
  `src/escapadas/avion.ts`); "Planes a menos de 2 km" en la portada desde la 2.ª visita, solo si acepta (la ubicación no
  se guarda ni se manda; evento GA4 `cerca`). Push web: solo respondido, no se hizo nada. 👤 Mails de GitHub a
  chehagamos@: lo cambia el dueño (pasos en el chat). Pendiente: repaso editorial de datos generales de 4 fichas de avión.
- **11/12 — GA4 desde el 08/12 y fiestas:** Google trae la mayoría (/agenda/feriado-8-de-diciembre); redes casi nada
  (27 de 29 "visitas" de Facebook eran el lector de Meta: 412×915, inglés, centros de datos; ya no cuentan) y el equipo
  (la marca de equipo (`esEquipo`, `src/analytics/analytics.ts`)) ya no carga GA. +9 planes oficiales para 24, 25, 31 y 1/1 (Año Nuevo 8→10). Falta: más planes para el 1/1.
- **11/12 — QA del celular de PRO-03 (claro y oscuro):** /guardadas decía "no guardaste ningún plan" con algo guardado y el
  botón flotante tapaba acciones; arreglado con test. /arma-tu-salida e /ideas, sin hallazgos.
- **11/12 — TikTok en bandeja:** el turno anota si TikTok bajó el envío (`estado`, `fail_reason`). 15:30 →
  `SEND_TO_USER_INBOX` (llegó), pero el dueño no ve la notificación; el de las 12:30 sí se publicó (13:46). 👤 Elegir:
  seguir en bandeja (revisar la cuenta y las notificaciones del teléfono) o ir a publicación directa con empresa
  (`docs/TIKTOK_AUDITORIA.md`). Mientras tanto, cada video está en `www.chehagamos.com/redes/v/<pieza>.mp4`.
- **11/12 — Plan de tráfico** (DECISIONS.md). Dos guías nuevas (enero para turistas; ríos y playas cerca) escritas en la
  rama `claude/mejorar-trafico-sitio-522858`, sin publicar: les falta la foto de compartir (bajarla de Commons con
  `photo-pool.mjs` + `og-posts.mjs`; el permiso automático la frenó). 👤 OK para bajar esas fotos y 👤 OK para escribir a
  los medios de `context/propuesta-menciones.md`. Fiestas: la curaduría sumó solo 3 planes; sigue la rutina diaria.
- **11/12 — Canónicas duplicadas** (PR #11; la otra ficha hace 301). 👤 Falta "Validar corrección" en Search Console.
- **11/12 — Famoso por barrio:** feedback del dueño aplicado en tres vueltas (puntaje, rondas, "¿Quién soy?" con hitos
  reales de Wikipedia, inicio corto en el celular) y "jugo" estilo Duolingo (botones 3D, confeti, rachas; aprobado por el
  dueño). Ronda 3 con tantas cadenas por equipo como preguntas elegidas (2, 3 o 4; partida por defecto ≈39 min).
  Pendiente: que el dueño juegue y marque hitos flojos.
- **11/12 — Propuestas publicadas** (#8, #22, #23, #24): guía de piletas con tabla y FAQ, cuenta regresiva al 1/1, "Mandar
  al grupo" en fechas, findes de enero. CSS en el tope (11 kB): no sumar sin sacar otro. Medir en Search Console el 25/12.
- **11/12 — Scorecard de producto** (`context/scorecard.md`, promedio 4,5; la Mejora diaria lo actualiza), **herramientas de
  Claude** (inventario y criterio en `DECISIONS.md`) y **citas en IAs** (`content/seo/citas-ias.md`; línea base 0; GEO 5→6 el 11/12: respuesta directa en `/agenda/gratis`, `dateModified`, `/quienes-somos` con verificación y fuentes, robots con bots de IA, mapa búsqueda→página en llms.txt y /api; 25 de 25 con página completa desde la noche: `/agenda/findes-largos` nueva, `/lugares` y listas por tipo con sellos, `/agenda` y categorías con datos vivos; medir el lunes 14/12).
- **11/12 — Poda de medios (ING-03):** placas, portadas e historias publicadas hace más de 3 días se borran de
  `public/redes` en la corrida de las 22:00 (`podar-medios.mjs`). Agenda: 10 grandes eventos de diciembre y 9 ferias
  (CON-05); `agenda-diaria.yml` en rojo el 09 y 10/12 solo por 403 de dos fuentes (ahora figuran `bloquea`); verde otra vez el
  11/12 a las 05:27. La alarma no corrió entre las 23:09 del 10/12 y las 11:16 del 11/12 (GitHub no la largó): se corrió
  a mano a pedido del dueño y cerró el aviso #7.
- **10/12 — PRO-03 y auditoría** (informe privado): una sola lista de Guardadas (escapadas incluidas; `hagamos:salida`
  migra sola) y Armá tu salida como herramienta para decidir; portada "¿Con quién salís?" a planes reales de hoy; links
  con "?…" abren con lo que piden; inglés (`/en/whats-on`, `/en/guides`, `/en/day-trips`); seguridad de workflows y claves;
  puntualidad por red (`puntualidad.mjs`, se cierra el 17/12); sitemap por tipo e IndexNow solo con lo que cambió.
- **10/12 — Buscador completo con filtros** (barrio y tipo en la dirección), **ahorro de tokens y modelo justo** (regla en
  `CLAUDE.md`), **subida a Cloudflare desde GitHub** y **mejora diaria** (guía Bib Gourmand, filtro "Bajo techo", +6 del Oeste).
- **10/12 — Lo que hizo el dueño:** apagó la construcción de Cloudflare; YouTube en producción y canal verificado; Meta en
  el portfolio *Che, Hagamos.* con token de usuario del sistema; Pinterest reconectado (primer pin 15:31, sandbox);
  GitHub con mail privado (SEG-05). Con su OK se actualizó la carpeta principal (207 commits atrás).
- **06–09/12** (en `DECISIONS.md`): fotos ilustrativas sin personas ni Unsplash (abierto: la portada repite Caminito),
  una historia por pieza, links `/ig`, `/fb/<ruta>`, `/yt/<ruta>`, alarma de robots, Desafío del día, Gastronomía, TikTok
  en bandeja, curaduría (84 fuentes), COO, `/en`, `/juegos`, Ideas.
- **11/12 — Canónicas duplicadas (Search Console, aviso del 09/12):** el mismo plan con títulos parecidos de dos fuentes
  ya no tiene dos fichas (`mismoPlan`, 8 casos en la agenda de hoy; la otra hace 301). Publicado el 11/12
  con el sí del dueño (PR #11). 👤 Falta: "Validar corrección" en Search Console.
- **11/12 — Famoso por barrio, pantalla de armado más corta** (dueño: "la pantalla al inicio queda muy larga"): video chico al lado del título con botón de play a pantalla completa, consejo en una línea, color del equipo en una fila, sin notas de más; en el celular "Seguir" pasa de 2092 a ~1380 px.
- **11/12 — Propuestas #8, #22, #23 y #24 publicadas** (aprobadas por el dueño): guía de piletas verificada con tabla,
  FAQ y enlaces; cuenta regresiva en la portada hasta el 1/1 (solo en el navegador, sin HTML prerenderizado);
  "Mandar al grupo" por WhatsApp en todas las páginas de fechas (`mensajeFecha`, evento `share` tipo `fecha`);
  findes de enero `/agenda/finde-<d>-y-<d>-de-enero`, indexables con ≥8 planes y a ≤45 días. CSS en el tope (11 kB):
  no sumar CSS sin sacar otro. Medir en Search Console el 25/12.

- **11/12 — Scorecard de producto** (`context/scorecard.md`): 12 aspectos de 1 a 10 con qué es un 10, promedio 4,5.
  La Mejora diaria lo actualiza con datos y propone para la nota más baja + dos por rotación (los 12 en 6 días).
  De las 18 propuestas pendientes, 5 ya estaban resueltas por otra vía y la #12 se unió a la #21: quedan 12 para el dueño.
- **11/12 — Herramientas de Claude**: inventario de skills y conectores; ya instalado alcanza para diseño y redes;
  descartados los de terceros pagos o que leen DMs (detalle y criterio en `DECISIONS.md`).

- **11/12 — Poda de medios (ING-03, dueño)**: placas, portadas, historias y videos publicados hace más de 3 días se
  borran de `public/redes` (quedan los JSON y subtítulos); la corrida de las 22:00 la hace sola (`podar-medios.mjs`).
- **11/12 — Famoso por barrio, feedback del dueño**: 1 vs 1 sin el +2 del más cercano; ronda 2 con el doble de
  preguntas (partida por defecto ≈35 min); ronda 3 en cadena (el que nació primero se queda); "¿Quién soy?" con
  barrio + año y después 4 hitos reales (Wikipedia, `src/juegos/hitos.ts`, 146 famosos), sin mes ni iniciales;
  consejo de equipos mezclados (deportes, chimentos, artes, historia); diseño de "caja de juego" (bordes de tinta,
  cartas numeradas, sombras duras). Segunda vuelta (11/12): en la ronda 3 no se ven los años mientras sigue la
  cadena; "¿Quién soy?" solo con famosos con barrio (80 de 146, 21 sumados con Wikipedia o prensa). Pendiente: que el
  dueño juegue y marque hitos flojos; los 66 sin barrio pueden sumarse si aparece fuente. Tercera vuelta (11/12,
  "el inicio queda muy largo"): inicio en dos pasos (tapa + "Armar la partida" + consejo + video en la primera
  pantalla; el armado con "Seguir" fijo abajo) y /juegos con dos cajas compactas.

- **11/12 — Citas en IAs:** tablero semanal `content/seo/citas-ias.md` (25 búsquedas en `ias-busquedas.json`; lunes, analista SEO/GEO). Línea base: 0 sesiones de IAs, 0 de 5 en búsqueda web; las 4 IAs sin medir (sin cuenta). **Canibalización (11/12):** 8 grupos en `content/seo/canibalizacion.md`; la guía del finde largo del 8/12 va con 301 a `/agenda/feriado-8-de-diciembre`; títulos de zona, chicos y armá tu salida diferenciados.
- **11/12 — `agenda-diaria.yml` en rojo el 09 y 10/12 (alarma #7):** publicó todo; solo falló "Resumen de fuentes" porque
  Palacio Libertad y Complejo Teatral dan 403 al robot de GitHub. Ahora figuran `bloquea` en el catálogo y salen como aviso;
  lo no anotado sigue en rojo (`scripts/resumen-fuentes.mjs`, `DECISIONS.md`). Los rojos del 07 y 08/12 eran las pruebas (ING-01).

- **11/12 — Agenda: grandes eventos de diciembre y ferias** (CON-05): los 10 que faltaban de la agenda anual de la
  Ciudad (Divididos, El Mató, Bandalos Chinos, Kevin Johansen + Liniers, San Silvestre…), Blow Up hasta el 3/1 y 9 ferias
  de Turismo BA (Feria de 3 a 12). Sin boletería abierta, la agenda anual da fecha y sala, y la hora queda «a confirmar».

- **10/12 — Buscador completo y con filtros** (dueño: “restaurante” contaba 39 lugares y mostraba 12): cada sección
  muestra 12 y un botón “Ver los N” abre el resto; chips de **barrio** y **tipo** con su cantidad. Todo queda en la
  dirección (`?barrio=`, `?tipo=`, `?ver=`, lista cerrada) y “volver” lo conserva (`src/pages/SearchPage.tsx`).

- **10/12 — Ahorro de tokens y modelo justo** (dueño): regla en `CLAUDE.md`, con cualquier modelo o esfuerzo. Haiku
  busca, lee y resume; Sonnet hace (todos los agentes); Opus decide y revisa (orquestador y conversación principal).

- **11/12 — PRO-03 (una sola herramienta y una sola lista):** Armá tu salida es la herramienta para decidir (Ideas y
  Guardadas la ofrecen con el público elegido; resultado vacío = plan alternativo). "Mi salida" y Guardadas son una
  lista (`hagamos:guest` → bookmarks, ahora con escapadas); `hagamos:salida` migra sola. Detalle en docs/UX_UI.md.
- **10/12 — Auditoría: seguridad, puntualidad, personas por pieza, compuerta, portada, menú e inglés** (informe
  privado, §9.1 #17 y #19, RED-01/02/30, ING-02, PRO-01/02/04/06):
  - Portada: "¿Con quién salís?" lleva a Armá tu salida con ese público (`?con=amigos`): planes reales de hoy, no ideas
    genéricas. Menú, cabecera y pie mandan `nav` (el menú se decide con datos el 31/12). Los links con "?…" (Armá tu
    salida, Buscar, Lugares, Escapadas, agenda, test `?r=`, mapa) abren con lo que piden sin rehacer la página y con el
    chip a la vista (`useEstadoDeLaDireccion`, `qa-flujos`; PRO-06 cerrado). Ideas va aparte: JS inicial 145,8 de 150 kB.
    La página vista espera el título de su página (`conTituloDe` en `ConsentBar.tsx`).
  - Inglés (PRO-04, cerrado 11/12): menú Home · What’s on · Places · Walks · Day trips · Guides; 404 en inglés; nuevas
    `/en/whats-on`, `/en/guides` y `/en/day-trips` (salen solas de la agenda y de `escapadas.ts`); las guías en inglés
    van a su par en inglés o avisan "page in Spanish" (`src/i18n/enLinks.ts`). En producción: celular, claro y oscuro.
  - Seguridad: `persist-credentials: false` y el token de Actions solo en los pasos que suben a main (`GIT_PUSH_TOKEN`,
    `git-token.mjs`); `edge-tts` con hashes; Remotion 4.0.549; sin claves de X; commits con `noreply`; `gate.mjs` frena
    si algo vuelve atrás. Cada llave renovada de redes deja un aviso en la corrida.
  - Puntualidad por red, turno y día: `node scripts/social/puntualidad.mjs` (sale en el parte; se cierra el 17/12).
  - Medición y buscadores: sitemap en índice por tipo (`sitemap-*.xml`, 11/12) con la fecha real de cambio e IndexNow solo con lo que cambió, después de cada subida
    (SEO-02). Las páginas con filtros conservan `utm_*` (RED-30); `utm_content` en Threads, sticker y pines, y el resto
    por página y día (`scripts/social/por-pieza.mjs`, arriba en `LEARNINGS.md`).
- **10/12 — Mejora diaria:** guía `bib-gourmand-buenos-aires` (#17), filtro "Bajo techo" + aviso de lluvia en Lugares
  (#16) y +6 lugares del Oeste (315 de 750); los 8 planes del lote no se marcaron (tope de JS). Pendiente: #18, QA de
  #16 en celular y oscuro; #19, #20 y #21 esperan "Aprobado".
- **10/12 — Subida a Cloudflare desde GitHub** (dueño: «Avancemos con tu recomendación»; `DECISIONS.md`; ver la tabla).
- **10/12 — Turnos fantasma, Pinterest y Google:** `reemplazo.mjs` usa la cadencia del día (`slotsFor`). Pinterest: la
  carpeta del dueño tenía el script viejo; reconectó desde una copia al día, primer pin 15:31 (prueba) y la llave renovada
  se guarda sola. Google: el pico del 07–08/12 fue el feriado; sin él, 6 a 13 por día y subiendo.
- **10/12 — Lo que hizo el dueño** (pedidos con paso a paso y la ruta completa de Node, regla en `CLAUDE.md`): apagó la
  construcción automática de Cloudflare. YouTube: App en producción y canal verificado con teléfono (el robot pasa
  videos a privado, y desde el turno de las 15:30 pone su miniatura). Meta: portfolio *Che, Hagamos.* con el token del
  usuario del sistema. Pinterest: reconectado. GitHub: mail privado y bloqueo de pushes que lo expongan (SEG-05). Con su
  OK, Claude puso al día la carpeta principal (207 commits atrás).
- **06–09/12** (detalle en `DECISIONS.md`): fotos ilustrativas sin personas ni Unsplash (abierto: la portada repite
  Caminito); una historia por pieza; links `/ig`, `/fb/<ruta>`, `/yt/<ruta>`; redes sin duplicados; alarma de robots;
  Desafío del día, Gastronomía, TikTok en bandeja, auditoría total; curaduría (84 fuentes), COO, `/en`, `/juegos`, Ideas.

## Mejora diaria (12/12/2026)
- **Revisión rotativa:** 10 planes de casa/barrio (`carta-014` a `carta-023`) revisados: pasos posibles, sin precios ni horarios; `updatedAt` 12/12.
- **Lugares:** +6 verificados con dos fuentes abiertas (NoSSo, Mondongo & Coliflor, Turf, La Casa Blanca de Habana, Don Jorge, Fantasy Skate); Floresta y Villa Pueyrredón suman intro de barrio. 398 lugares; meta 10x lejos (no llegó a 10-15: sin segunda fuente se descarta). Sin foto propia: sale la de referencia. Gardiner quedó afuera: sin coordenadas exactas no se publica.
- **Blog:** `bodegones-de-buenos-aires` y `planes-distintos-en-buenos-aires` (portada del segundo con cartel chico de marca al fondo: revisar).
- **Prioridades del analista:** ninguna pendiente que me correspondiera (las que quedan son del curador).
- **Propuestas nuevas:** #26 "Si llueve mañana" en portada, #27 guía de enero, #28 WhatsApp por ficha. 👤 Para el dueño: elegir propuesta (Aprobado el #N).

## Mejora diaria (13/12/2026)
- **Revisión rotativa:** 10 planes (`carta-024`, `familia-001` a `009`) revisados: pasos posibles, sin precios ni horarios; `updatedAt` 13/12.
- **Lugares:** +5 con dos fuentes abiertas (La Pulpería del Cotorro e Il Ombú en Parque Patricios, Bar El Progreso en Barracas, La Farmacia en Flores, Ahora Buenos Aires en Coghlan), 407 de 750. Quedaron en 5 y no en 10 a 15: sin segunda fuente para el resto; ninguna experiencia confirmable hoy (escalada solo con una nota de 2023). Fotos reales de Commons para El Progreso y La Farmacia (CC BY y CC BY-SA); las otras tres con foto de referencia. Revisar: coordenada aproximada de El Progreso.
- **Blog:** `jazz-en-vivo-en-buenos-aires` (portada de calle nocturna, sin foto de clubes: Commons no tiene libres). Solo una guía: menos y mejor.
- **Prioridades del analista:** #12 Hormiga Negra a medias: Almagro la nombra en su intro; falta enlazarla desde guías y fichas vecinas.
- **Propuestas nuevas:** #29 "Gratis hoy" en portada, #30 guía "este finde" que se renueva sola, #31 resultado de Armá tu salida por WhatsApp. 👤 Para el dueño: elegir propuesta (Aprobado el #N).

## Mejora diaria (17/12/2026)
- **Corrida acotada:** `npm run check` en verde y el sitio responde. Solo hice las prioridades #14 y #15 del analista: el título SEO de `/agenda/este-finde` ahora es "Planes para este finde en Buenos Aires: <fechas>" (la búsqueda exacta); `/agenda/hoy` ya tenía la fecha del día. Se mide el 10/01.
- **No hecho hoy:** revisión del lote (9 guías y 1 lugar, sin marcar fechas: no se verificaron en la fuente), lugares nuevos, fotos, blog y propuestas del motor. Sin cambios en esos puntos para no publicar nada sin verificar. Ver nota de ESTADO.md.
- 👤 Para el dueño: elegir propuesta (Aprobado el #N) entre las pendientes del 13/12 (#29, #30, #31).

## Mejora diaria (18/12/2026)
- **Revisión del lote (10):** las 9 guías (chicos, lluvia, pareja, San Telmo, verano, gratis, amigos sin gastar, Navidad, Palermo) se leyeron: sin precios ni datos que venzan, pero todas tienen menos de 600 palabras y el test `quality.test.ts` no deja marcarlas `updated` hoy; quedaron sin fecha nueva y siguen en el lote de mañana hasta que se amplíen con datos del sitio (👤 tarea pendiente para el analista/blog). Lugar: Altitude Trampoline Park → se sacó "junto a la Costanera" (no se confirma; las fuentes dicen Belgrano), `verified` = hoy.
- **Lugares sumados:** 3 (London City, La Giralda y Café Roma de La Boca, Bares Notables del Centro y el Sur, con foto propia CC BY-SA). Total 742. **No llegué a 10 a 15**: 5 Bares Notables más verificados quedaron en `content/gastronomia/candidatos.json` sin publicar porque falta foto y el banco `ref-gastronomia` está al límite; Commons devolvió 429. Experiencias: no hubo dos fuentes recientes. Barrios sin cobertura: nada nuevo.
- **Prioridades del analista:** las pendientes (Historietas Interplanetarias, Pángaro, Mercados Navideños, Feria de la Chinita) son del curador de agenda; no las toqué.
- **Motor de crecimiento:** no había propuestas aprobadas. Mejora de UX: ninguna nueva; se comprobó el pendiente del guardián (los contadores de la portada ya son enlaces). Blog: sin pedidos del analista, no se publicaron artículos nuevos hoy (menos y mejor).
- **Propuestas nuevas:** #41 finde con lluvia partida, #42 SEO de `/agenda/este-finde`, #43 mandar planes gratis por WhatsApp. 👤 Para el dueño: elegir propuesta (Aprobado el #N).
- 👤 Para el dueño: ampliar el banco de fotos `ref-gastronomia` o aportar fotos para sumar los 5 bares pendientes.

## Mejora diaria (19/12/2026)
- **Test arreglado:** `redes-pistas.test.ts` dependía del libro de gasto y de `porNocheFirecrawl: 0` reales (config del 19/12); ahora `main` recibe `libro` y `conf` y la prueba es hermética.
- **Revisión rotativa:** 10 ítems. Borges 1975 (`verified` 19/12, activo según Time Out y National Geographic). 9 guías revisadas sin cambios de datos y sin fecha nueva: ponerles `updated` hoy exige el piso de 600 palabras de `quality.test.ts` y varias son más cortas (la de amigos, 452). Pendiente: ampliarlas con datos del sitio. Piletas (tarea 19 del analista): la Ciudad no anunció 2026-2027; fecha 19/12 y link al finde.
- **Lugares:** 5 nuevos (Boedo, Caballito, Saavedra, Villa Devoto, Villa Ortúzar), con 2 fuentes cada uno; 752 lugares (meta 10x: 750 de lugares/experiencias, ritmo bajo el pedido de 10 a 15). Sin fotos propias: Commons dio "too many requests"; usan foto de referencia. Experiencias: no hubo fuente reciente doble. Candidatos para sumar con foto: BAER Asador, El Gran Paraíso, Palacio Ceci, Sótanos de Devoto, Templo de Santa Felicitas, Luz Mala Bar, Puerto Piojo (necesita permiso de Escapadas en el mapa).
- **UX del día:** sin propuesta aprobada, no se construyó mejora (sesión usada en el test y las revisiones).
- **Propuestas nuevas:** #44 Calor: "Hoy hace calor, estas ideas refrescan"; #45 Ficha de Open Park Land con respuesta directa y FAQ; #46 "Mandar el plan de Navidad al grupo".
- 👤 Para el dueño: elegir propuesta (Aprobado el #N).

## Agenda: un 403 con cola del plan B sigue siendo rechazo (19/12/2026)
- **Qué pasó:** la corrida de la agenda del 19/12 (12:39 UTC) importó, pasó pruebas y build y publicó, pero quedó en rojo en "Resumen de fuentes": Palacio Libertad devolvió "respondió 403 y el navegador propio ya no pudo leerla". Desde el navegador propio primero (commit del 19/12, 00:48) el mensaje del 403 trae esa cola, y `RECHAZO_AL_ROBOT` solo aceptaba "respondió 403" exacto, así que una fuente ya anotada como "bloquea" contaba como caída.
- **Decisión:** `RECHAZO_AL_ROBOT` acepta "respondió 401/403/429" solo o seguido de " y …" (navegador propio, Firecrawl). Un 404 o 5xx con cola sigue en rojo, y una fuente sin anotar también. Test nuevo en `src/events/resumenFuentes.test.ts`.
- **Lo otro rojo del día:** `redes-pistas.test.ts` (esperaba Firecrawl con `porNocheFirecrawl` 0 por la decisión del dueño de usar solo lo oficial de Meta) ya lo arregló la mejora diaria del 19/12.

## Mejora diaria (20/12/2026)
- **Corrida acotada:** `npm run check` en verde; el sitio responde. `turismo.buenosaires.gob.ar` no abre desde el entorno (sin respuesta), así que no se sumaron lugares ni se verificó nada en fuentes externas.
- **Revisión rotativa:** solo `que-hacer-en-san-telmo` (`updated` 20/12). Se amplió con datos ya verificados del propio sitio (museos, paseo de la Historieta, parrillas, cafés y tango de San Telmo, 3 bloques de lugares, 1 pregunta nueva) para pasar el piso de 600 palabras; título más corto (≤65). Las otras 8 guías del lote (chicos, lluvia, pareja, verano, gratis, amigos sin gastar, Navidad, Palermo) y Club del Escape siguen sin fecha: necesitan ampliarse y verificarse en la fuente.
- **No hecho hoy:** lugares y fotos nuevos, blog, mejora de UX y las 3 propuestas del motor (no había aprobadas). Las pendientes #29 a #46 siguen esperando.
- 👤 Para el dueño: elegir propuesta (Aprobado el #N) entre las pendientes. Revisar si el acceso a `turismo.buenosaires.gob.ar` desde la nube está bloqueado (docs/AGENTES.md).

## Mejora diaria (21/12/2026)
- **Corrida acotada:** `npm run check` en verde (1.870 páginas indexables, 0 errores de seguridad). `turismo.buenosaires.gob.ar` no abre desde la nube (túnel cerrado por el proxy), así que no se verificó nada en fuente.
- **No hecho hoy:** revisión del lote (8 guías, Club del Escape y Ecoparque: sin fuente no se marcan fechas), lugares y fotos nuevos, blog y propuestas nuevas del motor. No había propuestas aprobadas; siguen pendientes #29 a #46. Solo quedó armado el lote de mañana en `content/producto/revision.md`.
- 👤 Para el dueño: habilitar el acceso a internet del entorno de la nube (docs/AGENTES.md). Elegir propuesta (Aprobado el #N).

## Mejora diaria (25/12/2026) — ronda acotada
- `npm run check` frenaba por 3 palabras rioplatenses de `/redes/p/textos` (laburó, labura, desafiás): sumadas a `.cspell/palabras.txt`. Check en verde.
- Lote de revisión rotativa (10 guías): NO se revisó a fondo en esta ronda; no se cambiaron fechas `updated` sin verificar en la fuente. Queda para la próxima corrida.
- Lugares nuevos, fotos, guías nuevas y propuestas del motor de crecimiento: no hechos hoy. Podio de piletas ya hecho el 24/12.
- 👤 Para el dueño: no hay propuestas aprobadas pendientes; elegir propuesta (Aprobado el #47 o #48).

## Mejora diaria (27/12/2026) — sesión acotada
- Revisión rotativa: lote de 10 guías. Corregido en `free-things-to-do-in-buenos-aires` y `buenos-aires-nightlife-guide`: tranvía histórico de Caballito 16 a 19 h (antes 17 a 20; fuente turismo.buenosaires.gob.ar) y telescopios del Planetario "al anochecer" (sin hora fija confirmada). Sumé `updated` solo a las guías que cumplen el piso best-in-class; las que no llegan a 600 palabras (planes con amigos, navidad, chicos, verano, gratis) quedaron sin fecha nueva y vuelven al lote para reescribirse.
- No se hicieron hoy: lugares nuevos (10 a 15), fotos, artículos nuevos ni propuestas del motor de crecimiento (sesión corta; sin verificación de fuentes a esa escala).
- 👤 Para el dueño: sin propuestas nuevas hoy; no hay nada para elegir.

## Mejora diaria (28/12/2026) — sesión acotada
- `npm run check` en verde (2.474 páginas indexables, 0 avisos de SEO, seguridad ok). Sitio en producción responde 200.
- Sin acceso a fuentes: `turismo.buenosaires.gob.ar` y `elateneo.com` no abren desde la nube, así que no se revisó a fondo el lote de 10 (7 guías y 3 lugares) ni se sumaron lugares, fotos o artículos: lo no verificable no se publica. Lote regenerado en `content/producto/revision.md`.
- Propuestas del motor de crecimiento: no se agregaron nuevas; sigue sin haber aprobadas.
- 👤 Para el dueño: habilitar el acceso a internet del entorno de la nube (docs/AGENTES.md). Elegir propuesta (Aprobado el #N) entre las pendientes.

## Mejora diaria (01/01/2027) — sesión acotada
- `npm run check` en verde (2.934 páginas indexables, 1 huérfana, seguridad ok). Producción responde 200.
- Sin acceso a fuentes: `turismo.buenosaires.gob.ar` no abre desde la nube; el lote de 10 lugares (El Beso, Feria de Plaza Francia, Geppetto, Hormiga Negra, Jazz Voyeur, La Paila, La Trastienda, La Veneziana, Los Laureles, Luján) NO se revisó y no se cambiaron fechas `verified`.
- No hechos hoy: lugares y fotos nuevos, blog, mejora de UX y propuestas nuevas del motor (no hay aprobadas).
- 👤 Para el dueño: habilitar el acceso a internet del entorno de la nube (docs/AGENTES.md). Elegir propuesta (Aprobado el #N) entre las pendientes.
