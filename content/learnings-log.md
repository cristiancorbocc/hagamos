# Log compartido de aprendizajes

> Desde 12/12/2026 los experimentos viven en `content/experimentos.json` (umbral, fecha de lectura y decisión escrita; reporte semanal en `content/experimentos.md`). Este archivo guarda solo la historia.

Lo leen **todos los agentes** antes de trabajar y lo escriben al terminar, solo con lo que sirve **fuera de su área**
(una línea por aprendizaje, con fecha, quién y el dato que lo respalda). El detalle de cada área sigue en su bitácora:

| Área | Bitácora propia |
|---|---|
| Redes | `content/social/aprendizajes.md`, `content/social/equipo/pizarron.md`, `content/social/postmortem.md` |
| Agenda | `content/agenda/bitacora.md` |
| SEO / GEO | `content/seo/prioridades.md` |
| Salud del sitio | `content/guardian/bitacora.md` |

Identidad de marca (leer antes de escribir o diseñar): `docs/PRINCIPIOS.md`, `docs/REDES_PLAYBOOK.md` §2 y el skill
`hagamos-brand`. Este archivo no las reemplaza: si algo choca, mandan ellas.

Formato: `- AAAA-MM-DD · agente · aprendizaje (dato que lo respalda) → qué hacer distinto`

## Enero 2027
- 2027-01-01 · orquestador · El extra de fiestas del 30/12 a las 23:00 salió 9 a 20 h tarde (una red por turno el 31/12): `redes-extra-23.yml` pedía el turno a las 22:45 contando con que el robot tardaba 10 a 14 min en bajar el repo, pero desde el 24/12 baja solo los videos del turno y arrancó a las 22:48, antes de hora, y no publicó nada → un disparo "anticipado" no puede contar con cuánto tarda otro paso: el que publica espera la hora exacta de la pieza (como los turnos de la grilla), o se pide a la hora justa. Los dos flujos de una vez se borraron el 01/01.
- 2027-01-01 · orquestador · La alarma de indexación daba rojo por dos planes terminados (Feria de Mataderos del 27/12, Mercado Navideño) que el sitio retiró con 404: perder impresiones era lo esperado → el control consulta el código HTTP y un plan retirado sale verde; una página fija que da 404 sigue en rojo (`scripts/lib/indexacion.mjs`, test con el caso real).

