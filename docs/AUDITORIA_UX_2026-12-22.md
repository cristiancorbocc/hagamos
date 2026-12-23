# Auditoría de UX/UI — 22/12/2026

Recorrido de www.chehagamos.com en producción (celular 320 a 375 px, compu 1440 px, claro y oscuro), con Analytics bloqueado.
Nota: **14/20** (accesibilidad 3, rendimiento 1, claro y oscuro 4, adaptación a pantallas 3, integridad 3). El guardián venía dando 18: sus controles no miden cuánto tarda la página en responder ni si un texto se sale de su tarjeta.
Estado: **primera tanda hecha el 22/12/2026** (UX-01, 02, 04, 05, 06, 07, 08, 11 y 17). **UX-03 (buscador), UX-09 (botones de la ficha), UX-10 (sin resultados y 404) UX-12 (una sola puerta), UX-14 (títulos), UX-15 (fichas con poca información) y UX-16 (páginas largas) también hechas el 22/12/2026. UX-13 (Lugares en el menú), el 23/12/2026.** Los 17 hallazgos están hechos.

## Hallazgos

### UX-01 · La página se ve lista, pero no responde (primero, esfuerzo medio)
- **Qué pasa:** Al abrir cualquier sección, el navegador busca planes repetidos comparando todos contra todos. Mientras lo hace, los toques no responden. Pasa hasta en la ficha del MALBA, que casi no usa la agenda.
- **Evidencia:** Bloqueo de 0,9 a 1,6 s en compu y de unos 5,5 s simulando un celular 4 veces más lento. En una prueba aislada, recordar los títulos ya procesados bajó esa tarea de unos 740 a 230 ms, con el mismo resultado.
- **Arreglo:** Dejar los repetidos resueltos cuando se arma el sitio, para que el celular no haga ese trabajo. Mientras tanto, guardar en memoria cada título ya procesado.
- **Dónde:** `src/events/importer.ts (titleKey, dedupeDetallado); src/events/agenda.ts (setAgendaData); src/main.tsx`

### UX-02 · “Mi lista” dice que está vacía cuando no lo está (primero, esfuerzo chico)
- **Qué pasa:** Guardás un plan, entrás a Mi lista y al principio dice “Todavía no guardaste ningún plan”. Cuando termina de cargar aparece el plan, pero abajo sigue un segundo bloque con “(0)” y otro mensaje de vacío.
- **Evidencia:** Probado con un plan guardado de verdad: a los 0,5 s decía vacía; en la lectura siguiente, 2,5 s después, el plan ya estaba.
- **Arreglo:** Mostrar “Cargando tu lista…” hasta leer lo guardado. Una sola lista, y esconder “Planes” y “Hechas” si no tienen nada.
- **Dónde:** `src/pages/SavedPage.tsx`

### UX-03 · El buscador no perdona un error de tipeo (primero, esfuerzo medio)
- **Qué pasa:** Entiende muy bien las preguntas (“este finde con chicos” da 152 resultados), pero una letra mal escrita deja a la persona sin nada.
- **Evidencia:** “pizeria”: 0. “teatro colom”: 0. “bolichess”: 0. “piza”: 2, aunque hay muchas más pizzerías.
- **Arreglo:** Tolerar una o dos letras de diferencia contra nombres, barrios y tipos, y avisar “Mostramos pizzería”. Sumar sinónimos (resto, boliche, birra).
- **Dónde:** `src/search/interpretar.ts (aciertos); src/pages/SearchPage.tsx`

### UX-04 · En Agenda y Lugares hay que bajar para ver un plan (primero, esfuerzo chico)
- **Qué pasa:** La primera pantalla del celular es texto y filtros. El párrafo de cifras ocupa siete renglones en Agenda; en Lugares son dos párrafos.
- **Evidencia:** En una pantalla de 812 px, la primera actividad empieza a los 748, justo detrás de la barra de abajo. En Lugares, el primer grupo empieza después de la primera pantalla.
- **Arreglo:** Título, cuándo, filtros y planes. El resumen se queda entero, debajo de la primera tanda, para no perderlo en Google.
- **Dónde:** `src/pages/AgendaPage.tsx; src/pages/PlacesPage.tsx`

### UX-05 · La barra de abajo se mezcla con el texto (primero, esfuerzo chico)
- **Qué pasa:** Lo que pasa por detrás se lee a través de la barra y ensucia los nombres de las secciones, en claro y en oscuro.
- **Evidencia:** El código pide un desenfoque, pero al armar el sitio queda solo la versión para Safari. El navegador de la prueba (Chromium) informa “sin desenfoque”.
- **Arreglo:** Fondo sólido. Se lee mejor y le cuesta menos al celular.
- **Dónde:** `src/styles/app.css:1719 y 1801`

