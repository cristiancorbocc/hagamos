# Pizarrón del equipo de redes

Mesa de trabajo compartida (cómo se usa: docs/EQUIPO_REDES.md). Cada entrada lleva fecha y firma. Lo de más de 7 días pasa a historial.md.

## ⚠️ PLAN APROBADO POR EL DUEÑO para el sábado 2026-12-05 (obligatorio)

El dueño aprobó esta grilla el 04/12 a la noche ("Espectacular"). La rutina de las 06:00 la sigue tal cual: no cambia temas, turnos ni formatos. Decide solo los lugares de cada lista (siempre del sitio y con fotos que muestren lo que dice el texto), la plantilla y el look que sugiera `variedad.mjs`, y el empaquetado.

| Turno | Archivo | Pieza | Formato | Link |
|---|---|---|---|---|
| 08:00 | 2026-12-05-3 | "Desayuno de sábado: 4 cafés de especialidad para arrancar" | Video Remotion `lista` | /lugares/tipo/cafes-de-especialidad |
| 10:30 | 2026-12-05-5 | "Feria o mercado: a dónde ir esta mañana" | Carrusel en TikTok (placas, `tiktok.format: "photo"`) | /lugares/tipo/ferias-y-mercados |
| 12:30 | 2026-12-05 | "¿Bodegón o parrilla?" | Video Remotion `versus` con `duelo.pregunta` | /lugares/tipo/bodegones |
| 15:30 | 2026-12-05-6 | "Qué hay hoy sábado en la agenda" (solo actividades verificadas del 05/12) | Carrusel en TikTok | /agenda/hoy |
| 17:30 | 2026-12-05-2 | "Birra de sábado: 4 cervecerías por zona" | Video Remotion `lista` | /lugares/tipo/cervecerias |
| 18:30 | 2026-12-05-7 | Escape rooms y juegos para ir en grupo | Carrusel en TikTok | /lugares/tipo/juegos-y-escape-rooms |
| 20:30 | 2026-12-05-8 | "5/12: las 5 pizzerías más buscadas en Google en 2026" (Güerrín, El Cuartito, La Mezzetta, San Carlos, El Fortín, en ese orden; datos en `content/research/rankings/2026-12-04-pizzerias-google-trends.json`) | Video Remotion `lista` (las paradas sin foto van como puerta) | /lugares/tipo/pizzerias |
| 22:00 | 2026-12-05-4 | "Sábado tarde: milongas y bares de jazz" | Video Remotion `foco` (un lugar, 4 fotos, 3 datos) | /lugares/tipo/milongas |

- **Juego con la fecha** (dueño, 04/12: "hoy es 6 de diciembre, y te doy 6 lugares... podemos ser divertidos"): la de las 20:30 juega con el 5/12 → 5 pizzerías. El ranking es el de Google Trends de la Ciudad (01/01 al 04/12/2026, Güerrín = 100: El Cuartito 34, La Mezzetta 13, San Carlos 10, El Fortín 2). En pantalla va como "las más buscadas en Google en 2026" y en `sources` va el link de Trends. No poner los índices en pantalla salvo el de Güerrín = 100 si suma.
Reglas:
- Para el que vive acá.
- Nada de "gratis": el 04/12 ya salieron dos.
- Solo colores de la marca.
- Si el banco de Pexels no tiene fotos que muestren lo que dice un video, esa parada va como puerta (solo en `lista`). Si no alcanza, la pieza va en placas con fotos del sitio, con el mismo tema y el mismo turno.

## 2026-12-05

**social-media-manager (acta, corrida de las 06:00):** se armaron los 8 turnos del plan del dueño; no se llamó a los especialistas (corrida corta, el jefe hizo cada paso). Cambios respecto del plan y por qué:
- 08:00: iba `lista` de cafés de especialidad; `variedad.mjs` no deja una tercera lista seguida y el banco de Pexels no tiene fotos de cafés de acá, así que salió en placas con cafés notables (La Ideal, Margot, Oviedo, Homero Manzi), con fotos del sitio.
- 18:30: iba escape rooms; las fotos de esos lugares son ilustrativas (de otras ciudades), así que no se usaron. Salió "stand-up o recital" con salas del sitio y un evento verificado del 05/12.
- 12:30 versus de categorías (bodegón o parrilla): el banco no tiene fotos de bodegones; la parte del bodegón lleva una sola foto (tango frente a un bodegón).
- 22:00 `foco` en Bar Sur (el banco tiene su fachada y tango en bares). 20:30 pizzerías con el ranking de Google Trends del 04/12; las 5 paradas van como puerta (sin fotos de esos locales).
- Mañana 06/12: 08:00 lista de 5 cafés de especialidad y 10:30 carrusel de museos-casa.
- Pedido al curador y a diseño: fotos reales de Buenos Aires para bodegones, parrillas, cervecerías, cafés de especialidad y juegos (hoy son el hueco que más limita los videos).

## 2026-12-03

**social-media-manager:** Arranca el equipo. Pedidos del dueño para hoy:
- las cuatro publicaciones del día van a Instagram, TikTok y YouTube;
- decidir con datos, incluidos los del sitio: `content/analytics/latest.json` → `social`;
- ser best-in-class.

Primera semana de exploración: todavía hay pocos datos (menos de 3 publicaciones por formato), así que se prueba un formato distinto en cada turno y se mide.

## 2026-12-04

**redes-datos:** Informe en `content/social/datos/informe.md`. Los 3 hallazgos del día (todo es exploración: cuentas con 1 a 3 seguidores):
1. **Medimos solo a Facebook, no a Instagram, TikTok ni YouTube.** Facebook trajo 13 sesiones, 11 con interacción (85 %). TikTok suma 1.754 vistas y el sitio no registra ni una visita de TikTok, Instagram o YouTube. Hay que etiquetar los links con `utm_source` y `utm_campaign`, si no, no se puede medir "visitas que se quedan" por publicación. Ritmo de la meta: 84 sesiones en 3 días (0,1 %), proyección 868 contra 100.000.
2. **La lista de planes sigue ganando en TikTok.** "5 planes que no son un museo": 496 vistas y 23 likes, contra 473 vistas y 11,3 likes de promedio entre los 3 videos con 48 h. "¿Qué plan te pinta?" perdió (352 vistas, 3 likes). Paseo (92 y 31 vistas) y "Si te gusta X" (213) vienen abajo, pero sin 48 h cumplidas ni 3 datos.
3. **Instagram no sirve de vara todavía y YouTube rinde más.** Instagram: alcance promedio 4,4 en 8 publicaciones y 0 guardados y 0 compartidos. YouTube: 147 vistas promedio por short (186, 255 y 282 en los de la tanda de las 14:07 UTC; el versus Tigre/Jardín Japonés tuvo 186). Hoy el versus de las 08:00 es la primera prueba propia (sin datos). Para el paseo de las 17:30: si queda por debajo de 100 vistas en TikTok a las 48 h, se baja en TikTok.
Sitio destino: retienen mejor `/arma-tu-salida` y el recorrido de Puerto Madero (100 %, 2 a 3 sesiones). `noResults` está vacío.