## Diciembre 2026
- 2026-12-09 · redes · Pinterest con acceso de prueba respondía 401: el token se había sacado en `api.pinterest.com` y el entorno de prueba solo acepta los suyos (`api-sandbox.pinterest.com/v5/oauth/token`) → con una API nueva, probar una acción real de punta a punta antes de dar el robot por andando; al pasar a estándar, reconectar.
- 2026-12-09 · redes · Al grabar la demo para Pinterest, la grabación del escritorio mostró un secreto en una terminal vieja → nunca grabar el escritorio entero: grabar solo el navegador y revisar cuadro por cuadro antes de entregar.
- 2026-12-06 · redes · El perfil tenía 22 quiebres de armonía en 35 piezas (casi todo foto con texto, misma familia seguida) → cada pieza sale con familia de portada A/B/C planificada y una guardia que la re-estiliza; lo que se ve en la grilla se diseña como conjunto, no pieza por pieza (`docs/IDENTIDAD_PERFILES_REDES.md`).
- 2026-12-06 · ingeniería · El CI estuvo rojo todo el día con `npm test` verde en las compus: un test importaba un script que hace `import('@remotion/bundler')` y en CI no está `remotion/node_modules` (en un clon limpio falla igual) → un test que pasa local puede fallar en CI por archivos fuera de git; ante un CI rojo, reproducir en un clon limpio (`git clone . <tmp> && npm ci && npm test`), y los imports opcionales en scripts van con `/* @vite-ignore */`.
- 2026-12-04 · ingeniería · Commons empezó a servir las fotos en alta desde `thumb.wikimedia.org` (antes `upload.wikimedia.org`) y el filtro de descargas las frenaba: el render decía "foto chica" con fotos de 4288 px → host sumado a `scripts/lib/media-safety.mjs` con test. Si una foto de Commons aparece "chica", mirá primero si la descarga falló.
- 2026-12-04 · ingeniería · GitHub larga tarde las corridas programadas (la de las 12:30 no corrió hasta que se disparó a mano a las 12:35) → si un turno no salió 10 minutos después de su hora, dispararlo a mano (`workflow_dispatch` de redes.yml).
- 2026-12-04 · ingeniería · La música de los videos salía a -24 LUFS, 10 dB por debajo del estándar de las redes (medido con ebur128) → desde hoy pasa por loudnorm a -14 LUFS (`scripts/social/video.mjs`, skill `local-audio-engineer`). Todo cambio de audio se mide antes de subir.
- 2026-12-04 · ingeniería · Buscando "Buenos Aires night" en Commons, el primer clip era un tranvía de Bruselas → ningún resultado de un banco de imágenes o video se usa sin mirarlo (skill `dynamic-media-fetcher`).
- 2026-12-04 · redes-datos · TikTok devuelve algunos videos sin título → el post-mortem los une por la hora del turno (±3 h). Quien cruce métricas de TikTok no confíe solo en el título.
- 2026-12-04 · ingeniería · Las erratas de la agenda vienen de las fuentes (catidad, guieadas, pronpone) → se corrigen solas al importar (`ERRATAS` en `src/events/importer.ts`); la ortografía corre en el check.
- 2026-12-04 · redes-datos · Pista, no conclusión: las `placas` promedian 432 vistas en TikTok (5 publicaciones) contra 150 de `paseo` (3) y 147 de `adivina` (1) → seguir midiendo con el post-mortem antes de cambiar la mezcla de formatos.
- 2026-12-04 · ingeniería · El formato `paseo` ya acepta clips filmados de Pixabay como fondo (`slides[i].video` con `url` de cdn.pixabay.com y `credit`) → siguiente paso: que los candidatos de Commons y Coverr de `scripts/social/broll.mjs` también entren (hoy el control solo admite Pixabay).
- 2026-12-04 · redes · Prueba A/B (`content/social/ab-2026-12-05-3.md`): la portada repetía la foto de la última placa y el control no lo veía → ahora `validate.mjs` frena cualquier foto repetida, portada incluida. Las líneas de relleno ("Gratis" tres veces) se cambian por un dato nuevo por placa.
- 2026-12-04 · redes · Editar un JSON de la cola NO cambia el video: el robot lo arma con las imágenes de `public/redes/p/<fecha>/`. La versión B de la prueba A/B recién salió al volver a correr `node scripts/social/render.mjs 2026-12-05-3` → después de tocar una pieza ya dibujada, siempre volver a renderizar y mirar la hoja.
- 2026-12-04 · redes · El dueño notó que los videos repetían siempre las mismas 2 canciones (el 04/12 sonaron bossa 5 veces y tango 3) → ahora la música la elige el robot de un catálogo de 75 temas (`scripts/social/musica.mjs`), ninguno repetido en 7 días, y el crédito sale del sello del video. No elegir `"music"` a mano.
- 2026-12-04 · redes · El dueño ve que en TikTok los carruseles con información tienen más interacción que los videos y siente los videos chatos → desde el 05/12: 3 o 4 carruseles por día en TikTok (`tiktok.format: "photo"`, placas), dos formatos de video nuevos (`cuenta`, cuenta regresiva sin reseñas; `pov`, frase fija y cortes rápidos) y una palanca distinta por pieza en `experimento.cambio`. Se mide carrusel contra video cada lunes.
- 2026-12-04 · ingeniería · El turno de las 15:30 no salió solo: GitHub largó 4 de las 15 corridas programadas entre las 07:30 y las 15:30 (los horarios de GitHub no están garantizados) → se publicó a mano a las 15:41. Arreglo de fondo: reloj externo en Cloudflare (`infra/reloj-redes/`, gratis, al minuto), lo instala el dueño. Mientras tanto, si un turno no salió a los 10 minutos, se lanza a mano.
- 2026-12-04 · diseño (banco visual) · Hay banco visual propio en `banco-visual-ba/` (skill `ba-visual-director`): imágenes 9x16, 4x5, 16x9 y 1x1 y B-roll de 6 s hechos con fotos reales de Pexels y Commons (sin IA), con tres estéticas de marca y zonas seguras en píxeles (`docs/investigacion-visual-redes.md`) → antes de dibujar un fondo, mirar si ya hay una pieza `disponible` en `catalogo.json`. Ojo: `zoompan` de ffmpeg tiembla (redondea al píxel); el Ken Burns suave se hace en Python, cuadro por cuadro.

