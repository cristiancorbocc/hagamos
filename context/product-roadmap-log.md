# Historial vivo del motor de crecimiento

> Desde 12/12/2026 los experimentos viven en `content/experimentos.json` (umbral, fecha de lectura y decisión escrita; reporte semanal en `content/experimentos.md`). Este archivo guarda solo la historia.

Lo escribe la skill `daily-product-growth-engine` (comando `/mejora-diaria` y rutina "mejora diaria" en la nube). Lo más
nuevo va arriba. Estados: **Propuesta** → **Aprobado (fecha)** → **Hecho (fecha, commit)** → resultado a los 7 días.
Para aprobar alcanza con decir "Aprobado el #N".

## 2026-12-31 (jueves, 25 °C, lluvia 0 %; 1/1 y 2/1 sin lluvia)

### #59 · UX: "Para el 1 de enero" en `/agenda/ano-nuevo`: qué abre el feriado, sin repetir la lista de hoy
- **Frente:** UX y retención
- **Aspecto del Scorecard:** A4 Herramientas para decidir
- **Qué es:** arriba de `/agenda/ano-nuevo`, un bloque con los planes del 1/1 que ya tienen hora y fuente, ordenados por "gratis" y "al aire libre" (28 °C, sin lluvia).
- **Por qué mueve la aguja:** foto del día: `/agenda/fin-de-ano` es la 2.ª entrada (177 sesiones) y mañana esa demanda pasa al 1/1; la agenda tiene 213 actividades en 3 días y 32 gratis confirmadas.
- **Qué archivos toca:** `src/pages/`, `src/events/`, `scripts/qa-flujos.mjs`, test.
- **Impacto esperado:** clics a fichas desde la página (GA4), a los 7 días.
- **Esfuerzo:** chico. **Riesgo:** JS inicial con 1,1 kB de margen: el bloque se carga aparte.
- **Plan técnico:** 1. Reusar el filtro de fecha especial. 2. Test. 3. QA en celular y oscuro.
- **Estado:** Propuesta

### #60 · SEO/GEO: subir `/lugares/open-park-land` del puesto 11,9 al podio
- **Frente:** SEO/GEO
- **Aspecto del Scorecard:** A2 Visibilidad en buscadores
- **Qué es:** la ficha tiene 1.398 impresiones en pos. 11,9: respuesta directa en las 2 primeras líneas, FAQ con schema, fecha de verificación visible y 3 enlaces desde fichas de parques de diversiones y de la guía de pasar el día.
- **Por qué mueve la aguja:** foto del día: 1.398 impresiones en posición 11,9 (segunda de Search Console).
- **Qué archivos toca:** `src/places/details.ts`, `src/seo/`, test.
- **Impacto esperado:** más clics en Search Console, a los 14 días.
- **Esfuerzo:** chico. **Riesgo:** bajo (solo con fuente oficial reciente).
- **Plan técnico:** 1. Re-verificar la ficha. 2. Título con la pregunta exacta. 3. Medir.
- **Estado:** Propuesta

### #61 · Marketing: "El plan de hoy" en una imagen con el barrio y 28 °C, para mandar por WhatsApp
- **Frente:** Marketing y viralidad
- **Aspecto del Scorecard:** A6 Difusión
- **Qué es:** exploración: una vista previa propia (imagen) del link `/agenda/hoy` que muestra los 3 planes del día; hoy el link se manda como texto plano.
- **Por qué mueve la aguja:** foto del día: Direct 353 sesiones (21 %) y `/agenda/hoy` es la 4.ª entrada con 89; Organic Social 65.
- **Qué archivos toca:** `scripts/prerender.mjs`, `src/seo/`, test.
- **Impacto esperado:** entradas directas a `/agenda/hoy`, a los 7 días.
- **Esfuerzo:** medio. **Riesgo:** peso de `dist/`; sin datos personales.
- **Plan técnico:** 1. Imagen de marca generada en el armado. 2. og:image de la página. 3. Medir.
- **Estado:** Propuesta

## 2026-12-30 (miércoles, 27 °C, lluvia 33 %; 31/12 y 1/1 sin lluvia)

### #56 · UX: "Qué sigue abierto después de medianoche" en `/agenda/fin-de-ano`
- **Frente:** UX y retención
- **Aspecto del Scorecard:** A4 Herramientas para decidir
- **Qué es:** en `/agenda/fin-de-ano`, un filtro "Después de las 00" que muestra solo los planes que empiezan o siguen pasada la medianoche, con fuente.
- **Por qué mueve la aguja:** foto del día: `/agenda/fin-de-ano` es la segunda entrada (131 sesiones) y la agenda tiene 207 actividades en 3 días.
- **Qué archivos toca:** `src/pages/`, `src/events/` (filtro), `scripts/qa-flujos.mjs`, test.
- **Impacto esperado:** toques en el filtro y clics a fichas (GA4), a los 7 días.
- **Esfuerzo:** chico. **Riesgo:** JS inicial al límite: el filtro se carga aparte.
- **Plan técnico:** 1. Regla por hora de inicio ya cargada. 2. Test. 3. QA en celular y oscuro.
- **Estado:** Propuesta

### #57 · SEO/GEO: `/blog/piletas-en-buenos-aires-para-pasar-el-dia` con respuesta directa, FAQ y fecha
- **Frente:** SEO/GEO
- **Aspecto del Scorecard:** A2 Visibilidad en buscadores
- **Qué es:** la guía tiene 1.001 impresiones en pos. 8,8: respuesta de 40 a 60 palabras arriba, tabla de piletas con fuente, FAQ con schema y links desde fichas de parques.
- **Por qué mueve la aguja:** foto del día: 1.001 impresiones, posición 8,8; llega el pico de calor de enero (30 °C el 3/1).
- **Qué archivos toca:** `src/blog/articulos/`, `src/seo/`, test de calidad.
- **Impacto esperado:** más clics en Search Console, a los 14 días.
- **Esfuerzo:** chico. **Riesgo:** bajo.
- **Plan técnico:** 1. Re-verificar cada pileta. 2. Título con la pregunta. 3. Medir.
- **Estado:** Propuesta

### #58 · Marketing: "Mandar el plan de Reyes al grupo" desde `/agenda/reyes`
- **Frente:** Marketing y viralidad
- **Aspecto del Scorecard:** A6 Difusión
- **Qué es:** botón de WhatsApp con 3 planes reales de Reyes (5 y 6/1) y el link, usando el compartir que ya tienen las fichas.
- **Por qué mueve la aguja:** foto del día: Direct 326 y Organic Social 63 sesiones; Reyes tiene 124 planes y 32 impresiones en pos. 3,7.
- **Qué archivos toca:** `src/pages/`, `src/analytics/`, test.
- **Impacto esperado:** toques del botón y entradas directas, a los 7 días.
- **Esfuerzo:** chico. **Riesgo:** bajo.
- **Plan técnico:** 1. Reusar el compartir. 2. Evento sin datos personales. 3. QA en celular.
- **Estado:** Propuesta

## 2026-12-29 (martes, 32 °C, lluvia 12 %; mañana 67 %)

### #53 · UX: "Mañana llueve" en `/agenda/hoy` con planes bajo techo para el día siguiente
- **Frente:** UX y retención
- **Aspecto del Scorecard:** A4 Herramientas para decidir
- **Qué es:** en `/agenda/hoy` y `/agenda/manana`, si el día siguiente tiene lluvia de 60 % o más, un bloque corto ofrece 3 planes bajo techo con link a "Si llueve".
- **Por qué mueve la aguja:** foto del día: lluvia de 67 % mañana tras un día de 32 °C; `/agenda/hoy` es entrada con 66 sesiones.
- **Qué archivos toca:** `src/pages/` (hoy), `src/domain/` (regla de clima), `scripts/qa-flujos.mjs`, test.
- **Impacto esperado:** clics a fichas bajo techo desde esa página (GA4), a los 7 días.
- **Esfuerzo:** chico. **Riesgo:** JS inicial al límite: se carga aparte.
- **Plan técnico:** 1. Reusar el clima ya cargado. 2. Regla con test. 3. QA en celular y oscuro.
- **Estado:** Propuesta

### #54 · SEO/GEO: ficha de `/lugares/open-park-land` con respuesta directa y FAQ
- **Frente:** SEO/GEO
- **Aspecto del Scorecard:** A2 Visibilidad en buscadores
- **Qué es:** la ficha tiene 1.280 impresiones en pos. 11,9; sumar respuesta de 40 a 60 palabras arriba, FAQ con schema y 3 links internos desde guías de parques y piletas.
- **Por qué mueve la aguja:** foto del día: 1.280 impresiones, posición 11,9 (segunda de Search Console).
- **Qué archivos toca:** `src/places/details.ts`, `src/seo/`, test.
- **Impacto esperado:** más clics en Search Console, a los 14 días.
- **Esfuerzo:** chico. **Riesgo:** bajo.
- **Plan técnico:** 1. Leer la ficha y su fuente. 2. Título con la pregunta. 3. Medir.
- **Estado:** Propuesta

### #55 · Marketing: "Plan de Año Nuevo" compartible por WhatsApp desde `/agenda/fin-de-ano`
- **Frente:** Marketing y viralidad
- **Aspecto del Scorecard:** A6 Difusión
- **Qué es:** botón "Mandar el plan del 31 al grupo" con 5 opciones reales con fuente y el link, para la semana de más tráfico del mes.
- **Por qué mueve la aguja:** foto del día: `/agenda/fin-de-ano` tiene 103 entradas; Direct 302 y Organic Social 60 sesiones.
- **Qué archivos toca:** `src/pages/`, `src/analytics/`, test.
- **Impacto esperado:** toques del botón y entradas directas, a los 7 días.
- **Esfuerzo:** chico. **Riesgo:** bajo.
- **Plan técnico:** 1. Reusar el compartir de las fichas. 2. Evento sin datos personales. 3. QA en celular.
- **Estado:** Propuesta

