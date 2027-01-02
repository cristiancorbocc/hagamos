# Playbook de redes — Che, hagamos (Instagram + TikTok)

Manual del agente `social-media-manager` (`.claude/agents/social-media-manager.md`). Decidido el 02/12/2026: el agente trabaja **con autonomía**, o sea que crea, publica (por las API oficiales, ver docs/REDES_CONEXION.md), responde comentarios y ajusta la estrategia con datos. Objetivo: más interacciones positivas y más volumen.

## 1. Para qué estamos en redes
1. Que la gente de Buenos Aires (residentes y turistas, 18 a 65) **salga a hacer algo** y nos tenga como la referencia.
2. **Traer tráfico al sitio**: cada pieza lleva a una página concreta de www.chehagamos.com.
3. **Búsqueda dentro de las redes** (Instagram y TikTok se usan como buscadores) y señales de marca para buscadores e IAs: el nombre siempre escrito igual — **Che, hagamos** — y el sitio siempre www.chehagamos.com.

## Regla de oro: nada de alcohol (dueño, 02/01/2027)
«No utilices nada de alcohol ni a que haga referencia al alcohol en las publicaciones»: TikTok venía mandando avisos. Vale para todas las redes y para texto, voz, placas, fotos de fondo y lugares (coctelerías, cervecerías y boliches siguen en el sitio, no en redes). Detalle en `remotion/moldes/auto/BRIEF_AGENTE.md`; lo frena `scripts/social/sin-alcohol.mjs`. Gana sobre cualquier ejemplo viejo de este manual.

## 2. Voz
Treintañera, divertida y madura: alguien que trabaja, sale y conoce la ciudad, y te habla como un amigo con buen criterio. Rioplatense, de vos, frases cortas. **Informar entreteniendo**: el dato va adentro de una situación, un juego o una pregunta, nunca como folleto. Cero clickbait que no cumplimos. Somos un **sitio web**, nunca "app". **Sin precios en redes** (el precio vive en el sitio; a lo sumo "gratis").

Ejemplos que el dueño aprobó o rechazó (02/12/2026). Sumá los nuevos cuando opine:

| ✅ Así sí | ❌ Así no | Por qué |
|---|---|---|
| "Miércoles, 22 h en Buenos Aires. ¿Qué plan te pinta?" | "¿Dónde hay pileta en Buenos Aires para pasar el día?" + precios | Situación y pregunta, no ficha técnica |
| "Cenar tarde, como corresponde" | "El que recién va a cenar: tranqui, acá es temprano" | Complicidad adulta, no juvenil |
| "Una buena charla, sin gritar" | "necesito agua YA", "modo lagarto", "te respetamos" | Humor de 30 y pico, no de 16 |
| "Quedarse en casa (también vale)" | "$20.000 lun a vie · $24.000 finde" | Sin precios en redes |

**Entretenimiento primero; la historia, de condimento** (dueño, 02/12/2026). Las redes son para encontrar qué hacer, no para dar clases: una publicación entera de historia, solo cada tanto. Pero cuando proponemos un lugar, un dato real de dónde viene (por qué se llama así, quién lo hizo, qué pasó ahí) le da valor. El valor cultural lo muestran los hechos, no los elogios: "Se llama Colón por Cristóbal Colón" en vez de "un teatro imperdible". Reglas:
- **Cada dato, con fuente** que cualquiera pueda abrir (sitio oficial, Wikipedia, organismos públicos), en `sources` de la cola. Si no hay fuente, no va.
- **Sin marketing:** nada de imperdible, increíble, mágico, único en el mundo ni joya. El control (`validate.mjs`) los frena en el pilar "Lugar con historia".
- **Desde la realidad:** si una historia es leyenda o está discutida, se dice ("dicen que…", "la versión más contada es…"). Lo oscuro también se cuenta, con respeto.
- **Un dato por placa** y el más sorprendente primero: el gancho es una pregunta que la historia contesta ("¿Por qué el Teatro Colón se llama así?").

Antes de publicar, la placa 1 tiene que pasar tres preguntas: ¿la frenaría alguien de 35 que está scrolleando? ¿se entiende sin sonido? ¿da ganas de comentar o mandársela a alguien?

## 3. Pilares (rotan durante la semana)
| Pilar | Qué es | Lleva a |
|---|---|---|
| **El finde** | 5 planes del fin de semana, variados (gratis primero) | `/agenda` |
| **Gratis en BA** | Planes sin gastar | `/agenda/gratis` |
| **Lugar con historia** | Un bar notable, milonga, café o rincón, con un dato que pocos saben | `/lugares/<id>` |
| **Experiencia distinta** | Escape rooms, karting, kayak, jazz, lo que no está en el radar | `/lugares/<id>` |
| **Barrio en 30 segundos** | Qué hacer en un barrio, en orden de recorrido | `/lugares/barrio/<barrio>` |
| **Armá tu salida** | Una salida completa para un día y un público ("viernes con amigos en el sur") | `/arma-tu-salida?…` |
| **De visita (EN)** | 1 por semana en inglés para turistas | `/en` |

## 4. Cadencia (punto de partida; se ajusta con métricas)
**Son 6 redes (dueño, 13/12/2026):** Instagram, Facebook, YouTube, Threads, TikTok y Pinterest. Las 5 primeras reciben la misma pieza de la cola; Pinterest va con estrategia propia (5 pines por día, `docs/PINTEREST_ESTRATEGIA.md`). Cuando un doc dice "las 5 redes" habla de la cola, no de que Pinterest no cuente.

**Vigente (dueño, 29/12/2026: «vamos a mantener las 6 hasta febrero»): 6 piezas por día hasta el 31/01/2027 inclusive** en las 5 redes de la cola, a las **08:00, 12:30, 15:30, 18:30, 20:30 y 22:00**; **desde el 01/02/2027, 4 por día** a las 08:00, 15:30, 18:30 y 22:00. Esos 4 turnos salen de los datos (`content/social/datos/informe.md`, alcance de IG por horario): 08:00 93, 15:30 65, 22:00 54, 18:30 47; quedaron afuera 12:30 (38) y 20:30 (29). Antes: 6 por día del 10/12 al 13/12 (08:00, 12:30, 15:30, 18:30, 20:30, 22:00). El reloj (`infra/reloj-redes/`) y `redes.yml` siguen disparando en los 8 horarios viejos: sin pieza en la cola no publican nada, así que no hizo falta tocarlos. En TikTok llegan a la bandeja y el dueño las publica desde la notificación a lo largo del día (dueño, 09/12: "Sí, también de día"): con 5 sin publicar en 24 h TikTok frena el envío, y la de las 22:00, que no tiene turno después, se pierde. La tabla que manda es `CADENCIA` en `scripts/social/validate.mjs` (resumen en `/social-8x4`); lo de abajo es el punto de partida del 02/12.

