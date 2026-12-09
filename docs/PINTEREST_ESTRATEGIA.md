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

**Reglas**
- El mismo link no vuelve antes de **21 días** (14 si es de temporada) y el mismo diseño del mismo link, antes de
  **60 días**.
- Solo fotos reales de Commons, con crédito chico; si la foto en alta no alcanza, ese pin no sale (nunca se estira).
- Mismos controles de marca que el resto: nada de "app", sin precios (a lo sumo GRATIS), link solo a
  chehagamos.com, sin secretos, y **nada que caduque en el título**.
- Cada link lleva `utm_source=pinterest&utm_medium=social&utm_campaign=pines` para medirlo en GA4.

**Tableros** (los crea el robot): Museos y cultura · Paseos, parques y ferias · Cafés notables y bares clásicos ·
Bares, cervecerías y terrazas · Tango y música en vivo · Dónde comer: bodegones, pizzerías y parrillas · Planes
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

## Pendiente

- Mientras la App esté en acceso de prueba (`PINTEREST_SANDBOX=true`), los pines quedan solo para la cuenta.
  Para pedir el **acceso estándar** Pinterest pide un video corto del robot funcionando. Cuando lo aprueben, se
  borra la variable y los pines salen públicos.