## 2026-12-26 (sábado, 28 °C, lluvia 86 %; el domingo 0 %)

### #50 · Lluvia hoy, sol mañana: "Hoy bajo techo, mañana afuera" en `/agenda/este-finde`
- **Frente:** UX y retención
- **Aspecto del Scorecard:** A4 Herramientas para decidir
- **Qué es:** en `/agenda/este-finde`, si un día del finde tiene lluvia de 60 % o más y el otro menos de 20 %, un bloque corto propone planes bajo techo para el día de lluvia y de aire libre para el otro.
- **Por qué mueve la aguja:** foto del día: 86 % de lluvia hoy y 0 % mañana; `/agenda/este-finde` ya tiene 43 entradas.
- **Qué archivos toca:** `src/pages/` (este finde), `src/domain/` (regla de clima), `scripts/qa-flujos.mjs`, test.
- **Impacto esperado:** más clics a fichas desde esa página (GA4), a los 7 días.
- **Esfuerzo:** chico. **Riesgo:** JS inicial al límite: se carga aparte.
- **Plan técnico:** 1. Reusar el clima ya cargado. 2. Regla con test. 3. QA en celular y oscuro.
- **Estado:** Propuesta

### #51 · SEO/GEO: ficha de la agenda de `tba-qw6co2` con título claro
- **Frente:** SEO/GEO
- **Aspecto del Scorecard:** A2 Visibilidad en buscadores
- **Qué es:** la ficha `/agenda/tba-qw6co2` tiene 1.573 impresiones en pos. 9,2; mejorar título, descripción y respuesta directa con el dato de la fuente.
- **Por qué mueve la aguja:** foto del día: 1.573 impresiones, posición 9,2 (la más alta de Search Console).
- **Qué archivos toca:** `src/seo/` (`EVENT_SEO_TITLE_OVERRIDES`), test.
- **Impacto esperado:** más clics en Search Console, a los 7 días.
- **Esfuerzo:** chico. **Riesgo:** bajo.
- **Plan técnico:** 1. Leer la ficha. 2. Título con artista, lugar y día. 3. Medir.
- **Estado:** Propuesta

### #52 · Marketing: botón "Mandar el finde al grupo" en `/agenda/este-finde`
- **Frente:** Marketing y viralidad
- **Aspecto del Scorecard:** A6 Difusión
- **Qué es:** un botón que arma un mensaje de WhatsApp con "Nuestros 5 elegidos" del finde y el link.
- **Por qué mueve la aguja:** foto del día: Organic Social 52 sesiones y 127 de asistentes de IA; hoy no hay forma de compartir el finde entero.
- **Qué archivos toca:** `src/pages/`, `src/analytics/`, test.
- **Impacto esperado:** toques del botón y entradas directas, a los 7 días.
- **Esfuerzo:** chico. **Riesgo:** bajo.
- **Plan técnico:** 1. Reusar el compartir de las fichas. 2. Evento sin datos personales. 3. QA en celular.
- **Estado:** Propuesta

## 2026-12-22 (martes, 28 °C, lluvia 75 %; el 24 41 % y el 25 69 %)

### #47 · Navidad con lluvia: "El 25 hay 69 % de lluvia: estos planes siguen" arriba de `/agenda/navidad`
- **Frente:** UX y retención
- **Aspecto del Scorecard:** A4 Herramientas para decidir
- **Qué es:** en `/agenda/navidad` y `/agenda/nochebuena`, si el pronóstico del día da lluvia de 60 % o más, un aviso corto pasa primero los planes bajo techo confirmados y deja los de aire libre para después.
- **Por qué mueve la aguja:** foto del día: lluvia 75 % hoy y 69 % el 25; 184 actividades en 3 días, solo 10 gratis confirmadas.
- **Qué archivos toca:** `src/pages/` (fechas especiales), `src/domain/` (regla de lluvia), `scripts/qa-flujos.mjs`, test.
- **Impacto esperado:** menos rebote en las páginas de Navidad (GA4) y clics a fichas, a los 7 días.
- **Esfuerzo:** chico. **Riesgo:** JS inicial al límite: se carga aparte.
- **Plan técnico:** 1. Reusar el clima ya cargado. 2. Orden con test. 3. QA en celular y oscuro.
- **Estado:** Propuesta

### #48 · SEO/GEO: guía "Qué hacer entre Navidad y Año Nuevo en Buenos Aires (26 al 30 de diciembre)"
- **Frente:** SEO/GEO
- **Aspecto del Scorecard:** A1 Descubrimiento
- **Qué es:** guía con la respuesta corta arriba, tabla por día y FAQ, armada solo con planes confirmados de la agenda y enlazada desde Navidad y fin de año.
- **Por qué mueve la aguja:** exploración: la búsqueda del 24 y 25 está cubierta (Time Out, Forbes), pero ninguna fuente detalla los días del medio; `/agenda/fin-de-ano` ya trae 12 sesiones.
- **Qué archivos toca:** `src/blog/articulos/`, banco de portada, `content/seo/prioridades.md`, test de calidad.
- **Impacto esperado:** impresiones en Search Console a los 14 días.
- **Esfuerzo:** medio. **Riesgo:** bajo; solo con fuente y fecha, sin precios.
- **Plan técnico:** 1. Elegir planes confirmados. 2. Escribir con el estándar best-in-class. 3. Links internos y check.
- **Estado:** Propuesta

### #49 · Marketing: video "Llueve hoy: 3 planes bajo techo" que se arma solo con el pronóstico
- **Frente:** Marketing y viralidad
- **Aspecto del Scorecard:** A5 Compartir
- **Qué es:** cuando la lluvia pasa de 60 %, el robot de redes arma un video corto con 3 planes bajo techo de la agenda y cierra a la web con `utm_content`.
- **Por qué mueve la aguja:** foto del día: Instagram 86 seguidores y 205 vistas promedio, TikTok 232; el clima de hoy (75 %) es justo el momento en que la gente busca plan.
- **Qué archivos toca:** `scripts/social/seleccionar.mjs`, plantillas, `docs/REDES_MOLDES.md`, test.
- **Impacto esperado:** vistas por pieza y sesiones desde redes con esa campaña, a los 7 días.
- **Esfuerzo:** medio. **Riesgo:** bajo; sin horarios ni precios.
- **Plan técnico:** 1. Regla de clima en el selector. 2. Molde existente. 3. Validación y prueba en seco.
- **Estado:** Propuesta

## 2026-12-19 (sábado, 29 °C, lluvia 14 %; el lunes 33 °C y 61 %)

### #44 · Calor con tormenta a la tarde: "Hoy hace calor, estas ideas refrescan" en la portada y `/agenda/hoy`
- **Frente:** UX y retención
- **Aspecto del Scorecard:** A4 Herramientas para decidir
- **Qué es:** cuando el pronóstico da 30 °C o más, un aviso corto arriba de la lista sugiere planes con sombra, agua o bajo techo (piletas, heladerías, museos, cines) y manda a la guía de piletas.
- **Por qué mueve la aguja:** foto del día: máx. 33 °C el lunes y 29 a 33 °C toda la semana; la guía de piletas es la 3.ª entrada del mes (19 sesiones) y tiene 418 impresiones.
- **Qué archivos toca:** `src/pages/` (portada y agenda de hoy), `src/domain/` (regla de calor), `scripts/qa-flujos.mjs`, test.
- **Impacto esperado:** más clics a la guía de piletas y a fichas bajo techo (evento `explore`), a los 14 días.
- **Esfuerzo:** chico. **Riesgo:** JS inicial al límite: se carga aparte.
- **Plan técnico:** 1. Reusar el pronóstico ya cargado. 2. Regla de umbral con test. 3. QA en celular y oscuro.
- **Estado:** Propuesta

### #45 · SEO/GEO: ficha de Open Park Land con respuesta directa y FAQ
- **Frente:** SEO/GEO
- **Aspecto del Scorecard:** A1 Descubrimiento
- **Qué es:** subir `/lugares/open-park-land` con una respuesta de 40 a 60 palabras arriba (qué es, dónde, para quién), FAQ de 3 preguntas y enlaces desde guías de planes con chicos y de verano.
- **Por qué mueve la aguja:** foto del día: 372 impresiones en posición 11,6, justo fuera de la primera página.
- **Qué archivos toca:** `src/places/details.ts`, `src/seo/quickWins.ts`, guías del blog, test.
- **Impacto esperado:** posición media a 10 o mejor (Search Console), a los 14 días.
- **Esfuerzo:** chico. **Riesgo:** bajo; solo datos de la fuente oficial, sin precios.
- **Plan técnico:** 1. Re-verificar la fuente. 2. Texto propio y FAQ. 3. Links internos y check de SEO.
- **Estado:** Propuesta

### #46 · Marketing: "Mandar el plan de Navidad al grupo" en `/agenda/navidad` y `/agenda/nochebuena`
- **Frente:** Marketing y viralidad
- **Aspecto del Scorecard:** A5 Compartir
- **Qué es:** botón que arma por WhatsApp un mensaje con 3 planes confirmados del 24, 25 o 31 y el link con `utm_campaign=navidad`, igual que el del finde.
- **Por qué mueve la aguja:** exploración: las redes traen 40 de 457 sesiones y las fechas de fiestas son el pico de planificación en grupo; la página de Navidad aún no mide compartidos.
- **Qué archivos toca:** `src/events/` (mensaje), páginas de fecha especial, `docs/ANALYTICS_EVENTOS.md`, test.
- **Impacto esperado:** eventos `share` con `type=navidad` y sesiones con esa campaña, a los 7 días.
- **Esfuerzo:** chico. **Riesgo:** bajo; sin datos personales.
- **Plan técnico:** 1. Reusar `mensajeFinde.ts`. 2. Parámetros y evento `share`. 3. Test y QA en celular.
- **Estado:** Propuesta