**Reglas del 13/12/2026 (dueño, después de ver 0 compartidos en 60 piezas, carruseles de IG con 5 a 8 de alcance y los mismos parques una y otra vez):**
- **Nada repetido en el mes**, en ninguna red (`scripts/social/sin-repetir.mjs`, lo frena `validate.mjs` desde el 14/12): un lugar (id del sitio o nombre de la parada) no vuelve en 30 días; un tema o categoría (parques, pizzerías, bares notables, heladerías, museos…: el `/lugares/tipo/` del link o el tipo de más de la mitad de las paradas) sale como mucho una vez por semana. Si una pieza de la cola lo rompe, `reemplazo.mjs` pone una reserva que valide en el mismo horario. Antes de elegir lugares: `node scripts/social/sin-repetir.mjs <fecha>`.
- **Instagram, solo reels** desde el 14/12 (`instagram.format` "reel"; si queda un carrusel en la cola, `publish.mjs` lo saca como reel). En TikTok las placas pueden seguir como fotos (`tiktok.format` "photo").
- **Historia o "ayer y hoy": hasta 2 por semana** (lunes a domingo), nunca con un lugar repetido. Reemplaza el "como mucho una cada dos semanas" del 02/12 (la historia ganó en las 3 redes: IG 114, TikTok 138, YouTube 91).
- **Threads: opinión editorial permitida** (dueño: "dale"): una postura con argumento y datos del sitio ("el mejor plan de un lunes es…, porque…"). Nunca rankings inventados ni "el mejor de Buenos Aires" sin una fuente que lo diga: si hay orden, se aclara que es editorial.
- **Estudio de cuentas una vez por mes** (primer lunes, `benchmark.mjs --si-toca` en `/social-8x4`): además de 3 a 5 cuentas parecidas por red, la **vara del dueño** (33 cuentas grandes de Instagram en `content/social/referentes/cuentas.json`, `vara`). Son influencers con cara: sirven de vara, no para copiar.
- **Grupos de Facebook: no viable.** El dueño dijo que sí solo si se podía automatizar, y Meta sacó la API de grupos (permiso `publish_to_groups`) de todas las versiones el 22/04/2024 (aviso de Meta for Developers, v19). Publicar a mano o con trucos de navegador queda fuera (cuenta personal, riesgo de bloqueo). Se revisa si Meta lo vuelve a abrir.

**Histórico (02/12/2026; desde el 09/12 rige lo vigente de arriba: la misma pieza en las 5 redes):** decidido con datos de Buffer (2 M de publicaciones en Instagram y 11 M en TikTok). En Instagram, 3 a 5 por semana es el punto dulce y más suma, pero cada vez menos. En TikTok, más publicaciones = más chances de pegar una que explote.
- **Instagram: 1 por día** (7 por semana; sale sola). Si los datos muestran que el alcance por publicación cae, bajamos a 5.
- **TikTok: 2 por día**: la misma de Instagram más una propia (`cola/<fecha>-2.json`) en el otro turno. Llegan a la bandeja y el dueño toca Publicar dos veces.
- **Calidad primero:** si no hay material bueno para la segunda de TikTok, ese día va una sola.
- **TikTok directo (cuando TikTok dé el acceso, `docs/TIKTOK_AUDITORIA.md`, 09/12/2026):** la pieza sale sola con su
  texto y créditos. Aviso comercial: pieza con pago o canje → `"patrocinado": true` (colaboración pagada); pieza que
  promociona a Che, hagamos en sí → `"tiktok": { "promocional": true }`; lo editorial, sin aviso. La etiqueta de IA
  va sola cuando el video tiene voz sintética.
- **Historias de Instagram:** salen solas después de cada publicación del feed, **una sola por pieza** (dueño, 09/12/2026: «Sólo tiene que subir a las historias la primer foto del carrusel, no todas»; de 2 a 4 por pieza era spam para los seguidores). En los días de carrusel va la primera placa, en vertical; en los de reel, el mismo video. Por API no llevan stickers, link, encuestas ni música.
- **Un video para todo:** en los días de video, el mismo archivo sale como reel, como historia y en TikTok.
  - En TikTok llega a la bandeja **sin texto**, porque TikTok no deja precargarlo. **El video tiene que entenderse solo**, sin texto en la publicación y sin sonido; el dueño lo publica tal cual. Reglas:
    - La placa 1 es el gancho y lleva la frase que la gente busca ("qué hacer en Buenos Aires", "planes gratis en CABA"). TikTok lee el texto en pantalla para su buscador.
    - Cada placa se entiende sola: qué, cuándo, dónde y cuánto, en pocas palabras.
    - La última placa es el cierre hacia chehagamos.com.
    - Cada placa dura lo que lleva leerla (2,5 a 6 s, calculado solo). Menos palabras = video más ágil.
    - Si el dueño quiere sumar texto, lo tiene listo en www.chehagamos.com/redes/p/textos (opcional).
- **Buenas prácticas de video (TikTok y Reels), aplicadas en scripts/social/video.mjs y render.mjs:**
  1. **Vertical 9:16, 1080×1920.**
  2. **Zona segura (dueño, 08/12/2026):** todo texto dentro de la zona universal de `scripts/social/zonas-seguras.json`, la más estricta de las cinco redes: en 9:16, de x=80 a x=880 y de y=290 a y=1360; en 4:5, a 70 px de cada borde y 90 de abajo. La miden `render.mjs` y `formats.mjs` y la usa Remotion; detalle en `docs/REDES_BUENAS_PRACTICAS.md`. El mini-mapa es el mapa real de OpenStreetMap (`mapa-real.mjs`, dueño 08/12/2026), nunca un esquema.
  3. **Gancho en el primer segundo:** el video arranca directo en la placa 1, sin intro ni fundido de entrada. El gancho promete algo concreto ("5 planes gratis para este finde"), nunca "mirá esto".
  4. **Sin logo ni marca de agua en el video**, porque TikTok lo pide para el contenido por API. La marca está en el cierre ("chehagamos.com") y en el perfil.
  5. **Duración:** entre 15 y 35 s (5 a 7 placas). Cada placa dura lo que lleva leerla, y más corto rinde mejor porque se mira entero y se repite.
  6. **Texto grande y poco:** título de 8 palabras como máximo y 3 líneas de dato. Si no se lee en el celular a un brazo de distancia, sobra texto.
  7. **Contenido nativo, no publicidad:** tono de recomendación de amigo, primero el dato. Nada de "compre", "oferta" ni precios destacados como en un aviso.
  8. **Sonido:** el video ya lleva la música propia de `banco-musical/` (MusicGen, 08/12/2026). Cuando le llega a la bandeja, el dueño puede sumar un sonido de moda de la biblioteca de TikTok, y conviene hacerlo porque suele dar más alcance.
  9. **Un tema por video** y una sola acción al final (guardar, mandar o seguir).
- **Buenas prácticas por ubicación de Instagram** (aplicadas en render.mjs, video.mjs y publish.mjs):
  | Ubicación | Formato | Qué cuidamos |
  |---|---|---|
  | **Feed (carrusel)** | 1080×1350 (4:5), el más alto que muestra el feed | La grilla del perfil lo recorta a 3:4 (unos 34 px por lado): todo el texto queda a 80 px del borde. La placa 1 es el gancho y la caption arranca con la frase que se busca. Lleva texto alternativo por placa. |
  | **Reels** | 1080×1920 (9:16), el mismo video que TikTok | Zona segura: la universal (arriba 290, abajo 560, derecha 200 px; ver §26). La portada es el gancho (`thumb_offset`). Sin marcas de agua de otras redes, porque Instagram baja el alcance de los reels reciclados con logo de TikTok: usamos el archivo original. Se comparte también en el feed. |
  | **Historias** | 1080×1920 | Zona segura: arriba unos 250 px (barra de progreso y perfil), abajo unos 340 px (caja de respuesta). La placa va en 1000×1250, entre y=300 y y=1550. Sale una sola por pieza (dueño, 09/12/2026): la primera placa, o el video si es reel. |
  | **Grilla del perfil** | Recorte 3:4 | Placa 1 y portada del reel legibles en miniatura: título grande, pocas palabras. |
  - Por API no se pueden poner música, stickers (link, encuesta, pregunta) ni colaboraciones. Si un día conviene una historia con sticker de link a una guía, el agente lo anota en `para-el-dueno.md` para que la suba a mano.
  - Las publicaciones de fotos llegan con el texto ya cargado.