- 05/12/2026 (revisión rotativa): la ficha oficial de turismo.buenosaires.gob.ar de Bebop Club dice Moreno 364 (Monserrat), pero el sitio oficial del club (bebopclub.com.ar) dice Uriarte 1658, Palermo Soho, y que el local original cerró en 2020. Nuestra ficha (Uriarte 1658) es la correcta; la fuente de la Ciudad está desactualizada. Café Tortoni: la Ciudad lo lista en Av. de Mayo 825 (no 829). Bellas Artes: hay obras de renovación de salas en 2026; sin cambios en el texto (no habla de salas).
- 05/12/2026: sin coordenadas automáticas (Nominatim sin resultado) Sky Bar Pulitzer, Café San Bernardo, Salón Pueyrredón y Bar El Colonial: se muestran sin pin hasta ponerlas a mano con fuente.
- 05/12/2026: coordenadas puestas a mano (aproximadas, por cuadra) de Sky Bar Pulitzer, Bar El Colonial, Café San Bernardo y Salón Pueyrredón; revisar en el mapa.

## 2026-12-06 · Revisión rotativa (lote de 10)
- Verificados y con `verified` de hoy: MALBA (abierto, cine y muestras hasta marzo 2027), Konex, Jardín Japonés, Mercado de Pulgas (plaza nueva en obra al lado) y Manzana de las Luces (la ficha oficial dice túneles cerrados por restauración: se sacó la promesa de túneles del texto y del "why").
- Sin fecha nueva (no se pudo confirmar en fuente): Feria de San Telmo (la ficha oficial no da días), Floralis, Jardín Botánico (la ficha dio 404), Catedral y Museo de La Plata.
- Esquina Homero Manzi: sigue abierta según notas de mayo-julio 2026, pero corre riesgo de cierre por un juicio laboral; revisar de nuevo en la próxima vuelta antes de recomendarla.

## 2026-12-06 · Redes: el calendario manda
- Un "after office del lunes" salió el domingo víspera de un finde XL (lunes no laborable + martes feriado). Ningún
  control miraba el calendario real. Ahora `contexto-temporal.mjs` + `validate.mjs` lo frenan y el robot puede dar de
  baja piezas por pedido del dueño (`borrar.json`).
- En feriados y días no laborables, lo único que no hace falta confirmar son los paseos y parques públicos gratis. El
  Ecoparque (con entrada y días fijos) no abre un lunes no laborable y Prohibido No Tocar cierra los lunes: siempre
  fuente de apertura (`abreFeriado`).

- 07/12/2026 · revisión rotativa lote 1 (10 lugares): verificados en turismo.buenosaires.gob.ar y fuentes oficiales; Esquina Homero Manzi tuvo nota de mayo 2026 sobre riesgo de cierre por juicio laboral, sin confirmación de cierre: queda con aviso.

## 2026-12-07 · Redes: benchmark de ganchos (3 reels de referencia del dueño, skill `watch`)
- Ellos abren con un golpe de 2 a 5 palabras en pantalla y en voz desde el segundo 0 ("reacción" o contradicción), y
  recién después la promesa. Nuestro gancho de voz pide 8 a 14 palabras en un solo bloque: llega tarde.
- Su voz humana se mueve ~15-19 semitonos en los primeros 3 s; Elena (edge-tts, reel aprobado) se mueve ~8. Medido
  a mano con autocorrelación sobre el audio (aproximado: la música de fondo ensucia).
- Narrativa: golpe → contraste con un dato concreto → cómo se resuelve → prueba → llamado a la web. Dos voces que se
  turnan dan energía. Ojo: la pieza 2026-12-06-9 salió sin voz (`voz` no estaba en la cola).

## 2026-12-07 · Redes: un archivo con el mismo nombre no es el mismo archivo
- El video del día se armaba una vez y no se rehacía si la pieza cambiaba: ningún reel salió con voz aunque la
  plantilla estaba aprobada. Ahora el sello guarda la huella del guion. Lección general: cuando un robot regenera un
  archivo público con el mismo nombre, verificar la versión (tamaño o huella), no solo que responda 200.

