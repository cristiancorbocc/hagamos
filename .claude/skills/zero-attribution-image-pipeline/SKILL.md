---
name: zero-attribution-image-pipeline
description: Use when a Che, hagamos place, agenda item or plan has no photo, or when a photo depends on a license that requires visible credit (CC BY, CC BY-SA). Audits coverage, searches free no-attribution banks (Pixabay, Pexels), falls back to a category reference photo (never repeated on the same screen), and outputs 640x400 WebP under 80 KB.
---

# Fotos sin crédito obligatorio

Objetivo: que **ningún lugar ni actividad quede sin imagen** y que, con el tiempo, las tarjetas no necesiten texto de
crédito. Se fusiona con las reglas de fotos de `hagamos-lugares` (manda sobre esta skill) y con
`media-supply-chain-sanitizer` (seguridad de cada descarga).

## Redes: banco grande y menos papistas (dueño, 21/12/2026)
«La web está llena de imágenes gratuitas y nosotros estamos siendo más papistas que el papa.» Para videos de redes:
banco de Commons del repo (`scripts/social/banco-commons.mjs`, `content/social/banco/commons.json`, búsqueda sin
internet), Pexels (`"pexels": <id>` en las piezas de moldes) y Commons en vivo. Lado corto ≥ 1080, gente de fondo OK,
tomas de ambiente ilustrativas OK. La ley (abajo) no cambia: CC BY/BY-SA siempre con crédito.
Cuadros de videos de Pexels (21/12): `content/social/banco/pexels-videos.json` guarda video + segundo (55 tomas de BA
en 4K/Full HD) y el armador saca el cuadro con ffmpeg al armar (`"cuadro"`); `pexels.com/download/video/<id>/` redirige
al .mp4 en `videos.pexels.com` sin cuenta. Para sumar: buscar en `/search/videos/<q>/`, dos cuadros por video en hoja,
mirar **en grande** y dejar solo lo que se reconoce sin dudas (la primera pasada, en miniatura, dejó entrar México, Chicago, San Pablo y Bakú).
Flickr con licencia libre (dueño 21/12, «Sí, arrancá»): 267 fotos en `content/social/banco/flickr.json` (`"flickr"`). Para
sumar: navegador integrado, nunca un script contra flickr.com; buscar con licencias 4, 5, 9 y 10 y lado corto ≥1080, mirar en
hoja grande, **leer el título del autor** (la búsqueda «cementerio Recoleta» trajo Santiago de Chile) y abrir la página de cada
elegida: la versión en alta y la licencia salen del menú de descarga; la búsqueda solo muestra 1024 px.
**El barrio no se hereda de una avenida ni de una calle** (21/12 y 22/12): cruza la ciudad; en Commons 150 de las 154 fotos de «Almagro» eran de Corrientes
(Obelisco incluido). Lo frena `barrioSeguro` en `banco-commons.mjs`. En Flickr, el barrio sale del título, la descripción o las etiquetas.
**Para un barrio flojo, buscar por coordenadas** (22/12, en Commons: Almagro de 4 a 53, Chacarita de 27 a 78): Commons `list=geosearch` (3 círculos de 1100 m,
`gsnamespace=6`) y Flickr `search/?bbox=oeste,sur,este,norte`; quedarse con lo que cae dentro del límite oficial (`barrios.geojson` de
Buenos Aires Data) y mirar cada una: vienen retratos, emblemas y alguna con las coordenadas mal. «Plaza de Almagro» en Flickr es de España. Cada tanda nueva del banco se cruza con las fichas que tienen foto ilustrativa o ninguna (22/12: 24 cambiadas con `place-photos.mjs --solo`; después 53 más). Lugar **dentro de un edificio conocido** (hotel, shopping, museo, estadio, torre): vale la foto real de ese edificio, no la de algo cercano ni de la sede vieja (22/12: 25 fichas). Ojo con los homónimos: «Estadio Monumental» trae Lima y Santiago de Chile. Wikidata por coordenadas (`P18` y `P373`) da la categoría exacta de Commons. Si el buscador de Commons está «ocupado», usar `geosearch` (90 m), `categoryinfo` por nombre y `allimages&aiprefix`. Antes de usarla, comparar dirección y sede con `details.ts`: hay homónimos en Rosario y museos mudados. Coverr: `coverr-videos.json`.
Más fuentes medidas: `docs/FUENTES_IMAGENES.md`.
Ficha con foto de fuera de Commons (22/12): `externa: { url, page, author, license, licenseUrl }` en `place-photos.json`, solo buenosaires.gob.ar, turismo.buenosaires.gob.ar (23/12, ver `docs/FUENTES_IMAGENES.md`; varias juntas con `--carpeta=<dir>`) o flickr.com/photos y sin NC ni ND. En las notas de la Ciudad, descartar los renders de proyectos y los chicos o vecinos en primer plano. Muchas notas viejas solo abren agregando `/gcaba_historico/` a la dirección. Si Flickr le niega el archivo al robot, el dueño lo baja con el botón de la página y se pasa con `--solo=<id> --archivo=<ruta>`.
Planes con foto de su sala (22/12): banco `sala-<nombre>` en `photo-pool.json` (`queries: []`, `elegidas` ya miradas) + patrón en `VENUE_POOLS` de `src/photos/eventPhoto.ts`. Interiores, fachadas o público lejano; nunca una banda de otra noche. Ojo con homónimos (Parque Centenario de Guayaquil).
Pexels ampliado a ~1100 fotos el 21/12 («más variedad»; ~240 de ambiente «Ilustrativa: …»): para sumar más, buscar en
pexels.com desde el navegador integrado (el botón «Load more» trae ~25 por clic; el alt dice qué es), mirar en hoja de
contacto y descartar modelos posando, actores disfrazados, caras protagonistas, marcas, blanco y negro, animales y
calles de otras ciudades. Flickr del Gobierno de la Ciudad (por Openverse) no sirve: lo sirve a 1024 px como máximo.
**Fotos de prensa (dueño 21/12, «sí, sumalas»):** la del organizador, publicada en su página oficial para difundir su
evento o lugar, vale **solo** en la pieza que promociona ese plan, con «Foto: prensa de X» (`"prensa"` en
`auto-pieza.mjs`, que controla sitio, que la foto esté en la página y 1080 px). Nunca en el sitio web ni en otra pieza.