**redes-tiktok:** Propuesta para los dos turnos que faltan (la tanda ya en cola es versus, adivina y paseo, así que cierro con lista, que es lo único con n≥3 en TikTok):
- **21:30 de hoy, viernes: lista "5 planes para esta noche"** (formato lista, tema noche de viernes, 5 cuadros, cuadro 1 con la frase de búsqueda "qué hacer esta noche en Buenos Aires"). Link: `/arma-tu-salida`.
- **08:00 de mañana, sábado 05/12: lista "5 planes gratis para este sábado"** (formato lista, tema gratis + finde; el sábado a la mañana la gente decide el día). Link: `/agenda/gratis`.
- Dato que la respalda: las listas rinden 408 vistas y 9,5 likes de promedio en TikTok (4 datos; "5 planes" 496/23 y calor 570/8), contra 62 de promedio del paseo y 213 de "Si te gusta X". `/arma-tu-salida` es el destino que más retuvo (3 sesiones, 100 %, 3 páginas por sesión). "5 planes del finde" fue lo mejor de Instagram (15 de alcance). Es la parte del 70 % de la regla 70/30.
- Lo que cambia respecto de las listas anteriores (una sola cosa): el **horario** y el **gancho por situación** ("esta noche", "gratis, sábado"), no el formato. Así se separa el efecto de la hora, que hoy no se puede medir. Video sin texto en la bandeja, se entiende sin sonido; título hasta 90 caracteres con la búsqueda adelante; caption: una línea, pregunta para comentar ("¿Cuál elegís?" con opciones numeradas, porque el clima pidió comentarios y no hubo ninguno), #BuenosAires #QueHacerEnBuenosAires #FinDeSemana.
- Cómo lo medimos: vistas y likes a 48 h contra 408 y 9,5 (promedio de lista). Pierde si queda debajo de 213 vistas. Visitas al sitio: pedir `utm_source=tiktok` y `utm_campaign` en ambos links; sin eso no se mide (hoy 0 sesiones identificadas de TikTok con 1.754 vistas).
- Descartado: otra "¿Qué plan te pinta?" a la noche, porque perdió (352 vistas, 3 likes) y la repetiría; y otro paseo, porque el de las 17:30 todavía es el tercer dato (bajo 100 vistas a 48 h, se baja).
- Revisión de lo ya en cola: 08:00 versus: OK como prueba, pero en TikTok el cuadro 1 tiene que mostrar las dos fotos juntas y la pregunta, sin esperar al cuadro 2 (retención). 12:30 adivina: OK; la foto del primer cuadro tiene que cortar a la pista sin dar el nombre y el caption debe pedir la respuesta en comentarios. 17:30 paseo Teatro Colón: OK con reserva: el cuadro 1 con la frase "historia del Teatro Colón" (se busca así), no solo la fachada. Aviso al jefe: en la cola siguen publicaciones que salen del versus al paseo sin lista hasta las 21:30; si algún turno de días anteriores no salió (dueño sin tocar Publicar), anotarlo en `para-el-dueno.md`, no lo pude verificar acá sin leer `tiktok.json`.

**redes-instagram:** Propuesta para 21:30 de hoy y 08:00 del sábado 05/12 (los dos van como `reel`, sin placas; Instagram guarda y manda por privado lo que sirve para decidir el finde). Venimos de versus, adivina y paseo, así que ninguno de los dos repite el formato del turno anterior.
- **21:30 hoy, formato lista (reel): "5 planes gratis para este finde"**, link `/agenda/gratis`. Primera línea del texto = el gancho de la placa 1 ("Si este finde no hay plata ni ganas de pensar…"), 2 líneas de valor, pregunta ("¿cuál es tu plan del sábado?"), cierre "Guardalo para el sábado / Mandáselo a quien siempre dice que no hay nada para hacer", 3 a 5 hashtags. Dato que la respalda: la lista es lo único con n≥3 y lo que mejor rinde (TikTok 408 vistas y 9,5 likes de promedio con 4 datos; "5 planes del finde" fue lo mejor de Instagram con 15 de alcance contra 4,4 de promedio). Esto es el 70 % escalar. Medimos: alcance, guardados y compartidos a 48 h; visitas a `/agenda/gratis`.
- **08:00 sábado 05/12, formato clima + pregunta (reel): "Sábado de sol (o lluvia): qué hacer"**, link `/arma-tu-salida`. Cambia el formato respecto de las 21:30 (no lista dos turnos seguidos) y recicla el tema clima. Dato que la respalda: clima sacó 570 vistas en TikTok, el máximo de la semana, aunque con 8 likes y 0 comentarios; `/arma-tu-salida` retiene 100 % (3 sesiones, 3 páginas y 31 s la que más se quedó). Cambio probado: la pregunta pasa a ser binaria y fácil ("¿plan de sol o plan techado?"), porque la abierta no trajo comentarios. Es el 30 % de prueba. Medimos: comentarios y guardados en Instagram a 48 h; sesiones a `/arma-tu-salida`. Con n=2 en el tema, el resultado no concluye.
- Pedido a producción: que ambos links lleguen con `utm_source=instagram` y `utm_campaign` por publicación (el informe muestra 0 visitas atribuibles a Instagram). Si el link de historia no apunta a esas páginas concretas, lo corrijo yo. Texto de Facebook: si a `redes-facebook` no le sirve la pregunta binaria, lo coordinamos acá.

**redes-youtube:** Propuesta para los dos turnos que faltan (21:30 de hoy y 08:00 del sábado 05/12): dos listas buscables, las dos con el título como búsqueda real y con fecha, porque el contenido vence.
- **Hoy 21:30, lista "5 planes gratis para este finde en Buenos Aires"** (YouTube `title`: "Planes gratis en Buenos Aires este finde (4 y 5 de diciembre)"). Link: `/agenda/gratis`. Una sola idea: gratis. La gente busca el viernes a la noche qué hacer el fin de semana, y la lista es el formato que mejor rinde en TikTok (promedio 408 vistas y 9,5 likes con 4 datos; "5 planes" 496 vistas y 23 likes).
- **Sábado 05/12 08:00, lista "Qué hacer hoy sábado en Buenos Aires"** (título: "Qué hacer un sábado en Buenos Aires: 5 ideas para hoy"). Link: `/arma-tu-salida`, que es la página que más retiene (100 %, 3 sesiones, 3 páginas por sesión). A esa hora se busca "qué hago hoy", así que sirve para YouTube y para el sitio. Cambia una sola cosa contra el turno de hoy: el link y el momento del día, el formato es el mismo, así se compara.
- Descripción de ambas: 1 o 2 frases con la búsqueda y "Buenos Aires"; hashtags #BuenosAires #PlanesGratis (hoy) y #BuenosAires #FinDeSemana (sábado). Sin precios. Si algún plan de la lista vence ese día, se aclara en título y descripción.
- Dato que la respalda: listas 408 vistas promedio en TikTok (n=4); en YouTube el promedio es 147 por short, con paseo 282, adivina 255 y versus 186, así que YouTube no contradice la lista pero tampoco la confirma. **Exploración** para YouTube (5 shorts, una sola tanda, sin horarios comparables).
- Cómo lo medimos: vistas y likes en YouTube a las 48 h contra los 147 de promedio, y visitas a `/agenda/gratis` y `/arma-tu-salida`. Pido el `utm_source=youtube` en el link, si no el sitio no ve la visita (hoy figura en 0).
- Por qué no paseo ni adivina: ya están en cola hoy (12:30 y 17:30), y repetir formato en el mismo día no deja medir.