## 2026-12-18 (jueves, 27 °C, lluvia 94 %; el viernes 3 % y el sábado 41 %)

### #41 · Finde con lluvia partida: "Sábado seco, domingo con lluvia" en `/agenda/este-finde`
- **Frente:** UX y retención
- **Aspecto del Scorecard:** A4 Herramientas para decidir
- **Qué es:** la página del finde muestra el pronóstico de cada día (viernes a domingo) y, en el día con 60 % o más de lluvia, reemplaza la lista por "Bajo techo" y deja al aire libre en el día seco.
- **Por qué mueve la aguja:** foto del día: lluvia 94 % hoy, 3 % el viernes y 41 % el sábado; `/agenda/este-finde` tiene 238 impresiones y es la 5.ª página en Google; 141 actividades en 3 días.
- **Qué archivos toca:** `src/pages/` de agenda, `src/domain/`, `scripts/qa-flujos.mjs`, test.
- **Impacto esperado:** más pasos de la página del finde a una ficha (evento `explore`), a los 14 días.
- **Esfuerzo:** chico. **Riesgo:** JS inicial al límite: se carga aparte.
- **Plan técnico:** 1. Reusar el pronóstico de Open-Meteo ya cargado. 2. Agrupar por día. 3. Test y QA en celular y oscuro.
- **Estado:** Propuesta

### #42 · SEO/GEO: guía "Qué hacer este finde" para lo que Google ya muestra de Time Out y Meteored
- **Frente:** SEO/GEO
- **Aspecto del Scorecard:** A1 Descubrimiento
- **Qué es:** subir la página `/agenda/este-finde` a respuesta directa en las primeras 50 palabras ("este finde hay N planes, X gratis") con la fecha de verificación y FAQ de 3 preguntas.
- **Por qué mueve la aguja:** foto del día: 238 impresiones en posición 9,4 y Organic Search trae 240 de 431 sesiones; para "qué hacer este finde" el analista no nos encuentra entre los resultados.
- **Qué archivos toca:** `src/seo/meta.ts`, página del finde, `src/blog/quality.test.ts` si aplica.
- **Impacto esperado:** posición media de la página (Search Console), a los 14 días.
- **Esfuerzo:** chico. **Riesgo:** bajo.
- **Plan técnico:** 1. Párrafo con cifras reales del día. 2. FAQ y JSON-LD. 3. Check de SEO.
- **Estado:** Propuesta

### #43 · Marketing: "Mandar la salida del finde" con link medible desde `/agenda/gratis`
- **Frente:** Marketing y viralidad
- **Aspecto del Scorecard:** A5 Compartir
- **Qué es:** botón que arma un mensaje de WhatsApp con los 3 planes gratis más cercanos y el link con `utm_source=whatsapp`.
- **Por qué mueve la aguja:** foto del día: 24 actividades gratis confirmadas; `/agenda/gratis` tiene 12 sesiones de entrada y Direct pesa 145 de 431 sesiones (el boca a boca ya funciona).
- **Qué archivos toca:** `src/events/` (mensajes de compartir ya existentes), página gratis, test.
- **Impacto esperado:** sesiones con `utm_source=whatsapp` a `/agenda/gratis`, a los 14 días.
- **Esfuerzo:** chico. **Riesgo:** bajo; sin datos personales.
- **Plan técnico:** 1. Reusar `mensajeFinde.ts`. 2. Botón y evento `share`. 3. Test.
- **Estado:** Propuesta

## 2026-12-16 (miércoles, 29 °C, lluvia 0 %; el jueves 66 % y el viernes 84 %)

### #38 · Aviso de lluvia en la agenda: "Mañana llueve, estos planes siguen"
- **Frente:** UX y retención
- **Aspecto del Scorecard:** A4 Herramientas para decidir
- **Qué es:** en `/agenda` y `/agenda/este-finde`, cuando el pronóstico de mañana o pasado tiene 60 % o más de lluvia, una franja arriba ofrece el filtro "bajo techo" ya aplicado con un toque.
- **Por qué mueve la aguja:** foto del día: el jueves 17 llueve 66 % y el viernes 18 84 %; hay 91 actividades en los próximos 3 días y `/agenda/este-finde` suma 237 impresiones en Google.
- **Qué archivos toca:** `src/pages/` de agenda, `src/domain/`, `scripts/qa-flujos.mjs`, test.
- **Impacto esperado:** uso del filtro "bajo techo" desde la franja (evento `filtro`), a los 14 días.
- **Esfuerzo:** chico. **Riesgo:** JS inicial en 145,8 de 150 kB: se carga aparte.
- **Plan técnico:** 1. Reusar el pronóstico del aviso de Lugares. 2. Franja con enlace al filtro. 3. Test y QA en celular y oscuro.
- **Estado:** Propuesta

### #39 · SEO/GEO: ficha de agenda `/agenda/tba-qw6co2` con la respuesta directa arriba
- **Frente:** SEO/GEO
- **Aspecto del Scorecard:** A1 Descubrimiento en buscadores
- **Qué es:** las 2 fichas con más impresiones (`tba-qw6co2`: 1.517 y `tba-1amf7xu`: 488, pos. 9,2) llevan arriba una frase con qué es, dónde y qué días, y su FAQ con la fuente.
- **Por qué mueve la aguja:** foto del día: son las dos páginas con más impresiones del sitio y están en el borde de la primera página.
- **Qué archivos toca:** `src/seo/meta.ts`, `src/pages/` de agenda, test.
- **Impacto esperado:** CTR y posición en Search Console a los 14 días.
- **Esfuerzo:** chico. **Riesgo:** no inventar datos: solo lo que dice la fuente.
- **Plan técnico:** 1. Ver qué son esas fichas. 2. Respuesta directa y FAQ. 3. Auditoría `check-seo`.
- **Estado:** Propuesta

### #40 · Marketing: "Mandar este plan por WhatsApp" en cada ficha de lugar
- **Frente:** Marketing y viralidad
- **Aspecto del Scorecard:** A5 Compartir y volver
- **Qué es:** botón en las fichas de lugar que arma un mensaje corto con nombre, barrio y link con UTM, sin horarios ni precios.
- **Por qué mueve la aguja:** foto del día: 138 sesiones directas de 374 (señal de que se pasan links) y solo 27 de redes; el botón de "Mi finde" ya existe.
- **Qué archivos toca:** `src/pages/` de lugares, `src/events/mensajeFinde.ts` (reuso), test.
- **Impacto esperado:** evento `share` con `type=lugar`, a los 7 días.
- **Esfuerzo:** chico. **Riesgo:** ninguno en JS inicial.
- **Plan técnico:** 1. Reusar el armado del mensaje. 2. Botón táctil de 44 px. 3. Test y QA.
- **Estado:** Propuesta

## 2026-12-15 (martes, 28 °C, lluvia 4 %; el jueves 28 % y el viernes 78 %)

### #35 · Plan para el viernes de lluvia: "Esta semana si llueve" en la portada
- **Frente:** UX y retención
- **Aspecto del Scorecard:** A4 Herramientas para decidir
- **Qué es:** cuando el pronóstico de los próximos 3 días trae lluvia de 60 % o más, la portada muestra un bloque con 4 planes bajo techo de la agenda y de Lugares, con el día de la lluvia.
- **Por qué mueve la aguja:** foto del día: el viernes 18 llueve 78 % y la portada concentra 102 de 333 sesiones del mes; hoy el aviso "Si llueve" solo aparece el mismo día.
- **Qué archivos toca:** `src/pages/Home.tsx` (carga aparte), `src/domain/`, `scripts/qa-flujos.mjs`, test.
- **Impacto esperado:** más clics a fichas desde la portada los días de lluvia; evento `filtro` con `bajo_techo_portada`, a los 14 días.
- **Esfuerzo:** chico. **Riesgo:** JS inicial en 145,8 de 150 kB: el bloque se carga aparte.
- **Plan técnico:** 1. Usar el pronóstico que ya trae el aviso de Lugares. 2. Elegir 4 planes con `INDOOR_KINDS`. 3. Test y QA en celular y oscuro.
- **Estado:** Propuesta

### #36 · SEO/GEO: títulos con fecha y lugar en las fichas de agenda de la semana que viene
- **Frente:** SEO/GEO
- **Aspecto del Scorecard:** A1 Descubrimiento en buscadores
- **Qué es:** para toda ficha de agenda que empieza en los próximos 14 días, el título lleva lugar y días ("X en Sala: 17 al 19 de diciembre"), como se hizo hoy con Margarita y la Floralis.
- **Por qué mueve la aguja:** foto del día: la ficha `/agenda/tba-qw6co2` suma 1.435 impresiones en pos. 9,3 y `/agenda/tba-1amf7xu` 425 en pos. 9,4; las dos con muy pocos clics.
- **Qué archivos toca:** `src/seo/meta.ts` (`eventSeoTitles`), test.
- **Impacto esperado:** CTR de las fichas en pos. 8 a 10; se mide en Search Console a los 14 días.
- **Esfuerzo:** chico. **Riesgo:** títulos largos: se recortan con `seoTitle`.
- **Plan técnico:** 1. Generalizar el mapa de excepciones a una regla por fecha. 2. Test con 3 casos. 3. Auditoría `check-seo`.
- **Estado:** Propuesta

### #37 · Marketing: tarjeta "Los 3 gratis de hoy" para mandar por WhatsApp
- **Frente:** Marketing y viralidad
- **Aspecto del Scorecard:** A5 Compartir y volver
- **Qué es:** un botón en `/agenda/gratis` que arma un mensaje con las 3 actividades gratis confirmadas de hoy, con link y UTM, listo para mandar al grupo.
- **Por qué mueve la aguja:** foto del día: 22 actividades gratis confirmadas en los próximos 3 días y `/agenda/gratis` entre las 5 entradas principales (11 sesiones); el botón de "Mi finde" ya existe y reutiliza `mensajeFinde.ts`.
- **Qué archivos toca:** `src/events/`, `src/pages/` de agenda, test.
- **Impacto esperado:** evento `share` con `type=gratis`; se mide a los 7 días.
- **Esfuerzo:** chico. **Riesgo:** ninguno en JS inicial.
- **Plan técnico:** 1. Variante de `mensajeFinde.ts` con filtro gratis. 2. Botón. 3. Test y QA.
- **Estado:** Propuesta