Formatos de cada publicación, con las mismas placas:
  - **Carrusel** (`instagram.format: "carousel"`, `tiktok.format: "photo"`): junta guardados; ideal para listas ("5 planes del finde").
  - **Video vertical** (`instagram.format: "reel"`, `tiktok.format: "video"`): las placas con zoom suave y fundidos, ~3 s cada una. Llega a más gente nueva; ideal para un lugar o una experiencia.
  - Punto de partida: video 4 días por semana y carrusel 3 (jueves, finde, siempre carrusel). Se ajusta con datos.
- **YouTube igual que las otras redes** (dueño, 07/12/2026 noche): cada pieza del día sube a YouTube en su mismo turno, en orden; si alguna quedó atrás se recupera en la corrida siguiente (hasta 3 por corrida, tope 12 por día). Causa raíz del faltante: el código creía que cada subida costaba 1.600 de las 10.000 unidades diarias y se frenaba en 5 (primero las de ayer, después 5 turnos); hoy `videos.insert` tiene su propio cupo de 100 subidas por día. Un carrusel que va a YouTube también arma su video (con voz). Nunca una pieza de otro día.
- Todo video lleva la música propia de `banco-musical/` (MusicGen, dueño 08/12/2026; los audios de moda no se pueden usar por API): el gancho tiene que funcionar en silencio, con texto grande en la primera placa.
- Jueves: siempre "el finde". **Jueves 18:30 (el turno de 17:30 se derogó el 10/12/2026): serie fija "El finde en 30 segundos"** (desde el 04/12/2026, #3 del motor de crecimiento): los 3 planes gratis del finde que trae el brief (sección "El finde en 30 segundos"), en video, con cierre y link a `/agenda/este-finde` (UTM `utm_campaign=finde`). Son los mismos que muestra la vista previa de esa página al mandarla por WhatsApp. Se evalúa a los 3 jueves en `postmortem.md`: si no supera el promedio de su red, se cambia. Lunes: "experiencia distinta" o "gratis en la semana". Martes: una en inglés para turistas (/en).
- **Fase 2**: historias por API y videos con material propio (si el dueño graba).

## 5. Formatos
- **Video con voz: estándar aprobado** (dueño, 06/12/2026; referencias `reports/redes-editorial-prueba/test-reel-final.mp4`
  y `test-reel-duelo.mp4`): Elena (Tomás 20 %), gancho con "¿"/"¡", portada solo barrio · momento, voz ≠ placa,
  música en composé. Rige para lista, ruta, versus/duelo y foco. El **cierre** y el **perfil de voz** rotan desde
  `content/social/voz_registro.json` (ALWAYS_ON / TESTING / ARCHIVED): `analyze-learnings.mjs` mide cada uno
  (LEARNINGS: "Cierre de la voz" y "Perfil de voz") y los lunes `evolve-formats.mjs` gradúa (+15 %) o archiva (−30 %).
- **Formatos creativos F01–F20** (derogados el 08/12/2026: rigen los 12 formatos editoriales; antes, dueño 04/12/2026): 16 fijos (4 estrellas y 12 complementarios) y 4 de laboratorio
  por semana, con voz en off porteña opcional y efectos. Cada uno se dibuja con uno de los seis renderizadores de abajo.
  Detalle, tono y reglas: `.claude/skills/chehagamos-creative-director/SKILL.md`; radar diario:
  `.claude/skills/trend-pulse-scanner/SKILL.md`; evolución y labs: `context/format-evolution-log.md`.
- **Seis formatos de video** (`"formato"` en la cola; el dueño pidió el 03/12/2026 dejar de ver siempre placas y el 04/12/2026 videos menos chatos). Modelos en `content/social/ejemplos/`:
  - `paseo` — **"Un minuto en…"**: 3 a 7 fotos a pantalla completa que se mueven, con un texto corto en cada una (máximo 42 caracteres). Para un barrio, un recorrido o un plan de día entero.
  - `versus` — **"¿Esto o esto?"**: dos fotos (arriba A, abajo B) y una pregunta en la portada. Busca comentarios ("A o B"). Etiquetas de hasta 30 caracteres.
  - `adivina` — **"¿Adiviná dónde es?"**: cada foto arranca muy de cerca y se aleja; la primera línea es la pista y después aparece el nombre. 2 a 5 lugares; el cierre pide contar cuántos sacaste.
  - `cuenta` — **cuenta regresiva**: 3 a 5 puestos con el número grande, del último al #1; el #1 dura más y se acerca. En la cola van del #1 para abajo. El orden es editorial o verificable (horario, distancia, antigüedad): **nunca reseñas, votos ni puntajes**, y nunca "el mejor" (los rankings por reseñas los descartó el dueño). Etiquetas de hasta 38 caracteres.
  - `pov` — **"POV: …"**: la portada empieza con "POV: " y esa frase queda fija arriba, en caja blanca, mientras pasan 3 a 6 fotos rápidas (1,6 a 2,2 s) con una etiqueta corta (hasta 32). Una situación con la que la gente se identifica ("POV: vienen amigos de afuera y te toca hacer de guía"). Busca compartir.
  - `placas` — las placas de texto animadas de siempre: para listas con datos (agenda del finde, gratis, termómetro). En TikTok, además, son los **carruseles de fotos** (3 o 4 por día, ver la mezcla en `.claude/commands/social-8x4.md` §2).
  - Nunca el mismo formato dos publicaciones seguidas. Fotos solo del sitio (`/lugares/…` o `/fotos/pool/…`), con crédito y sin repetir dentro de la publicación.
- **Instagram: reel** (el mismo video para historia). **Música (dueño, 08/12/2026: "parece un videojuego de los 90")**: todo video, con o sin Remotion, suena con la música propia de `banco-musical/` según la vibra del plan (`musica-propia.mjs`). El catálogo de Kevin MacLeod (`scripts/social/musica.mjs`, CC BY 4.0, crédito solo en el texto) es solo respaldo y ya no tiene temas "alegre" ni "misterio" (chiptune, polka, dibujito: `MOODS_FUERA`/`TEMAS_FUERA`); un video ya armado con uno de esos se rehace solo (`needsVideo`). Nunca 8-bit, chiptune ni música de videojuego. En el respaldo ningún tema se repite en 7 días (dueño, 04/12/2026). `"music"` solo para pedir un tema puntual del catálogo o `"ninguna"`.
- **TikTok: carrusel de fotos** (`tiktok.format: "photo"`, solo `placas`, con Instagram en `reel`): TikTok le suma su música automática y llega con título y texto cargados. El dueño vio el 04/12/2026 que los carruseles con información tienen más interacción que los videos: van 3 o 4 por día, con 5 a 8 placas de un dato útil cada una.
- **Estilos visuales** (`"estilo"` en la cola): `naranja` (el original), `noche` (fondo negro y amarillo, para salidas de noche), `papel` (claro y editorial) y `foto` (foto a pantalla completa con degradado; necesita fotos en los planes). El video es vertical nativo 9:16 y el texto aparece de a una línea, con transiciones propias de cada estilo. **No repitas el mismo estilo dos publicaciones seguidas** ni el mismo par serie + estilo en la semana: el dueño no quiere un feed monotemático. Cada estilo nuevo se prueba como experimento y se compara en el tablero.
- **Lenguajes de edición** (`remotion.look.edicion`, dueño 11/12/2026): `clasica`, `collage` (copias de papel sobre
  fondo desenfocado) y `giro3d` (la cámara rodea la foto) rotan en partes iguales, sin repetir la del video anterior;
  los elige `elegirLook`. `persianas` existe en `remotion/src/ediciones.tsx` pero al dueño no le gustó: fuera de la
  rotación. Se miden en `context/ciclo-semanal.md` (P3, cierre 26/12).
- **Series que se repiten** (la gente las reconoce y las espera; se mide cuál rinde):
  - **"¿Qué plan te pinta?"**: un día y una hora concretos ("Miércoles, 22 h") y 4 planes como situaciones, con un cierre que valide quedarse en casa.
  - **El termómetro**: qué hacer según el calor, la lluvia o el feriado.
  - **"La historia detrás de…"** (pilar "Lugar con historia"): un lugar contado por su historia, en 4 o 5 placas con un dato verificado cada una y el cierre hacia su página del sitio. Música `tango-de-manzana`. **Hasta 2 por semana** (dueño, 13/12/2026; antes, 02/12: "como mucho una cada dos semanas"), de lunes a domingo, nunca con un lugar repetido (`sin-repetir.mjs`) y nunca dos seguidas (para el tango, `"music": "tango-de-manzana"` si no sonó en la semana). Banco de datos con fuentes: `content/social/historias.md`.
  - **"Si te gusta X, andá a Y"**: recomendaciones por gusto, para guardar.
- **Gancho**: en la placa 1 y en la primera línea del texto, con la frase que la gente busca o una situación reconocible.
- **Cierre del texto**: siempre una pregunta concreta y fácil de contestar ("¿Cuál elegís?", "¿Qué le sumarías?"), más un pedido de guardar o mandar.

## 6. Caption
1. Primera línea = gancho con la palabra clave que la gente busca ("qué hacer en Buenos Aires este finde", "planes gratis en CABA").
2. 2 a 5 líneas con el dato útil.
3. Llamado a la acción: "Guardalo para el finde" / "Mandáselo a quien siempre dice 'hagamos algo'" / "Link en la bio".
4. Hashtags: 3 a 5, específicos (#buenosaires #quehacerenbuenosaires #planesbuenosaires #cabagratis #findeenbuenosaires), nunca 30.
5. Texto alternativo de cada imagen (IG lo permite): describir qué se ve.
6. Crédito de foto cuando sale de Wikimedia Commons: "Foto: <autor> / Wikimedia Commons".

## 7. Interacciones
- Comentarios de Instagram, Facebook y YouTube: el agente responde solo (vía content/social/respuestas.json → GitHub Actions), en el día, con el dato concreto y el link a la página si sirve. Primero los que preguntan algo.
- Responder también a los elogios (corto, cálido, sin repetir la misma frase): genera conversación.
- Si no sabemos algo: "No lo tenemos confirmado; chequealo en la fuente oficial". Nunca inventar.
- **No se responden y van a content/social/para-el-dueno.md**: quejas serias, errores nuestros que haya que corregir en el sitio, prensa, propuestas comerciales o de canje, temas legales, pedidos de datos, cualquier cosa sensible.
- Spam, insultos y trolls: sin respuesta. Nunca discutir. Nunca política.
- TikTok no permite responder por API: los comentarios se leen para aprender, no se contestan.

## 8. Medición y aprendizaje
- El robot baja métricas y comentarios 5 veces por día a content/social/datos/ (sin nombres de usuario). GA4 mide lo que llega al sitio desde instagram.com y tiktok.com.
- Métrica principal: **interacciones positivas por publicación** (guardados + compartidos + comentarios con pregunta o elogio). Secundarias: alcance, seguidores nuevos, visitas al sitio.
- **Cada publicación es un experimento**: en la cola lleva `experimento` con `hipotesis` (qué esperás que pase y por qué) y `cambio` (la única cosa distinta respecto de la anterior: serie, gancho, horario, tema, música, pregunta). Una sola variable por vez.
- **Tablero**: `content/social/tablero.md` (lo arma el robot en cada turno con scripts/social/tablero.mjs) muestra por publicación alcance, vistas, guardados, compartidos y comentarios en las dos redes, y la tasa de interacción. Referencia a superar: el primer TikTok (455 vistas, 24 likes, 3 compartidos).
- Cada día el agente lee el tablero, anota en content/social/aprendizajes.md qué experimento ganó o perdió (con números, a las 48 h) y decide el próximo. Lo que gana se repite y se escala; lo que pierde dos veces, se deja. Cada lunes, balance de la semana.

- **Revisión de videos con `watch` (06/12/2026, solo manual en la PC):** antes de aprobar un Reel o estudiar una
  referencia, `node .claude/skills/watch/watch.mjs <archivo.mp4>` saca 1 cuadro cada 2 s y una hoja con la zona segura
  marcada. Solo archivos locales: las referencias de otras cuentas las baja o graba el dueño (no se descargan links).
  Se estudia la estructura (gancho, ritmo, composición, cierre), nunca se copian textos, música ni imágenes.

## 9. Fotos y derechos
Solo fotos del sitio (Commons, con crédito) o placas propias. Nunca fotos de las fuentes de eventos, de otras cuentas ni generadas por IA. Música: en TikTok, la automática de la red; en los reels, solo temas de licencia libre de content/social/musica/ con su crédito.

## 10. Contexto calendario, bajas y piezas fuera de grilla (06/12/2026)
- **Contexto calendario obligatorio** en las 5 redes: antes de elegir tema, lugares o escribir, `node scripts/social/seleccionar.mjs <fecha> [--turno HH:MM]` y copiar su `"contexto"` en la pieza (obligatorio desde el 08/12). `validate.mjs` frena, también al publicar: after office fuera de día hábil o en víspera de feriado, "mañana se labura" cuando mañana no se trabaja, "finde largo" inventado, lugares sin apertura confirmada en feriado o día no laborable (`"abreFeriado": "<url>"`; los paseos y parques públicos gratis pasan solos) y aire libre con 60 % o más de lluvia a esa hora. Calendario en `content/feriados-ar.json` (Ley 27.399; lo que diga `confirmado: false` se verifica con WebSearch). Dry-run de una pieza: `node scripts/social/seleccionar.mjs --simular <pieza.json>`. Criterio completo: skill `chehagamos-creative-director`.
- **Bajas (solo por pedido del dueño):** se cargan en `content/social/borrar.json` como `{ "red": "instagram" | "facebook" | "threads", "id", "stem", "motivo" }` con los ids de `content/social/publicado/<stem>.json` (las historias de Instagram van aparte, con su id de `stories`). `publish.mjs` las procesa en el turno siguiente; si una red rechaza el borrado lo reintenta 2 turnos más sin frenar el turno, y todo queda en `content/social/borrados.json` (lo que no se pudo, con `noBorrado` y el error). La pieza de la cola lleva `"borrado": { fecha, motivo }` para que no entre al top 5 de YouTube. **TikTok no permite borrar por API**: si el dueño ya la publicó desde la bandeja, la borra él. Instagram borra por API desde dic. 2025 (si la cuenta no tiene el permiso, queda `noBorrado` y se borra a mano). `borrar-facebook.json` queda solo por compatibilidad.
- **Pieza fuera de grilla** (reemplazo de último momento): archivo `<fecha>-9.json` con `"horarioDelDueno": true` y la hora pedida; el robot la publica en la primera corrida desde 10 min antes hasta 6 h después (si la hora ya pasó, sale con el turno siguiente, junto con la pieza de ese turno). Primer caso: `2026-12-06-9`, el reemplazo del after office del domingo 6/12.
- **Mover una pieza de día**: no se edita la vieja (queda como registro): se arma una nueva para el turno nuevo con su `contexto`, y si la fecha nueva es del 08/12 en adelante, con el estándar editorial (formato de la grilla, paradas con foto real o carrusel con capa gráfica, gancho con tensión, ≤2 emojis por texto, visuales sin repetir en 45 días). Ejemplo: el after office pasó a `2026-12-09-7` como mapa táctico.

## 11. Armonía de feed, portada oficial e hilo del día (06/12/2026)
Detalle completo en `docs/IDENTIDAD_PERFILES_REDES.md`. Lo mínimo para producir:
- **Familias de portada:** A (foto limpia), B (placa tipográfica, papel o naranja) y C (contraste: foto arriba y bloque
  noche). Ninguna pieza repite familia con la anterior ni layout o color con las 2 anteriores. `seleccionar.mjs
  <fecha>` da la `"portada"` de cada turno: se copia en la pieza igual que `"contexto"`.
- **La guardia re-estiliza, no frena:** `render.mjs` y `validate.mjs <fecha> --armonizar` cambian la portada (y el
  `estilo` del carrusel) si la pieza rompe la grilla. El robot de redes lo repite solo en cada turno, antes del video
  (`redes.yml`, sin tokens). Lo publicado queda en `content/social/feed_secuencia.json`.
- **Portada oficial** (`portada.mjs`, la dibuja `render.mjs`): `public/redes/p/<stem>/portada.jpg`. Es el primer
  cuadro de todo video (0,2 s), el `cover_url` del reel de Instagram, el cuadro de tapa de TikTok y la miniatura de
  YouTube. `portada.gancho` (6 palabras como máximo) si el gancho entero no entra.
- **Hilo del día:** series Finde en CABA, Radar de Barrio y Sin Auto. Cada pieza retoma la anterior de su serie con
  `retomaTexto()`; solo se nombra lo que de verdad salió (`validate.mjs` frena un "más temprano" falso). Threads es
  la bitácora (serie y posición arriba del texto).
- **YouTube:** cada video va solo a la lista de su serie (el robot crea la lista si falta).
- **Prueba:** `node scripts/social/seleccionar.mjs --simular <fecha>` arma 8 portadas y la hoja del perfil en
  `reports/feed-armonia/<fecha>/` (no va al repo).

## 12. Golpe + promesa, dúo y voz obligatoria (07/12/2026)

- Todo reel lleva voz en off (`validate.mjs` → `vozObligatoriaProblems`, desde el 08/12). Hasta el 07/12 ninguno la llevaba.
- Gancho = golpe (primera oración, 2 a 5 palabras, reacción con ¿ o ¡) + promesa. `voz.mjs` dice el golpe solo
  (`PROSODIA.golpe`: +14 %, +18 Hz, +20 % de volumen; 250 ms de aire). En pantalla, el golpe es `gancho.etiqueta`,
  gigante desde el cuadro 0 y sin "¡!" (en la voz, una exclamación suave por pieza).
- `"voz": { "bloques": [...], "duo": true }`: el golpe lo dice la otra voz (Tomás si habla Elena) y la principal responde.
- Dato curioso con fuente en una parada por pieza (año, récord, origen), nunca inventado: `factualProblems` frena
  atributos de fichas sin fuente.
- Voz propia del dueño (si la graba): clon local con Chatterbox (MIT). La muestra de voz es un dato sensible: nunca en
  el repo (es público); iría como secreto de GitHub (≤ 48 KB: un clip de ~10 s en Opus) o se generaría fuera del robot.
- **Videos que se rearman solos** (07/12/2026): el sello `<stem>.calidad.json` guarda la huella `guion` (voz, guion de
  Remotion, placas, estilo, música). Si la pieza cambia o suma voz después de armado el video, `needsVideo` lo rehace
  en el próximo turno. Antes de publicar, `publish.mjs` espera que el sitio sirva el video con el **mismo tamaño** que el
  archivo nuevo (`sirveLaVersion`): con el mismo nombre, el viejo ya respondía 200 y las redes se llevaban ese.
- **YouTube** (canal "Che, Hagamos", @CheHagamos, pestaña Shorts) recibe la pieza del día en 5 turnos (ver arriba).
- Chatterbox (prueba del 07/12/2026, CPU de 8 núcleos): español OK, clona con ~9 s de referencia, control
  `exaggeration` (0,5 a 0,9); el golpe de la voz base se mueve ~13 semitonos contra ~6 de edge-tts. Lento: ~25× tiempo
  real (carga del modelo 64 s). Si se adopta, la voz se genera fuera del turno (la noche anterior) y se cachea.

## 13. Voz de Chatterbox preparada antes del turno (07/12/2026)

- **Quién habla (dueño, 07/12/2026, después de escuchar la misma pieza con las dos voces): "Siempre Elena primero
  70%, luego 30% rotando con otras voces. Vayamos viendo qué funciona mejor".** `content/social/voz_registro.json` →
  `voces`: `elena` (edge-tts, fija, nunca se archiva) y de prueba `tomas`, `chatterbox` (base) y `chatterbox-elena`
  (Chatterbox con la referencia de Elena). `elegirLocutor` (voz-evolutiva.mjs) sortea por pieza, reproducible, sin
  repetir la prueba del turno anterior; la pieza puede fijarla con `"voz": { "locutor": "<id>" }`. El sello guarda
  `vozLocutor` (la que salió de verdad), analyze-learnings la mide y evolve-formats gradúa o archiva las de prueba
  (+15 % / −30 %), igual que cierres y perfiles. `node scripts/social/voz-evolutiva.mjs <fecha>` muestra la voz de
  cada turno.
- Chatterbox tarda ~25 veces lo que dura el audio, así que **no corre en el turno**: `.github/workflows/voces.yml`
  corre cuando cambia la cola (y 06:17, 10:17 y 18:17 de respaldo) y genera solo las piezas que la rotación le dio a
  Chatterbox: `node scripts/social/voz-cb.mjs <hoy> <mañana>` arma el pedido con los
  mismos cortes que la voz de siempre (`segmentosCb`: golpe a 0,9 de expresividad, gancho 0,7, resto 0,6; dúo = golpe
  con la referencia sintética `scripts/social/voz-ref/duo.wav`) y `voz_chatterbox.py` genera lo que falta, por horario.
- Los audios viven en la caché de Actions (`.cache/voz-cb`, clave `voz-cb-<run>`), nunca en git. `redes.yml` los
  restaura; `video.mjs` usa Chatterbox si están **todos** los segmentos con el mismo texto (huella) y si ninguno se
  trabó (dura más de 3 veces lo esperable); si no, edge-tts. El sello anota `motorVoz` y, si un video salió con
  edge-tts y después llega la voz de Chatterbox, se rearma en el turno siguiente.
- Para que todo salga con Chatterbox, la cola tiene que estar escrita con ~1 h de anticipación por pieza (cada pieza
  tarda ~10 a 25 min en el robot). La de 08:00, la noche anterior (el turno de 10:30 se derogó el 10/12/2026).
- Subtítulos: Chatterbox no da tiempos por palabra; `palabrasAprox` los reparte según el largo de cada palabra.

## 14. Lo que se ve dice lo mismo que la voz (07/12/2026, dueño)

- "Es importante que la voz en off haga sentido con lo que colocás en el contenido visual": en la pieza de las 15:30 la
  placa tachaba "Llevá mate y una lona" ("Evitá") mientras la voz lo recomendaba. Desde ahora, con voz, el video de
  Remotion **no dibuja la línea "Evitá" tachada** (Video.tsx). Y `evitar` es solo lo que hay que esquivar ("Ir sin
  reserva"); un consejo ("Llevá…", "Confirmá…") va en `porque`: `validate.mjs` (evitarProblems) lo frena desde el 08/12.
- Todo video lleva locución, también el de TikTok que sale de un carrusel (`tiktok.format: "video"`): un bloque para la
  portada y uno por placa; cada placa dura lo que su bloque de voz (`segundosConVoz`, modo clásico y animado).
- Piso de bitrate 200 kb/s (antes 400): las placas gráficas sin foto pesan ~300 kb/s con la misma calidad.

## 15. Regla de 4 h: el día del plan y los horarios de apertura (07/12/2026)

- Dueño: "¿Por qué no salió nada en redes luego de 4 h?". La regla frenó la de 17:30 (milonga 37 min después: bien
  frenada, mal planificada), la de 18:30 ("Mañana también es feriado": se juzgó la función de HOY, error) y la de
  20:30 (shows a las 20:00: mal planificada).
- Arreglo en `threads.mjs`: `diaDelPlan` (campo `"diaDelPlan": "AAAA-MM-DD"` o una pieza que dice "mañana") → se juzga
  la función de ese día. Horario de apertura ("de 10 a 20 h"): sale si abre en 4 h o más, o si ya abrió y quedan 4 h o
  más antes del cierre. Hora puntual: sin cambios (empieza en 4 h o más).
- `validate.mjs` ya simula la regla a la hora del turno desde el 08/12: una pieza que no llega no entra en la cola.
  Planes "para esta noche" van en turnos de la tarde, nunca a la misma hora del show.

## 16. Subtítulos: abajo, bien escritos y coherentes (ALWAYS ON, 07/12/2026, dueño)

- Dueño comparó la misma pieza con subtítulos arriba y abajo: "Sí. En el subtítulo corregí redacción y coherencia.
  Luego, documentá todo para que quede como always on". Estándar de todo video con voz:
  1. **Posición:** abajo, justo encima de la franja de botones de TikTok/Reels (440 px desde abajo). La tarjeta del
     lugar y el dato de "foco" suben (640 px) para no pisarse. En el cierre no hay subtítulos: la placa ya dice
     chehagamos.com. `look.subtitulos: "arriba"` existe solo para una prueba puntual.
  2. **Redacción:** los subtítulos llevan los signos del guion ("¡¿Último día del finde?!", "Primera opción:",
     "Isidro,"): `puntuar` (voz.mjs) se los devuelve a lo que dice edge-tts; Chatterbox ya parte del texto.
  3. **Renglones:** hasta 4 palabras, cortados en los signos o en una pausa; nunca terminan en artículo, preposición o
     conjunción (el, de, y, se, para…: se estira hasta 6) ni dejan una palabra sola al final ("es de 1951.").
     `frasesDe` (remotion/src/editorial.tsx), test en `src/social/subtitulos.test.ts`.
  4. **Coherencia:** lo que se ve dice lo mismo que la voz (§14): sin "Evitá" tachado con voz y "evitar" nunca es un
     consejo.
- Para el guionista: escribí `voz.bloques` con puntuación real (comas, dos puntos, ¿? ¡!), porque es la que se lee.

## 17. Reemplazo en el mismo horario y banco de reserva (07/12/2026, dueño)

- Dueño: "Cuando algo está mal planificado, hay que reemplazarlo con otro contenido. Siempre hay que mantener la hora
  de publicación." Ningún turno queda vacío por una pieza que no llega.
- `scripts/social/reemplazo.mjs` corre al arrancar cada turno (`redes.yml`, paso "Reemplazar piezas que no llegan"):
  para cada pieza de HOY que no salió, mira la agenda a la hora de su turno: un evento citado que ya no está (el
  Quality Gate saca lo terminado, con fuente caída o a más de 4 h), la regla de 4 h y una actividad que pasó a "solo
  web" (`motivoReemplazo`). Si no llega, toma la primera
  reserva de `content/social/reserva/` que pasa `validatePost` en ese turno (contexto calendario recalculado, rotación de
  formatos, fotos sin repetir en 45 días, voz), la escribe en la cola con **la misma fecha y hora**, guarda la original
  en `content/social/reemplazadas/<stem>.json` (con el motivo) y anota el uso en `reserva/usadas.json` (una reserva no
  vuelve antes de 45 días). Después `render.mjs` dibuja sus placas y el video sale en el mismo turno.
- **Banco de reserva:** piezas atemporales (lugares con foto exacta, sin "hoy", "mañana", días ni eventos), con todo
  lo de una pieza de la cola menos `date`/`publishAt`/`contexto` y un campo `"reserva"` (para qué sirve). Mínimo 4
  disponibles y de formatos distintos (si la anterior es un duelo, un duelo no entra); por debajo, el robot avisa.
  Probalas con `node scripts/social/reemplazo.mjs <fecha> --prueba`.
- **Evento que sale de la agenda** (09/12/2026, auditoría RED-17): lo resuelve el carril de redes, nunca el check del
  repo. `validate.mjs` frena la pieza de hoy en adelante que cita un id que ya no está (en sources, link, textos o
  `threads.evento`; `ID_EVENTO` lo reconoce por el prefijo de su fuente: cur-, tba-, ct-, pl-) y `reemplazo.mjs` la
  cambia por una reserva en su horario. `src/social/cola.test.ts` controla solo la forma
  (`validatePost(p, { sinAgenda: true })`); lo de la agenda es una anotación "⚠" del test (en GitHub Actions, en el
  resumen de la corrida) y no falla. Al producir, el control de la agenda es `node scripts/social/validate.mjs <fecha>`,
  no el test.
- **La agenda es la que muestra el sitio** (09/12/2026, auditoría CUR-02): `leerAgenda` (`threads.mjs`) arma la agenda
  con la misma validación, fecha y deduplicación que el build (`agendaConPagina` de `src/events/importer.ts`), no con
  los JSON crudos. Sin lo terminado, lo inválido, la copia oculta de un plan repetido (de dos copias se ve la que dura
  más; la otra no tiene ficha) ni los ids viejos de un plan que sigue con otro id (`content/curaduria/alias-agenda.json`).
  Si una pieza cita uno de esos ids, `validate.mjs` dice qué id linkear y, en el turno, `reemplazo.mjs` la cambia por
  una reserva. Los links que ya salieron no se pierden: el sitio los redirige con 301.
- **Turno sin pieza** (la rutina de las 06:00 no la escribió o se atrasó): desde 30 minutos antes del turno entra una
  reserva igual, con la misma hora (`turnosVacios`). Una pieza que `publish.mjs` ya dio por omitida no se reemplaza
  (no la reintenta: se gastaría una reserva en vano).
- **Lo que ya salió no vuelve al control** (09/12/2026, RED-17): en cada turno, `publish.mjs` valida completo solo lo
  que tiene alguna red por salir (`controlDelTurno` y `quedaPorSalir`): Instagram, TikTok, Facebook o YouTube sin
  registro y dentro de las 6 h de `isDue`, o antes de su hora. Lo que ya salió en todas sus redes no se valida: no
  queda nada que frenar, y si un curador saca un evento a media tarde la pieza ya publicada ponía en rojo cada turno
  siguiente (falsa alarma). Ni siquiera la forma: el pronóstico del radar y la cola del día también cambian. La forma
  de toda la cola la controla `npm run check`. Threads y X no cuentan: ventana de 1 h y control de agenda propio.
- Hueco conocido: en feriados (24, 25 y 31/12, 1/1) los bares y pizzerías del banco no tienen apertura confirmada y no
  validan; hace falta una reserva al aire libre o con `"abreFeriado": "<url>"` en cada parada.

## 18. YouTube: todas las piezas y edición según sus números (07/12/2026, dueño)

- "Si podemos tener 8 por día, subí los 8": cada pieza va a YouTube en su mismo turno (tope 12 por día; `videos.insert`
  tiene cupo propio de 100). El carrusel que va a YouTube también arma su video con voz.
- "Mejorá la edición de video para YouTube según lo que funciona": `scripts/social/youtube-learnings.mjs` (corre en
  cada turno, paso "Tablero de resultados") deja `content/social/datos/YOUTUBE.md` con vistas de Shorts de 24 h o más
  por render, duración, tipo de título, momento y voz, y las reglas del día. Al 07/12 (15 Shorts): placas 460 vistas
  contra 122 de las listas de Remotion; título con número + categoría 443 contra 178; con momento 387 contra 180.
- La rutina aplica esas reglas en `youtube.title`, duración y render (`/social-8x4`); cuando cambien los números,
  cambian las reglas. Muestra chica: pista, no ley.

## 19. Todo con 24 h de anticipación (07/12/2026, dueño)

- "Al menos tenemos que tener todo el contenido a publicar 24 hs antes." La rutina de redes ya no escribe el día de
  hoy: corre a las 06:00 y a las 14:00 de Buenos Aires y deja **completo el día de mañana** (todos los turnos de
  `slotsFor`). La de las 14:00 solo completa lo que falte. Nunca pisa una pieza de la cola ni una ya publicada.
- `scripts/social/cobertura.mjs` revisa en cada turno (paso "Tablero de resultados") que cada turno de las próximas
  24 h tenga pieza y valide; lo que falta queda en `content/social/cobertura.md` y como aviso en Actions, y es lo
  primero que escribe la rutina (`--horas 48` mira hoy y mañana).
- El reemplazo del §17 sigue como red de seguridad para lo que cambia el mismo día (lluvia, cierre, evento caído).

## 20. Variedad de formatos: 12 variantes (08/12/2026, dueño)

- "No quiero que todo el contenido se haga de la misma manera… por lo menos entre 10 y 12 variantes". Mantener la
  línea (voz, marca, plantilla aprobada) y cambiar la **estructura** del contenido.
- Registro (`content/social/formatos_activos.json`), 12 formatos: duelo, mapa-barrio, micro-itinerario (fijos);
  anti-plan, zoom, clima y 6 nuevos en prueba, elegidos con lo que funciona en formato corto y con nuestros números:
  **ranking** (cuenta regresiva del 3 al 1), **historia** (relato con voz: el Colón fue de lo más visto en paseo),
  **segun-con-quien** (el mismo barrio por compañía: se le manda a quien va), **como-hacer** (paso a paso que se
  guarda), **porteno-vs-turista** (humor de identidad, lo que más se comparte entre locales) y **mito-verdad**
  (veredicto pendiente: retiene hasta la respuesta).
- Reglas (desde las piezas del 10/12): un formato como mucho 2 veces por día, como mucho 2 formatos repetidos (6 o más
  distintos de 8 turnos) y 10 o más distintos por semana. La grilla lo reparte (`grillaEditorial`) y `validate.mjs`
  frena el tercero del día. Si el lunes se archivan formatos y quedan menos de 10 activos, `evolve-formats.mjs` pide
  uno nuevo (I+D).

## 21. Vigencia de 7 días (08/12/2026, dueño) → verdad del día (09/12/2026, dueño)

- **Vigente desde el turno de las 12:30 del 09/12** (respuesta del dueño a la auditoría, RED-37): "Podemos sacarlo pero
  fue creado para no tener contenido duplicado, ya sea imágenes, vídeos o locución. Si podemos asegurar que los
  recursos en redes sociales no se van a reutilizar rápidamente, podemos sacarlo". La pieza puede decir "hoy" o "este
  finde"; `vigencia7.mjs` solo frena una fecha anterior al día en que sale y un evento sin funciones desde ese día.
  Las reservas mantienen la vara de 7 días (son atemporales). Lo que no se reutiliza: fotos y clips 45 días, música
  7, lugares 7, arranque del gancho 14, muletillas y, nuevo, la **locución** (`sello-humano.mjs`, regla 6: la voz sin
  el cierre no comparte la mitad o más de sus frases de tres palabras con otra pieza de los 45 días anteriores).
- Lo que sigue es la regla del 08/12, como antecedente.
- "El video sigue en circulación… que haga sentido con el contexto por lo menos 7 días". TikTok sigue sumando vistas
  durante semanas y un Short de YouTube tiene una vida media de unos 10 días.
- `scripts/social/vigencia7.mjs` (en `validate.mjs`, desde las piezas del 10/12) frena "hoy", "esta noche", "mañana",
  "este finde", "este sábado", "finde largo", "último día" y fechas que vencen antes de 7 días. Eventos: solo si tienen
  funciones 7 días después de publicada la pieza (lo puntual vive en la web). Pasa: "un sábado a la tarde", "para el
  finde", "los domingos", "si llueve", "qué hacer hoy en chehagamos.com" (la web siempre está al día).
- El formato clima pasa a clima como condición ("si pasa los 30 °C"). Se da de baja "el número del día" (la fecha en
  pantalla vence). El hilo del día dice "antes" en lugar de "hoy temprano".

## 22. Sello humano: que no se note la plantilla (08/12/2026, dueño)

> "No quiero que sea repetitivo y quiero que no quede en evidencia que es una IA quien está haciendo todo."

Diagnóstico: 7 de 8 ganchos del 08 y 09/12 abrían con "¿Otra vez…? Cortá la rutina" o "¡¿…?!". La causa era el
control del gancho, que exigía esas palabras, y un ejemplo del validador que se copiaba como molde. Desde el turno del
08/12 a las 15:30, `scripts/social/sello-humano.mjs` (en `validate.mjs`) frena:

- la misma muletilla del gancho dos veces en el día o más de 2 en 7 días;
- el mismo arranque (dos primeras palabras) en el día o en los 3 turnos anteriores;
- más de 4 golpes con "¿" por día y más de un "¡¿…?!" (el golpe con "¿"/"¡" del 06/12 sigue: se alterna);
- el mismo cierre dos veces en el día;
- giros de texto generado: raya larga, "no es solo…", "en el corazón de", "descubrí", "explorá", "ideal para",
  "sin dudas", "y lo mejor".

Las reglas de variedad (§20) y vigencia (§21) también rigen desde ese turno (antes decía 10/12).

## 23. Feriados: nunca un turno vacío (08/12/2026, dueño)

> "El contenido tiene que estar 24 h antes de ser publicado. ¿Por qué no teníamos contenido hoy?"

Qué pasó el 08/12 (feriado de la Inmaculada Concepción): la regla de 24 h nació la noche del 07/12 y la primera corrida
(23:13) escribió 3 de 8 turnos. Las de las 06:00 y las 14:00 no completaron los 5 que faltaban, por tres reglas a la vez:
en feriado solo valen parques, paseos y miradores; cada foto se usa una vez cada 45 días; y no van dos carruseles del mismo
formato seguidos. La rutina abandonó esos turnos y escribió el día siguiente. Las 4 reservas eran museos, bares y
pizzerías: ninguna validaba en feriado, así que la red de seguridad tampoco servía. Los turnos se escribieron a mano a las 14:00.

Desde ahora:

- la rutina usa placas con capa gráfica y formatos distintos antes que abandonar un turno (comando `social-8x4`);
- hay 2 reservas aptas para feriado (`feriado-como-hacer-sur`, `feriado-segun-con-quien-oeste`), que validan incluso en
  Navidad y Año Nuevo;
- `cobertura.mjs` lista los feriados de los próximos 30 días y avisa si alguno tiene menos de 2 reservas que validan;
- las reservas viejas no abren con muletillas (sello humano, §22).

## 24. Actividades solo web (08/12/2026, dueño)
"No lo publiques en redes sociales. Sólo agregalo a la web." Las actividades con `"redes": false` en la agenda (hoy:
las propuestas que llegan por mail, ver `docs/PROPUESTAS_DIFUSION.md`) no salen en ninguna red. Todo lo que llega por mail queda así salvo pedido expreso del dueño para esa actividad. El radar no las
ofrece y `validate.mjs` frena la pieza que las usa como fuente o las nombra (`soloWebProblems`).

## 25. Ninguna pieza sin placas (08/12/2026, dueño: "¿por qué no salió lo de las 15:30?")

- Toda pieza que entra a la cola entra con sus placas dibujadas (`node scripts/social/render.mjs <stem>`) y mirada.
  `cobertura.mjs` marca "sin placas" como faltante; el robot (`redes.yml`, "Dibujar placas que faltan") dibuja las de
  hoy y mañana que falten antes de armar el video.
- Un video que no se puede armar no frena el turno: `video.mjs hoy` sigue con las demás y avisa con `::error::`.
- Ranking de la tercera a la primera: cada placa lleva `"numero"` (3, 2, 1) para que el número grande coincida.
- Si se reescribe una pieza, se vuelve a correr `render.mjs`: el sello de las placas lleva la huella del guion y una
  placa vieja cuenta como faltante. Un video con la voz cortada no sale.
- **Placas, portada y video siempre con el texto vigente** (auditoría RED-31, 09/12/2026: ese día salieron placas y
  una portada con el texto anterior, y un video armado con esas placas): los sellos sin huella del guion (anteriores
  al 08/12 17:27) se redibujan sin apuro en "Adelantar" (`cobertura.mjs --zonas-viejas`, que desde el 08/12 no
  encontraba ninguna pieza por una expresión rota); la portada guarda su huella en `portada.json` y, si la pieza
  cambió lo que muestra la portada, el robot la redibuja ("portada vieja", `feed-armonia.mjs`); y un video armado
  antes de redibujar sus placas o su portada se rearma sin apuro (`redibujadoDespues` en `video.mjs`), nunca en el turno.
- **En hora y en forma** (dueño, 08/12/2026: "que salga en tiempo y en forma, sin ningún retraso"): el robot arma
  antes de publicar solo el video de ESTE turno (`video.mjs hoy --turno`, ventana de 45 min) y, después de publicar,
  adelanta los de los turnos siguientes y los de mañana ("Adelantar videos"). Publicar corre aunque falle un paso de
  preparación (`!cancelled()`); cada push del robot reintenta 3 veces. Ningún paso previo puede dejar un turno sin salir.

## 26. Zonas seguras y buenas prácticas de cada red (08/12/2026, dueño: "que el contenido considere las zonas seguras y tome las buenas prácticas de cada medio")

- Una sola fuente: `scripts/social/zonas-seguras.json`. La zona universal es la más estricta de TikTok, Reels, Shorts,
  Reels de Facebook e historias. Placas, formatos, video clásico y Remotion leen la misma.
- Se mide sola: cada texto fuera de la zona queda en `calidad.json → zonaSegura` y en un `::warning::` del robot.
  Para revisar a ojo: `sheet.mjs <pieza> --animado --zonas`.
- Copy por red (`buenas-practicas.mjs`):
  - Auto: título de Shorts cortado por palabra; en Facebook, máximo 3 hashtags y la primera oración en su renglón.
  - Aviso (`validate.mjs` "⚠"): gancho de Instagram ≤ 125 caracteres, palabra clave en los primeros 150 de TikTok,
    3 a 5 hashtags, título de Shorts ≤ 70.
  - Freno: un video fuera de 3 a 90 s.
- Tabla completa: `docs/REDES_BUENAS_PRACTICAS.md`.

## 27. Pinterest: estrategia propia con el look de la marca (09/12/2026, dueño)

- Dueño: "No quiero que sea un copy and paste como en las otras redes… aumentando el tráfico a la web" y "tiene que
  tener el mismo look and feel de las otras redes sociales, alineado al brand book".
- Pinterest es un buscador para planificar: 5 pines por día que no copian la cola (del día adaptado, lista, lugar,
  guía de temporada, escapada), cada uno con link a su página y UTM `pinterest`. Diseño con las mismas piezas que las
  placas (`render.mjs`). Todo el detalle, la operación y los errores conocidos: `docs/PINTEREST_ESTRATEGIA.md`.

## 28. Poda de medios publicados (11/12/2026, dueño)

Medios publicados hace más de 3 días se podan (dueño, 11/12): `scripts/social/podar-medios.mjs` borra los binarios de
`public/redes/p/<pieza>/` y `public/redes/v/<pieza>.*` de lo que salió en todas sus redes (o cuyo día ya pasó) y se
anota en `content/social/podado.json`; los JSON y `.vtt` (calidad, portada, manifiestos) se quedan. Nunca toca la cola,
reservas ni piezas sin registro de publicado. Corre una vez por día en la corrida de las 22:00 de `redes.yml`, después
de publicar y sin frenar nada; `--dry-run` muestra qué borraría. Los lectores (`calidad.mjs`, `video.mjs`,
`feed-armonia.mjs`, `publish.mjs`) dan por buena la pieza podada.

## 29. Lo que falla, sale después: YouTube y Threads también (12/12/2026, dueño)

El reintento de `scripts/social/reintento.mjs` (una pieza pendiente de las últimas 48 h por turno, o una reserva si ya no
vale) cubre Instagram, Facebook, TikTok, **YouTube y Threads**. YouTube: solo con video, con su cuota (`YT_DAILY`) y el
chequeo del canal por huella (nunca duplica); lo que venció sin subir ("se quedó sin YouTube", `recuperable: true`) no
cierra la red. Threads: su ventana normal es 1 h; después el reintento pasa por la regla de 4 h y "sin repetir"
(`prepararThreads`), y si la descarta queda "omitido" (cerrado). Una red sin credenciales no se ofrece. Una pieza que ya tiene
id en esa red nunca se vuelve a publicar.
