# Pinterest: estrategia propia (dueño, 09/12/2026)

> "No quiero que sea un copy and paste como en las otras redes… aumentando el tráfico a la web."
> Perfil: https://www.pinterest.com/chehagamos/ · Robot: `scripts/social/pinterest.mjs` (paso "Pinterest" de `redes.yml`).

## Qué es Pinterest (y por qué no se copia de las otras redes)

Pinterest no es una red de "hoy": es un **buscador visual** donde la gente **planifica y guarda** ideas para más
adelante. Un pin vive meses (las guías hablan de 3 a 6 meses de tráfico por pin, contra horas en Reels o TikTok).
Por eso:

| Otras redes | Pinterest |
|---|---|
| Lo que pasa hoy, este finde | Lo que sirve todo el año o en la próxima temporada |
| Gancho, voz, video | Imagen vertical que se entiende sin sonido y un título que se busca |
| Hashtags, tendencia | Palabras clave en título, descripción, tablero y texto en la imagen |
| El link en la bio | **Cada pin lleva su link** a la página exacta que cumple lo que promete |
| Se mide en vistas | Se mide en **guardados y clics a la web** |

## Lo que funciona (investigación del 09/12/2026)

Fuentes: guía de creatividades de Pinterest Business, su guía de momentos de marca 2026 y su ayuda de Rich Pins;
guías de terceros (w3era, pintrends, pinbuddy, pininspect, Sprout Social). Lo de terceros se toma como rango, no
como regla.

1. **Vertical 2:3 (1000×1500)**. Más alto se corta en el feed. Pinterest: "visuales al medio, el mensaje arriba,
   los detalles abajo", la marca siempre visible sin tapar.
2. **Título con la palabra clave en los primeros 40 caracteres** (máximo 100). Descripción natural de 200 a 400
   caracteres que repita la búsqueda y sume palabras relacionadas. Texto alternativo que describa la foto.
3. **Pines frescos**: Pinterest premia imágenes nuevas, aunque lleven al mismo link. De 3 a 5 diseños distintos
   por página es la práctica habitual. Constancia antes que volumen: pocos por día, todos los días.
4. **Tableros por tema con nombres que se buscan** ("Escapadas cerca de Buenos Aires", no "Salidas").
5. **Temporada con anticipación**: Pinterest dice que las búsquedas de temporada crecen **meses antes**
   ("si el momento es en junio, lanzá en abril"). Arrancamos ~60 días antes de cada pico.
6. **Link a la página exacta**, nunca al inicio. Botón o llamado claro en la imagen ("Ver la lista", "Leé la guía").
7. **Rich Pins de artículo**: salen solos de las etiquetas Open Graph (`og:type=article`, título, descripción),
   que el blog ya tiene. Pinterest no pide otro paso.
8. Hashtags: casi sin efecto en 2026. No se usan.
9. Paciencia: el tráfico real llega entre los 3 y los 6 meses de constancia.

## Cómo lo aplicamos (automático)

**5 pines por día**, en los turnos de redes entre las 9 y las 23 (10:27, 12:27, 15:27, 17:27, 20:27), en este orden:

| # | Tipo | Qué es | Lleva a |
|---|---|---|---|
| 1 | **Del día** | El tema de la cola de hoy o de mañana, pasado a Pinterest: si sus lugares comparten barrio o tipo, la lista que perdura; si no, el lugar. Sin "hoy", "este finde" ni días de la semana. | Página de barrio, de tipo o ficha |
| 2 | **Lista** | "Bodegones en Buenos Aires · 16 para conocer", "Qué hacer en Palermo": título que se busca, 3 fotos reales y "Ver la lista". El formato que más se guarda. | `/lugares/tipo/…` o `/barrios/…` |
| 3 | **Lugar** | La foto real en alta del lugar. Dos diseños (A: foto arriba; B: título arriba sobre naranja) para volver con un pin fresco. | Ficha del lugar |
| 4 | **Guía** | Placa tipográfica de marca. En temporada, las guías de la temporada tienen prioridad y su tablero propio. Las guías en inglés van al tablero para turistas. | Guía del blog |
| 5 | **Escapada** | Pueblo o paseo a ≤4 h con su foto real y la distancia. | Ficha de la escapada |

