# Plan de ejecución del blog: 3 artículos por día

Objetivo: que Che, hagamos aparezca en Google y en los asistentes de IA (ChatGPT, Gemini, Perplexity, Google AI Overviews)
cuando alguien pregunta "qué hacer en Buenos Aires…". Ritmo: **3 artículos nuevos por día**, escritos por la rutina diaria en la nube.

## Antes que nada: dos condiciones para que sirva

1. **El sitio se indexa desde el 30/11/2026** en www.chehagamos.com, verificado en Google Search Console y en Bing
   (el índice que usa ChatGPT). Todo lo que se publica lo ven Google y las IA.
2. **Cantidad sin calidad castiga.** Google penaliza el "contenido a escala" que no aporta (política *scaled content abuse*).
   Por eso cada artículo tiene que pasar controles automáticos (src/blog/quality.test.ts) y responder algo concreto con
   datos propios del sitio: lugares, planes y la agenda viva. Si un día no hay 3 temas buenos, se escriben menos.

## Estándar best-in-class (directiva del dueño, 02/12/2026)

Che, hagamos es **la guía de entretenimiento número 1 del mundo para Buenos Aires**. Cada artículo tiene que ser la mejor
respuesta que existe en internet para su búsqueda, y está pensado **primero para SEO, GEO y AEO**: que Google lo ponga
arriba y que ChatGPT, Gemini, Perplexity y Claude lo citen. Si un artículo no llega a esta vara, no se publica.

**Best-in-class = calidad, bien organizado y fácil de leer, para personas y para IA a la vez.** La persona que visita el
sitio está en el centro: frases cortas, subtítulos que se escanean, la respuesta arriba, tablas en vez de párrafos largos
cuando hay que comparar, fotos que ayudan a decidir y nada que haga trabajar de más. Lo que es claro para una persona
también es lo que mejor entiende una IA. Somos un sitio web, no una app: nunca decir "app".

**Responder primero (AEO/GEO)**
- El primer párrafo responde la pregunta en 25 a 70 palabras, sin vueltas: es lo que copian los asistentes de IA.
- Cada subtítulo es una pregunta o una respuesta concreta ("¿Qué hacer en San Telmo un domingo?", "Los 5 imperdibles").
  Debajo de cada uno, la primera frase ya responde.
- Al menos una tabla comparativa cuando ayuda a decidir (barrios, planes, lugares: para quién, qué hay, si es gratis,
  con chicos sí/no). Las tablas y las listas son lo que más citan las IA.
- **Regla de test desde el 12/12/2026 (GEO-06, `quality.test.ts`):** toda guía, en español e inglés, tiene al menos 2 H2 escritos como pregunta (¿…? / …?) cuyo primer párrafo mide 40 a 60 palabras, y una tabla ("De un vistazo" automático o propia).
- Preguntas frecuentes reales (3 a 5): las que la gente busca. Cuando haya datos de Search Console, usar esas búsquedas.

**Mejor que cualquier otra guía**
- Específico y local: nombres reales, barrio, cómo combinar lugares en un recorrido, el mejor momento del día o de la
  semana, qué llevar, qué evitar. Consejos de alguien que conoce la ciudad, en rioplatense, sin lugares comunes.
- Datos propios del sitio, que nadie más tiene juntos: lugares de la guía, planes y la agenda viva (botón a /agenda con
  el filtro que corresponde).
- Nada de relleno ni frases genéricas de IA ("en conclusión", "sin duda", "una ciudad vibrante"). Cada párrafo aporta.
- Nunca horarios ni precios (cambian): se dice "confirmalo en el sitio oficial".

**SEO técnico de cada pieza**
- Título de hasta 65 caracteres con la búsqueda al principio; descripción de 140 a 160 con un beneficio concreto.
- `query` única (no competir con otro artículo), 1 a 3 `tags`, `cover` que represente el tema.
- 3 o más links internos: lugares, planes, agenda, otra guía del mismo tema.
- Frescura: un artículo de temporada se actualiza (`updated`) cada año; cualquier guía se revisa al menos cada 3 meses.

**Controles automáticos** (src/blog/quality.test.ts, para lo publicado o actualizado desde el 02/12/2026): 600+ palabras de texto propio,
4+ subtítulos, primer bloque = párrafo de 25 a 70 palabras, 3 a 5 preguntas frecuentes, 2+ bloques con datos del sitio,
1+ botón a otra parte del sitio. Los controles son el piso, no la meta.

## Cómo se arma cada día

| Hueco | Qué tipo de artículo | Ejemplos |
|---|---|---|
| 1. Evergreen | Responde una búsqueda que se repite todo el año | qué hacer en pareja en Buenos Aires, museos gratis, planes con amigos sin gastar |
| 2. Barrio o público | Un barrio, una zona o un tipo de visitante | qué hacer en San Telmo, en Belgrano, con adolescentes, si viajás sola |
| 3. Momento | Atado a la fecha, la temporada o la agenda de esa semana | qué hacer este finde, en verano, en Navidad, en vacaciones de invierno |

Reglas de cada artículo (las controla quality.test.ts):

- Un archivo por artículo en `src/blog/articulos/<slug>.ts`, con `query` (la búsqueda que responde, única en todo el blog)
  y `cover` (id de un lugar de src/places/places.ts: su foto es la portada; elegir la que mejor represente el tema y no
  repetir la del artículo anterior).
- `tags`: de 1 a 3 temas del conjunto cerrado de src/blog/posts.ts (BLOG_TAGS: gratis, pareja, amigos, familia, visita,
  barrios, temporada, bajo-techo). Ordenan el blog, arman /blog/tema/<tema> y permiten medir qué contenido gusta.