## 2026-12-14 (lunes)

### #32 · Búsqueda sin resultado: sugerencias y atajos en vez de pantalla vacía
- **Frente:** UX y retención
- **Aspecto del Scorecard:** A4 Herramientas para decidir
- **Qué es:** cuando la búsqueda interna no encuentra nada, mostrar los términos más cercanos, las categorías y 3 atajos (hoy, gratis, bajo techo) en lugar de un vacío.
- **Por qué mueve la aguja:** foto del día: 2 búsquedas internas sin resultado en el mes; cada una es alguien que quería algo y se fue.
- **Qué archivos toca:** `src/pages/` de búsqueda, `src/domain/`, `scripts/qa-flujos.mjs`, test.
- **Impacto esperado:** menos salidas desde búsquedas vacías; se mide con el evento de búsqueda sin resultado a los 14 días.
- **Esfuerzo:** chico. **Riesgo:** no sumar JS inicial (145,8 de 150 kB).
- **Plan técnico:** 1. Sugerencias por coincidencia aproximada con datos ya cargados. 2. Atajos. 3. Test y QA en celular y oscuro.
- **Estado:** Propuesta

### #33 · Fichas de agenda con más impresiones: título y descripción con la búsqueda real
- **Frente:** SEO/GEO
- **Aspecto del Scorecard:** A7 Google
- **Qué es:** revisar título, descripción y primer párrafo de las 3 fichas de agenda con más impresiones y posición cerca de 9 para pasar a primera página.
- **Por qué mueve la aguja:** foto del día: `/agenda/tba-qw6co2` 1.435 impresiones (pos. 9,3), `/agenda/tba-1amf7xu` 425 (pos. 9,4) y una tercera con 412 (pos. 9,4).
- **Qué archivos toca:** `src/seo/`, `src/events/`, test de SEO.
- **Impacto esperado:** subir 1 a 3 puestos y más clics; se mide en Search Console a los 14 días.
- **Esfuerzo:** chico. **Riesgo:** sin horarios ni precios en el título.
- **Plan técnico:** 1. Mirar las consultas reales. 2. Reescribir meta. 3. Check.
- **Estado:** Propuesta

### #34 · "Mandar esta guía por WhatsApp" al final de cada guía del blog
- **Frente:** Marketing y viralidad
- **Aspecto del Scorecard:** A6 Difusión
- **Qué es:** botón al final de las guías con texto corto y link con `utm_source=whatsapp`.
- **Por qué mueve la aguja:** foto del día: la guía de piletas tiene 391 impresiones y 13 sesiones; solo 16 de 327 sesiones vienen de redes y la gente planea en grupo.
- **Qué archivos toca:** `src/pages/` del blog, `docs/ANALYTICS_EVENTOS.md`, test.
- **Impacto esperado:** sesiones directas con UTM de WhatsApp; se mide con el evento `share` a los 14 días.
- **Esfuerzo:** chico. **Riesgo:** sin datos personales.
- **Plan técnico:** 1. Reusar el botón de #28. 2. Evento. 3. Test.
- **Estado:** Propuesta

## 2026-12-13 (domingo, lluvia 59 %; el lunes 69 % y el martes 14 %)

### #29 · "Gratis hoy": atajo fijo en la portada a las actividades gratis confirmadas
- **Frente:** UX y retención
- **Aspecto del Scorecard:** A4 Herramientas para decidir · nota 6 → 7
- **Qué es:** un chip "Gratis hoy" en la portada que abre la agenda con el filtro gratis y la fecha de hoy ya puestos, con el conteo real ("17 confirmadas") sin prometer nada que su fuente no diga.
- **Por qué mueve la aguja:** foto del día: 17 actividades gratis confirmadas en los próximos 3 días y `/agenda/gratis` ya trae 11 entradas sin ayuda; la portada recibe 97 de 306 sesiones y hoy no ofrece ese atajo.
- **Qué archivos toca:** `src/pages/Home.tsx` (chip diferido), `src/events/` (conteo), `scripts/qa-flujos.mjs`, test.
- **Impacto esperado:** más clics de la portada a la agenda gratis; se mide con el evento `filtro` a los 14 días.
- **Esfuerzo:** chico. **Riesgo:** JS inicial en 145,8 de 150 kB: cargar aparte.
- **Plan técnico:** 1. Conteo con la agenda ya cargada en el servidor. 2. Chip con enlace `?gratis=1&fecha=hoy`. 3. Test y QA en celular y oscuro.
- **Estado:** Propuesta

### #30 · Guía del finde largo → "Qué hacer este fin de semana en Buenos Aires" que se renueva sola
- **Frente:** SEO/GEO
- **Aspecto del Scorecard:** A7 Google · nota 4 → 5
- **Qué es:** convertir la guía del finde largo (pasó el feriado) en una página permanente de "este finde" con título y bloque de planes que cambian cada semana desde la agenda confirmada, más FAQ.
- **Por qué mueve la aguja:** foto del día: la guía del finde largo suma 164 impresiones en la posición 9,2 y la consulta semanal es evergreen; hoy esa autoridad se pierde al vencer el feriado.
- **Qué archivos toca:** `src/blog/articulos/que-hacer-el-fin-de-semana-largo-de-diciembre-en-buenos-aires.ts` (o página nueva), `src/seo/`, test de calidad.
- **Impacto esperado:** mantener y subir las 164 impresiones a primera página; se mide en Search Console a los 14 días.
- **Esfuerzo:** mediano. **Riesgo:** redirecciones: conservar la URL actual.
- **Plan técnico:** 1. Bloque dinámico desde la agenda. 2. Título y FAQ. 3. Enlaces desde la portada y la agenda. 4. Check.
- **Estado:** Propuesta

### #31 · Resultado de "Armá tu salida" para mandar por WhatsApp con link medible
- **Frente:** Marketing y viralidad
- **Aspecto del Scorecard:** A6 Difusión · nota 3 → 4
- **Qué es:** al terminar Armá tu salida, un botón "Mandar esta salida" con texto corto y link con `utm_source=whatsapp` que reabre la misma salida para el grupo.
- **Por qué mueve la aguja:** foto del día: solo 15 de 306 sesiones vienen de redes; salir se decide en grupo y hoy el resultado no se comparte (exploración: no hay dato de uso del flujo en la foto).
- **Qué archivos toca:** `src/pages/` de Armá tu salida, `docs/ANALYTICS_EVENTOS.md`, test.
- **Impacto esperado:** sesiones directas con UTM de WhatsApp; se mide con el evento `share` a los 14 días.
- **Esfuerzo:** chico. **Riesgo:** sin datos personales; el texto no lleva precios ni horarios.
- **Plan técnico:** 1. Reusar `mensajeFinde.ts`. 2. Botón y link con la selección. 3. Evento y test.
- **Estado:** Propuesta

## 2026-12-12 (sábado, lluvia 8 %; el domingo 49 % y el lunes 68 %)