**Look (dueño, 09/12/2026: "mismo look and feel de las otras redes, alineado al brand book")**: los pines usan las
mismas piezas que las placas de `render.mjs`: Archivo (800 títulos, 600 bajadas), paleta BRAND/INK/PAPER/SUN, la
barrita de 120×18 arriba del título, la etiqueta en pastilla sobre foto, el logo oficial "che, hagamos" abajo a la
izquierda y "chehagamos.com" chico a la derecha. Diseños: foto a sangre (estilo foto), foto arriba + panel negro con
franja naranja, placa tipográfica naranja / noche / papel (en inglés) para guías y lista con 3 fotos y números en
amarillo. Las bajadas van completas o no van (nunca "…").

**Mejoras del 22/12/2026 (dueño: «tener material a la altura del producto»):** las guías salen con foto real de un lugar
que la guía nombra (`fotosDeGuia`; sin foto en alta, la placa); más aire entre título y bajada; «Buenos Aires» no se parte;
fuera «Los mejores…» (sin fuente y con error de género). Control de cada pin: `docs/REDES_BUENAS_PRACTICAS.md`.

**Reglas**
- El mismo link no vuelve antes de **21 días** (14 si es de temporada) y el mismo diseño del mismo link, antes de
  **60 días**.
- Solo fotos reales de Commons, con crédito chico; si la foto en alta no alcanza, ese pin no sale (nunca se estira).
- Mismos controles de marca que el resto: nada de "app", sin precios (a lo sumo GRATIS), link solo a
  chehagamos.com, sin secretos, y **nada que caduque en el título**.
- Cada link lleva `utm_source=pinterest&utm_medium=social&utm_campaign=pines` para medirlo en GA4.

**Tableros** (los crea el robot): Museos y cultura · Paseos, parques y ferias · Cafés notables y bares clásicos ·
Cafés y bares notables (sin alcohol, regla del 02/01/2027) · Tango y música en vivo · Dónde comer: bodegones, pizzerías y parrillas · Planes
distintos · Qué hacer barrio por barrio · Escapadas cerca de Buenos Aires · Guías · Buenos Aires travel guide, más
uno por temporada activa.

**Temporadas** (`content/social/pinterest-temporadas.json`, se repiten cada año): Navidad y Año Nuevo
(15/10 al 31/12), Verano (01/11 al 10/03), Planes en pareja (20/12 al 14/02), Vacaciones de invierno (20/05 al
31/07). Para sumar una: fechas, tablero y guías que existan en el blog.

## Cómo se mide y se mejora

- GA4: sesiones con `utm_source=pinterest` (aparecen en el reporte del lunes junto con el resto de las redes).
- Pinterest Analytics del perfil: impresiones, guardados, clics salientes por pin.
- Cada mes: qué tipo y qué tablero dan más clics salientes. El que gana sube en el orden del día y el que no
  levanta en 90 días se cambia. Una línea con fecha en este archivo.

## Operación