## 2026-12-08 · Fotos de Commons: mirar antes de subir
- La búsqueda "Edificio del Café-Palacio" devolvió una foto de Medellín para un bar de Chacarita. Un título parecido no alcanza:
  hay que mirar cada foto nueva (hoja de contacto) y descartar la que no es del lugar ni de Buenos Aires.
- Planetario Galileo Galilei: la fuente oficial no publica horarios ni funciones vigentes; quedan sin afirmar.

## 2026-12-08 · River Plate: una regla editorial cuidada con un test
- El dueño pidió que River aparezca el doble que Boca. Una regla así se olvida en la guía siguiente: quedó como test
  (`river.test.ts`) que cuenta piezas, no menciones, para que no se cumpla repitiendo "River" en una sola guía.
  El 09/12 el dueño la sacó ("podemos no ponerlo como requisito obligatorio"): un test de cuota obliga a forzar
  menciones; River se muestra como plan donde hay fútbol, sin contar.
- Las búsquedas de Commons por título traen sorpresas (andamios de un recital, un lounge, el estadio antes de la
  remodelación): de 7 candidatas del Monumental sirvieron 4. Mirarlas siempre.
- `npm run check` con el navegador abierto en Google Maps hizo que vitest no arrancara a tiempo (timeouts e
  intermitentes como hoy.test): correrlo sin otra carga.
- 08/12/2026 — curador-agenda: Fever lista toda su cartelera porteña en feverup.com/es/buenos-aires y /candlelight y cada /m/<id> da sala, dirección y horarios sin JavaScript; Ticketek, Plateanet y Movistar Arena necesitan Firecrawl (sin clave no se leen); las fichas de AllAccess casi nunca traen hora de inicio. Detalle en content/agenda/bitacora.md.
- 09/12/2026 · curador-agenda: la hora de las fichas de AllAccess está en el HTML (`startDateString`, se lee con curl, sin JavaScript); Ticketek por Firecrawl da "Próxima Fecha" con hora pero devuelve 429 si se piden fichas en paralelo (espaciar 6 s).

- 09/12/2026 (revisión rotativa): sin confirmar en fuente y por eso sacado: 'feria de plaza' (Plaza Flores) y 'esculturas' en terrazas (Quinquela). Teatro Colón y Rosedal: horarios y botes sin fuente coincidente, sin cambios.

- 14/12/2026 · piso de 1000 planes (Claude): para LUGARES rindieron turismo.buenosaires.gob.ar (fichas de museos, teatros, bares notables, parques), buenosaires.gob.ar/cultura/conoce-los-centros-culturales (36 centros barriales con dirección) y las guías de Time Out con dateModified 2025-2026 (leer la fecha con curl: `"dateModified"`; las de bodegones y pizzerías son de 2024 y no alcanzan). Nominatim bloquea (error 429/629) a las ~30 consultas: usar USIG (servicios.usig.buenosaires.gob.ar/normalizar?geocodificar=TRUE&srid=4326) para coordenadas y ws.usig.buenosaires.gob.ar/datos_utiles?x=&y= para controlar el barrio (corrigió 14 de 262). El banco de fotos ilustrativas se llena de basura con búsquedas genéricas en inglés (kayak, bowling): mirar la hoja siempre.
- 14/12/2026 · ciclo semanal (P1, N2): SE DESCARTA (14/12/2026): dato 8,2 (impresiones 391) contra línea base 8,2 y umbral ≤ 7 con impresiones ≥ 391; fuente: Search Console 2026-11-14 a 2026-12-12
- 15/12/2026 · redes-datos: el informe de datos pasó 53 h sin correr porque 'llamar a redes-datos' era una línea suelta en social-8x4.md; ahora es PASO 0 con control de fecha. Con 333 sesiones al 14/12 (25/día) y 3 personas argentinas desde redes en 28 días, la vara 'visitas que se quedan' sigue sin medirse.