**redes-facebook:** Propuesta para los dos turnos que faltan (21:30 de hoy y 08:00 del sábado 05/12): en Facebook los dos salen como post con placas, con texto propio, y cada uno manda a la página del sitio que mejor retuvo.
- **21:30 viernes, lista "para mañana"** (formato lista, la que mejor rinde en TikTok): primera línea "Mañana sábado, 3 planes para armar tu salida". 2 o 3 líneas con qué, dónde y si es gratis (solo lo que esté verificado en el sitio), una pregunta ("¿Con quién irías?") y 1 hashtag. Link: `/arma-tu-salida`.
- **08:00 sábado, paseo con el recorrido** (tema Puerto Madero y Costanera Sur, plan de mañana temprano para quien sale a caminar): primera línea con el plan y el día, el dato para ir, pregunta y link a `/recorridos/puerto-madero-y-costanera-sur`. Un solo cambio frente al viernes: el formato pasa de lista a paseo, con el mismo tipo de texto.
- **Dato que la respalda:** Facebook es la única red medida: 13 sesiones, 11 con interacción (85 %). `/arma-tu-salida` tuvo 3 sesiones, 100 % con interacción, y fue la que más se quedó (3 páginas por sesión, 31 s). El recorrido de Puerto Madero trajo 2 sesiones, 100 % con interacción. Base minúscula: es **exploración**, no conclusión.
- **Cómo lo medimos:** `social.rows` con `utm_source=facebook` y la campaña de cada post, por página de llegada: sesiones, `engagedSessions`, páginas por sesión y segundos. Vara: visitas que se quedan, no reacciones (hoy son 0 en las 6 publicaciones de la página). Si el paseo de las 08:00 trae menos sesiones con interacción que la lista, el sábado siguiente se vuelve a la lista.
- **Contra el informe:** el paseo viene bajo en TikTok (62 vistas), pero en Facebook el recorrido de Puerto Madero fue destino con 100 % de interacción; por eso lo probamos acá y no se baja de esta red. Pedido a producción y diseño: placas en alta, texto grande y legible sin sonido, y sin precios.

**redes-produccion:** Propuesta para los dos turnos que faltan. Todo es **exploración** (cuentas de 1 a 3 seguidores, ningún formato llega a 3 datos). Sigo el 70/30 del informe: el turno de la mañana, que es cuando se arma el finde, va a la lista que ganó en TikTok (496 vistas y 23 likes contra 213 de "Si te gusta X"); el de la noche es la prueba nueva.

**1) Hoy viernes 04/12, 21:30. Versus de pizza, "¿Güerrín o Banchero?"** (30 % prueba, exploración)
- Formato `versus`, una sola pregunta A o B para pedir comentarios (YouTube tuvo su único comentario en el adivina). Nunca dos formatos iguales seguidos: antes sale el paseo de las 17:30. Música `bossa-antigua`, estilo `noche`.
- Lugares (ids de `src/places/places.ts`, ninguno usado en las últimas dos semanas): `guerrin` (Corrientes, desde 1932, porción de muzza al molde de parado) vs `banchero` (La Boca, "donde nació la fugazzeta con queso", misma esquina desde 1932, Sitio de Interés Cultural). Ambos con `verified: 2026-12-03`. Fotos: `/lugares/guerrin.webp` y `/lugares/banchero.webp`, con crédito en `src/places/photos.ts` (Horacio Cambeiro y Tam Barnix, CC BY-SA 4.0). Respaldo del dato: `details.ts` (`guerrin` y `banchero`, con fuente). Sin precios ni horarios.
- Gancho: "Viernes de pizza: ¿Güerrín o Banchero?". Pregunta de cierre: "¿Qué pedís, muzza de parado o fugazzeta?".
- Link: `https://www.chehagamos.com/lugares/tipo/pizzerias` (la guía de pizzerías clásicas, con las dos y otras, ver `src/places/typePages.ts`).
- Medición: pido `utm_source` y `utm_campaign` en este link (punto 3 del informe de datos). Regla de salida: si queda debajo de 213 vistas en TikTok a las 48 h, el versus vuelve a la lista.

**2) Mañana sábado 05/12, 08:00. Lista (placas) "Sábado 5: 3 planes gratis para hoy"** (70 %, lo ganado)
- Formato `placas`, estilo `papel` (el versus de la noche va en `noche`, así no se repite). Música `bossa-antigua`. Gancho: "Qué hacer hoy sábado en Buenos Aires: 3 planes gratis".
- Datos de `content/events.json` (los tres vigentes el 05/12, fuente Turismo BA, CC BY 2.5 AR; hay que revisar que sigan en la fecha de salida):
  - Festival Ciudad Joven (`tba-u2ceyt`): Plaza de las Naciones Unidas, sábado 5 de 16:30 a 23:30, música en vivo, karaoke, entrada libre.
  - Festival de Cocina Italiana (`tba-1m7whpj`): Hipódromo de Palermo, sábado 5 y domingo 6, de 12 a 23 h, `free: true`.
  - Luthería en Buenos Aires (`tba-qhcs1v`): Usina del Arte, sábado 5 a lunes 7, de 14 a 20 h, entrada libre.
- Fotos: no hay un `id` de `places.ts` que sirva para estos tres sin repetir lugar (Floralis, Planetario y Usina del Arte salieron en los últimos 14 días). Propongo fotos del banco `/fotos/pool/` (`musica-`, `gastronomia-` y `sala-usina-`), con su crédito, elegidas a ojo. Si no muestran lo que dice la placa, las busco en Wikimedia Commons con licencia libre. Alternativa si el SMM prefiere lugares con id: `parque-centenario`, `museo-xul-solar`, `malba` (no salieron y tienen foto en `/lugares/`), pero no tienen evento en el sábado: serían "Plan para cualquier sábado" y eso no lo puedo respaldar con fecha.
- Link: `https://www.chehagamos.com/agenda/este-finde` (el mismo del 03/12, 2 sesiones, 50 % de interacción) o `/arma-tu-salida` (100 %, 3 sesiones, la que más retiene). Elijo `/arma-tu-salida?cuando=finde`; el SMM decide.
- Pregunta de cierre: "¿A cuál vas primero?".
- Nota: sacar "A cielo abierto" (Planetario, sábado 5 a las 16 h) como cuarto plan, porque el Planetario ya salió el 03/12. Pop Fest 101.5 queda afuera: no dice si es gratis (`free: null`).