| Qué | Dónde |
|---|---|
| Robot (elige, dibuja y publica 1 pin si toca) | `scripts/social/pinterest-turno.mjs` (¿toca?, sin paquetes de npm) y después `pinterest.mjs run`, paso "Pinterest" de `.github/workflows/redes.yml` |
| Probar sin publicar | `node scripts/social/pinterest.mjs dry-run --n 5 --salida <carpeta>` (JPG + textos; mirar los JPG) |
| Conectar la cuenta (una vez, el dueño) | `node scripts/social/pinterest-auth.mjs` (secreto oculto, refresh token al portapapeles) |
| Video para el acceso estándar | `pinterest-auth.mjs --demo`: todo en el navegador (página propia → permiso → API en vivo) |
| Historial (qué salió, para no repetir) | `content/social/pinterest-historial.json` (120 días) |
| Temporadas | `content/social/pinterest-temporadas.json` |
| Tests | `src/social/pinterest.test.ts` |
| Control diario | señal `pinterest` del parte del orquestador (`scripts/lib/orquestador.mjs`): rojo si en 30 h no salió ningún pin |
| Credenciales | GitHub Secrets `PINTEREST_APP_ID`, `PINTEREST_APP_SECRET`, `PINTEREST_REFRESH_TOKEN` (el robot lo rota solo); variables `PINTEREST_SANDBOX` y `PINTEREST_POR_DIA` (opcional) |
| Perfil | https://www.pinterest.com/chehagamos/ (en el pie del sitio y en el `sameAs` del JSON-LD) |

**Errores conocidos (09/12/2026)**
- **401 en el entorno de prueba:** con acceso de prueba el permiso se canjea y se renueva en
  `api-sandbox.pinterest.com` (un token de producción da 401 ahí). Lo resuelve `pinBase()`; al pasar a estándar hay
  que reconectar con `PINTEREST_SANDBOX=false` para tener un token de producción.
- **Secreto mal pegado:** algunas terminales agregan marcas invisibles al pegar; `pinterest-auth.mjs` las limpia.
- **El paso duraba 0 s y no salía ningún pin (hasta el 09/12):** se caía al arrancar, antes de leer las claves:
  `pinterest.mjs` carga `sharp` y en un turno sin placas ni portadas no había `node_modules` ("Cannot find package
  'sharp'"), y `continue-on-error` dejaba la corrida en verde. Ahora `pinterest-turno.mjs` decide sin paquetes de npm
  si toca y recién ahí se instalan; si algo falla, el aviso del resumen nombra a Pinterest.
- **Falta una clave:** el resumen de la corrida de Redes la nombra con un aviso (`::warning::`), solo el nombre y sin
  poner la corrida en rojo. Tiene que estar en "Repository secrets" con ese nombre exacto: como variable, como secreto
  de un entorno o de Dependabot el robot no la ve.
- **Nunca grabar el escritorio entero** para un video: se vio el secreto en otra terminal. La demo se graba solo en
  el navegador (`--demo`) y se revisa cuadro por cuadro antes de mandarla.

## Pendiente

- **Acceso estándar pedido el 09/12/2026** con el video de la demo (uso: publicar Pines en la cuenta propia;
  público: la propia empresa). Pinterest no publica plazos (otros desarrolladores: 1 a 4 semanas). Mientras tanto
  (`PINTEREST_SANDBOX=true`) los pines quedan en el entorno de prueba y solo los ve la cuenta.
- Al aprobarse: reconectar con `PINTEREST_SANDBOX=false node scripts/social/pinterest-auth.mjs`, actualizar
  `PINTEREST_REFRESH_TOKEN`, borrar la variable `PINTEREST_SANDBOX` y generar un secreto nuevo de la App (el actual
  se vio en pantalla el 09/12) y actualizar `PINTEREST_APP_SECRET`.

## Seguimiento (dueño, 18/12/2026)

- 18/12/2026: «hacele seguimiento para que no vuelva a ocurrir». El robot anota cada corrida fallida en
  `content/social/pinterest-errores.json`; el parte del orquestador muestra la línea de Pinterest (pines de hoy contra los
  esperados, hora del último pin) con semáforo (`scripts/lib/pinterest-semaforo.mjs`): rojo con más de 8 h de horario
  de publicación sin pin o 2 corridas seguidas con error (motivo corto); ámbar si van menos de los esperados.
  `redes.yml` corre el vigía (`pinterest-vigia.mjs`) al final de cada turno: en rojo falla el paso y la alarma de robots
  avisa a chehagamos@gmail.com con 2 corridas de Redes seguidas. Si falla por el tablero, se busca de nuevo y se reintenta una vez.