### UX-06 · Textos que se salen de su tarjeta en la portada (después, esfuerzo chico)
- **Qué pasa:** “Con amigos” y “Planes empresariales” pasan el borde en celulares angostos.
- **Evidencia:** A 360 px de ancho sobresalen 6 y 8 px. A 375 px quedan pegados al borde.
- **Arreglo:** Achicar el ícono o el espacio en pantallas angostas y sumar un control automático de textos que desbordan.
- **Dónde:** `src/styles/app.css; scripts/qa-flujos.mjs`

### UX-07 · Filas de botones corridas (después, esfuerzo chico)
- **Qué pasa:** Los botones arrancan 16 px más adentro que el título y se cortan antes del borde. Parece un error de alineación.
- **Evidencia:** Medido en Portada, Agenda, Buscar y Escapadas: el título empieza en 16 px y los botones en 32.
- **Arreglo:** Que todas usen la misma regla que ya usa bien la fila de categorías de la Agenda.
- **Dónde:** `src/styles/app.css (.chip-row, igual que .rail-scroller)`

### UX-08 · “Armá tu salida” salta mientras carga (después, esfuerzo chico)
- **Qué pasa:** El plan se corre hacia abajo cuando ya lo estás leyendo, y el título queda pegado a la caja de arriba.
- **Evidencia:** Salto de 0,16 a 0,18 en dos mediciones. Google considera bueno hasta 0,10.
- **Arreglo:** Reservar el lugar de la caja de ajustes y darle aire al título.
- **Dónde:** `src/pages/SalidaPage.tsx (salida-ajustes)`

### UX-09 · La ficha tiene seis acciones que compiten (después, esfuerzo medio)
- **Qué pasa:** Mandar, Compartir, Agendar, Cómo llegar, Ver fuente y Agregar a mi lista se ven casi iguales. La fuente, que lleva a las entradas, queda quinta.
- **Evidencia:** En 28 días, 10 personas tocaron entradas, 7 compartieron y 5 guardaron. Son pocos casos: orientan, no prueban.
- **Arreglo:** Dos principales: “Entradas” (o la fuente) y “Mandar al grupo”. Después “Mi lista” y “Cómo llegar”; el resto, en “Más”. Cambia el orden que hoy fija la regla 8.
- **Dónde:** `src/components/EventActions.tsx; docs/UX_UI.md regla 8`

### UX-10 · Buscar sin resultados y la 404 no ofrecen planes (después, esfuerzo chico)
- **Qué pasa:** La búsqueda vacía sugiere “probá con menos palabras” y nada más. En la 404, el botón “Buscar un plan” lleva a Ideas, no al buscador.
- **Evidencia:** Probado con una búsqueda sin sentido y con una dirección inexistente.
- **Arreglo:** Mostrar “Los 3 de hoy” y los barrios más buscados en las dos, y un buscador en la 404.
- **Dónde:** `src/pages/SearchPage.tsx; src/pages/NotFoundPage`

### UX-11 · Una misma cosa con cuatro nombres (después, esfuerzo chico)
- **Qué pasa:** El botón dice “Mi lista”, la ayuda dice “tocá Guardar”, la página habla de “Mi finde” y también de “Para después”.
- **Evidencia:** “Guardar” ya no figura en los botones de las tarjetas: la instrucción manda a buscar algo que no está.
- **Arreglo:** “Mi lista” en todos lados.
- **Dónde:** `src/pages/SavedPage.tsx:88 y 232`

### UX-12 · Cuatro formas de decidir, sin decir cuál usar (después, esfuerzo medio)
- **Qué pasa:** “A tu medida”, “Armá tu salida”, “¿Qué plan va con vos?” y “Elegí por mí” prometen algo parecido. La primera, además, se titula “Afinemos”, que no explica nada.
- **Evidencia:** En 28 días, 17 personas vieron Armá tu salida y 18 vieron Ideas.
- **Arreglo:** Una sola puerta, “Armá tu salida”, y las otras como atajos adentro. Cambiar “Afinemos” por “Contanos cómo salen”.
- **Dónde:** `src/pages/IdeasPage.tsx:118; src/ideas/secciones.ts`

### UX-13 · Lugares no está en el menú (después, esfuerzo medio)
- **Qué pasa:** Es el contenido más grande (819 en la lista) y se llega desde el pie, la portada o el mapa.
- **Evidencia:** Personas en 28 días: Mapa 20, Ideas 18, Juegos 14, Lugares 13, Escapadas 13.
- **Arreglo:** Probar Lugares en el menú con el Mapa como vista adentro. Ya tenés fijado decidir el menú el 31/12: llevarlo a esa fecha.
- **Dónde:** `src/components/Layout.tsx:34`