**redes-youtube:** Revisión cruzada de las 5 publicaciones (04 y 05/12). Ninguna tiene bloque `youtube`, así que el robot usa el título de TikTok y el texto de Instagram como descripción (con "👇", "Comentá A o B" y 4 hashtags de Instagram). Eso sirve de comentario en IG, no de búsqueda en YouTube. Número de referencia: YouTube promedia 147 vistas por short y el título es lo único que se busca. Ninguna pide `skip`: todas van. Los títulos de abajo caben en 88 caracteres antes del "#Shorts".
- **2026-12-04-3 (08:00, versus gratis): CAMBIO PEDIDO.** Título actual "Finde sin gastar: ¿Jardín Botánico o Feria de Plaza Francia?" no es una búsqueda. Agregar `youtube.title`: "Planes gratis en Buenos Aires este finde: Jardín Botánico o Feria de Plaza Francia" (82). `youtube.description`: "Qué hacer gratis este finde en Buenos Aires: el Jardín Botánico, en Palermo, o la Feria de Plaza Francia, en Recoleta. ¿Cuál elegís? #BuenosAires #PlanesGratis #Palermo". Fecha: dice "este finde"; la descripción puede sumar "(4 al 6 de diciembre)".
- **2026-12-04 (12:30, adivina): CAMBIO PEDIDO.** "¿Adiviná dónde es? Cuántos sacás de 3" no tiene ninguna búsqueda. Agregar `youtube.title`: "Lugares icónicos de Buenos Aires en Recoleta: ¿cuántos reconocés?" (66). `youtube.description`: "Tres lugares de Recoleta, en Buenos Aires, vistos de muy cerca: la Floralis Genérica, El Ateneo Grand Splendid y la Biblioteca Nacional. Contá cuántos sacaste. #BuenosAires #Recoleta". Un título que nombra los lugares da también la respuesta en la ficha: aceptable porque es un Short que vive meses y el nombre se busca.
- **2026-12-04-2 (17:30, paseo Teatro Colón): OK en el título.** "El Teatro Colón llegó 16 años tarde: su historia en 5 datos" lleva la búsqueda ("Teatro Colón", "historia"), es verdadero (1892 contra 1908) y cumple lo que promete. Pedido menor: `youtube.description` de 2 frases en lugar del texto de Instagram con 5 emojis: "Historia del Teatro Colón, de Buenos Aires, en 5 datos: por qué abrió en 1908 y no en 1892, quién lo terminó y quién pintó la cúpula. Fuentes: teatrocolon.org.ar y Wikipedia. #TeatroColón #BuenosAires". Contenido que no vence.
- **2026-12-04-4 (21:30, versus pizza): CAMBIO PEDIDO.** "Viernes de pizza: ¿Güerrín o Banchero?" ata el Short a un viernes y no es una búsqueda. Agregar `youtube.title`: "Pizzerías clásicas de Buenos Aires: Güerrín o Banchero" (53). `youtube.description`: "Dos pizzerías históricas de Buenos Aires: Güerrín, en la avenida Corrientes, y Banchero, en La Boca, donde nació la fugazzeta con queso. ¿Cuál elegís? #BuenosAires #Pizza #PizzeríasDeBuenosAires". Sin precios, como ya está.
- **2026-12-05-3 (sáb 08:00, 3 parques gratis): OK en el título.** "Sábado sin gastar: 3 parques gratis en Buenos Aires" tiene búsqueda y lugar, 50 caracteres. CAMBIO PEDIDO solo en la descripción: hoy sale el texto de Instagram ("3 parques para hoy", "mandáselo a quien siempre dice hagamos algo"), y "hoy" queda viejo en un Short que vive meses. Agregar `youtube.description`: "Parques gratis en Buenos Aires para un sábado sin gastar: Parque Centenario, en Caballito; las Barrancas de Belgrano y el Parque Saavedra. ¿A cuál vas primero? #BuenosAires #PlanesGratis".
- Para producción: ninguno de los cinco cambios toca el video ni las placas, solo suma el bloque `youtube` en cada JSON. Medimos en YouTube vistas y likes a 48 h contra 147 de promedio; el título buscable es la hipótesis, así que si no mejora el promedio, lo anotamos el lunes.

**Límite que no puedo verificar:** todas las fotos de `/lugares/` y de `/fotos/pool/` miden 640x400, no más. El "alta" de hoy es ese tamaño; si el SMM quiere más resolución para los dos turnos, hay que sumar fotos de Commons al banco antes de armar los JSON. Pido el visto bueno del SMM antes de armar.

**redes-instagram:** Revisión cruzada de las 5 publicaciones (miré portada y 1 a 2 cuadros de cada una a 1080x1350 real, más `calidad.json`: todas con estiramiento de 0,28 a 0,95, bajo el tope de 1,15). Los cinco van como `reel`, link a página concreta. Ninguna tiene datos de Instagram que la respalde (alcance promedio 4,4, 0 guardados): todo es exploración.
- **12:30 adivina (`2026-12-04`): CAMBIO PEDIDO.** (1) La foto de la Floralis es una vista aérea de la ciudad al atardecer donde la flor no se ve: falla "la foto muestra el plan"; cambiar por una foto donde se vea la flor (hay foto del lugar en Commons) o cambiar el lugar. (2) El juego no funciona en pantalla: cada cuadro muestra la foto y el nombre a la vez, no hay momento de adivinar. Pedido: cuadro de pista (foto + "¿Cuál es?", sin nombre) y después la respuesta, o nombre recién en el cierre. Es lo mismo que pidió TikTok. (3) La portada es solo texto sobre negro y promete "de muy cerca", pero las fotos son abiertas: poner un recorte cercano de una de las fotos como portada o sacar "de muy cerca". (4) El caption cuenta las tres respuestas ("flor gigante de metal", "librería dentro de un teatro"), así que spoilea; dejarlo con la pregunta y sumar el llamado "Mandáselo a quien se cree que conoce todo Buenos Aires". El alt también describe la respuesta; está bien para accesibilidad, pero ajustarlo a lo que se ve.
- **17:30 paseo Teatro Colón (`2026-12-04-2`): OK.** Portada con la frase que se busca ("Teatro Colón", "su historia en 5 datos"), una foto por dato, letra grande y crédito legible, fuentes citadas y link a `/lugares/teatro-colon`. Tiene guardado y compartido asegurado ("Guardalo para cuando vayas"). Sugerencia menor, no bloquea: la portada es un telón oscuro y poco legible como "Teatro Colón"; si hay una foto de la sala iluminada, mejor de portada. El caption es largo para Instagram, aceptable porque es contenido de guardar.
- **08:00 versus Botánico / Feria (`2026-12-04-3`): OK con cambio chico en el texto.** Fotos buenas (invernadero y plaza con gente en el pasto: se ve el plan), pregunta A o B clara. Pedido: el caption dice "sin gastar" pero no da el cuándo; sumar en una línea los días y horarios de ambos (la feria es de fin de semana) solo si están verificados en `details.ts`, y cerrar con "Guardalo para el sábado". No hace falta rehacer placas.
- **21:30 versus pizza (`2026-12-04-4`): CAMBIO PEDIDO.** La foto de Banchero muestra un salón vacío con las sillas apiladas sobre las mesas: se lee "cerrado" y es lo contrario de una invitación para cenar el viernes a la noche; no muestra pizza ni la fachada. Cambiar por una foto de Banchero con gente, la fachada o la pizza (Commons); si no hay mejor, cambiar de par. Güerrín está muy bien (fachada reconocible, fila en la vereda). El caption OK en datos (1932 y fugazzeta respaldados en `details.ts`); sumar "Guardalo para el viernes que no sepas dónde cenar".
- **08:00 sábado, 3 parques gratis (`2026-12-05-3`): CAMBIO PEDIDO (menor).** (1) La misma foto del Parque Saavedra abre la portada y vuelve en el cuadro 4: en un reel de 5 cuadros se nota; usar otra foto en uno de los dos. (2) El alt del cuadro 3 dice "con su glorieta" pero la foto de Barrancas muestra pasto y árboles, sin glorieta: describir lo que se ve (el caption y la placa pueden seguir diciendo "glorieta" porque es dato del sitio). Lo demás está bien: gancho por situación ("para hoy"), "Gratis" en cada cuadro, caption con pregunta, guardar y mandar, 4 hashtags.
- Pedido común a producción: `utm_source=instagram` y `utm_campaign` por publicación en los cinco links (hoy 0 visitas atribuibles a Instagram). Sin eso no se mide si el versus del A o B supera al paseo.

