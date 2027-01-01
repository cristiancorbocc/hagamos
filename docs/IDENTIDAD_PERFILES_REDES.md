# Identidad de perfiles y armonía de feed — Che, hagamos

Decisión del dueño, 06/12/2026: "el perfil completo es nuestra vidriera editorial". Quien entra a `@chehagamos`
(en Instagram, `@chehagamos.ba` desde el 24/12/2026) en Instagram, TikTok, YouTube, Facebook o Threads tiene que ver **una sola marca**:

- una grilla armónica, no una "ensalada de contenido";
- piezas que se hablan entre sí, no planes sueltos.

Esta guía es la referencia para las 5 redes. El código está en `scripts/social/feed-armonia.mjs`, `portada.mjs` y
`perfil-assets.mjs`, y lo controla `src/social/feed-armonia.test.ts`.

## 1. Lo que ve la gente al entrar al perfil (👤 lo carga el dueño, una sola vez)

Cambiar foto, bio, link, destacadas o banners es un cambio de cuenta: lo hace el dueño desde cada red. Los archivos
están listos en `public/marca/perfil/`:

| Archivo | Para qué |
|---|---|
| `avatar.png` (1080×1080) | Foto de perfil **única** en las 5 redes: el globo de diálogo del sitio, tinta sobre naranja |
| `destacada-*.png` (1080×1920) | Portadas de las historias destacadas de Instagram (y de Facebook, si se usan) |
| `banner-youtube.png` (2560×1440) | Banner del canal; todo el contenido queda dentro de la zona segura de 1546×423 |
| `banner-facebook.png` (1640×624) | Portada de la página; todo el contenido queda en la franja central que se ve en el celular |

Si hay que regenerarlos (por ejemplo, cambia la marca): `node scripts/social/perfil-assets.mjs`.

### Nombre, bio y link

La promesa es la misma en todas las redes: **qué hacer hoy en Buenos Aires, curado y verificado**, y la salida se
resuelve en el sitio. Va en dos o tres renglones (cada ` / ` es un salto de línea), sin "app" y sin precios.

**Emojis** (dueño, 09/12/2026: «sumale emojis a las bio»): uno al principio de cada renglón y siempre los mismos, para
que el perfil se lea de un vistazo: 📅 hoy, 📍 barrios y lugares, 👇 el link. Nada de emojis en el nombre visible:
ahí está la palabra que se busca.

**Link corto** (dueño, 09/12/2026: «quedan horribles las utms en el link de las bios»): cada red lleva su link limpio,
`chehagamos.com/ig`, `/tt`, `/yt`, `/fb` y `/th`. El sitio lo manda con 302 a la portada con la UTM de esa red
(`LINKS_BIO` en `functions/_middleware.ts`), así GA4 sigue sabiendo de qué red llega cada visita. Se escribe sin
`www`: se ve más limpio y el sitio lo completa solo.

**Bio de fiestas** (orquestador 19/12/2026; en el sitio el 20/12): `/ig` y `/tt` llevan a **Navidad**
(`/agenda/navidad`) hasta el 25/12, al **31 de diciembre** (`/agenda/fin-de-ano`) del 26 al 31/12 y a **Año Nuevo**
(`/agenda/ano-nuevo`) el 1/1; el 2/1 vuelven solas a la portada. Misma UTM de cada red. Lista cerrada
`BIO_DE_FIESTAS` en `functions/_middleware.ts` (día contado en hora de Buenos Aires). No hace falta tocar la bio en
las apps. Para otra fecha (Reyes, findes de enero), sumar un tramo a esa lista.

