# Plan de ejecución del blog: 3 artículos por día

Objetivo: que Che, hagamos aparezca en Google y en los asistentes de IA (ChatGPT, Gemini, Perplexity, Google AI Overviews)
cuando alguien pregunta "qué hacer en Buenos Aires…". Ritmo: **3 artículos nuevos por día**, escritos por la rutina diaria en la nube.

## Antes que nada: dos condiciones para que sirva

1. **El sitio todavía no se indexa.** `INDEXING_ENABLED = false` (src/config/site.ts) le dice a Google que no lo muestre,
   a la espera de que el nombre esté aprobado (INPI). Mientras siga así, el blog no trae visitas desde Google: los artículos
   se acumulan y empiezan a rendir el día que se active. Activarla es una decisión del dueño.
2. **Cantidad sin calidad castiga.** Google penaliza el "contenido a escala" que no aporta (política *scaled content abuse*).
   Por eso cada artículo tiene que pasar controles automáticos (src/blog/quality.test.ts) y responder algo concreto con
   datos propios del sitio: lugares, planes y la agenda viva. Si un día no hay 3 temas buenos, se escriben menos.

## Cómo se arma cada día

| Hueco | Qué tipo de artículo | Ejemplos |
|---|---|---|
| 1. Evergreen | Responde una búsqueda que se repite todo el año | qué hacer en pareja en Buenos Aires, museos gratis, planes con amigos sin gastar |
| 2. Barrio o público | Un barrio, una zona o un tipo de visitante | qué hacer en San Telmo, en Belgrano, con adolescentes, si viajás sola |
| 3. Momento | Atado a la fecha, la temporada o la agenda de esa semana | qué hacer este finde, en verano, en Navidad, en vacaciones de invierno |

Reglas de cada artículo (las controla quality.test.ts):

- Un archivo por artículo en `src/blog/articulos/<slug>.ts`, con `query` (la búsqueda que responde, única en todo el blog).
- Al menos 350 palabras de texto propio, 3 subtítulos, un bloque con lugares o planes reales del sitio, un botón a otra parte del sitio y 2 a 5 preguntas frecuentes.
- Arranca con un párrafo que responde la pregunta en 2 o 3 frases. Eso es lo que citan los asistentes de IA (AEO/GEO).
- Nada de horarios ni precios; nada que no se pueda sostener. Solo lugares que existen en src/places/places.ts.
- Título de hasta 80 caracteres y descripción de hasta 160, sin repetir los de otro artículo.
- Nace como borrador (`status: 'draft'`) hasta que se decida otra cosa (ver "Aprobación").

## Banco de temas (para ir tachando)

Evergreen: ~~qué hacer en pareja~~ · planes con amigos sin gastar · qué hacer un domingo · qué hacer de noche · ferias y mercados ·
museos que valen la pena · miradores y vistas · paseos al aire libre · qué hacer un día de calor · qué hacer solo/a ·
planes en casa con amigos · primera cita · aniversario barato · cumpleaños distinto · qué hacer un lunes feriado ·
qué hacer con adolescentes · planes para jubilados y mayores · qué hacer con perros · planes accesibles en silla de ruedas.

Barrios: Palermo · ~~San Telmo~~ · La Boca · Recoleta · Belgrano · Puerto Madero · Centro y Microcentro · Caballito ·
Villa Crespo · Chacarita · Colegiales · Barracas · Almagro y Boedo · Núñez y Saavedra · Costanera Sur · Tigre · San Isidro · La Plata.

Turistas: qué hacer en Buenos Aires en 1 día · en 3 días · en un fin de semana · primera vez en Buenos Aires · qué ver gratis si estás de visita ·
cómo moverse entre barrios (sin datos que cambian) · Buenos Aires con chicos si estás de visita.

Momento: este finde (se reescribe cada semana con la agenda) · ~~verano en la ciudad~~ · Navidad y Año Nuevo · vacaciones de invierno ·
Día de los Enamorados · Noche de los Museos (solo si la fuente oficial la anuncia) · feriados largos · primavera.

La rutina suma temas nuevos al banco cuando los datos de Analytics muestren búsquedas o páginas que funcionan.

## Aprobación

Hoy los artículos nacen como borrador y los publica una persona (regla del paquete: el contenido nuevo no se aprueba solo).
A 3 por día son 21 por semana para revisar. Dos caminos, a decidir por el dueño:

- **A. Aprobación en lote** (actual): el dueño dice "aprobá los borradores del blog" y Claude los pasa a publicados.
- **B. Publicación automática con controles**: si pasan quality.test.ts y el check completo, la rutina los publica sola y
  el dueño revisa después (puede despublicar cualquiera). Más rápido; requiere cambiar la regla por escrito en CLAUDE.md.

## Cómo se mide

Con el reporte diario de Analytics (content/analytics/latest.json): visitas por artículo, tiempo de lectura (engagement),
clics del artículo al resto del sitio (evento `blog_cta`) y qué artículos llevan a "Cómo llegar" o "Entradas".
Cuando se active la indexación, sumar Search Console para ver búsquedas y posiciones.
Cada lunes la rutina mira qué artículos funcionan y mejora los que no (título, primer párrafo, preguntas).

## Peso

El blog se baja aparte: no afecta la primera visita. Con muchos artículos su archivo crece; al pasar los 150 artículos,
partirlo en un archivo por artículo cargado a demanda (queda anotado como deuda técnica).