## Lo que la ley no deja hacer (leer primero)
- **Una foto CC BY o CC BY-SA siempre lleva crédito.** No se le saca el crédito a una foto de Commons con esas
  licencias: primero se **reemplaza la foto** (por una sin atribución o por la placa) y recién ahí desaparece su crédito.
- El crédito puede estar en una página central de créditos con un link discreto desde la imagen (hoy:
  `/lugares#creditos-fotos`). Achicar ese link es una decisión de diseño que **aprueba el dueño**; borrarlo, no.
- **Unsplash no se usa**: su API exige crédito visible al fotógrafo y servir la imagen desde sus servidores.
  Tampoco lo que Commons importó de Unsplash (09/12/2026): `photo-pool.mjs` y `place-photos.mjs` lo descartan por
  nombre, crédito o autor, y `src/photos/fotosUnicas.test.ts` frena el check si un archivo dice "Unsplash".
- **Pexels**: la licencia no exige crédito, pero su API pide mostrar que la foto es de Pexels donde se pueda: lo
  guardamos en la ficha de créditos.
- **Pixabay**: sin crédito obligatorio. Tiene fotos hechas con IA: **cada foto se mira** y la que parezca IA no va.

## Las reglas de siempre (no se negocian)
- **Nada generado por IA**, nada de Google Maps, nada de fotos de las fuentes (sitios de los lugares).
- **Una foto de banco casi nunca muestra ESE lugar.** Si no es el lugar exacto, se marca "Foto ilustrativa" (es
  verdad, no es crédito: se mantiene). Nunca se le saca color a ninguna foto, tampoco a las ilustrativas (dueño,
  12/12/2026: "le saca atractividad"); el pie alcanza para distinguirlas.
