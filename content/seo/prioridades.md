# Prioridades de SEO, GEO y AEO

La arma el agente `analista-seo-geo` (lunes y jueves) y la ejecuta la rutina diaria. Ordenada por visitas esperadas.

## 2026-12-03 (jueves)

**Cómo viene la meta:** 44 sesiones en lo que va de diciembre (39 directas, 3 de redes, 2 sin asignar), 0 orgánicas de Google.
El ritmo de 7 días es 22 por día y la proyección del mes es 682, contra las 3.447 por día que harían falta para 100.000.
**Search Console todavía no tiene datos** (`queries`, `pages`, `nearTop` y `lowCtr` vacíos; sitio nuevo, conectado el 01/12) y
Analytics no tiene búsquedas internas sin resultado. Por eso esta lista se basa en la demanda de temporada de diciembre,
verificada con búsquedas web hoy, y no en posiciones propias.

**GEO (búsquedas de hoy):** en "qué hacer este finde en Buenos Aires", "planes gratis en Buenos Aires hoy" y "things to do in
Buenos Aires December" no nos cita nadie todavía. Aparecen Time Out, Quehacemos, Vamos Eventos, Planazo, Baires Secreta,
Hellotickets y GetYourGuide. Lo que tienen y nosotros hay que igualar o superar: listados con fecha y filtro "gratis hoy",
una página por mes ("eventos en diciembre 2026") y, en inglés, guías de Navidad y Año Nuevo con planes concretos.
Hoy arranca un **fin de semana largo (viernes 4 a martes 8)**: es la búsqueda de mayor demanda de esta semana.

| # | Tarea | Página o búsqueda | Por qué (el dato) | Visitas esperadas | Tipo | Estado |
|---|---|---|---|---|---|---|
| 1 | Refrescar `/agenda/este-finde` y `/agenda/hoy` con el finde largo: primer párrafo con el feriado, FAQ "¿qué hay abierto el lunes 7 y el martes 8?" y enlace a la guía del finde largo | "qué hacer este finde en Buenos Aires" | Demanda máxima de la semana; los competidores listan eventos con fecha; son las páginas centrales según PRINCIPIOS | Alta (la mayor de la semana) | Mejorar | Hecha (05/12: aviso de feriado cercano en las preguntas de /agenda/este-finde, con test) |
| 2 | Que el curador sume agenda verificada del finde largo y de Navidad/Año Nuevo, con foco en gratis, stand-up, ferias y barrios sur y oeste | `/agenda`, `/agenda/gratis` | "Planes gratis hoy" lo ganan sitios con listados diarios; cada actividad es una página con datos de evento | Alta | Mejorar | Pendiente (curador) |
| 3 | Mejorar `/arma-tu-salida` (título, primer párrafo, FAQ) con la búsqueda "qué hacemos hoy / plan para hoy" | `/arma-tu-salida` | Tiene 2 de 44 entradas en diciembre, el mejor enganche de las herramientas; ninguna competencia lo ofrece | Media | Mejorar | Hecha (04/12) |
| 4 | Actualizar la guía de Navidad y Año Nuevo con fuegos en Puerto Madero, tango, feria de Plaza Francia, cierre del 25 y escapada a Colonia, solo con fuente oficial y fecha | "qué hacer en Navidad y Año Nuevo en Buenos Aires" | Sale en todas las búsquedas en inglés y español de diciembre; Time Out publicó 13 planes | Media | Mejorar | Pendiente |
| 5 | Subir a la versión en inglés lo mismo (`christmas-and-new-years-eve-in-buenos-aires`) con `alternate` a la guía en español | "Christmas / New Year's Eve in Buenos Aires" | Turistas en inglés; hoy la única guía en inglés de la fecha es la de diciembre | Media | Crear | Pendiente |
| 6 | Mejorar `/en` (la landing en inglés): primer párrafo de 25 a 70 palabras y FAQ tipo "things to do today in Buenos Aires" | `/en` | Tuvo una entrada con rebote del 100 % | Baja a media | Mejorar | Pendiente |
| 7 | Guía "Qué hacer un domingo en Buenos Aires" (domingo es el día de mayor búsqueda: ferias, parques, brunch) | "qué hacer un domingo en Buenos Aires" | Está en el banco de temas sin escribir; no canibaliza a San Telmo ni a Palermo | Baja a media | Crear | Hecha (03/12) |
| 8 | Guía "Qué hacer un día de calor en Buenos Aires" enlazando a piletas y lugares bajo techo | "qué hacer un día de calor en Buenos Aires" | Diciembre trae calor; existe piletas, falta el plan completo con alternativas | Baja a media | Crear | Hecha (03/12) |
| 9 | Corregir las 15 páginas que decían "app" que marcó el guardián, si quedaron | todo el sitio | Es una regla de PRINCIPIOS (somos un sitio web); el guardián las contó el 02/12 | Sin visitas directas | Técnico | Verificar con el guardián |
| 10 | Revisar enlaces internos desde cada guía de temporada a `/agenda/este-finde` y `/agenda/gratis` | guías del blog | Pasar autoridad a las páginas de búsqueda; con pocas visitas, cada enlace cuenta | Baja | Técnico | Pendiente |

## Lo que pasó con la vez anterior
La lista anterior tenía una sola tarea: acortar títulos de más de 70 caracteres. Está **hecha**: los 67 títulos se corrigieron
en el commit 67113ee, y el build de hoy (387 páginas) pasa los tests de títulos. Falta que el robot de mañana lo confirme en producción.

## Lo que cambié yo hoy
- `/agenda`: el título ahora empieza por la búsqueda ("Qué hacer en Buenos Aires: agenda de hoy y del finde") y la descripción habla de planes, no de "actividades oficiales".

## Bitácora
- 03/12: sin Search Console no hay posiciones que mover; el primer dato útil llega cuando Google empiece a mostrar el sitio.
  Cuando aparezca, lo primero es leer `nearTop` y `lowCtr`.
- 03/12: el canal directo es 39 de 44 sesiones; ninguna viene de Google ni de IAs. La brecha no es de contenido sino de confianza del dominio nuevo (docs/PLAN_TRAFICO.md).
- 03/12: las IAs y Google citan agendas con fecha y filtro "gratis"; vale más tener una agenda fresca todos los días que una guía más.