| Red | Nombre visible | Bio | Link |
|---|---|---|---|
| Instagram | Che, hagamos · Qué hacer en BA | 📅 Qué hacer hoy en Buenos Aires, curado y verificado / 📍 Planes por barrio, gratis y escapadas / 👇 La agenda completa en la web | `chehagamos.com/ig` |
| TikTok | Che, hagamos | 📅 Qué hacer hoy en BA, curado y verificado / 👇 Planes y escapadas en la web | `chehagamos.com/tt` |
| YouTube | Che, hagamos | 📅 Qué hacer hoy en Buenos Aires, curado y verificado / 📍 Planes por barrio, gratis y escapadas / 👇 La agenda completa en chehagamos.com | Link del canal: "La agenda completa" → `chehagamos.com/yt` |
| Facebook | Che, hagamos | 📅 Qué hacer hoy en Buenos Aires, curado y verificado / 📍 Planes por barrio, gratis y escapadas | Sitio web de la página: `chehagamos.com/fb` |
| Pinterest ([pinterest.com/chehagamos](https://www.pinterest.com/chehagamos/)) | Che, hagamos · Qué hacer en Buenos Aires | 📍 Qué hacer en Buenos Aires, curado y verificado: lugares, planes gratis, cafés notables, escapadas y guías por barrio. / 🧭 Cada pin te lleva a la ficha con cómo llegar. | `https://www.chehagamos.com` (el sitio reclamado; sin UTM: los pines ya llevan el suyo) |
| Threads | (toma el de Instagram) | 📅 Bitácora diaria de planes en Buenos Aires / 🎬 Lo que mostramos en video, en texto y con link / 👇 La agenda completa en la web | `chehagamos.com/th` |

Límites: Instagram y Threads 150 caracteres, Facebook 101 y TikTok 80. Las de arriba entran aun contando cada emoji
como dos (126, 126, 94 y 75).

### Historias destacadas

**Vigente desde el 25/12/2026 (dueño):** las seis de `content/social/presentacion/albus/destacadas/` (¿Qué es?, Hoy, Gratis, Barrios,
Historias, Escapadas): el sol sobre la línea de la ciudad, una figura plana y la palabra
del mismo tamaño en las seis y sin punto final, para que se entiendan en chiquito. En TikTok no hay listas hasta tener más seguidores (dueño: 10.000): se fijan videos. Las de abajo quedan como respaldo.

Van en este orden, con el mismo fondo noche y el filete naranja de la grilla:

| Destacada | Portada | Qué se guarda |
|---|---|---|
| Hoy / Finde | `destacada-hoy-finde.png` ("Hoy") | Las historias de la semana en curso (se renueva cada lunes) |
| Gratis | `destacada-gratis.png` ("Gratis") | Planes que la fuente marca como gratis |
| Escapadas | `destacada-escapadas.png` ("4 h") | Escapadas a 4 h en auto como máximo, la misma regla que `/escapadas` |
| Barrios | `destacada-barrios.png` ("48") | Las series Radar de Barrio y Sin Auto (los 48 barrios de la Ciudad) |

Por la API no se pueden armar destacadas: el robot publica las historias y el dueño las suma a la destacada que
corresponde (👤 una vez por semana, 2 minutos).

En YouTube, el equivalente son 3 listas: **Finde en CABA**, **Radar de Barrio** y **Sin Auto**. Las crea y llena el
robot (dueño, 06/12/2026: "que las haga YouTube"): `publish.mjs` busca la lista de la serie en el canal, la crea
pública si falta y suma cada video subido a la suya. Si falla, el video queda publicado igual y sale el aviso.

## 2. Grilla 3×N: familias de portada

Cada pieza sale con una de tres familias visuales (`feed-armonia.mjs`):

| Familia | Qué es | Densidad | Encuadre | Variantes (color dominante) |
|---|---|---|---|---|
| **A · Foto limpia** | La foto o el video manda; texto abajo, sobre un velo noche | baja | foto a sangre | `foto-velo` (foto) |
| **B · Placa tipográfica** | Curaduría de marca sobre la paleta base; gancho grande | alta | tipográfico | `tipo-papel` (papel) y `tipo-naranja` (naranja), que se turnan |
| **C · Plan de contraste** | Escapada, agenda o duelo: foto arriba y bloque noche con badge sol | media | dividido | `contraste-noche` (noche) |

### Regla de la grilla

Ninguna pieza repite con la anterior la familia ni la densidad. Con las 2 anteriores tampoco repite encuadre, layout
(variante) ni color dominante. El resultado: **en cualquier fila de 3 del perfil hay una A, una B y una C**, sin
importar dónde corte la fila.

### Cómo se cumple sola

1. `formatos-editoriales.mjs` (grilla 70/20/10) le baja el peso a los formatos de la familia de los 2 turnos
   anteriores. Cada formato del registro declara `familia_visual`.
2. `seleccionar.mjs <fecha>` da por turno la `"portada"` planificada (familia y variante), que se copia en la pieza
   igual que `"contexto"`.
3. **Guardia de armonía:**
   - `render.mjs` la corre antes de dibujar y `validate.mjs <fecha> --armonizar` antes de validar;
   - **el robot de redes la corre solo en cada turno** (`redes.yml`, paso "Portadas del día", desde el 07/12/2026):
     `feed-armonia.mjs --pendientes hoy` mira sin instalar nada si a alguna pieza del día le falta la portada o rompe
     la grilla; si es así, `portada.mjs hoy` la pone en regla (si cambia el estilo de un carrusel, vuelve a dibujar las
     placas con `render.mjs`) antes de armar el video. Si algo falla, sale con portada tipográfica y aviso: el turno
     nunca se frena. No gasta tokens;
   - mira la secuencia real del perfil: lo publicado en `content/social/feed_secuencia.json` y lo planificado en la cola;
   - si la pieza rompe la regla, **re-estiliza la portada** (y, en un carrusel, el `estilo` de las placas, porque la
     primera placa es la portada en la grilla). Nunca frena una pieza por esto.
4. `publish.mjs` anota cada pieza publicada en `feed_secuencia.json`, así la armonía sigue entre días distintos.
5. `evolve-formats.mjs` (los lunes) informa el reparto A/B/C de la semana y los quiebres. Si una familia quedó por
   debajo del 20 %, el próximo formato de I+D va con esa `familia_visual`.

## 3. Portada oficial: una grilla maestra para todo

`portada.mjs` dibuja `public/redes/p/<stem>/portada.jpg` (1080×1920) con la misma grilla para todas las familias:

- **Zona de texto:** entre y=420 e y=1360, y entre x=80 y x=880. Entra a la vez en la zona universal 9:16 de TikTok,
  Reels y Shorts (arriba 290, abajo 560, izquierda 80, derecha 200) y en el recorte 3:4 de la grilla del perfil de
  Instagram (y=240 a 1680).
- **Línea de base común:** el gancho termina siempre en y=1360, en las tres familias, así la grilla queda alineada al
  scrollear.
- **Jerarquía:**
  - etiqueta `BARRIO · MOMENTO` en Archivo 800 versalitas;
  - gancho corto (6 palabras como máximo si se escribe `portada.gancho`; si no, la primera frase del gancho);
  - pie fijo en y=1440: el logo a la izquierda y la serie a la derecha.
- **Solo colores de marca:** naranja, noche, papel y sol (el sol solo en el badge de la familia C).

Dónde se usa la portada:

| Red | Cómo |
|---|---|
| Instagram (reel) | `cover_url` de la API |
| Video (TikTok, Shorts, Reels de Facebook) | `video.mjs` la pone como **primer cuadro** del video (0,2 s; audio y subtítulos se corren lo mismo): ningún video arranca en un cuadro crudo |
| TikTok (directo) | `video_cover_timestamp_ms` apunta a ese cuadro |
| YouTube | `thumbnails.set` con la misma portada. Si falla, el video sale igual, queda el motivo en `portadaError` y se reintenta hasta 4 veces en 72 h (`portadas-red.mjs`, 01/01/2027) |
| Facebook (reel) | Después de publicar, `portadas-red.mjs` sube la misma portada como miniatura elegida, con el mismo reintento (dueño, 01/01/2027: los videos de molde no la llevan como primer cuadro) |
| Carrusel | La primera placa (`render.mjs`) usa el `estilo` de la familia: foto → A, papel/naranja → B, noche → C |

En Remotion está la misma grilla: `remotion/src/grilla.ts` y la composición `Portada` (still), para previsualizar en
el Studio. La que publica el robot la dibuja `portada.mjs` con sharp.

## 4. Hilo narrativo: que los contenidos se hablen entre sí

- **Series del día** (`contexto-temporal.mjs` → `"serie"` en el contexto):
  - **Finde en CABA:** sábado, domingo, feriado, y viernes o víspera de feriado desde las 17:30;
  - **Radar de Barrio:** días hábiles;
  - **Sin Auto:** recorridos a pie de un barrio (micro-itinerario).
- **Hilo** (`hiloDe`, calculado desde la cola, nunca inventado):
  - cada pieza tiene una posición en su serie del día (`Finde en CABA · 3/5`) y un rol (abre, sigue o cierra);
  - sigue: retoma la anterior de su serie ("Más temprano pasamos por Saavedra. Seguimos.");
  - cierra: retoma la que abrió el día ("Para cerrar el plan que te pasamos hoy temprano en Saavedra:");
  - la serie también sale en el pie de la portada.
- **Threads = bitácora:**
  - cada post arranca con la serie y la posición, y con la retoma real;
  - lo arma `threadsText` desde la misma pieza que va en video a IG, TikTok y YouTube;
  - el remate va siempre al sitio;
  - al publicar, el hilo se recalcula: si algo de la mañana se bajó, no se lo nombra.
- **En los copys de IG, TikTok, YouTube y Facebook:** el guionista puede retomar con `retomaTexto()`. `validate.mjs`
  frena un copy que diga "lo de más temprano" si esa pieza no existe o es de otro barrio (verdad primero).

## 5. Simulación y control

- `node scripts/social/seleccionar.mjs --simular <AAAA-MM-DD>`:
  - simula 8 turnos seguidos con el plan de portadas e hilo y dibuja las 8 portadas con lugares candidatos;
  - deja la hoja del perfil (grilla 3×N, recorte 3:4, lo más nuevo arriba a la izquierda) en
    `reports/feed-armonia/<fecha>/` (no va al repo);
  - sale con error si algún turno rompe la armonía.
- `node scripts/social/feed-armonia.mjs <AAAA-MM-DD>`: la secuencia real del feed desde esa fecha y sus quiebres.
- `node scripts/social/portada.mjs <stem>`: guardia + portada de una pieza. `--hoja <stem>…` arma la hoja del perfil.

Historia: el 06/12 la secuencia real del perfil tenía 22 quiebres en 35 piezas (casi todo familia A, foto con texto).
La guardia rige desde el 07/12 (`FEED_DESDE`; el dueño la adelantó un día: "movelo a hoy"). Ese día el robot
re-estilizó en cascada las piezas que faltaban salir y la grilla quedó A B C A B C A B; lo anterior no se toca.