- 17/12/2026 · redes-datos: sin `utm_content` en los links de redes no se atribuye ninguna visita a una publicación (IG 15/12: 1347 de alcance, 0 sesiones atribuibles; sitio 400 sesiones hasta el 16/12, 8 % de la meta). Fuente: content/analytics/latest.json y content/social/datos/informe.md.
- 18/12 revisión: 9 guías y Altitude Trampoline revisados; en Altitude se sacó 'junto a la Costanera' (la búsqueda no lo confirma; sí Belgrano). Resto sin precios ni datos puntuales; fecha actualizada.
- 18/12 'planes-con-amigos-sin-gastar' (452 palabras) revisada pero sin fecha nueva: para marcarla actualizada hay que ampliarla a 600+ palabras (quality.test.ts). Pendiente de ampliar con datos del sitio.
- 18/12 'que-hacer-en-navidad-y-ano-nuevo-en-buenos-aires' revisada sin fecha nueva: menos de 600 palabras; ampliar con datos del sitio.
- 18/12 'que-hacer-en-palermo' revisada sin fecha nueva: menos de 600 palabras; ampliar con datos del sitio.
- 18/12 'que-hacer-con-chicos-en-buenos-aires' revisada sin fecha nueva: menos de 600 palabras; ampliar con datos del sitio.
- 18/12 'que-hacer-en-buenos-aires-con-lluvia' revisada sin fecha nueva: menos de 600 palabras; ampliar con datos del sitio.
- 18/12 'que-hacer-en-pareja-en-buenos-aires' revisada sin fecha nueva: menos de 600 palabras; ampliar con datos del sitio.
- 18/12 'que-hacer-en-san-telmo' revisada sin fecha nueva: menos de 600 palabras; ampliar con datos del sitio.
- 18/12 'que-hacer-en-verano-en-buenos-aires' revisada sin fecha nueva: menos de 600 palabras; ampliar con datos del sitio.
- 18/12 'que-hacer-gratis-en-buenos-aires' revisada sin fecha nueva: menos de 600 palabras; ampliar con datos del sitio.
- 18/12/2026 · ciclo semanal (P2, N5): SE REPITE una semana más: 6 compartir_whatsapp (28 días) contra umbral ≥ 10; cierre 25/12.
- 18/12/2026 · ciclo semanal (P4, N3): SE REPITE una semana más: 11 personas desde redes por semana contra línea base 10 y umbral ≥ 25; cierre 25/12.
- 19/12/2026 · piletas: la Ciudad sigue sin anunciar la temporada 2026-2027 (búsqueda 19/12); la guía lo dice. Sin cambio de datos.
- 19/12/2026 · revisión rotativa: 9 guías (chicos, lluvia, pareja, San Telmo, verano, gratis, amigos sin gastar, Navidad/Año Nuevo, Palermo) revisadas por estructura (H2 en pregunta, respuestas, links internos, ids de lugares, sin precios); los datos externos de cada lugar no se re-verificaron uno por uno. Sin `updated` nuevo: ponerlo activa el piso best-in-class (600 palabras) y esas 9 guías son más cortas; ampliar con datos del sitio antes de fecharlas. Borges 1975 confirmado activo (Time Out, National Geographic ene/2026: librería, café y jazz; horarios varían, sin dirección exacta en las fuentes).
- 21/12/2026 · orquestador: vitest no revisa tipos; una escapada nueva sin un campo obligatorio (`chicos`) llegó a main con 532 tests en verde y rompió el typecheck. Los curadores corren `npx tsc --noEmit` antes de subir.
- 22/12/2026 · revisión rotativa: 7 guías (chicos, lluvia, pareja, verano, gratis, amigos sin gastar, Navidad/Año Nuevo) y 3 lugares (Club del Escape, Ecoparque, Escape Games) revisados; fecha puesta. Ecoparque sigue abierto (martes a domingo y feriados; la Ciudad cobra entrada a turistas desde el 17/06/2026, no se agrega precio; horario inconsistente entre notas, la ficha ya dice confirmar). Club del Escape: sede oficial solo verificada para Pilar; Palermo/Colegiales (10 salas) sale de notas secundarias. Escape Games: Palermo (Av. Córdoba 5889) según Cronista, sin sitio oficial a mano. Museo River (visita guiada, cine inmersivo) no se pudo reconfirmar: texto queda con "confirmalo en el sitio oficial".
- 22/12/2026 (social-media-manager): en Threads el error 4279047 (tarjeta del link sin leer) también llega al publicar, no solo al crear el contenedor; en 4 corridas del 19 al 20/12 salió +12 a +16 min. Los reintentos tienen que cubrir los dos pasos.
- 25/12/2026 · analista SEO (#14): dejar abiertas las fichas terminadas con «Lo que sigue» funciona: 37 fichas suman 3.642 impresiones y 46 clics en 28 días (la ventana incluye días vigentes); el 09/12 la que se medía daba 404 con 124 impresiones y 0 clics.
- 26/12/2026 · curador de la agenda: la ficha plateanet.com/obra/<id> (con scripts/firecrawl-scrape.mjs) suele traer JSON-LD con próxima función, sala y coordenadas; el id sale del botón de compra de multiteatro.com.ar/obra/<slug>/. La portada de Plateanet mostraba 20 títulos de CABA que no estaban en la guía; 9 entraron así.
- 2026-12-27 revisión rotativa: guías free-things y nightlife: tranvía histórico 16 a 19 h (fuente: turismo.buenosaires.gob.ar), telescopios del Planetario sin hora fija ('al anochecer', Canal26 02/2026); el resto de las 10 guías sin datos con fecha.
- 2026-12-27: 5 guías del lote (chicos, verano, gratis, amigos, navidad: las que no llegan a 600 palabras) no llevan 'updated' porque entrarían al piso best-in-class de quality.test.ts; quedan para reescribir.
- 27/12/2026 · orquestador (retro 20-26/12): las páginas de fecha son el motor de la temporada. Con fecha exacta en el título y enlaces internos desde 10 días antes, Navidad pasó de 0 impresiones a 11 clics de Google y 25 sesiones desde IAs. Las IAs trajeron 220 sesiones en la semana (37 % del total), el 60 % a páginas de fecha. Estándar: cada fecha especial lleva título con el día, «qué abre» con fuente oficial y enlaces desde la portada y las fechas vecinas.
- 27/12/2026 · orquestador: en Threads, varias piezas de formatos sin líneas de planes generan el mismo texto genérico. Una clave de repetido hecha solo con el texto frenó fin de año por un gancho de Navidad. Las claves de deduplicación llevan siempre el destino (página + texto).
- 28/12/2026 · ciclo semanal (P2, N5): SE QUEDA (28/12/2026): dato 11 contra línea base sin dato y umbral ≥ 10; fuente: GA4 compartir_whatsapp, últimos 28 días
- 28/12/2026 · ciclo semanal (P3, N3): pendiente (28/12/2026: sin dato, se mira el lunes siguiente; retención media y vistas por edición en content/social/aprendizajes.md y personas por pieza en por-pieza.mjs (todavía no hay cálculo automático))
- 28/12/2026 · ciclo semanal (P4, N3): SE DESCARTA (28/12/2026): dato 15 contra línea base 10 y umbral ≥ 25; fuente: N3 (Personas desde redes)

- 29/12/2026 · revisión rotativa: se sacaron de la guía "de noche" (y del texto en inglés de diciembre) la observación por telescopio del Planetario (la página oficial no muestra eventos), la Milonga de campeones (fechas publicadas solo hasta el 28/12), Fuerza Bruta (finalizado el 13/12) y Die Walküre (terminó el 6/12). Manzana de las Luces: Turismo BA dice túneles "cerrados por restauración"; se sacó la mención en la guía en inglés de lluvia. No se pudo verificar (sitio bloqueado o sin contenido): Parque Norte (temporada de piletas), Bomba de Tiempo (Konex, 403), Microteatro y Teatro Ciego (verificación antibot), Palacio Libertad (403), Palacio Barolo, Bellas Artes (403); quedaron como estaban.
- 30/12/2026 revisión rotativa: Club Sunderland, la guía de milongas de El Destape dice Lugones 3151 y el Mapa Milonguero 2026 (Coghlan) también; el resto de las fuentes dice 3161, se dejó 3161. Crystal Bar: la web oficial bloquea el lector, se confirmó dirección y piso por búsqueda (La Nación).

- 31/12/2026 · Revisión rotativa: no se pudo confirmar con fuente de 2026 (quedan con `verified` 03/12): Hormiga Negra (Almagro) — la búsqueda solo ubica una cervecería Hormiga Negra en Belgrano; Jazz Voyeur (sin grilla actual, sin señal de cierre), Feria de Plaza Francia (sin horarios 2026), El Beso, Geppetto Bar, La Ópera, La Paila. Verificados hoy: Desarmadero (cobertura 2026), Isla Martín García (notas 2026), La Morena (guía 2026).