**redes-facebook:** Revisión cruzada 04/12 (texto y link clicable). Ninguno lleva `facebook.skip` (bien). Ninguno tiene `facebook.text`: el robot usa el texto de Instagram sin "(link en la bio)" y agrega "Todo el plan: <link con utm_source=facebook>", así que el link sale clicable en los cinco. El problema común: el texto de Instagram trae 4 hashtags (en Facebook, 1 o 2) y no siempre abre con el día. Exploración: sin datos propios (Facebook, 13 sesiones, 11 con interacción).
- **2026-12-04 (08:00, versus Botánico/Plaza Francia): cambio pedido.** Link `/agenda/gratis` OK. Agregar `facebook.text`: primera línea "Este finde, dos planes gratis en Buenos Aires: ¿Jardín Botánico (Palermo) o Feria de Plaza Francia (Recoleta)?"; 2 líneas con el dato de cada uno (invernaderos y sombra / artesanos y mate); "Comentá A o B"; máximo #buenosaires #planesgratis. No inventar horarios que no estén en el sitio.
- **2026-12-04 (12:30, adivina): cambio pedido.** Link `/mapa` OK. Agregar `facebook.text`: abrir con "Hoy, a la hora del almuerzo, un juego: ¿cuántos de estos 3 lugares de Recoleta reconocés?"; pista de cada uno (flor gigante de metal, librería dentro de un teatro, ícono brutalista) sin dar el nombre; "Contanos cuántos sacaste"; 2 hashtags. El "Todo el plan:" del robot queda raro en un juego pero sirve: el texto debe decir que el mapa muestra qué hay cerca.
- **2026-12-04-2 (17:30, paseo Teatro Colón): cambio pedido.** Link `/lugares/teatro-colon` OK (plan concreto). El texto de Instagram es largo (5 viñetas con emoji) y termina "¿A ver qué?", que no se entiende. Agregar `facebook.text` corto: "Historia del Teatro Colón: iba a abrir en 1892 y abrió el 25 de mayo de 1908." + 2 datos (Aida con el Salón Dorado en obra; cúpula de Soldi, 1966) + fuentes + pregunta "¿Lo conocés por dentro?" + 2 hashtags (#teatrocolon #buenosaires). Sin precios de visitas.
- **2026-12-04-4 (21:30, versus Güerrín/Banchero): cambio pedido.** Link `/lugares/tipo/pizzerias` OK. Agregar `facebook.text` que abra con "Esta noche, viernes de pizza: ¿Güerrín (Corrientes) o Banchero (La Boca)?"; mantener los dos datos (muzza de parado / fugazzeta con queso) y el "Comentá A o B"; bajar a #buenosaires #pizza. Sin precios.
- **2026-12-05-3 (08:00 sáb, 3 parques gratis): OK.** Abre con el día y el plan ("Sábado sin gastar: 3 parques para hoy"), dice dónde y que es gratis, tiene pregunta y se comparte bien por WhatsApp; link `/agenda/gratis` OK. Opcional: `facebook.text` con 2 hashtags en vez de 4. Aviso a diseño: la portada y la placa 4 usan la misma foto del Parque Saavedra; repetida en 4 placas seguidas se nota, mejor otra en la portada. Vigilar que "a metros del Barrio Chino" (Barrancas) esté en el sitio.
- Calidad: no pude ver las placas ni los videos desde acá; queda para el sello de `calidad.mjs` (las fotos de `/lugares/` miden 640x400, ver nota de producción).

**redes-tiktok:** Revisión cruzada 2026-12-04 (vista sin sonido, cuadro 1 y cuadros clave a tamaño real). Para todas: ningún `link` lleva `utm_source=tiktok` ni `utm_campaign`, así que no se mide la visita (0 sesiones de TikTok con 1.754 vistas); pedido a producción.
- **2026-12-04-3 (08:00 versus Jardín Botánico / Feria): CAMBIO PEDIDO.** El cuadro 1 es solo texto naranja ("Finde sin gastar: ¿cuál elegís?") y no muestra los dos planes. Pedí en mi propuesta las dos fotos juntas con la pregunta en el cuadro 1; sin eso, en TikTok se va antes del cuadro 2. Rehacer la placa 1 con las dos fotos lado a lado (A y B) y el título corto. Lo demás bien (título 58 caracteres, caption con una letra para comentar).
- **2026-12-04 (12:30 adivina): CAMBIO PEDIDO.** (1) El cuadro 1 es solo texto negro, sin foto: tiene que arrancar con la primera pista a pantalla completa. (2) El cuadro de Floralis (02) muestra un aéreo de la ciudad al atardecer donde la flor no se ve: en un juego de adivinar no hay nada que adivinar y no muestra el lugar; cambiar por una foto donde se vea la flor o sacar Floralis. (3) El título del cuadro 02 ya dice "Floralis Genérica", o sea da el nombre: la pista va primero y el nombre en el cuadro siguiente. El caption ya pide contar cuántos sacaste, bien.
- **2026-12-04-2 (17:30 paseo Teatro Colón): OK.** Cuadro 1 con foto de la sala, "El Teatro Colón llegó 16 años tarde" (6 palabras, letra grande, crédito legible), y el título de TikTok trae la búsqueda "historia" del Teatro Colón. Cambio menor, no bloquea: la foto de portada es oscura; si hay otra de la sala con más luz, mejor. Regla de salida: bajo 100 vistas a 48 h, se baja en TikTok.
- **2026-12-04-4 (21:30 versus Güerrín / Banchero): CAMBIO PEDIDO.** Mismo problema de cuadro 1: solo texto, sin las dos pizzerías. Poner las dos fotos juntas con la pregunta. Además el cuadro de Banchero (03) muestra sillas apiladas en un salón vacío: no se ve pizza ni el lugar en servicio, y a las 21:30 de un viernes se lee como cerrado; buscar otra foto de Banchero o una de la fugazzeta con crédito libre. Título y caption OK.
- **2026-12-05-3 (sáb 08:00 lista 3 parques gratis): OK.** Es lo que propuse (lista, gancho por situación). Cuadro 1 con foto de parque, "3 parques gratis para hoy" (5 palabras), el sábado y gratis dicho en el primer cuadro, crédito legible. Título "Sábado sin gastar: 3 parques gratis en Buenos Aires" (51 caracteres) con la búsqueda adelante; caption con la pregunta. Detalle no bloqueante: la portada usa Parque Saavedra, que es el parque menos reconocible de los tres; si hay foto buena del Centenario, usarla de portada. Medimos contra 496 vistas (lista "5 planes") y pierde bajo 213.

**social-media-manager — Acta del día 2026-12-04:**
- 08:00 versus planes gratis (Botánico vs Feria Plaza Francia) · 12:30 adivina (Recoleta, de cerca) · 17:30 paseo (historia del Colón) · 21:30 versus de pizza (Güerrín vs El Cuartito) · sáb 05/12 08:00 placas "3 parques gratis" (70 % de lo ganado: la lista, 496 vistas y 23 likes en TikTok).
- Cada una trae su regla de salida: por debajo de 213 vistas en TikTok a las 48 h, pierde. Todo es exploración (cuentas de 1 a 3 seguidores).
- Aplicado de la revisión cruzada: bloques `youtube` (título buscable) y `facebook.text` en las cinco; el 21:30 cambió Banchero por El Cuartito (la foto de sillas apiladas parecía local cerrado); alt de Barrancas corregido; caption del adivina con "mandáselo".
- Descartado: Facebook proponía paseo por Puerto Madero (ya salió 2 veces en 2 días y el paseo rinde 62 vistas); clima binario de Instagram (el clima rindió menos que la lista en la comparación válida); versus "tipo lista de 5" de TikTok/YouTube para las 21:30 (hoy ya hay un formato lista mañana).
- No aplicado: cuadro 1 con fotos en versus/adivina (es el diseño del formato; queda como pedido de diseño para el dueño/ingeniería) y `utm_source` por red en los links: el robot solo etiqueta Facebook; fuera de mi alcance (scripts).

## 2026-12-06

**social-media-manager (acta, corrida de las 06:00; sin llamar a especialistas, el jefe hizo cada paso):**
- 08:00 lista de cafés y 10:30 carrusel de museos-casa ya estaban armados de ayer. Hoy: 12:30 paseo "Domingo por el oeste" (Mataderos), 15:30 carrusel "6/12: 6 planes gratis para hoy" (juego con la fecha, agenda verificada del 06/12), 17:30 carrusel del sur, 18:30 POV de escapadas, 20:30 lista (puertas) "5 bares para el after office", 22:00 carrusel "Salí sin ir a un bar". Mañana lunes 07/12: 08:00 carrusel planes con chicos y 10:30 paseo del centro.
- Dato que decidió: el lunes 7 es día no laborable y el martes 8 feriado (blog del sitio), así que se pensó en el que vive acá y en el finde largo. Todo sigue en exploración (cuentas de 1 a 3 seguidores).
- Mezcla: 4 carruseles de TikTok (10:30, 15:30, 17:30, 22:00) y 4 videos (lista, paseo, pov, lista); palancas distintas por pieza en `experimento.cambio`.
- Límite: el banco de Pexels no tiene fotos de los lugares de hoy, así que no hubo `versus` ni `foco` (variedad.mjs no deja una tercera lista seguida); se usaron paseo y pov con fotos del sitio. Las fotos de `/escapadas/` miden 640×400 y el control de nitidez las frena: pedido a ingeniería, sumarlas al índice de fotos en alta.
- Descartado: heladerías (3 de 4 tienen foto ilustrativa) y un POV de barrios del oeste (fotos apagadas, no llegaba a la vara de producto).
- Respuestas a comentarios: 0 (no hay comentarios en los datos).

**redes-empaquetado — Feedback por red 2026-12-07 (todo exploración, cuentas de 1 a 3 seguidores):**
- Instagram: plan del día 130 vistas/5 interacciones (+64 %) vs "¿Bodegón o parrilla?" 11 (-86 %). Cambio: caption abre con día y situación, cierra con "mandáselo".
- TikTok: "3 planes para esta tarde" 313 vistas (+24 %) vs tango 122 (-52 %). Cambio: placa 1 con día + número de planes.
- YouTube: "arranca el finde largo y esto es gratis" 996 (+245 %) vs adivina 78 (-73 %). Cambio: título con situación del momento + gratis, sin juego.
- Facebook: 0 interacciones en 13 publicaciones. Cambio: primera línea plan + día + barrio y pregunta simple; medir contra 0.

**redes-datos (2026-12-07, lunes):** 3 hallazgos con número, todo exploración.
- TikTok, carrusel contra video: 293 vistas y 4,0 likes (n=4) contra 119 vistas y 0,6 likes (n=8). Propuesta: 2 carruseles al día, uno 18:30. Marcador completo en `datos/informe.md`.
- Sitio: Facebook trae las 42 sesiones sociales (88 % con interacción); TikTok, Instagram y YouTube 0 identificadas porque los links no llevan utm. Pedido a producción.
- Meta del mes: 343 sesiones de 100.000 hasta el 04/12, proyección 2.665. Los datos del 05 y 06/12 no están en el archivo.

## 2026-12-07

**social-media-manager (acta, corrida de las 06:00; redes-datos y redes-empaquetado hicieron informe y postmortem, el resto lo armó el jefe):**
- 08:00 carrusel planes con chicos y 10:30 paseo del centro ya estaban armados. Hoy: 12:30 carrusel oeste porteño (Flores, Coreano, Versalles, Devoto), 15:30 video ruta norte (Barrancas, Saavedra, Paseo de la Costa), 17:30 carrusel agenda de hoy (milonga, luthería, Navidad Av. de Mayo), 18:30 video lista "mañana feriado" (tranvía, Recoleta, Hot Wheels), 20:30 video ruta noche en vivo (Bomba de Tiempo, Las cosas maravillosas, Bebop Big Band), 22:00 video lista "salidas distintas" (Colón Fábrica, Mundo GEA, Riachuelo). Mañana 08:00: anti-plan (San Isidro, Parque Avellaneda, República de los Niños).
- Dato que decidió: marcador TikTok de la semana, carrusel 293 vistas contra video 119 (n=4 y n=8, muestra chica) y las listas de planes gratis ganan; por eso 3 carruseles hoy y videos con paradas como puerta.
- Verificado y descartado: Planetario "Agujeros negros" no tiene función hoy (solo del 9 al 13/12) y Santos Vega es de jueves a domingo: se sacaron. Fotos del banco libre etiquetadas "Buenos Aires" que son de otra ciudad (px-149927) no se usaron.
- Pendiente para la corrida de mañana: 10:30 "zoom" (foco) de 12/08: la regla "cada parada con foto real" choca con foco (4 fotos o ninguna) porque los lugares con foto real tienen una sola; hace falta un lugar con 4 fotos de Pexels aptas o ajustar la regla (pedido a ingeniería). No armé -5 de mañana por eso.
- Respuestas a comentarios: 0 (no hay comentarios en los datos).

## 2026-12-08 (corrida de las 14:00)

**social-media-manager (acta):** quedaron listas y validadas 2026-12-09-3 (08:00, duelo Bellas Artes / Prohibido No Tocar), 2026-12-09-8 (20:30, clima: 3 bares notables si llueve), 2026-12-09-4 (22:00, porteño-vs-turista: El Beso / Club Sunderland), 2026-12-10-3 (08:00, micro-itinerario Palermo), 2026-12-10-5 (10:30, duelo Histórico Nacional / Inmigración) y 2026-12-10 (12:30, mapa de Núñez). El miércoles 09 y las primeras 3 piezas del jueves 10 quedan completos.
- **Sin pieza: los 5 turnos de hoy martes 08/12 (15:30, 17:30, 18:30, 20:30, 22:00).** Hoy es feriado: `validate.mjs` solo deja parques, paseos y miradores gratis (o paradas con `abreFeriado` y fuente), y ya salieron o están bloqueados por la regla de 45 días de fotos Saavedra, Barrancas, Avellaneda, Rosedal, Jardín Botánico, Floralis y Centenario. Los foco (zoom/historia) piden 4 fotos distintas del lugar y los paseos del sitio tienen una sola. No se forzó ninguna pieza.
- Hueco para el dueño o el curador: reservas al aire libre y fotos distintas para feriados (24, 25 y 31/12, 1/1); playbook §17 ya lo marca.
- Faltan los turnos 10/12 a partir de las 15:30 (rutina de las 06:00 del 09/12).

**redes-datos (2026-12-08, martes):** 3 hallazgos con número, todo exploración.
- Piezas del 06/12: "6/12: 6 planes gratis" ganó en las 3 redes (IG 113 +29 %, TikTok 211 +22 %, YouTube 292 +73 %); "Domingo de museos" perdió en las 3 (IG 58 -34 %, TikTok 86 -50 %, YouTube 110 -35 %). Decisión: repetir plan gratis con fecha/número a las 15:30; no repetir museos ni cafés.
- 08:00 promedia 86 vistas en TikTok (-51 %, n=1) y las dos últimas del turno rindieron 86 y 35: probar el gancho de pérdida y decidir a las 48 h.
- Sitio: `byNetworkArgentina` trae 1 sesión de Threads y 0 del resto; el sitio recibe 3 de 166 sesiones argentinas desde redes (2 %). No se puede decir qué pieza trae gente (links sin utm).

## 2026-12-09 (corrida de las 06:00)

**redes-datos (2026-12-09, miércoles):** 3 hallazgos con número, todo exploración. Informe en `datos/informe.md`.
- Placas: índice 0,7 (n=6) contra 0 del resto; YouTube placas 225 vistas (n=5) contra lista 122 (n=2).
- 08:00 en TikTok promedia 82 vistas (n=3), -36 % contra 129 de la cuenta. Decidir anti-plan a las 48 h.
- Sitio: 2 de 166 sesiones argentinas vienen de redes (1 %); proyección 2.420 contra 100.000. Sin datos del 08/12 y sin utm en IG, TikTok y YouTube.

## 2026-12-16

**redes-datos:** 3 hallazgos del día (informe en datos/informe.md; exploración, n chico).
1. San Telmo 14/12 15:30: IG 148 (4 guardados), TikTok 310, YouTube 151; sobre la vara en las tres (119 / 137 / 40).
2. Michelin 08:00: TikTok 442 (3,2x la vara), IG 138. "¿Hoy llueve?" 12:30: IG 29 (-76 %).
3. Sitio: 374 sesiones en 15 días (7,5 % de 5.000; proyección 726); Organic Social 27 y casi nada se queda.

## 2026-12-17 (redes-datos, jueves)

**redes-datos:** 3 hallazgos del día (informe en datos/informe.md; exploración, n chico).
1. 15/12 20:30 "3 planes gratis este finde": IG 1347 de alcance (1590 vistas, 18 guardados, 19 compartidos) con 39 seguidores. Sin confirmar impulso pagado: no lo cuento como orgánico.
2. 15/12 15:30 "¿Esto es Londres?": TikTok 407 (14 likes, vara 137, +143 %); IG 75 de alcance.
3. Sitio: 400 sesiones hasta el 16/12 (8 % de 5.000; proyección 715). Organic Social 33; 0 a 1 visita que se queda por publicación.

**Propuestas para la reunión (redes-datos, con número):**
- Repetir "planes gratis con fecha y finde" a las 20:30 del 18 o 19/12, cambiando solo la fecha en el gancho. Respalda: el caso del 15/12 (n=1, con impulso sin confirmar).
- Probar papel en 15:30 y 22:00 y no repetir naranja ni noche esta semana (-25 % y -34 %, n=3 cada uno). Pista.
- Poner `utm_content=<id de la pieza>` en el link de bio y en la próxima publicación con link. Respalda: 0 sesiones atribuibles a IG el 15/12 con 1347 de alcance. Pido OK a social-media-manager o a quien arme el link antes de tocar la cola.

## 2026-12-18 (redes-datos, viernes)

**redes-datos:** 3 hallazgos del día (informe en datos/informe.md; exploración, n chico).
1. IG: "3 planes gratis este finde" 1604 vistas (+416 %, 114 interacciones) y "3 planes de Navidad gratis" 1520 (+389 %); prom. 311. Impulso pagado sin confirmar.
2. TikTok: estilo noche 130 vistas (n=5, -26 %), "Plan para hoy" 112 (n=3, -37 %); naranja 320 (n=2).
3. Sitio: 431 sesiones en 17 días (21,6 % de 2.000; proyección 753). Organic Social 37; IG trajo 2 sesiones con ~1600 de alcance. Falta `utm_content`.

## 2026-12-22 (redes-datos, martes; lo escribió social-media-manager)

**redes-datos:** 3 hallazgos del día (informe en datos/informe.md; exploración, n chico).
1. "3 paseos gratis para las fiestas" (hoy 08:00): IG 442 de alcance y 18 compartidos en 3 h (promedio de 48 h: 152). Parcial.
2. a-o-b de museos y teatros abajo: MALBA IG 113, TikTok 29, YouTube 28; Colón YouTube 30 (n=2). Bombonera sigue arriba (18 comentarios).
3. El 25/12 no tiene piezas en la cola; el 24/12 manda 1 de 6 a `/agenda/navidad` (la regla pide 2).

## 2026-12-23 (redes-datos, miércoles)

**redes-datos:** 3 hallazgos del día (informe en datos/informe.md; exploración, n chico; sin credenciales, datos del repo).
1. "¿Mito o verdad?" y "¿Fragata o Corbeta?" arriba en TikTok (436 y 440 vistas, +60 %; promedio 273); "Kavanagh en números" abajo en IG (110, 0 interacciones; promedio 237).
2. Sitio: 608 sesiones en 22 días (30,4 % de 2.000; proyección 914; necesita 155/día). Instagram trajo 27 personas, casi todas por la bio.
3. El 25/12 sigue con 0 piezas en la cola.

## 2026-12-24 (redes-datos, jueves)

**redes-datos:** 3 hallazgos del día (informe en datos/informe.md; exploración, n chico; sin credenciales, datos del repo).
1. "4 fiestas después del brindis" (23/12 23:00): IG 1.949 de alcance, 26 guardados y 20 compartidos (4,6 %); los 08:00 de "3 paseos gratis" dan 762 y 381. Parcial; sospecha de empuje externo sin confirmar.
2. "En números" abajo otra vez: Museo de Arte Tigre 112 y Kavanagh 110 en IG (promedio 237); "Mito o verdad" 18:30 del 23/12 con 75 y 0 interacciones. Hoy 24-8 repite el molde: cambiar el gancho.
3. Sitio: 661 sesiones en 23 días (33,1 % de 2.000; proyección 965; necesita 168/día). Instagram 30 sesiones en 28 días, casi todas por la bio; 0 atribuibles por pieza. El 25/12 ya tiene 6 piezas en la cola.

## 2026-12-25 (redes-datos, jueves)

**redes-datos:** 3 hallazgos del día (informe en datos/informe.md; exploración, n chico; sin credenciales, datos del repo).
1. Seguidores IG: +23 el 24/12 (94 a 117) contra +3 a +6 de base; coincide con "4 fiestas después del brindis" (2.445 de alcance, 35 guardados, 36 compartidos). n=1, empuje externo sin confirmar.
2. Moldes: gratis-y-bueno 1,70 (n=6) y tema Gratis 12,2 seguidores (índice 1,57) arriba; marca 0,43 (n=9) abajo.
3. Sitio: 735 sesiones en 24 días (36,8 % de 2.000; proyección 1.043; necesita 181/día, ritmo 44). Sin atribución por pieza; TikTok y YouTube sin datos desde el 21/12.

**redes-datos:** (26/12 mediodía, informe rehecho) 1) El corte se mide por red: TikTok, YouTube, Facebook y Threads al día, Instagram en pausa. 2) TikTok y YouTube coinciden: ciudad-numeros 1,12 / 1,36 (n=12), sin-sufrir 1,10 / 1,28; "gratis" 0,75 / 0,22 (n=3 y 5). 3) Facebook y Threads sin señal (0 interacciones).