### #26 · "Si llueve mañana": aviso en la portada con atajo a lo que se hace bajo techo
- **Frente:** UX y retención
- **Aspecto del Scorecard:** A4 Herramientas para decidir · nota 6 → 7
- **Qué es:** en la portada, cuando el pronóstico de mañana o pasado supera 50 % de lluvia, una franja corta ("Mañana llueve 49 %: planes bajo techo") que abre la agenda ya filtrada por "Bajo techo". Hoy ese aviso solo vive en Lugares.
- **Por qué mueve la aguja:** foto del día: domingo 49 % y lunes 68 % de lluvia, y la portada es la entrada principal (88 de 271 sesiones); el filtro y el aviso ya existen (#16), falta llevarlos a donde entra la gente.
- **Qué archivos toca:** `src/pages/Home.tsx` (franja), `src/lib/` del clima, `scripts/qa-flujos.mjs`, test.
- **Impacto esperado:** más clics de la portada a la agenda filtrada; se mide con el evento `filtro` (`bajo_techo_aviso`) a los 14 días.
- **Esfuerzo:** chico. **Riesgo:** peso de JS inicial (145,8 de 150 kB): la franja debe cargarse aparte.
- **Plan técnico:** 1. Reusar el pronóstico de #16. 2. Franja diferida en la portada. 3. Test y QA en celular y oscuro.
- **Estado:** Propuesta

### #27 · Guía "Qué hacer en Buenos Aires en enero 2026-27" con la agenda confirmada por semana
- **Frente:** SEO/GEO
- **Aspecto del Scorecard:** A7 Google · nota 4 → 5
- **Qué es:** una guía que reúne por semana lo que su fuente confirma para enero (vacaciones, calor, ciudad vacía, escapadas), enlazada desde las páginas de fechas y la agenda.
- **Por qué mueve la aguja:** `/agenda/fin-de-ano` ya trae clics (9 entradas) y el feriado del 8 trajo 78: las páginas de fecha son lo que más trae; enero sigue sin página propia.
- **Qué archivos toca:** `src/blog/articulos/`, banco `blog-<slug>`, tests de calidad.
- **Impacto esperado:** captar "qué hacer en enero en Buenos Aires"; se mide en Search Console a los 14 días.
- **Esfuerzo:** mediano. **Riesgo:** fechas que cambian; solo entra lo con fuente.
- **Plan técnico:** 1. Reunir planes de enero de la curaduría. 2. Guía con H2 en pregunta y FAQ. 3. Enlaces cruzados. 4. Check.
- **Estado:** Propuesta

### #28 · Compartir un lugar: botón "Mandar por WhatsApp" en cada ficha con tarjeta propia
- **Frente:** Marketing y viralidad
- **Aspecto del Scorecard:** A6 Difusión · nota 3 → 4
- **Qué es:** cada ficha de lugar (317) ofrece "Mandar por WhatsApp" con texto corto y link con `utm_source=whatsapp`, como ya existe para el finde y la agenda.
- **Por qué mueve la aguja:** hoy solo 10 de 271 sesiones vienen de redes; WhatsApp es el canal de salir "entre amigos" y las fichas son las páginas más numerosas.
- **Qué archivos toca:** `src/pages/` de la ficha, evento `share`, `docs/ANALYTICS_EVENTOS.md`, test.
- **Impacto esperado:** más sesiones directas con UTM de WhatsApp; se mide con el evento `share` a los 14 días.
- **Esfuerzo:** chico. **Riesgo:** ninguno de datos personales; el texto no lleva precios ni horarios.
- **Plan técnico:** 1. Reusar el armado de mensaje de `mensajeFinde.ts`. 2. Botón en la ficha. 3. Evento y test.
- **Estado:** Propuesta

## 2026-12-11 (viernes, lluvia 24 %; el domingo 51 %)

### #25 · Clubes con pileta para no socios: "un día en Ferro, en Comunicaciones…"
- **Frente:** SEO/GEO
- **Aspecto del Scorecard:** A2 Lugares y escapadas · nota 5 → 6; A7 Google · nota 3 → 4
- **Qué es:** sumar como plan los clubes de barrio con pileta abierta a no socios (pase diario o de temporada), con parrilla, quinchos y verde, verificados en la fuente oficial de cada club para la temporada 2026-27; una sección en la guía de piletas y una ficha por club.
- **Por qué mueve la aguja:** idea del dueño (11/12/2026). La guía de piletas tiene 391 impresiones en la posición 8,2 y hoy solo cubre Parque Norte y las piletas de la Ciudad; ningún club está en el sitio.
- **Qué archivos toca:** `src/places/` (places, details, coords, photos), `src/blog/articulos/piletas-en-buenos-aires-para-pasar-el-dia.ts`, tests.
- **Impacto esperado:** más búsquedas cubiertas ("pileta pase diario", "club con pileta para no socios") y fichas nuevas en barrios del oeste y el sur; se mide en Search Console a los 14 días.
- **Esfuerzo:** mediano. **Riesgo:** condiciones que cambian cada temporada; solo entra el club cuya web o redes oficiales confirman el acceso de no socios, sin precios en las tarjetas.
- **Plan técnico:** 1. Investigar clubes con fuente oficial. 2. Fichas con foto real. 3. Sección y tabla en la guía. 4. Tests y check.
- **Estado:** Hecho y publicado (11/12/2026): 5 clubes verificados (Comunicaciones, La Quemita, Ferro, Hacoaj, Lanús), 2 de ellos con "invitados" a confirmar. Medir a los 14 días (25/12).


Foto del día: 271 sesiones en diciembre (34 por día; 142 de Google, 10 de redes), `/` con 88 entradas, `/agenda/fin-de-ano` con 9 y el feriado del 8 con 78; 2 búsquedas internas sin resultado; 110 actividades en los próximos 3 días.

### #22 · Cuenta regresiva en la portada: "Faltan N días para Nochebuena" con atajo a lo que abre
- **Frente:** UX y retención
- **Qué es:** una franja chica en la portada, de hoy al 1/1, con los días que faltan para la próxima fecha especial y el enlace a su página de agenda.
- **Por qué mueve la aguja:** `/` trae 88 de 271 sesiones y `/agenda/fin-de-ano` solo 9: la fecha que más se busca en diciembre no está a un toque de la entrada principal.
- **Qué archivos toca:** `src/pages/HomePage.tsx`, `src/events/fechas.ts`, tests.
- **Impacto esperado:** 88 entradas a la portada; se mide con el evento de clic de la franja hacia `/agenda/<fecha>`.
- **Esfuerzo:** chico. **Riesgo:** que sume peso a la primera carga (JS ~147/150 kB); va en un componente aparte.
- **Plan técnico:** 1. Elegir la próxima fecha de `FECHAS`. 2. Franja con enlace. 3. Evento sin datos personales. 4. Celular y modo oscuro.
- **Estado:** Hecho (11/12/2026). Medir a los 14 días (25/12).

### #23 · Páginas de los findes de enero con planes confirmados por su fuente
- **Frente:** SEO/GEO
- **Qué es:** una página por finde de enero (como las de Navidad y Año Nuevo), indexable solo si tiene 8 o más planes confirmados.
- **Por qué mueve la aguja:** Google trae 142 de 271 sesiones y lo que más rinde son las páginas de fecha (el feriado del 8: 1239 impresiones); en `prioridades.md` quedó pendiente "findes de enero".
- **Qué archivos toca:** `src/events/fechas.ts`, `src/events/landings.ts`, `scripts/prerender.mjs`, tests.
- **Impacto esperado:** 1239 impresiones de la página del feriado como techo; se mide en Search Console a los 14 días.
- **Esfuerzo:** medio. **Riesgo:** páginas flacas; el umbral de 8 planes las deja en noindex hasta que llenen.
- **Plan técnico:** 1. Fechas de enero. 2. Landing con umbral. 3. Sitemap y enlaces. 4. Check.
- **Estado:** Hecho (11/12/2026). Medir a los 14 días (25/12).

### #24 · "Nos vemos el 31": invitación por WhatsApp desde la página de fin de año
- **Frente:** marketing y viralidad
- **Qué es:** en `/agenda/fin-de-ano`, un botón que arma el mensaje para el grupo con 3 planes del 31 y el link con UTM (mismo mecanismo de "Mandar al grupo" del finde).
- **Por qué mueve la aguja:** exploración: 112 sesiones son directas, es decir, links que ya se comparten a mano; el 31 se organiza en grupos de WhatsApp.
- **Qué archivos toca:** `src/components/ResumenLanding.tsx`, `src/events/mensajeFinde.ts`, tests.
- **Impacto esperado:** exploración; se mide con el evento `share` (`type=finde`) y `utm_campaign`.
- **Esfuerzo:** chico. **Riesgo:** texto largo o con horarios; máximo 3 ideas, sin horarios ni precios.
- **Plan técnico:** 1. Generalizar `mensajeFinde` a una fecha. 2. Botón. 3. UTM. 4. Celular.
- **Estado:** Hecho (11/12/2026). Medir a los 14 días (25/12).

## 2026-12-10 (jueves, lluvia 100 %; el viernes 24 %)

Foto del día: 252 sesiones en diciembre (33 por día; 135 de Google, 6 de redes), `/` con 81 entradas y el feriado del 8 con 78; 2 búsquedas internas sin resultado; 42 de 281 lugares y 156 de 188 actividades sin foto propia; lluvia 100 % hoy.

### #19 · Búsqueda sin resultado: sugerencias en lugar de una pantalla vacía
- **Frente:** UX y retención
- **Qué es:** cuando la búsqueda interna no encuentra nada, mostrar "Probá con" con los barrios y tipos más cercanos al texto (corrección de tildes y plurales) y atajos a Hoy y Gratis.
- **Por qué mueve la aguja:** la foto del día registra 2 búsquedas internas sin resultado: cada una es una persona que buscó algo concreto y se fue.
- **Qué archivos toca:** `src/pages/SearchPage.tsx`, `src/search/`, `src/pages/search.test.tsx`.
- **Impacto esperado:** 2 búsquedas por día hoy; se mide con el evento `search_no_results` y la proporción que sigue a otra página.
- **Esfuerzo:** chico. **Riesgo:** sugerir algo irrelevante; solo se sugiere lo que existe en el sitio.
- **Plan técnico:** 1. Normalizar el texto. 2. Elegir hasta 4 sugerencias de barrios y tipos. 3. Tests. 4. Celular y modo oscuro.
- **Estado:** Ya resuelta en buena parte (revisado 11/12/2026): la búsqueda sin resultado ya muestra "Probá con" con búsquedas sugeridas (`SearchPage.tsx`); falta solo la sugerencia por cercanía del texto.

### #20 · Guía en inglés: "Michelin Bib Gourmand restaurants in Buenos Aires"
- **Frente:** SEO/GEO
- **Qué es:** la versión en inglés de la guía publicada hoy, con `alternate` y notas en inglés por restaurante.
- **Por qué mueve la aguja:** exploración: las IAs en inglés citan listas con fuente y el turista busca Michelin; la guía en español salió hoy sin su par.
- **Qué archivos toca:** `src/blog/articulos/`, banco `blog-<slug>` en `scripts/photo-pool.json`, `scripts/og-posts.mjs`.
- **Impacto esperado:** exploración; se mide en Search Console a los 14 días.
- **Esfuerzo:** chico. **Riesgo:** datos que cambian cada edición; fecha de verificación visible.
- **Plan técnico:** 1. Traducir y adaptar. 2. Notas en inglés por ficha. 3. `alternate`. 4. Check.
- **Estado:** Aprobado (11/12/2026, dueño: "seguí avanzando con mejoras") → Hecho 11/12/2026 (guía en inglés con `alternate`)

### #21 · Cada video de redes cierra con un destino propio y medible
- **Frente:** marketing y viralidad
- **Qué es:** el cierre de cada pieza manda a la página del sitio que corresponde (barrio, lugar o fecha) con UTM por pieza, no a la portada.
- **Por qué mueve la aguja:** solo 6 de 252 sesiones vienen de redes (2,4 %) y no se sabe de qué pieza; la portada recibe 81 entradas sin contexto.
- **Qué archivos toca:** `scripts/social/captions.mjs`, `scripts/social/publish.mjs`, `docs/REDES_PLAYBOOK.md`.
- **Impacto esperado:** 6 sesiones de redes por día hoy; se mide en `latest.json` con la pieza por sesión.
- **Esfuerzo:** mediano. **Riesgo:** enlaces rotos; el validador de la cola los chequea.
- **Plan técnico:** 1. Campo `destino` por pieza. 2. UTM con la pieza. 3. Validación. 4. Prueba en seco.
- **Estado:** Hecho por otra vía (11/12/2026): otra sesión publicó la prueba P4 (`scripts/social/motivo-link.mjs`, cierre con motivo y página exacta); la versión de este equipo (`destino.mjs` y freno de link roto) se descartó para no tener dos lógicas en el robot de redes.

## 2026-12-09 (miércoles, lluvia 100 %; el jueves 94 %)

Foto del día: 226 sesiones en diciembre (31 por día; 121 de Google), `/agenda/feriado-8-de-diciembre` con 606 impresiones (posición 8,2) y la guía de piletas con 391; 156 de 188 actividades y 42 de 281 lugares sin foto propia; lluvia 100 % hoy y 94 % mañana.

### #16 · Fichas de lugares: "Con lluvia" y "Con sol" según el clima de los próximos días
- **Frente:** UX y retención
- **Qué es:** en Lugares y en la portada, un aviso que dice si hoy o mañana llueve y deja filtrar a lugares bajo techo (museos, teatros, bares, restaurantes) con un toque.
- **Por qué mueve la aguja:** hoy llueve 100 % y mañana 94 %: el plan de calle de la mayoría de las fichas no sirve; hoy son 31 sesiones por día que no encuentran un plan.
- **Qué archivos toca:** `src/pages/` de Lugares, `src/places/`, clima de `src/events/`, tests y `scripts/qa-flujos.mjs`.
- **Impacto esperado:** 31 sesiones diarias; se mide con el evento de filtro "bajo techo" y páginas por sesión.
- **Esfuerzo:** mediano. **Riesgo:** clasificar mal un lugar; se parte de los tipos `Museo`, `Cultura` y `Restaurante`.
- **Plan técnico:** 1. Marcar tipos bajo techo. 2. Chip y aviso con el clima existente. 3. Tests. 4. Celular y modo oscuro.
- **Estado:** Hecho (10/12/2026): filtro "Bajo techo" en Lugares (`?tipo=techo`, `INDOOR_KINDS`) y aviso "Hoy hay pronóstico de lluvia" con atajo. Falta en la portada. Se mide con el evento `filtro` (`bajo_techo_aviso`).

### #17 · Guía "Restaurantes con Bib Gourmand en Buenos Aires" con mapa y barrios
- **Frente:** SEO/GEO
- **Qué es:** una guía con los restaurantes Bib Gourmand de la Guía Michelin 2026 que ya están en el sitio (Anafe, Chuchú, Ácido, MN Santa Inés, Bis Bistró, La Alacena, Mengano, Reliquia, Garabato), agrupados por barrio y enlazados a sus fichas, sin precios.
- **Por qué mueve la aguja:** exploración: las IAs citan listas con fuente; hoy sumamos 8 fichas con fuente Michelin sin una página que las reúna ni compita con las notas de Cronista e Infobae.
- **Qué archivos toca:** `src/blog/articulos/`, banco `blog-<slug>` en `scripts/photo-pool.json`, `quality.test.ts`.
- **Impacto esperado:** exploración; se mide en Search Console a los 14 días.
- **Esfuerzo:** mediano. **Riesgo:** datos que cambian cada edición; fecha de verificación visible.
- **Plan técnico:** 1. Redactar con H2 en pregunta. 2. Tabla por barrio. 3. JSON-LD ItemList. 4. Check.
- **Estado:** Hecho (10/12/2026): guía `bib-gourmand-buenos-aires` (11 fichas, tabla por barrio, FAQ). Se mide en Search Console el 24/12.

### #18 · Mensaje de WhatsApp listo para mandar el plan del finde a un grupo
- **Frente:** marketing y viralidad
- **Qué es:** en `/agenda/este-finde`, un botón "Mandar al grupo" con texto armado (3 ideas y el link con UTM) para compartir por WhatsApp.
- **Por qué mueve la aguja:** 92 de 226 sesiones son directas: la gente ya comparte el link; falta que llegue armado y con la fuente de origen medible.
- **Qué archivos toca:** `src/pages/` del finde, `src/analytics/`, tests.
- **Impacto esperado:** 92 sesiones directas; se mide con el evento `share` y UTM de WhatsApp.
- **Esfuerzo:** chico. **Riesgo:** texto demasiado largo; máximo 3 ideas.
- **Plan técnico:** 1. Armar el texto con los 3 próximos planes. 2. Botón y UTM. 3. Evento sin datos personales. 4. Celular.
- **Estado:** Hecho (11/12/2026): botón "Mandar al grupo" en `/agenda/este-finde` (`src/events/mensajeFinde.ts`, parte `compartir` de `ResumenLanding`), texto con hasta 3 ideas y UTM `utm_campaign=finde`; evento `share` con `type=finde`. Se mide a los 7 días.

## 2026-12-08 (martes, feriado; el miércoles 9 llueve 92 %)

Foto del día: 548 sesiones en diciembre (78 por día; 77 de Google, 132 de redes), 42 entradas a `/agenda/feriado-8-de-diciembre` (109 impresiones, posición 7,7), la guía de piletas con 350 impresiones y "planes con amigos sin gastar" con 40 en posición 21,1.

### #13 · Después del feriado: la página del 8 de diciembre manda al siguiente plan
- **Frente:** UX y retención
- **Qué es:** cuando termina una fecha especial (feriado, finde largo), su página muestra arriba "Ya pasó: lo que viene" con el enlace al finde siguiente y a lo gratis, en lugar de una lista vacía o vencida.
- **Por qué mueve la aguja:** `/agenda/feriado-8-de-diciembre` es la 2.ª entrada del sitio (42 sesiones) y vence hoy; sin salida, esas visitas rebotan.
- **Qué archivos toca:** `src/events/landings.ts`, `src/pages/` de fecha especial, tests de landings.
- **Impacto esperado:** 42 sesiones de entrada; se mide con las visitas que pasan a una segunda página.
- **Esfuerzo:** chico. **Riesgo:** que el aviso aparezca antes de tiempo; se prueba con fechas simuladas.
- **Plan técnico:** 1. Detectar fecha vencida. 2. Bloque con enlaces. 3. Tests con fecha simulada. 4. Celular y modo oscuro.
- **Estado:** Hecho por otra vía (revisado 11/12/2026): una fecha que ya pasó deriva a lo que sigue (SEO-01, `AgendaPage.tsx`).

### #14 · Fichas de agenda vencidas: "Lo que sigue de este tipo"
- **Frente:** SEO/GEO
- **Qué es:** en cada ficha de una actividad ya terminada, enlazar a la próxima del mismo tipo y barrio, y mantener la ficha indexable con aviso de "terminó".
- **Por qué mueve la aguja:** `/agenda/tba-1t1ckhb` tiene 122 impresiones (posición 10,6) y termina sin clics; recibe búsqueda pero no deja a nadie en el sitio.
- **Qué archivos toca:** `src/pages/` de ficha de agenda, `src/events/`, tests de SEO.
- **Impacto esperado:** 122 impresiones de esa ficha, más las de otras vencidas; se mide en Search Console a los 14 días.
- **Esfuerzo:** mediano. **Riesgo:** enlazar a algo no vigente; solo se enlaza lo que está en la agenda curada.
- **Plan técnico:** 1. Elegir similares por tipo y barrio. 2. Bloque y aviso. 3. JSON-LD con estado. 4. Tests y check.
- **Estado:** Hecho (11/12/2026). Medir a los 14 días (25/12). Fichas terminadas abiertas 45 días y fuera del sitemap (`DECISIONS.md`).

### #15 · "¿A cuál vamos?": votar entre 3 planes por WhatsApp
- **Frente:** marketing y viralidad
- **Qué es:** desde Mi finde, un enlace que muestra 3 planes elegidos para que el grupo responda por WhatsApp cuál prefiere; sin cuentas ni datos personales.
- **Por qué mueve la aguja:** la guía "planes con amigos" tiene 40 impresiones en posición 21,1: hay búsqueda de salidas en grupo; las redes traen 132 de 548 sesiones.
- **Qué archivos toca:** `src/pages/` (Mi finde), `src/analytics/`, `docs/ANALYTICS_EVENTOS.md`.
- **Impacto esperado:** exploración; se mide con compartidos del enlace y visitas que vuelven desde WhatsApp.
- **Esfuerzo:** mediano. **Riesgo:** parecerse a #6; se arma sobre la misma lista guardada.
- **Plan técnico:** 1. Elegir 3 guardados. 2. Texto de WhatsApp. 3. Evento sin datos personales. 4. Tests y celular.
- **Estado:** Propuesta

## 2026-12-07 (lunes; el martes 8 feriado y el miércoles 9 llueve 92 %)

Foto del día: 453 sesiones en diciembre (76 por día; 34 de Google, 102 de redes), 164 de 199 actividades sin foto, la ficha en inglés del Teatro Colón con 33 entradas y la guía de piletas con 264 impresiones en posición 8,3.

### #10 · Foto de referencia en las 164 actividades sin foto
- **Frente:** UX y retención
- **Qué es:** que cada tarjeta de la agenda sin foto propia muestre una foto de referencia de su categoría ("Foto ilustrativa") en lugar de la placa de marca, sin repetir en la misma pantalla, como ya hacen los lugares.
- **Por qué mueve la aguja:** hoy 164 de 199 actividades (82 %) se ven con la placa; la regla del sitio es que el 100 % tenga foto real.
- **Qué archivos toca:** `src/photos/referencia.ts`, `scripts/photo-pool.json` (bancos por categoría), `src/events/` donde se elige la foto, tests de `eventPhoto`.
- **Impacto esperado:** exploración: no hay dato propio de clics por tipo de tarjeta; se mide con clics por tarjeta antes y después.
- **Esfuerzo:** mediano. **Riesgo:** fotos repetidas o poco relacionadas; se mira la hoja de contacto de cada banco.
- **Plan técnico:** 1. Listar categorías sin banco. 2. Sumar bancos con Commons libre. 3. Mirar cada foto. 4. Tests de no repetición y check.
- **Estado:** Hecho por otra vía (revisado 11/12/2026): la agenda ya muestra foto de referencia de su tipo sin repetir (`AgendaPage.tsx`, `src/photos/referencia.ts`).

### #11 · Ficha en inglés del Teatro Colón: FAQ y enlaces para el turista
- **Frente:** SEO/GEO
- **Qué es:** reforzar `/en/places/teatro-colon` con respuesta directa de 40 a 60 palabras, FAQ ("Can I visit without a show?") y enlaces a otras fichas y guías en inglés.
- **Por qué mueve la aguja:** es la 4.ª entrada del sitio (33 sesiones, casi igual que la agenda) y viene del turista que busca en inglés.
- **Qué archivos toca:** `src/pages/` de fichas en inglés, `src/places/details.ts` (texto), tests de SEO.
- **Impacto esperado:** 33 sesiones de entrada este mes; se mide en Analytics a los 14 días.
- **Esfuerzo:** chico. **Riesgo:** datos de visitas viejos; solo se agrega lo verificado en la fuente oficial.
- **Plan técnico:** 1. Verificar la fuente. 2. FAQ y respuesta directa. 3. Enlaces internos. 4. Tests y check.
- **Estado:** Aprobado (11/12/2026, dueño: "seguí avanzando con mejoras") → Hecho 11/12/2026 (respuesta directa, FAQ y enlaces en `/en/places/teatro-colon`)

### #12 · Aterrizaje para quien llega desde un video: "Lo que viste en el video"
- **Frente:** marketing y viralidad
- **Qué es:** una página corta (`/video`) a la que apunta el cierre de cada video con los lugares o planes del día, con el parámetro de la red para medir cada canal.
- **Por qué mueve la aguja:** las redes traen 102 de 453 sesiones (22 %), tres veces las de Google (34), pero llegan a la portada genérica.
- **Qué archivos toca:** `src/pages/` (página nueva), `src/analytics/`, `scripts/social/` (enlace del cierre), `docs/ANALYTICS_EVENTOS.md`.
- **Impacto esperado:** 102 sesiones de redes este mes; se mide el rebote de esas sesiones antes y después. No toca la cola de redes: solo el destino.
- **Esfuerzo:** mediano. **Riesgo:** tocar `scripts/social/`, que es del Social Media Manager; se coordina por la bitácora.
- **Plan técnico:** 1. Página con datos del día. 2. Parámetro por red sin datos personales. 3. Evento de Analytics. 4. Tests, celular y modo oscuro.
- **Estado:** Se une a la #21 (revisado 11/12/2026): las dos piden que el cierre de cada video lleve a una página propia y medible.

## 2026-12-06 (domingo; el miércoles 9 llueve 87 %)

Foto del día: 100 actividades en 3 días, 343 sesiones en diciembre (86 por día; 10 de Google), 31 °C hoy y 87 % de lluvia el miércoles, 108 lugares sin foto y la guía de piletas con 33 impresiones en posición 8.

### #7 · Botón "Si llueve": plan B con actividades bajo techo
- **Frente:** UX y retención
- **Qué es:** cuando el pronóstico del día elegido tiene 50 % o más de lluvia, la agenda y "Armá tu salida" muestran un aviso con un botón "Ver planes bajo techo" que filtra museos, teatros, cines, cafés y actividades cubiertas. Sin cuenta ni GPS.
- **Por qué mueve la aguja:** el miércoles 9 tiene 87 % de lluvia y hoy 52 %; en esos días quien abre el sitio al aire libre se va con las manos vacías.
- **Qué archivos toca:** `src/events/agenda.ts`, el clima ya cargado en la agenda, `src/pages/` de Armá tu salida, tests y `docs/ANALYTICS_EVENTOS.md`.
- **Impacto esperado:** exploración: no hay dato propio de rebote por lluvia; se mide con el evento del botón y las sesiones con más de una página.
- **Esfuerzo:** chico. **Riesgo:** etiquetar mal lo "bajo techo"; se usa solo una lista explícita de tipos.
- **Plan técnico:** 1. Marcar los tipos cubiertos. 2. Aviso según pronóstico. 3. Filtro y texto claro. 4. Tests, check, celular y modo oscuro.
- **Estado:** Hecho en parte por la #16 (revisado 11/12/2026): lugares tiene "Bajo techo" y el aviso de lluvia; falta en la agenda y en Armá tu salida.

### #8 · Subir la guía de piletas del puesto 8 al podio: tabla, FAQ y enlaces desde el calor
- **Frente:** SEO/GEO
- **Qué es:** reforzar `/blog/piletas-en-buenos-aires-para-pasar-el-dia` (33 impresiones, posición 8) con respuesta directa de 40-60 palabras, tabla por barrio sin precios ni horarios, FAQ y enlaces cruzados desde la guía de calor, la agenda y lugares verdes.
- **Por qué mueve la aguja:** es la página con más impresiones de Google (33) y ya está cerca de la primera página alta; el calor de diciembre es demanda de temporada.
- **Qué archivos toca:** `src/blog/articulos/` (la guía), enlaces internos en guías vecinas, tests de calidad del blog.
- **Impacto esperado:** 33 impresiones en posición 8; pasar al 5 suele duplicar los clics. Se mide en Search Console a los 14 días.
- **Esfuerzo:** chico. **Riesgo:** datos viejos de piletas; solo se agrega lo verificado en fuente oficial.
- **Plan técnico:** 1. Revisar fuentes. 2. Reestructurar con H2 en pregunta. 3. Enlaces internos. 4. Tests y check.
- **Estado:** Hecho (11/12/2026). Medir a los 14 días (25/12).

### #9 · "Plan de hoy" en una imagen para compartir: tarjeta del día con 3 ideas
- **Frente:** Marketing y viralidad
- **Qué es:** una tarjeta compartible (enlace con vista previa) con "3 planes para hoy en Buenos Aires", armada de la agenda del día, con botón de WhatsApp y UTM. Se actualiza sola cada mañana.
- **Por qué mueve la aguja:** las redes traen 42 sesiones y el canal directo 271: lo que circula en grupos de amigos es la vía más barata de sumar gente nueva.
- **Qué archivos toca:** generador de páginas, vista previa Open Graph, `src/pages/`, tests y seguridad (sin entradas de la URL).
- **Impacto esperado:** exploración: no hay dato de compartidos de la agenda; se mide con el evento `share` y sesiones con UTM a los 14 días.
- **Esfuerzo:** mediano. **Riesgo:** mostrar una actividad cancelada; solo entran actividades verificadas del día.
- **Plan técnico:** 1. Elegir 3 actividades del día. 2. Página y vista previa. 3. Botón con UTM. 4. Tests, seguridad y check.
- **Estado:** Propuesta

## 2026-12-05 (sábado, finde largo: feriado el martes 8)

Foto del día: 109 actividades en los próximos 3 días, 30 °C sábado y 32 °C el lunes con 20-25 % de lluvia, 28 visitas por
día (1 de Google), 225 lugares y experiencias (meta 750) y 108 lugares sin foto.

### #4 · "Mi barrio": recordar el barrio y mostrarlo primero en la agenda
- **Frente:** UX y retención
- **Qué es:** un selector de barrio (o zona) arriba de la agenda y de "Armá tu salida" que se acuerda en el celular. Lo
  de tu barrio y el de al lado sale primero y la página lo dice ("Cerca tuyo: Villa Crespo y Palermo"). Sin GPS ni cuenta.
- **Por qué mueve la aguja:** 109 actividades en 3 días es mucho para recorrer; quien vuelve tiene que filtrar de cero cada vez.
- **Qué archivos toca:** `src/events/agenda.ts`, la página de agenda y sus filtros, `src/storage/` (clave nueva), tests y `docs/ANALYTICS_EVENTOS.md`.
- **Impacto esperado:** exploración: no hay dato propio de uso de filtros por barrio; se mide con el evento de filtro y las sesiones que vuelven (GA4) a los 7 días.
- **Esfuerzo:** chico a mediano. **Riesgo:** esconder actividades buenas de otros barrios; se evita ordenando, no ocultando.
- **Plan técnico:** 1. Guardar barrio en el celular (con try/catch). 2. Ordenar por zona sin ocultar. 3. Texto visible y botón "Quitar". 4. Tests, check, celular y modo oscuro.
- **Estado:** Propuesta

### #5 · Portada de experiencias: "Qué hacer en Buenos Aires: karting, escape rooms, paintball y más"
- **Frente:** SEO/GEO
- **Qué es:** una página `/experiencias` que reúne las experiencias verificadas por tipo (karting, escape rooms, trampolines, laser tag, kayak, golf, simuladores), con un H2 en pregunta y respuesta de 40-60 palabras por tipo, tabla sin precios ni horarios y enlaces a cada ficha.
- **Por qué mueve la aguja:** hoy solo existe "Juegos y escape rooms" entre los tipos; las búsquedas "dónde hacer karting / escape room en Buenos Aires" no tienen página nuestra. Google ya muestra 5 fichas nuestras en posiciones 5 a 11, así que una portada temática puede entrar.
- **Qué archivos toca:** `src/places/` (agrupación), generador de páginas y sitemap, `llms.txt`, tests de títulos y JSON-LD.
- **Impacto esperado:** exploración: sin posiciones propias para esas consultas todavía; se mide con Search Console a los 14 días.
- **Esfuerzo:** mediano. **Riesgo:** contenido flaco si hay pocos lugares por tipo; solo se listan los tipos con 3 o más.
- **Plan técnico:** 1. Agrupar por tipo. 2. Plantilla con respuesta directa y FAQ. 3. Sitemap y llms.txt. 4. Tests y check.
- **Estado:** Propuesta

### #6 · Mandar "Mi finde" por WhatsApp: lista guardada compartible
- **Frente:** Marketing y viralidad
- **Qué es:** un botón en Guardadas que arma un enlace con las actividades y lugares guardados (hasta 8) y un mensaje listo para WhatsApp ("Mirá lo que armé para el finde"), con UTM. Quien abre el enlace ve la lista y puede guardarla.
- **Por qué mueve la aguja:** el canal directo es 64 de 84 visitas y las redes son 13: lo que se comparte en grupos de amigos trae gente nueva. Planear en grupo es el uso típico de un finde largo.
- **Qué archivos toca:** `src/pages/SavedPage.tsx`, una ruta de lista compartida, `src/storage/`, sanitizado de la entrada (appsec: los ids vienen de la URL), tests.
- **Impacto esperado:** exploración: no hay dato de compartidos de listas; se mide con el evento `share` y las sesiones con UTM a los 14 días.
- **Esfuerzo:** mediano. **Riesgo:** entradas de la URL no confiables; se valida cada id contra la lista conocida y no se muestra texto de la URL.
- **Plan técnico:** 1. Codificar ids. 2. Ruta que valida y muestra. 3. Botón y mensaje con UTM. 4. Seguridad, tests, check, celular y modo oscuro.
- **Estado:** Hecho por otra vía (revisado 11/12/2026): Guardadas ya tiene "Mandar por WhatsApp" con la lista (`SavedPage.tsx`).

## 2026-12-04 (viernes, arranca el finde largo del 4 al 8)

Foto del día: 84 visitas en diciembre (28 por día; 1 de Google), 111 actividades en los próximos 3 días (21 gratis),
calor de 28 a 32 °C sin lluvia hasta el domingo, TikTok 344 vistas promedio contra 66 en Instagram, y las fichas de la
agenda ya aparecen en Google entre la posición 5 y la 11.

### #1 · Guardar actividades y lugares: "Mi finde"
- **Frente:** UX y retención
- **Qué es:** un botón "Guardar" en cada actividad de la agenda y en cada lugar (hoy solo existe en los 47 planes).
  Guardadas pasa a ser "Mi finde": lo de la agenda ordenado por fecha, con lo que termina pronto arriba, más los lugares
  y los planes. Lo vencido se archiva solo. Todo queda en el celular, sin cuenta.
- **Por qué mueve la aguja:** la gente entra por la agenda y los lugares (son las páginas que Google ya muestra y las
  más visitadas después de la portada), pero ahí no puede guardar nada: no hay ancla para volver. Con 111 actividades
  en 3 días, armar el finde sin poder anotar es difícil.
- **Qué archivos toca:** `src/storage/guestStorage.ts` (tipo de ítem: plan, actividad o lugar, compatible con lo ya
  guardado), `src/components/SaveToggle.tsx`, `src/components/EventActions.tsx`, `src/components/PlaceCard.tsx`,
  `src/pages/PlaceDetailPages.tsx`, `src/pages/SavedPage.tsx`, `src/components/Layout.tsx` (el contador ya existe),
  `docs/ANALYTICS_EVENTOS.md` (evento `save` con tipo) y sus tests.
- **Impacto esperado:** sube el evento `save` (hoy casi 0) y las sesiones de usuarios que vuelven. Exploración: no
  tenemos todavía un dato propio de cuánto vuelve quien guarda; se mide a los 7 días con GA4 (guardan contra no guardan).
- **Esfuerzo:** mediano (una sesión). **Riesgo:** romper lo ya guardado en el celular de alguien; se evita con
  migración probada (los datos viejos se leen igual).
- **Plan técnico:**
  1. Ampliar el formato guardado con `kind` (plan, actividad o lugar) y migración de lo viejo, con tests.
  2. `SaveToggle` genérico; botón en tarjetas y fichas de agenda y lugares (24 px mínimo, accesible).
  3. "Mi finde" en Guardadas: secciones por tipo, agenda por fecha, vencidas archivadas.
  4. Evento `save` con tipo en GA4 (sin datos personales).
  5. `npm run check`, revisión en celular y modo oscuro, publicar y verificar.
- **Estado:** Hecho (04/12/2026, commit 92670d4). Se mide el 11/12: eventos `save_plan` con content_type event o place y sesiones de usuarios que vuelven (GA4).

### #2 · Páginas por fecha especial, automáticas: "Qué hacer el feriado del 8 de diciembre"
- **Frente:** SEO/GEO
- **Qué es:** una página por cada fecha especial (feriados nacionales, Navidad, Año Nuevo, Reyes, Carnaval, Semana
  Santa), que se arma sola desde la agenda verificada: qué hay ese día, qué es gratis, qué abre, y un FAQ con respuesta
  directa arriba ("¿Qué hacer el 8 de diciembre en Buenos Aires?"). Aparece en la portada y en la agenda los días
  anteriores, y cada año se actualiza sola con la fecha nueva.
- **Por qué mueve la aguja:** las búsquedas con fecha son las de más demanda de la semana (el analista lo marcó como
  prioridad 1) y las fichas de agenda ya salen en Google entre la posición 5 y la 11: Google confía en nuestras páginas
  con fecha. La competencia (Time Out, Quehacemos) gana con listados por fecha. Para las IA, una respuesta directa con
  fecha y fuente es lo más citable. El 8 de diciembre es en 4 días y Navidad en 3 semanas.
- **Qué archivos toca:** `src/events/fechas.ts` (nuevo: tabla de fechas especiales de 2026 y 2027 con fuente oficial de
  feriados), las landings de agenda (`src/pages/AgendaPage.tsx` y donde se definen los `Landing`), `src/seo/meta.ts`
  (título, descripción, FAQ y lista de eventos en JSON-LD), sitemap, enlaces desde portada y guías de temporada, tests.
- **Impacto esperado:** primeras visitas de Google con intención de fecha (hoy recibimos 1 por mes). Exploración en
  cuanto al número: depende de que Google la indexe a tiempo (IndexNow y sitemap ayudan); lo seguro es que queda una
  base que se repite en cada feriado del año. Se mide con impresiones y clics en Search Console.
- **Esfuerzo:** mediano. **Riesgo:** página flaca si un día hay poca agenda; se evita con mínimo de 8 actividades o la
  página no se publica (y se suma lo que abre siempre: parques, museos, ferias).
- **Plan técnico:**
  1. Tabla de fechas con fuente oficial (argentina.gob.ar) y test de que no haya fechas inventadas.
  2. Landing por fecha con ventana de días, filtro de agenda y mínimo de contenido.
  3. Título, descripción, H1, FAQ (`geo-aeo-architect`) y JSON-LD `ItemList` de `Event`.
  4. Enlaces internos y sitemap; aviso a buscadores.
  5. `npm run check`, celular, modo oscuro, publicar y verificar en producción.
- **Estado:** Hecho (04/12/2026, commit bda2ad9). 8 fechas (8/12 a 2/4); la del 8 de diciembre ya indexable con 40 actividades. Se mide el 11/12: impresiones y clics de `/agenda/feriado-8-de-diciembre` y `/agenda/navidad` en Search Console.

### #3 · "El finde en 30 segundos" + vista previa propia para mandar por WhatsApp
- **Frente:** Marketing y viralidad
- **Qué es:** (a) una serie fija en redes, cada jueves a las 17:30: los 3 planes gratis del finde en un video corto que
  lleva a `/agenda/este-finde`, armada sola desde el brief del sitio; (b) la página `/agenda/este-finde` estrena una
  imagen de vista previa que se regenera en cada publicación con esos 3 planes y la fecha, así cuando alguien la manda
  por WhatsApp el grupo ve los planes antes de tocar.
- **Por qué mueve la aguja:** TikTok rinde 5 veces más que Instagram (344 contra 66 vistas promedio) y las series fijas
  crean costumbre de volver. `/agenda/este-finde` ya es una de las páginas de entrada, pero hoy se comparte con la imagen
  genérica del sitio. WhatsApp es el canal donde más se comparte en Argentina y casi no lo medimos (1 evento `share`).
- **Qué archivos toca:** `scripts/og-finde.mjs` (nuevo: imagen 1200×630 con la placa de marca y el texto en trazos,
  como `og-image`), `scripts/prerender.mjs` (la genera en cada build), `src/seo/meta.ts` (imagen de la página),
  `scripts/social/brief-web.mjs` (sección "finde"), `.claude/agents/social-media-manager.md` y `docs/REDES_PLAYBOOK.md`
  §4 y §5 (la serie del jueves), tests.
- **Impacto esperado:** más visitas desde redes a `/agenda/este-finde` (UTM `finde`) y más clics desde WhatsApp. Pista:
  la serie se evalúa en 3 jueves con `postmortem.md`; si no supera el promedio de su red, se cambia.
- **Esfuerzo:** chico a mediano. **Riesgo:** la imagen muestra un plan que se cancela; se evita regenerándola en cada
  publicación (varias por día) y usando solo actividades verificadas.
- **Plan técnico:**
  1. Generador de la imagen con datos del build (sin fotos de terceros, texto en trazos), menos de 150 KB.
  2. Usarla en `og:image` de `/agenda/este-finde` y probar la vista previa.
  3. Sección "finde" en el brief y la serie del jueves en el playbook y el SMM.
  4. `npm run check`, revisión de la imagen a tamaño real, publicar y verificar.
- **Estado:** Hecho (04/12/2026, commit a83da12). Primera pieza de la serie: jueves 10/12 a las 17:30. Se mide a los 3 jueves (24/12): visitas a `/agenda/este-finde` con UTM `finde` y `share` desde esa página.