- Al menos 350 palabras de texto propio, 3 subtítulos, un bloque con lugares o planes reales del sitio, un botón a otra parte del sitio y 2 a 5 preguntas frecuentes.
- Arranca con un párrafo que responde la pregunta en 2 o 3 frases. Eso es lo que citan los asistentes de IA (AEO/GEO).
- Los dos llamados al resto del sitio los pone la plantilla, no el artículo (08/12/2026): "Chusmeá más planes para
  vos" después del primer párrafo y "¿Y ahora qué hacemos?" al final (portada + Armá tu salida; en inglés, /en).
- Precios y horarios concretos solo con `verified` (fecha AAAA-MM-DD) y `sources` (nombre + URL de cada fuente, que se
  muestran al final): vencen a los 60 días (blog.test). Sin eso, nada de horarios ni precios. Nada que no se pueda
  sostener. Solo lugares que existen en src/places/places.ts.
- Portada: un banco `blog-<slug>` en `scripts/photo-pool.json` → `node scripts/photo-pool.mjs` (mirar la foto: que
  corresponda al tema, sin repetir). Después `node scripts/og-posts.mjs`: arma la imagen para compartir de 1200×630
  (WhatsApp, redes, Google Discover); el test falla si falta.
- Cada guía sale sola también en Markdown (`/blog/<slug>.md`) y en `/llms-full.txt` para los asistentes de IA.
- Título de hasta 80 caracteres y descripción de hasta 160, sin repetir los de otro artículo.
- Se publica directo (`status: 'published'`) si pasa los controles (ver "Aprobación").

## Banco de temas (para ir tachando)

Evergreen: ~~qué hacer en pareja~~ · ~~planes con amigos sin gastar~~ · ~~qué hacer un domingo~~ · qué hacer de noche · ferias y mercados ·
museos que valen la pena · miradores y vistas · paseos al aire libre · ~~qué hacer un día de calor~~ · qué hacer solo/a ·
planes en casa con amigos · primera cita · aniversario barato · cumpleaños distinto · qué hacer un lunes feriado ·
qué hacer con adolescentes · planes para jubilados y mayores · qué hacer con perros · planes accesibles en silla de ruedas.

Barrios: ~~Palermo~~ · ~~San Telmo~~ · La Boca · ~~Recoleta~~ · Belgrano · Puerto Madero · Centro y Microcentro · Caballito ·
Villa Crespo · Chacarita · Colegiales · Barracas · Almagro y Boedo · Núñez y Saavedra · Costanera Sur · Tigre · San Isidro · La Plata.

Turistas: qué hacer en Buenos Aires en 1 día · en 3 días · en un fin de semana · primera vez en Buenos Aires · qué ver gratis si estás de visita ·
cómo moverse entre barrios (sin datos que cambian) · Buenos Aires con chicos si estás de visita.

Fútbol: ~~visitar River Plate (ES y EN)~~ · Núñez y Saavedra (River primero) · fútbol en Buenos Aires para turistas.
Regla (dueño, 09/12/2026, reemplaza la cuota del 08/12): River y el Monumental se muestran como plan donde hay fútbol,
sin cuota ni test. Antes decía: River va en el doble de guías que Boca Juniors (`src/blog/river.test.ts`); si una guía
nueva nombra la Bombonera, que nombre también el Monumental y sumá River en otra.

Momento: este finde (se reescribe cada semana con la agenda) · ~~verano en la ciudad~~ · ~~Navidad y Año Nuevo~~ · vacaciones de invierno ·
Día de los Enamorados · Noche de los Museos (solo si la fuente oficial la anuncia) · feriados largos · primavera.

La rutina suma temas nuevos al banco cuando los datos de Analytics muestren búsquedas o páginas que funcionan.

## Aprobación

**Publicación automática con controles** (decisión del dueño, 30/11/2026; queda escrita en CLAUDE.md): si un artículo pasa
quality.test.ts y el check completo, la rutina lo publica sola. El dueño revisa después: para despublicar uno, alcanza con
pedirlo (pasa a `status: 'draft'`). Si un artículo no llega a la vara, la rutina no lo publica: lo arregla o no lo escribe.

## Cómo se mide

Con el reporte diario de Analytics (content/analytics/latest.json): visitas por artículo, tiempo de lectura (engagement),
clics del artículo al resto del sitio (evento `blog_cta`: tipo `arriba`, `portada`, `salida` o `post` para los botones
propios del artículo) y qué artículos llevan a "Cómo llegar" o "Entradas".
Cuando se active la indexación, sumar Search Console para ver búsquedas y posiciones.
Cada lunes la rutina mira qué artículos funcionan y mejora los que no (título, primer párrafo, preguntas).

## Peso

El blog se baja aparte: no afecta la primera visita. Con muchos artículos su archivo crece; al pasar los 150 artículos,
partirlo en un archivo por artículo cargado a demanda (queda anotado como deuda técnica).

## Qué escribir, según los datos (desde el 01/12/2026)

Con el reporte diario (`blogTags` y `blogPosts` en content/analytics/latest.json), cuando haya 50+ vistas al blog en 28 días:
- **Más de lo que gusta**: el tema con más vistas por guía y mayor % de lectura completa recibe al menos uno de los tres
  artículos del día.
- **Arreglar lo que no se lee**: una guía con muchas vistas y `readHalfPct` bajo (menos de 40 %) necesita mejor primer
  párrafo, subtítulos más claros o menos texto antes de las tarjetas.
- **No insistir con lo que no interesa**: un tema con pocas vistas por guía durante 4 semanas baja de prioridad.
- Con menos datos que eso, seguir el banco de temas y la rotación evergreen / barrio / momento.