### UX-14 · Títulos que no dicen qué es el plan (después, esfuerzo chico)
- **Qué pasa:** Una de las primeras tarjetas de “Esta semana” en la portada se llamaba “22/12”. Hay otros como “MIJU” o “LS83” y varios gritados en mayúsculas.
- **Evidencia:** En los 732 planes de fuentes abiertas: 5 títulos de menos de cinco letras y 33 en mayúsculas.
- **Arreglo:** Completar los títulos cortos con el tipo y la sala (“Fiesta en La Yerra”), normalizar mayúsculas y no destacarlos en la portada.
- **Dónde:** `src/events/agenda.ts (displayTitle); src/pages/HomePage.tsx`

### UX-15 · Fichas que no alcanzan para decidir (después, esfuerzo grande)
- **Qué pasa:** Muchas fichas repiten el título, el lugar y la fecha con otras palabras, junto a una foto ilustrativa.
- **Evidencia:** 570 de 732 planes de fuentes abiertas no traen descripción (78 %) y 267 no traen barrio (36 %).
- **Arreglo:** Priorizar los que salen en portada y en Hoy: descripción verificada, foto real de la sala y barrio. Sin dato, mejor una ficha corta.
- **Dónde:** `content/events.json; curadores`

### UX-16 · Páginas demasiado largas (más adelante, esfuerzo medio)
- **Qué pasa:** La portada tiene diez bloques y Escapadas muestra las 48 tarjetas de una vez.
- **Evidencia:** En el celular: Escapadas 16 pantallas, Agenda 11, Portada 7,4.
- **Arreglo:** Escapadas de a 12 con “Mostrar más”. En la portada, juntar “Esta semana” con “Últimos días” y “Explorá” con “Más formas de buscar”.
- **Dónde:** `src/pages/EscapadasPage.tsx; src/pages/HomePage.tsx`

### UX-17 · El botón EN confunde a quien navega por voz (más adelante, esfuerzo chico)
- **Qué pasa:** Se ve “EN”, pero su nombre interno es “Read in English”, así que decir “tocar EN” puede fallar.
- **Evidencia:** Marcado en las 14 páginas revisadas, en claro y en oscuro.
- **Arreglo:** Que el nombre interno empiece con lo que se ve: “EN, read in English”.
- **Dónde:** `src/components/Layout.tsx:173`

## Para que vuelvan
- **“Desde tu última visita”:** Al volver, la portada muestra cuántos planes nuevos hay y cuáles. Se calcula en el navegador, sin cuenta ni datos personales.
- **Recordar cómo salís:** Si la última vez elegiste “en pareja” y “Palermo”, el sitio arranca así, con un botón para cambiarlo.
- **Avisar en Mi lista:** “Termina el domingo” o “Es mañana” sobre lo guardado, a la vista en el ícono de la cabecera.
- **Después del plan:** Al día siguiente de un plan guardado: “¿Fueron?”. Si dicen que sí, proponer uno parecido.

## Orden propuesto
- **1. Que responda y se entienda:** UX-01, UX-02, UX-04, UX-05, UX-06, UX-07, UX-08, UX-11, UX-17
- **2. Que siempre encuentres algo:** UX-03, UX-10, UX-14, UX-09
- **3. Que sea más simple:** UX-12, UX-16, UX-13, UX-15
- **4. Que den ganas de volver:** Las cuatro ideas de abajo

## Controles para que no vuelva a pasar (`scripts/qa-flujos.mjs`)
- Ninguna tarea que bloquee la página más de 200 ms sin simular lentitud.
- Ningún texto fuera de su tarjeta a 320, 360 y 375 px.
- Guardar un plan y abrir Mi lista: nunca se ve un mensaje de vacío.
- Búsquedas con errores de tipeo: siempre con resultados.

## Lo que ya está bien
- Ninguna de las 12 páginas medidas se desborda hacia los costados, ni a 320 px.
- El modo oscuro está cuidado y las fotos cargan sin mover la página.
- El buscador entiende preguntas completas, con día, momento y barrio.
- Los filtros quedan en la dirección: se comparten y no se pierden al volver.
- Mandar un plan o la lista por WhatsApp está siempre a mano.

## Límites
- El celular lento es una simulación en una computadora; no se probó en un teléfono físico ni en Safari.
- No hubo entrevistas ni pruebas con personas: conviene mirar a cinco usando el sitio.
- Las cifras de uso son de Analytics, 28 días hasta el 21/12, con pocos casos. El total incluye 199 sesiones de pruebas automáticas del 4 y 5/12, que no volvieron a aparecer.
- La revisión automática también marcó el contraste de los botones del clima, pero al medirlos a mano se leían bien: no cuenta como hallazgo.