- **Jerarquía (dueño, 06/12/2026: "100% de planes con referencia fotográfica, cero placas vacías y cero
  repetición"):** 1) foto exacta del lugar, la sala o la escapada (única en todo el sitio; dueño, 22/12/2026: si a la
  sala no le quedan fotos propias, el plan usa la de su ficha, `VENUE_FICHAS` en `src/photos/eventPhoto.ts`, nunca dos
  veces en la misma pantalla y nunca con otra banda en la foto); 2) si no hay, una foto
  real de **referencia de su categoría** (museos, escena, gastronomía, aire libre, escapadas y, desde el 08/12/2026,
  casa: `ref-casa-juegos`, `-cocina`, `-crear`, `-charla` para las ideas de Planes caseros; bancos `ref-*` y de tipo
  de actividad en `public/fotos/pool`), marcada "Foto ilustrativa"; 3) la placa queda solo como red de seguridad.
  Lo hace `src/photos/referencia.ts` con `useCardImage` (`PhotoScope`: un reparto por pantalla).
- **Nunca se repite una foto en una misma pantalla** (lo controla `qa:flujos`, flujo `fotos-sin-repetir`). Las
  exactas, además, no se repiten en todo el sitio. Las de referencia nunca se cruzan con las exactas. Lo frena
  `src/photos/fotosUnicas.test.ts` (lugares, galerías, escapadas y bancos; 09/12/2026).
- **Bancos de referencia:** al sumar o reponer, `node scripts/photo-pool.mjs --solo=ref- --sheet` y mirar cada foto
  en `tmp-pool-sheets/`: afuera pinturas, fotos de archivo, carteles con texto o marcas, personas reconocibles posando,
  fachadas de un local real y series casi iguales. Cada familia con 8 o más fotos propias (`referencia.test.ts`).
  El `count` de cada banco en `scripts/photo-pool.json` queda igual a las fotos revisadas: si es mayor, la próxima
  corrida baja fotos nuevas sin mirar. Lo descartado va a `exclude` para que no vuelva. Commons es flojo para escenas
  de casa: buscar objetos y manos (juegos de mesa, masa y palote, acuarelas, mate y termo) más que gente.
  Para reponer sin sorpresas (09/12/2026): mirar la candidata entera en Commons y anotarla en `elegidas` del banco
  (`scripts/photo-pool.json`). El script prueba primero esas, con los mismos filtros y sin contar para
  `maxPorConsulta`; las búsquedas solo llenan lo que falte. Antes de correrlo, ver que ninguna choque por serie con
  una foto del banco o con lo excluido.
- **Ninguna foto ilustrativa con personas reconocibles ni con un artista como protagonista** (dueño, 09/12/2026;
  CON-01: la gente cree que ese artista está en el plan). Sí: salas y escenarios vacíos o vistos desde la platea (con
  artistas chicos e irreconocibles), instrumentos, objetos, público lejano o de espaldas. Control doble: `src/photos/personas.ts` (nombres, grupos, "X en concierto", posesivos) y
  `scripts/lib/personas-commons.mjs` (descripción, categorías y "representa a" de Commons contra Wikidata, y el aviso
  de derechos de imagen). `photo-pool.mjs` y `place-photos.mjs` descartan solos cada candidata con señales;
  `referencia.test.ts` frena el check si una foto de referencia nombra a una persona. Una dudosa que se mira entera y
  no muestra a nadie va a `FOTOS_REVISADAS` (archivo → motivo); nunca un artista en primer plano, aunque esté de
  espaldas. Búsquedas que rinden:
  glorietas, anfiteatros vacíos, butacas, consolas, instrumentos; `maxPorConsulta` reparte las fotos entre búsquedas
  y la regla de series (mismas dos primeras palabras, también contra lo descartado) evita tandas casi iguales.
  `NO_ILUSTRATIVA` saca por nombre gente posando, pinturas (y todo el Google Art Project), archivo anterior a 1970,
  aviones y protestas. Un cartel o una marca que se lee en la tarjeta no va (09/12/2026: Hard Rock, Frávega, Thomas
  Cook); uno chico que recién se lee con zoom, sí. Deportes: estadios, pistas y butacas vacíos o vistos desde el aire,
  que sirvan para cualquier deporte (un arco de fútbol le tocaba al Abierto de Polo); nunca hinchadas de frente.