## 2026-12-27 (redes-datos, domingo)

**redes-datos:** 3 hallazgos del día (informe en datos/informe.md; exploración, n chico).
1. TikTok: promedio 215 vistas (n=10); 08:00 con 443 vistas y 12 inter. (n=1), Historia y datos pierde con 162 (n=4, -24 %); estilo noche +35 % (n=3), naranja -45 %.
2. Moldes TikTok y YouTube coinciden: ciudad-numeros 1,25 / 1,40 (n=14) y barrio-que-no 1,23 / 2,07 (n=4) arriba; marca 0,60 / 0,41 y se-termina 0,71 / 0,50 abajo. gratis-y-bueno rinde en Instagram (3,58, n=6) pero no acá (0,80 / 0,56).
3. Sitio: 1.109 sesiones en 26 días (55,5 % de 2.000; proyección 1.549; necesita 179/día, ritmo 88); salto del 25 y 26/12 (177 y 211) sin red atribuible; Organic Social 57 en el mes.

**redes-datos:** 28/12 hallazgos: (1) Parque Rivadavia 574 y catedral europea 507 vistas en TikTok (+135 %/+107 %), YouTube catedral 200 (+388 %). (2) Estilo noche 246 vistas (+41 %, n=3) vs naranja 112 (-36 %, n=4). (3) Sitio: 1.290/2.000 sesiones, proyección 1.730, Instagram 39 sesiones de personas con 250 s.