- **La galería exacta de una ficha tampoco muestra artistas tocando** (09/12/2026): una banda en la sala hace creer
  que toca en el plan. Va la sala vacía o el edificio; si Commons no tiene, el edificio. Para rehacer solo esas:
  `node scripts/place-photos.mjs scripts/place-photos.json --galeria --solo=<ids>` (las demás galerías no se tocan).
- **Bancos exactos (`sala-*`, `blog-*`, `home-*`, `hero-*`)** (09/12/2026): va el nombre propio del lugar en su
  fachada (MALBA, Movistar Arena, Más Monumental). No van carteles de terceros (locales, publicidad), nombres viejos
  (el "Centro Cultural Kirchner" en el Palacio Libertad), banderas de festivales o muestras pasadas, avisos ("acceso
  cerrado"), gente o chicos reconocibles, ni un lugar de otra ciudad. Estos bancos no pasan por el detector de
  personas: se miran a ojo. Si cambia una `hero-*`, correr `node scripts/hero-image.mjs`.
- **Se mira cada foto** antes de usarla (entera, no la miniatura).

## Pasos
1. **Auditar**: `node scripts/fotos-cobertura.mjs` → `content/fotos/cobertura.md` (lugares y
   actividades sin foto, licencias que piden crédito, fotos de más de 80 KB).
2. **Nivel 1, banco sin atribución**: `node scripts/fotos-libres.mjs "<lugar o tema> Buenos Aires" --id <lugar> --bajar`
   → `tmp-fotos/<id>-N.webp` (640×400, < 80 KB, sin metadatos) y `tmp-fotos/<id>.json` con fuente, autor y página.
   Claves: `PIXABAY_API_KEY` (secreto de GitHub ya cargado) y `PEXELS_API_KEY` (cuenta gratis: la crea el dueño).
3. **Nivel 2, referencia de su categoría** (automática, ver arriba). La placa editorial queda para redes y OG:
   `node scripts/fotos-placa.mjs <id> "<nombre>" "<barrio>" "<tipo>" --salida public/fotos/placas`.
   Dibujada con código con los colores y la tipografía de la marca: es nuestra, no lleva crédito y no es IA.
4. **Publicar**: la foto elegida va a `public/lugares/<id>.webp` (o al banco), su registro de licencia a
   `src/places/photos.ts` con `license: "Pixabay"`/`"Pexels"`/`"CC0"`, y `npm run check` en verde.
5. **Medir**: volver a correr la auditoría y anotar el avance en `content/learnings-log.md`.

## Bancos ilustrativos: solo de acá (01/01/2027)
Fuera de las salas (`sala-*`) no entra ninguna foto cuyo nombre en Commons diga otro país o ciudad, ni una que no sea de
su categoría (orquestador, tras una glorieta de Singapur en un plan de jazz). Lo frenan `scripts/lib/fuera-de-argentina.mjs`
y `src/photos/fueraDeArgentina.test.ts`; lo descartado a mano va a `exclude` de `scripts/photo-pool.json`.

## Tamaño y CLS
WebP 640×400 (el tamaño fijo de `CardPhoto`, con `width`/`height` en el HTML), < 80 KB, `loading="lazy"` salvo la
foto principal. `toWebp()` de `scripts/lib/media-safety.mjs` lo hace solo.

## Estado (04/12/2026)
108 de 213 lugares sin foto; 91 de los 105 con foto dependen de CC BY o CC BY-SA. Agenda: 90 de 261 actividades sin
foto (el banco se agota porque nunca se repite una foto). El reemplazo masivo y el cambio de las tarjetas esperan el OK
del dueño (ver `docs/PLAN_PRODUCTO_SEGURIDAD.md`).