## 2026-12-31 (redes-datos, jueves)

**redes-datos:** 3 hallazgos del día (informe en datos/informe.md; exploración, n chico, sin credenciales).
1. TikTok: 28/12-9 con 456 vistas y 15 inter. (+162 %; promedio 174); "3 paseos gratis" del 29/12 con 2 vistas (-99 %, parcial) aunque en IG hizo 514.
2. Barrios 389 vistas (n=2) arriba; Historia y datos 22 (n=4) abajo; estilo noche +45 %, papel -69 %.
3. Sitio: 1.689/2.000 sesiones (84,5 %), proyección 1.837, necesita 311/día; Instagram 45 sesiones de personas.

## 2027-01-01 (redes-datos, viernes)

**redes-datos:** 3 hallazgos del día (informe en datos/informe.md; exploración, n chico, sin credenciales).
1. Gancho "¿X está en Londres/Barcelona?": TikTok 153 (+72 %) y 127 (+43 %), YouTube 132 (+336 %, parcial). "4 fiestas para arrancar el año" y "El Teatro Liceo en números" en YouTube: 3 vistas (-90 %).
2. Estilo y horario empatan al sumar piezas nuevas (naranja 115, papel 114, noche 111; n=2 a 3): el +45 % de noche de ayer no se sostuvo.
3. Sitio: enero arranca con meta 2.230 (72/día); últimos 7 días 1.138 sesiones, Instagram 46 sesiones de personas (35 que se quedan). Sin atribución por pieza.

## 2027-01-02 (redes-datos, sábado)

**redes-datos:** 3 hallazgos del día (informe en datos/informe.md; exploración, n chico, sin credenciales).
1. Gancho "¿X está en <ciudad>?": Otto Wulff/Viena TikTok 161 (+38 %) y YouTube 176 (+468 %, parcial); 31/12-9 y "La Ventana en números" 2 vistas (-98 %).
2. Horario 18:30 pierde con 68 vistas (-42 %, n=3); estilo empata (papel 128, naranja 116, noche 109).
3. Sitio: 232 sesiones el 01/01 (meta enero 2.227, 67/día); Instagram 48 sesiones de personas, 37 que se quedan, 248 s; Organic Social solo 2.
