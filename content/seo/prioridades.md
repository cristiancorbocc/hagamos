# Prioridades de SEO, GEO y AEO

> Desde 12/12/2026 los experimentos viven en `content/experimentos.json` (umbral, fecha de lectura y decisión escrita; reporte semanal en `content/experimentos.md`). Este archivo guarda solo la historia.

La arma el agente `analista-seo-geo` (todos los días) y la ejecuta la rutina diaria. Ordenada por visitas esperadas.

## Tareas fijas aprobadas por el dueño (20/12/2026, `docs/ESTRATEGIA_TRAFICO_Y_MONETIZACION.md`)

No piden permiso: cada ronda diaria toma al menos una de estas antes que lo demás.
1. **Podio:** cada semana, las 10 páginas con más impresiones en posición 5–15 (no terminadas): título con la
   pregunta exacta, respuesta en las 2 primeras líneas, tabla o lista, FAQ con schema, fecha visible y 3–5 links
   internos desde páginas fuertes. Medir a los 14 días.
2. **Calendario de fechas** 3–4 semanas antes (`content/feriados-ar.json`): Carnaval 8 y 9/02/2027, San Valentín,
   Día de la Mujer, Semana Santa, vacaciones de invierno; y temáticas de verano (calor, si llueve, ríos y playas
   cerca, cine y música al aire libre, rooftops). Nunca una página sin planes reales con fuente.
3. **`/agenda/este-finde`** como la página que pelea "qué hacer este fin de semana en Buenos Aires": título con
   fechas, resumen arriba, FAQ, links desde todo el sitio.
4. **Hubs tipo × barrio** armados de la agenda y los lugares ("stand-up en Palermo", "teatro gratis") solo si
   tienen ≥ 6 ítems vigentes.
5. **Inglés de cola larga** en la rutina de las 12:30: tango show, day trip to Tigre, Colonia ferry, best parrilla
   in Palermo, Buenos Aires in 3 days, rainy day, safe at night. Con afiliados marcados donde corresponda.
6. **GEO:** respuesta corta citable al principio de cada guía, con fuente y fecha; revisar una vez por mes qué
   citan las IAs (`content/seo/citas-ias.md`).
7. **Entretenimiento pago y noche** (dueño, 28/12/2026: «nos estamos yendo muy para el lado cultural»): de cada 2 páginas o
   guías nuevas, una es de esto: karting, láser, paintball, escape rooms, bares escondidos, coctelerías, boliches, asado y
   ferias de comida. Mismo control de siempre: demanda real, 6 lugares o más con fuente, y nada que repita
   `planes-distintos-en-buenos-aires` ni `bares-tematicos-y-ocultos-en-buenos-aires` (esas se mejoran, no se duplican).

## 2027-01-01: las IAs y las fechas que ya pasaron (M-0101, despacho del orquestador)

**Dato:** las IAs mandaron 503 sesiones en 7 días (+970 %), primer canal; 61 % cae en páginas de fecha (hoy 95, fin-de-ano 72, este-finde 57, navidad 24, gratis 13). Permanencia 58 s contra 94 s de Google. Las fiestas terminaron.
**Prioridad 1 hasta el 09/01:** que quien llega a una fecha vencida encuentre lo que sigue (Reyes 6/1, enero, este finde, gratis de la semana).
**Hecho:** fin-de-ano y navidad pasadas enlazan el mes en curso, gratis y hoy (además de las fechas que siguen y el finde); el primer párrafo dice cuántos planes de la semana son gratis; FAQ nueva "¿Qué hacer ahora en Buenos Aires?"; `llms.txt` lista las páginas de mes (antes no estaba enero-2027). dia-de-reyes y enero-2027 verificadas en producción: 200, index/follow y en el sitemap.
**Meta (la mide el orquestador; lectura 09/01):** IAs >= 400 sesiones del 02 al 08/01 y rebote de las IAs <= 30 % (hoy 29 %).

## 2027-01-01 (viernes): ronda diaria

**Meta:** diciembre cerró con 1.858 sesiones (base de enero) contra 2.000: 93 %, no llegó. La meta de enero es 2.230 (+20 %), unas 72 por día; ritmo de 7 días al 31/12: 1.138 sesiones en la semana (~163 por día), con Organic Search 820, IAs 543, directas 378 y redes 67 en 28 días. Search Console (02 a 30/12), clics / impr. / pos.: fin-de-ano 96 / 1.473 / 5,1; feriado-8-de-diciembre 70 / 1.253 / 8,5; este-finde 62 / 983 / 8,4 (se mide el 10/01); home 43 / 590 / 12,8; finde-2-y-3-de-enero 28 / 303 / 6,2 (CTR 9,2 %); piletas 25 / 1.040 / 8,8 (07/01); gratis 22 / 575 / 10,3 (13/01); enero-2027 16 / 290. **Bing:** `bing.json` generado hoy, al día; volumen mínimo.

**Auditoría técnica:** 0 errores y 1 aviso al arrancar: `/agenda/feriado-8-de-diciembre` huérfana (su mes, diciembre-2026, dejó de tener ruta y la fecha quedó a 340 días), justo la página con más clics después de fin-de-ano.

**GEO (WebSearch, 01/01):** para "qué hacer este fin de semana en Buenos Aires 2 y 3 de enero 2027" salen Meteored (guías de 2026), Time Out, Canal 26 y el buscador de Turismo BA; nadie tiene el finde 2027. chehagamos.com no aparece; nuestra `/agenda/finde-2-y-3-de-enero` ya rinde 9,2 % de CTR en pos. 6,2.

**Cerré hoy:** técnica: `MonthPage` enlaza las fechas del mes que acaba de cerrarse ("Fechas del mes pasado") desde el primer mes de la agenda: 0 huérfanas. Datos/GEO: el resumen de `/agenda/hoy` nombra tres planes puntuales del día ("Entre los primeros: …"), lo que hacen las páginas que citan las IAs para "qué hacer hoy" (medir 15/01: hoy 37 impr. pos. 13,7). `npm run check` en verde.

**Próximas 3:** (1) 03/01 y 04/01: `/agenda/ano-nuevo`, fin-de-ano y blog de Carnaval; 06/01 diciembre-2026 ya no existe: medir lo que hereda; 07/01 piletas y Reyes; (2) 13/01 `/agenda/gratis` (M-3012); (3) Carnaval 8 y 9/02, San Valentín y hubs de entretenimiento pago y noche (tarea fija 7) con ≥ 6 lugares con fuente.

**Bitácora:** diciembre: orgánico 820 + IAs 543 = 75 % de las sesiones; las IAs crecieron de 378 a 543 en tres días de lectura. Las páginas de fecha con día exacto siguen siendo lo que más cliquea (fin-de-ano 96 clics, finde-2-y-3 9,2 %). Un mes sin ruta deja huérfanas a las fechas que solo colgaban de él: hay que revisar el 01 de cada mes.

## 2026-12-31: alarma de indexación `/agenda/finde-6-y-7-de-febrero`

"Rastreada: actualmente sin indexar" (último rastreo 24/12). En producción: 200, canónica propia, index/follow, 96 planes y en el sitemap. `/agenda/finde-13-y-14-de-febrero`, con los mismos enlaces (febrero-2027 y 48 fichas cada una), está indexada: es decisión de Google sobre una página a 37 días, no un error técnico. Faltaba el enlace natural (es el finde de Carnaval): sumado desde `/agenda/carnaval` y `/agenda/findes-largos`. No se pidió indexación (necesita el OK del dueño). Volver a mirar el 07/01 en `indexacion.json`.

## 2026-12-31 (jueves): ronda diaria

**Meta:** 1.689 sesiones en diciembre al 30/12 (765 orgánicas de Google/Bing, 475 de asistentes de IA, 353 directas, 65 de redes, 31 sin asignar). Ritmo de 7 días: 148 por día (sube desde 133); proyección 1.837 contra 2.000; hoy es el último día: no llega, cierra cerca del 90 %. Las IAs son 28 % del mes. Search Console (01/12 a 29/12), clics / impr. / pos.: feriado-8-de-diciembre 70 / 1.251 / 8,5; fin-de-ano 65 / 987 / 5,1 (CTR 6,6 %; "que hacer el 31 de diciembre en buenos aires" 11 clics, 88 impr., pos. 2,6); este-finde 54 / 938 / 8,5 (se mide el 10/01); piletas 24 / 1.016 / 8,8 (07/01); gratis 20 / 534 / 10,4 (08/01); finde-2-y-3-de-enero 19 / 219 / 5,3 (CTR 8,7 %); enero-2027 16 / 290 / 6,2; diciembre-2026 15 / 743 / 2 % (06/01); ano-nuevo 12 / 188 / 9,5. **Bing:** `bing.json` generado hoy, al día; volumen mínimo. Búsquedas internas: muestra 8 de 400 personas, no se usa.

**Auditoría técnica:** 0 errores y 0 avisos (2.850 indexables, 2.807 en el sitemap): nada que cerrar.

**GEO (WebSearch, 31/12):** para "qué hacer el Día de Reyes 6 de enero 2027 en Buenos Aires" salen Canal 26, Buenos Aires Secreta, El Economista, iProfesional (buzones rojos) y Meteored; casi todo es de enero de 2026 y nadie tiene la guía 2027. chehagamos.com no aparece todavía. Nuestra `/agenda/dia-de-reyes` ya tiene 158 actividades, buzones rojos y la FAQ "¿es feriado?" (no lo es, confirmado). Ventaja: frescura y fuente por plan; se mide el 07/01.

**Cerré hoy:** técnica: nada (auditoría limpia). Datos: la descripción de las páginas de finde (`findeSummary`, `src/events/fechaSummary.ts`) suma cuántos planes son gratis cuando entra en 160 caracteres (p. ej. `/agenda/finde-2-y-3-de-enero`, pos. 5,3, CTR 8,7 %); se mide el 14/01. Ningún otro título se tocó: todos los de fechas están dentro de los 14 días.

**Próximas 3:** (1) 03/01 y 04/01: medir `/agenda/ano-nuevo`, fin-de-ano y el blog de Carnaval; 06/01 diciembre-2026; 07/01 piletas y Reyes; (2) 13/01 `/agenda/gratis` con "esta semana" (M-3012); (3) calendario: Carnaval 8 y 9/02, San Valentín y hubs de entretenimiento pago y noche (tarea fija 7) con ≥ 6 lugares con fuente. Enero: la meta pasa a +20 % sobre diciembre (ver `goal.target`).

**Bitácora:** el ritmo de 7 días subió de 133 a 148 y las IAs de 426 a 475 sesiones en el mes. `/agenda/fin-de-ano` llegó a 65 clics con pos. 5,1 y "que hacer el 31 de diciembre" pasó de 10 a 11 clics en pos. 2,6: la víspera concentra la demanda, y el fin de la fecha libera esa página hasta el año que viene. Las páginas de finde con el día exacto siguen rindiendo (8,7 % de CTR contra 2 % de las genéricas).

## 2026-12-30 (miércoles): control de calidad y mejora de /agenda/gratis

**Las 5 búsquedas con más impresiones** (30/11 a 28/12): «memphis bowling» 499 (pos. 10,6) → `/lugares/memphis-social-bowling`; «orno» 189 (8,5) → `/lugares/orno-pizzeria`; «eventos locales gratuitos esta semana» 128 (10,1, CTR 0,8 %) → `/agenda/gratis` (inferido); «bib gourmand buenos aires» 69 (6,6) → `/blog/bib-gourmand-buenos-aires`; «que hacer el 31 de diciembre en buenos aires» 63 (2,9, CTR 15,9 %) → `/agenda/fin-de-ano`. Las dos fichas se buscan por el nombre del lugar: no se tocan (SA-09).

**Preguntas tipo IA (WebSearch, 30/12).** Pendientes, por prioridad:

1. «planes gratis en Buenos Aires esta semana»: no nos citan; salen El Economista, Bairessecreta, actividadesbsas, Quevibra, eqradio y Vamos Eventos (todos con las fechas de la semana o "hoy" en la página). Hecho hoy: `/agenda/gratis` pasa a "Eventos gratis en Buenos Aires esta semana (30/12 al 5/01)"; experimento M-3012, lectura 13/01.
2. «qué hacer hoy en Buenos Aires»: no nos citan; salen Eventbrite, Quevibra (la que usa la respuesta: planes de hoy con hora y "Gratis"), actividadesbsas, festscanner, vamosplan, plansobrio, planazo y Vamos Eventos. Pendiente: que `/agenda/hoy` muestre en las primeras líneas 3 planes de hoy con hora y lugar (hoy `searchConsole`: "que hacer hoy en buenos aires" 29 impr., pos. 14).
3. «qué hacer el 31 de diciembre en Buenos Aires 2026»: nos citan (`/agenda/fin-de-ano`, 6º enlace). Delante: Página12, Time Out, El Destape, argentina4u y buenosairesconnect. Nada que hacer antes del 31.

## 2026-12-30 (miércoles): ronda diaria

**Meta:** 1.535 sesiones en diciembre al 29/12 (695 orgánicas de Google/Bing, 426 de asistentes de IA, 326 directas, 63 de redes, 25 sin asignar). Ritmo de 7 días: 133 por día (sube desde 122); proyección 1.801 contra la meta de 2.000; faltan unas 233 por día y quedan 2 días: no llega, cerca del 90 %. Las IAs ya son 28 % del mes. Search Console (30/11 a 28/12), clics / impr. / pos.: feriado-8-de-diciembre 70 / 1.250 / 8,5; fin-de-ano 53 / 801 / 5,1 (CTR 6,6 %; "que hacer el 31 de diciembre en buenos aires" 10 clics, pos. 2,9); este-finde 52 / 898 / 8,6 (se mide el 10/01); piletas 23 / 1.001 / 8,8 (07/01); gratis 20 / 521 / 10,4 (08/01); enero-2027 16 / 290 / 6,2; diciembre-2026 14 / 727 / 1,9 % (06/01); finde-2-y-3-de-enero 14 / 148 / 9,5 % (pos. 4,6). **Bing:** `bing.json` generado hoy, al día; volumen mínimo (18 clics, 502 impr. en 28 días).

**Auditoría técnica:** 0 errores y 2 avisos al arrancar (2.752 indexables, 2.709 en el sitemap): descripciones repetidas en las funciones de "Exploratorio Moderno" y "Las tres ecologías" (Museo Moderno), cuyo título largo hacía caer la descripción a la versión sin fecha. Quedó en 0.

**GEO (WebSearch, 30/12):** para "qué hacer el 1 de enero 2027 en Buenos Aires" salen guías de enero de 2026 (Time Out, Meteored, Canal 26) y Buenos Aires Herald (transporte con horario de feriado); nadie tiene una guía propia del 1/01/2027, y chehagamos.com no aparece todavía. Nuestra `/agenda/ano-nuevo` ya titula con "1 de enero de 2027" y trae 62 planes con fuente: la ventaja es la frescura; se mide el 03/01 con la demanda del día.

**Cerré hoy:** técnica: `descripcionFicha` (`src/seo/meta.ts`) ahora suma "Función del dd/mm" también cuando el título es largo (clip a 160 menos la fecha); 0 descripciones repetidas. Datos: medición de los títulos de fechas (todos dentro de sus 14 días, ninguno se toca) y GEO del 1 de enero; sin cambios de títulos porque lo que se podía medir ya sube solo.

**Próximas 3:** (1) 03/01 y 04/01: medir `/agenda/ano-nuevo`, fin-de-ano y el blog de Carnaval; 06/01 diciembre-2026 (1,9 %); 07/01 piletas; (2) 13/01 `/agenda/gratis` con "esta semana" (M-3012, hecho el 30/12); (3) fechas: Reyes (5/01, ya con planes), Carnaval 8 y 9/02 y San Valentín con fuente.

**Bitácora:** el ritmo de 7 días pasó de 122 a 133 y las IAs de 378 a 426 sesiones en el mes. `/agenda/fin-de-ano` sumó 13 clics en un día (40 a 53) con pos. 5,1: la víspera concentra la demanda. Un título largo de actividad con funciones repetidas era la causa de las descripciones duplicadas: ahora se desambigua con la fecha.

## 2026-12-29 (martes): ronda diaria

**Meta:** 1.409 sesiones en diciembre al 28/12 (646 orgánicas de Google/Bing, 378 de asistentes de IA, 302 directas, 60 de redes, 23 sin asignar). Ritmo de 7 días: 122 por día (sube desde 110); proyección 1.775 contra la meta de 2.000; faltan unas 197 por día y quedan 3 días: no llega, cerca del 89 %. Las IAs ya son 27 % del mes (378). Search Console (hasta el 27/12), clics / impr. / pos.: feriado-8-de-diciembre 70 / 1.249 / 8,5; `/agenda/este-finde` 52 / 897 / 8,6 (se mide el 10/01); fin-de-ano 40 / 599 / 5,0 (CTR 6,7 %); piletas 23 / 986 / 8,8 (07/01); gratis 20 / 510 / 10,3 (08/01); enero-2027 14 / 249 / 6,0; diciembre-2026 13 / 641 / 2,0 % (06/01); `/agenda/finde-2-y-3-de-enero` 12 / 92 / 13 % (pos. 4,8). **Bing:** `bing.json` generado hoy (29/12), al día; volumen mínimo.

**Auditoría técnica:** 0 errores y 0 avisos (2.686 indexables, 2.645 en el sitemap); nada que cerrar.

**GEO (WebSearch, 29/12):** para "qué hacer en Carnaval 2027 en Buenos Aires feriado 8 y 9 de febrero" salen La Gaceta, La Nación, carnavalargentina.com.ar, guiadefiestas.com.ar y buenosairesnoduerme.com.ar; todas titulan con **"8 y 9 de febrero"** y ninguna trae el programa porteño 2027 (todavía no está publicado). chehagamos.com no aparece. Nuestra `/agenda/carnaval` decía solo "lunes 8 de febrero" en el título.

**Cerré hoy:** técnica: nada (auditoría limpia). Datos (SA-15): título de `/agenda/carnaval` con los dos feriados: "Qué hacer en Carnaval 2027 en Buenos Aires: feriados 8 y 9 de febrero" (`tituloDosDias` en `src/events/fechas.ts`, con test; el martes vuelve al título de siempre). Se mide el 12/01 (hoy 1 impr.: línea base casi vacía; el blog de Carnaval tiene 114 impr., pos. 5,8, CTR 1,8 %, creado el 21/12, se mide el 04/01). No se tocó ningún otro título: todos los de fechas están dentro de los 14 días.

**Próximas 3:** (1) 03/01 y 04/01: medir `/agenda/ano-nuevo`, fin-de-ano y el blog de Carnaval; 06/01 diciembre-2026 (2 %); 07/01 piletas; (2) 08/01 `/agenda/gratis` con "esta semana" en el título; (3) calendario de fechas: Reyes (5/01, ya con 124 planes y 32 impr. en pos. 3,7), San Valentín y un hub de entretenimiento pago y noche (tarea fija 7) con demanda verificada.

**Bitácora:** `/agenda/fin-de-ano` pasó de 26 a 40 clics en un día con pos. 5,0 (la víspera concentra la búsqueda) y el ritmo de 7 días ya es 122 contra 88 de hace dos días. Las páginas de fecha con el día exacto rinden mejor: `/agenda/finde-2-y-3-de-enero` 13 % de CTR contra 2 % de las genéricas (diciembre-2026 y piletas). Las de CTR más bajo (open-park-land, memphis, margal) son fichas que se buscan por su nombre: no se tocan.

## 2026-12-28 (lunes): ronda diaria

**Meta:** 1.290 sesiones en diciembre al 27/12 (596 orgánicas de Google/Bing, 315 de asistentes de IA, 290 directas, 58 de redes, 31 sin asignar). Ritmo de 7 días: 110 por día (sube desde 88; 177 a 201 diarias del 25 al 27/12); proyección 1.730 contra la meta de 2.000; faltan unas 178 por día. No está en camino, pero se acerca. Search Console (28/11 a 26/12), clics / impr. / pos.: feriado-8-de-diciembre 70 / 1.247 / 8,4; `/agenda/este-finde` 50 / 816 / 8,7 (se mide el 10/01); fin-de-ano 26 / 429 / 5,2; piletas 23 / 972 / 8,8 (se mide el 07/01); gratis 18 / 445 / 10,5 (se mide el 08/01); navidad 13 / 336 / 8,3; enero-2027 12 / 224 / 5,9; `/agenda/finde-2-y-3-de-enero` 8 / 61 / 13 % (pos. 5,3). **Bing:** `bing.json` generado hoy (28/12), al día; volumen mínimo.

**Hallazgo:** las búsquedas "qué hacer hoy" (decenas de variantes, 1 a 23 impr. cada una) rankean en pos. 14 a 70 y casi todas con la home, no con `/agenda/hoy`, que figura en el sitemap pero no tiene impresiones propias. Tenía solo 58 links entrantes contra 267 de `/agenda/este-finde`.

**GEO (WebSearch, 28/12):** para "qué hacer hoy en Buenos Aires 28 de diciembre 2026" salen Time Out, quevibra.com.ar, vamosplan.com, Vidriera Buenos Aires, eqradio y Meteored (nota de 2025). chehagamos.com no aparece. Esas páginas listan planes del día sin tabla por hora; la ventaja de `/agenda/hoy` es la fecha del día, las funciones por hora y la fuente de cada plan.

**Cerré hoy:** técnica: auditoría con 0 errores y 0 avisos (2.474 indexables, 2.430 en el sitemap); nada que cerrar. Datos (SA-14): `FechasQueVienen` suma el botón "Qué hacer hoy" junto a "Qué hacer este finde" en cada página de fecha (feriados, Navidad, Año Nuevo, Reyes, meses), para darle a `/agenda/hoy` los links internos que le faltaban. Se mide el 11/01 contra 0 impresiones propias y las búsquedas "que hacer hoy en buenos aires" (pos. 14,5 con la home). No se tocó ningún título ni descripción: todos están dentro de los 14 días de medición.

**Próximas 3:** (1) 03/01 y 04/01: medir `/agenda/ano-nuevo` y fin-de-ano; 06/01 `/agenda/diciembre-2026` (2 %); 07/01 piletas; (2) `/agenda/gratis` con "esta semana" en el título cuando pasen los 14 días (08/01); (3) calendario de fechas: Reyes (5/01), Carnaval 8 y 9/02/2027 y San Valentín con planes reales y fuente.

**Bitácora:** el ritmo de 7 días subió de 88 a 110 sesiones por día y las IAs pasaron de 219 a 315 sesiones en el mes (24 %): ya son el segundo canal. `/agenda/finde-2-y-3-de-enero` ya trae 8 clics con 61 impresiones (13 %, pos. 5,3): las páginas de finde con fecha rinden mejor que las genéricas.

## 2026-12-27 (domingo): ronda diaria

**Meta:** 1.109 sesiones en diciembre al 26/12 (537 orgánicas de Google/Bing, 268 directas, 219 de asistentes de IA, 57 de redes, 28 sin asignar). Ritmo de 7 días: 88 por día (sube desde 68); proyección 1.549 contra la meta de 2.000; faltan unas 179 por día. No está en camino, pero el ritmo sigue mejorando. Search Console (27/11 a 25/12), clics / impr. / pos.: `/agenda/feriado-8-de-diciembre` 70 / 1.247 / 8,4; `/agenda/este-finde` 31 / 539 / 8,6 (se mide el 10/01); piletas (blog) 23 / 898 / 8,8 (título cambiado el 24/12, se mide el 07/01); `/agenda/fin-de-ano` 19 / 304 / 5,5; `/agenda/navidad` 13 / 332 / 8,3 (de 11 / 261 el 24/12); `/agenda/gratis` 12 / 350 / 10,3 (se mide el 08/01); `/agenda/enero-2027` 11 / 193 / 5,8; `/agenda/diciembre-2026` 8 / 443 / 1,8 % (se mide el 06/01); `/agenda/nochebuena` 8 / 178 / 5,9.

**Bing:** `bing.json` generado hoy (27/12): volumen mínimo (1 a 2 impresiones por búsqueda; la mejor, "mercado navideño del cgba en parque patricios", pos. 2); sin señal para decidir.

**GEO (WebSearch, 27/12):** para "qué hacer en Buenos Aires 1 de enero 2027" y "qué hacer en Buenos Aires en enero 2027" salen Time Out, Forbes Argentina, Meteored, C5N y la agenda de turismo.buenosaires.gob.ar, casi todos de 2025 y 2026, y sin programa oficial para el 1/01/2027. chehagamos.com no aparece. La ventaja sigue siendo la fecha 2027 con fuente: `/agenda/enero-2027` (549 planes, 29 gratis) y `/agenda/ano-nuevo`.

**Cerré hoy:** técnica: auditoría con 0 errores y 0 avisos (2.318 indexables, 2.274 en el sitemap; 0 huérfanas, cortas, repetidas, sin alt ni cortadas); nada que cerrar. Datos: medición de `/agenda/navidad` (13 clics, 332 impr., ya con título "qué se hizo y qué viene": sube sola) y revisión de `/agenda/tba-qw6co2` (final de polo, 1.573 impr., CTR 0,1 %: la página ya dice "Ya terminó" con la hora y lleva a lo que sigue; es una consulta puntual que se agotó, no se toca). **No se cambió ningún título ni descripción:** `/agenda/gratis` (descripción 25/12), piletas (24/12), diciembre (23/12) y fin-de-ano (26/12) están dentro de los 14 días de medición; cambiarlas ahora mezclaría las lecturas.

**Próximas 3:** (1) 03/01 y 04/01: medir `/agenda/ano-nuevo` y fin-de-ano; (2) 06/01 `/agenda/diciembre-2026` (1,8 %) y 07/01 piletas; probar en `/agenda/gratis` un título con "esta semana" (la búsqueda "eventos locales gratuitos esta semana" tiene 49 impr. en pos. 11,1) cuando pasen los 14 días; (3) calendario de fechas: Reyes (5/01), Carnaval 8 y 9/02/2027 y San Valentín con planes reales y fuente.

## 2026-12-26 (sábado): medición `google-fechas-1`

**Lectura:** no llega al umbral de `S-0912-paginas-fechas` (74 sesiones de Google por página), pero las páginas de fechas crecen. GA4 hasta el 25/12, todos los canales: `/agenda/navidad` 62 sesiones de entrada (47 el 25/12), `/agenda/fin-de-ano` 27, `/agenda/nochebuena` 22, `/agenda/ano-nuevo` 6, Reyes 0. Search Console hasta el 24/12 (clics / impr. / pos.): navidad 11 / 261 / 8,4; fin-de-ano 16 / 189 / 5,6; nochebuena 8 / 169 / 5,8; ano-nuevo 4 / 68 / 12,3. Las cuatro suman 39 clics contra 15 del 19/12 (`M-2112` pide 40 al 04/01).

**Decisión:** no se tocan títulos ni descripciones. `/agenda/ano-nuevo` es la única en posición 8 a 15 con poca tracción, pero su CTR (5,9 %) no es bajo y título y descripción cambiaron el 21/12 (menos de 14 días; se mide el 03/01 y 04/01). Reyes (`/agenda/dia-de-reyes`) no tiene impresiones para decidir: se mira en la lectura del 02/01.

## 2026-12-26 (sábado): ronda diaria

**Meta:** 934 sesiones en diciembre al 25/12 (470 orgánicas de Google/Bing, 241 directas, 127 de asistentes de IA, 52 de redes, 44 sin asignar). Ritmo de 7 días: 68 por día (sube desde 44); proyección 1.342 contra la meta de 2.000; faltan unas 178 por día. No está en camino, pero el ritmo mejora. Las IAs ya traen 127 sesiones (13,6 %). Search Console (26/11 a 24/12): `/agenda/feriado-8-de-diciembre` 70 clics; piletas 23 clics (818 impr., 2,8 %, pos. 8,6); `/agenda/este-finde` 16 clics (403 impr., pos. 8,6; se mide el 10/01); `/agenda/fin-de-ano` 16 clics (189 impr., 8,5 %, pos. 5,6); `/agenda/enero-2027` 11 clics (pos. 5,7); `/agenda/navidad` 11 clics (261 impr., pos. 8,4); `/agenda/nochebuena` 8 clics (pos. 5,8). Búsquedas con clic: "que hacer el 31 de diciembre en buenos aires" (21 impr., 4 clics, pos. 5,3) y "planes para el 31 de diciembre" (7 impr., 2 clics, pos. 7). Bing: `bing.json` generado hoy (26/12), al día. Búsquedas internas: muestra 5 de 400 personas, no se usa.

**GEO:** no corrí WebSearch nuevo hoy: las citas de las IAs para el 24/12 y el finde 26-27 ya están anotadas el 21, 22 y 25/12 (chehagamos.com no aparece en guías de otros; la ventaja es la fecha 2026 con fuente). Se mide `/agenda/navidad` y `/agenda/nochebuena` el 27/12.

**Cerré hoy:** técnica: auditoría con 0 errores y 0 avisos (2.400 indexables, 0 huérfanas, 0 cortas, 0 repetidas, 0 cortadas); nada que cerrar. Datos (SA-13): la descripción de `/agenda/fin-de-ano` (189 impr., pos. 5,6) ahora abre con la búsqueda exacta "Planes para el 31 de diciembre (Año Nuevo 2027) en Buenos Aires", suma cuántos son gratis cuando hay (hoy ninguno) y baja a una versión corta si pasa de 160 (`fechaSummary.ts`, test de `finDeAno` en verde). Se mide desde el 09/01 contra 189 impr., 16 clics (8,5 %), pos. 5,6.

**Próximas 3:** (1) medir `/agenda/navidad` y `/agenda/nochebuena` el 27/12 y `/agenda/gratis` el 08/01; (2) calendario de fechas: Reyes Magos (5/01), Carnaval 8 y 9/02/2027 y San Valentín con planes reales y fuente; (3) podio: piletas (818 impr., 2,8 %) cuando la Ciudad anuncie la temporada y `/agenda/diciembre-2026` (396 impr., 1,8 %) el 07/01 con la versión de enero.

**Bitácora:** el ritmo de 7 días pasó de 44 a 68 sesiones por día entre el 25 y el 26/12; las IAs subieron de 46 a 127 sesiones en el mes (13,6 %) y ya son el tercer canal. Con 6 días por delante, 1.342 proyectadas: la meta de 2.000 no se alcanza; el piso de enero sale de la cifra real de diciembre.

## 2026-12-25 (viernes): ronda diaria

**Meta:** 735 sesiones en diciembre al 24/12 (420 orgánicas de Google/Bing, 199 directas, 49 de redes, 46 de asistentes de IA, 21 sin asignar). Ritmo de 7 días: 44 por día (sube desde 38); proyección 1.043 contra la meta de 2.000; faltan unas 181 por día. No está en camino. Las IAs ya mandan 46 sesiones (6 %). Search Console (25/11 a 23/12): `/agenda/feriado-8-de-diciembre` 70 clics, piletas 20 clics (780 impr., pos. 8,7), `/agenda/este-finde` 10 clics (337 impr., pos. 9,1; se mide el 10/01), `/agenda/gratis` 10 clics (287 impr., pos. 9,7), `/agenda/navidad` 9 clics (212 impr., pos. 9,1; se mide el 27/12), `/agenda/enero-2027` 10 clics (pos. 5,8). Bing (`bing.json`, generado hoy): al día.

**GEO (WebSearch, 25/12):** para "qué hacer en Buenos Aires este fin de semana 26 y 27 de diciembre 2026" salen Forbes Argentina (agenda de diciembre), Meteored (nota del 26 al 28/12, de 2025), Time Out, la guía oficial de la Ciudad y revista LINDA; el propio buscador no encontró una agenda con fecha 2026 para ese finde. chehagamos.com no aparece. Ventaja: `/agenda/este-finde` con las fechas 26 y 27/12 y fuente.

**Cerré hoy:** técnica: auditoría con 0 errores y 0 avisos (2.323 indexables; nada que cerrar). Datos (SA-12): `/agenda/gratis` (287 impr., pos. 9,7, 10 clics) tenía una descripción que arrancaba con la fecha ("Al viernes 25 de diciembre de 2026 hay…"); ahora abre con "Hay N actividades gratis en la Ciudad de Buenos Aires para los próximos 90 días" y deja la fecha entre paréntesis (`landingSummary.ts`). Se mide desde el 08/01 (14 días) contra 287 impr., 10 clics, pos. 9,7. La guía del finde largo de diciembre ya estaba retirada con 301 (`canibalizacion.md`); piletas se actualizó ayer.

**Próximas 3:** (1) curador: cargar en `/agenda/navidad` y `/agenda/fin-de-ano` lo que la Ciudad confirme (mide el 27/12 y 02/01); (2) calendario de fechas: Reyes Magos (5/01), Carnaval 8 y 9/02/2027 y San Valentín con planes reales y fuente; (3) podio: piletas (780 impr., 2,6 % CTR) cuando la Ciudad anuncie la temporada, y `/agenda/diciembre-2026` el 07/01.

**Bitácora:** el ritmo de 7 días pasó de 38 a 44 sesiones por día entre el 24 y el 25/12; las IAs subieron de 24 a 46 sesiones en un día (3,6 % a 6 % del mes). Google sigue en 57 % de diciembre. Con 7 días por delante, 1.043 proyectadas: la meta de 2.000 no se alcanza; el piso de enero sale de la cifra real de diciembre.

## 2026-12-24 (jueves): ronda diaria

**Meta:** 661 sesiones en diciembre al 23/12 (386 orgánicas de Google/Bing, 189 directas, 48 de redes, 24 de asistentes de IA, 14 sin asignar). Ritmo de 7 días: 38 por día (sube desde 28); proyección 965 contra la meta de 2.000; faltan unas 168 por día. No está en camino. Search Console (24/11 a 22/12): las páginas con más clics son `/agenda/feriado-8-de-diciembre` (70 clics, 1.245 impr., ya terminada), el blog de piletas (19 clics, 755 impr., pos. 8,7), `/agenda/fin-de-ano` (12 clics, pos. 6,1) y `/agenda/enero-2027` (9 clics, pos. 5,5). Bing (`bing.json`, generado hoy 24/12; datos hasta el 21/12): 239 impr. y 8 clics en 28 días, subiendo desde el 14/12; muestra chica, sin señal para decidir.

**GEO (WebSearch, 24/12):** para "qué hacer en Año Nuevo 31 de diciembre 2026 Buenos Aires gratis" salen iProfesional, Time Out, Forbes Argentina, Meteored, Vinetur (2025) y la agenda oficial de la Ciudad (Obelisco el 31/12); para "fin de semana largo 25 al 27 de diciembre 2026" salen Perfil, Meteored (nota del 26 al 28/12, probablemente de 2025), Tiempo Argentino y Time Out. chehagamos.com no aparece en ninguna. Casi todo lo que se cita mezcla años 2025/2026: la ventaja es la frescura con fecha de 2026 y fuente oficial de `/agenda/fin-de-ano` y `/agenda/este-finde` (26 y 27 de diciembre).

**Cerré hoy:** técnica: auditoría con 0 errores y 0 avisos (2.257 indexables, 0 huérfanas, 0 cortas, 0 repetidas); nada que cerrar. Además `npm run check` frenaba por la palabra "contributors" (texto de crédito de OpenStreetMap en `/redes/p/textos`) y la sumé a `.cspell/palabras.txt`. Datos: SA-11, la descripción de las páginas de mes (`/agenda/diciembre-2026`, 374 impr., 7 clics, pos. 8,5; `/agenda/enero-2027`, 116 impr., pos. 5,5) ahora abre con el número de planes y los gratis, sin repetir el texto de la página; se mide desde el 07/01 (14 días).

**Próximas 3:** (1) curador: cargar en `/agenda/navidad` y `/agenda/fin-de-ano` lo que la Ciudad confirme para el 24, 25 y 31/12 (mide el 27/12 y el 02/01); (2) calendario de fechas: Carnaval 8 y 9/02/2027, San Valentín y Reyes Magos (5/01) con planes reales y fuente; (3) podio semanal: blog de piletas (755 impr., 2,5 % de CTR, pos. 8,7) con respuesta en las 2 primeras líneas y FAQ.

**Bitácora:** el ritmo de 7 días subió de 28 a 38 sesiones por día entre el 21 y el 24/12, con Navidad en el medio; Google sigue siendo el 58 % de diciembre. Las IAs ya mandan 24 sesiones (3,6 %). Las fichas que se buscan por su nombre siguen sin clics (no se tocan, SA-09).

## 2026-12-23 (miércoles 11:30): control del orquestador (SEO, GEO y AEO)

**Cambié:** la ficha de la final de polo (`/agenda/tba-qw6co2`, 1.573 impr., 2 clics; "a que hora es la final de polo" 63 + 37 impr., 0 clics) ahora contesta la pregunta en título, descripción y aviso: sábado 12/12, anunciada a las 16:30 (Turismo BA). Se mide el 06/01. `/lugares/al-fondo-bar` y `/lugares/albamonte` **no se tocaron** (SA-09 y llevan menos de 14 días con título nuevo).

**Experimentos leídos (Search Console 23/11 a 21/12; la ventana incluye días previos a los cambios):**
- `clics-fichas-titulos` (medición del parte): **no funcionó.** Al Fondo Bar 0 clics en 343 impr. (pos. 8,5), Lacadé 0 en 247 (pos. 8,3), streamers 0 en 412 (pos. 9,4), Albamonte 0 en 251 (pos. 10,5), Hormiga Negra Almagro 0 en 303 (pos. 12,5); Café Plaza Caballito 1 en 55 (pos. 9,3). Decisión: no se hacen más títulos para fichas que se buscan por su nombre.
- `M-1111-cero-clics`: perdió (0 clics en sus 3 páginas, meta 3).

**AEO (WebSearch, 23/12): chehagamos.com no aparece en las 3.**
| Consulta | Citan | Acción concreta (una) |
|---|---|---|
| qué hacer hoy en Buenos Aires | Time Out (12 planes atemporales), turismo.buenosaires.gob.ar (semana, actualizada el 20/11) | En `/agenda/hoy`, debajo de la respuesta, H2 "¿Qué hacer gratis hoy en Buenos Aires?" con lista de 5 planes del día (nombre, barrio, fuente); medir el 06/01 |
| qué hacer en Navidad 2026 en Buenos Aires | Forbes Argentina, Time Out (Parque de la Navidad), Ciudad ("Navidad en la Ciudad", revista LINDA), iProfesional, Meteored, Fever | Curador hoy o mañana: cargar en `/agenda/navidad` lo que la Ciudad confirme para el 24 y 25 (LINDA 759, "Navidad en la Ciudad"), que hoy trae 1 solo plan gratis; medir el 27/12 |
| qué hacer el 31 de diciembre en Buenos Aires | iProfesional, Time Out, Forbes Argentina, Vinetur (2025), Ciudad (agenda de diciembre) | En `/agenda/fin-de-ano`, H2 "¿Dónde pasar Año Nuevo sin cena?" con lo gratis o de calle que tenga fuente oficial de 2026 (curador); medir el 02/01 |

## 2026-12-23 (miércoles): ronda diaria

**Meta:** 608 sesiones en diciembre al 22/12 (356 de Google, 185 directas, 45 de redes, 10 de IA, 12 sin asignar). Ritmo de 7 días: 34 por día; proyección 914 contra la meta de 2.000; faltan unas 155 por día. No está en camino. Search Console (hasta ~20/12): `/agenda/feriado-8-de-diciembre` 1.243 impr., 70 clics; piletas 690 impr., 19 clics (pos. 8,7); `/agenda/diciembre-2026` 357 impr., 7 clics (CTR 2 %, pos. 8,3); `/agenda/enero-2027` 78 impr., 7 clics (pos. 5,2); `/agenda/este-finde` 267 impr., 6 clics (pos. 9,2, se mide el 10/01). **Bing:** no existe `content/analytics/bing.json` (el robot de Bing todavía no lo generó); sin datos de Bing hoy.

**GEO (WebSearch, 23/12):** para "qué hacer en Buenos Aires fin de semana largo 25 al 27 de diciembre 2026" salen Forbes Argentina, Meteored (con guías de 2025), Perfil (encendido del árbol en el Obelisco, fecha sin confirmar), Time Out y la guía oficial LINDA; chehagamos.com no aparece. Casi nada es de 2026: la ventaja sigue siendo `/agenda/este-finde` (26 y 27/12, 261 planes) y `/agenda/navidad` con fecha y fuente.

**Cerré hoy:** técnica: auditoría con 0 errores y 0 avisos (2.274 indexables; 0 huérfanas, cortas ni repetidas); nada que cerrar. Datos (SA-10): la página del mes en curso ahora lleva la fecha de cierre en el título, "Qué hacer en diciembre 2026 en Buenos Aires: 463 planes hasta el 31/12" (`monthPages` en `src/seo/meta.ts`; `lastDay` exportado desde `src/events/month.ts`); se mide el 06/01 contra 357 impr., 2 % CTR y pos. 8,3. En enero pasa solo a "planes hasta el 31/1" cuando sea el mes en curso.

**Próximas 3:** (1) medir `/agenda/este-finde` y `/agenda/navidad` el 27/12 y el 10/01; (2) Carnaval 8 y 9/02/2027 y San Valentín: páginas con fuente 3 a 4 semanas antes (curador); (3) probar variante de título en piletas (690 impr., CTR 2,8 %) cuando la Ciudad confirme la temporada.

## 2026-12-22 (martes): ronda diaria

**Meta:** sin datos nuevos de Analytics (último corte 20/12: 523 sesiones en diciembre, 304 de Google, 165 directas, 43 de redes, 1 de IA). Ritmo de 7 días: 28 por día; proyección 831 contra la meta de 2.000; faltan unas 135 por día. No está en camino. Search Console (hasta el 19/12) igual que ayer: `/agenda/feriado-8-de-diciembre` 1.243 impr., 70 clics; piletas 543 impr., 16 clics (pos. 8,4); `/agenda/este-finde` 263 impr., 6 clics (pos. 9,3, se mide el 10/01). Lo más visto sigue siendo eventos terminados (polo 1.569 impr., 2 clics).

**GEO (WebSearch, 22/12):** para "qué hacer en Buenos Aires Nochebuena 24 de diciembre 2026" salen Time Out (Parque de la Navidad, cenas), turismo.buenosaires.gob.ar, Forbes Argentina, Meteored y Ámbito; casi todo es de 2025 y chehagamos.com no aparece. Ninguna da una agenda del 24 a la noche con fecha de 2026: la ventaja sigue siendo `/agenda/nochebuena` y `/agenda/navidad` (se mide al 27/12). Dato que citan y conviene reflejar con fuente oficial: el Tranvía Histórico no circula el 24 y 25 (según su programación de 2025; falta confirmar 2026).

**Cerré hoy:** técnica: auditoría con 0 errores y 0 avisos (2.242 indexables, 0 huérfanas, 0 cortas, 0 repetidas, 0 cortadas); nada que cerrar. Datos: título nuevo en `quickWins.ts` para `casa-chillado-biaus` (110 impr., 2 clics, pos. 7,4), solo con datos de la ficha y sin precios; se mide desde el 05/01. `npm run check` en verde.

## 2026-12-21 (lunes): ronda diaria

**Meta:** 523 sesiones en diciembre al 20/12 (304 de Google, 165 directas, 43 de redes, 10 sin asignar, 1 de IA). Ritmo de 7 días: 28 por día; proyección 831 contra la meta de 2.000; faltan unas 135 por día. No está en camino. Search Console (hasta el 19/12) sin cambios de fondo: `/agenda/feriado-8-de-diciembre` 1.243 impr., 70 clics; piletas 543 impr., 16 clics (2,9 %, pos. 8,4); `/agenda/gratis` 265 impr., 10 clics; `/agenda/este-finde` 263 impr., 6 clics (pos. 9,3, se mide el 10/01). Eventos terminados (polo 1.569 impr., 2 clics) siguen siendo lo más visto sin clics.

**GEO (WebSearch, 21/12):** para "qué hacer en Buenos Aires Nochebuena 24 de diciembre 2026" salen Time Out, Forbes Argentina, Meteored, la guía oficial de la Ciudad, Perfil (restaurantes abiertos el 24 y 25) y Four Seasons; chehagamos.com no aparece. Casi todas las guías son de 2025 y ninguna ofrece agenda de la noche del 24: la ventaja sigue siendo `/agenda/navidad` y `/agenda/nochebuena` con fuente y fecha de 2026 (se mide al 27/12).

**Cerré hoy:** técnica: la última página corta (`/agenda/tba-qw6co2`, la final de polo, 139 palabras, 1.569 impr.) ahora suma en `FichaTerminada.tsx` un link al barrio de la actividad con su explicación, solo si existe la página del barrio; auditoría: 0 errores, 0 huérfanas, 0 cortas, 0 repetidas, 0 cortadas. Datos: títulos nuevos en `quickWins.ts` para `parque-indoamericano` (137 impr., 1 clic) y `avenida-melian-belgrano-r` (174 impr., 2 clics, pos. 7,7), solo con datos de la ficha y sin precios; se miden desde el 04/01. `npm run check` en verde.

## 2026-12-20 (domingo): ronda diaria

**Meta:** 498 sesiones en diciembre al 19/12 (289 orgánicas de Google, 155 directas, 42 de redes, 12 sin asignar). Ritmo de 7 días: 28 por día; proyección 834 contra la meta de 2.000; faltan unas 126 por día. No está en camino. Search Console (hasta el 18/12): las más vistas siguen siendo eventos terminados (polo 1.562 impr., 2 clics) y fichas de lugar en pos. 8 a 12 con 0 clics (Albamonte 251, Al Fondo Bar 198, Bien être café 97, Blest Palermo 69, Bis Bistró 34).

**GEO (WebSearch, 20/12):** para "qué hacer en Buenos Aires Navidad 24 y 25 de diciembre 2026" salen Turismo de Bolsillo, El Enviador, Buenos Aires 123, Meteored, Palermo Web y Prensa Libre; chehagamos.com no aparece. Ninguna fuente detalla Nochebuena ni el 25 mismo: la ventaja es `/agenda/navidad` con fuente y fecha de 2026. Lo que citan y hay que revisar con el curador (fuente oficial): Corrientes como paseo cultural, Mercados Navideños hasta el 30/12 y El Cascanueces en el Colón hasta el 29/12 (tareas 2 y 11).

**Cerré hoy:** técnica: auditoría con 0 errores y 0 avisos (1.974 indexables, 0 huérfanas, 0 cortas, 0 repetidas); nada que cerrar. Datos: títulos nuevos en `quickWins.ts` para `blest-palermo` (69 impr., pos. 12,3) y `bis-bistro` (34 impr., pos. 11,1), solo con datos de la ficha y sin precios; se miden desde el 03/01.

## 2026-12-19 (sábado): ronda diaria

**Meta:** 457 sesiones en diciembre al 18/12 (263 de Google, 147 directas, 40 de redes, 7 sin asignar). Ritmo de 7 días: 24 por día; proyección 769 contra la meta de 2.000; faltan unas 119 por día. No está en camino. Search Console (hasta el 17/12) sin cambios de fondo: las páginas con más impresiones siguen siendo eventos terminados (polo 1.553 impr., 2 clics) y fichas de lugar en pos. 8 a 12 con 0 clics (Albamonte 251, Al Fondo Bar 169, Bien être café 89, Bounce Park 69, Blest Palermo 45). Nueva: `/lugares/open-park-land` con 372 impr., 1 clic (pos. 11,6) y sin título propio.

**GEO (WebSearch, 19/12):** para "qué hacer en Buenos Aires Navidad y fin de semana largo 25 al 27 de diciembre 2026" salen Meteored, Forbes Argentina, Time Out, Perfil (último finde largo del año, encendido del árbol en el Obelisco) y la guía oficial de la Ciudad; chehagamos.com no aparece. Casi todo lo que sale es de 2025: la ventaja es nuestra `/agenda/navidad` y `/agenda/fin-de-ano` con fuente y fecha de 2026. Falta confirmar con fuente oficial el encendido del Obelisco (curador, tareas 2 y 11).

**Cerré hoy:** técnica: auditoría con 0 errores y 0 avisos (nada que cerrar; sin huérfanas, cortas ni repetidas). Datos: títulos nuevos en `quickWins.ts` para `open-park-land` (372 impr., pos. 11,6; el plan de calor sube desde el 21/12) y `los-bohemios` ("bodegon de atlanta" pos. 10,6), solo con datos de la ficha y sin precios; se miden desde el 02/01. `npm run check` en verde.

## 2026-12-18 (viernes): ronda diaria

**Meta:** 431 sesiones en diciembre al 17/12 (240 de Google, 145 directas, 37 de redes, 9 sin asignar). Ritmo de 7 días: 23 por día; proyección 753 contra la meta de 2.000; faltan unas 113 por día. No está en camino. Search Console (hasta el 16/12) sin cambios de fondo: `/agenda/fin-de-ano` 121 impr., 12 clics (pos. 6,1); `/agenda/gratis` 229 impr., 10 clics (pos. 8,6); `/agenda/este-finde` 238 impr., 6 clics (pos. 9,4, título con fechas desde el 17/12, se mide el 10/01). Fichas de lugar en pos. 8 a 11 con 0 clics (Albamonte, Al Fondo Bar, Bien être café): se miden el 18/12 y 28/12, sin números nuevos.

**GEO (WebSearch, 18/12):** para "qué hacer en Navidad 25 de diciembre 2026 Buenos Aires" salen Forbes Argentina, Time Out (Parque de la Navidad, cenas), turismo.buenosaires.gob.ar ("Navidad en la Ciudad") e iProfesional (eventos gratuitos); chehagamos.com no aparece. Nadie detalla qué hacer el 25 mismo: nuestra `/agenda/navidad` (20 planes con función confirmada) es la ventaja. Tareas 11 y 16 siguen con el curador.

**Cerré hoy:** técnica: auditoría con 0 errores y 0 avisos; la tarea 17 (páginas de eventos terminados, como la final de polo con 1.540 impr. y 2 clics) ahora ofrece el botón "Qué hacer este finde" junto a "Ver la agenda" en `FichaTerminada.tsx`, así la visita que llega por una búsqueda vieja pasa a la página que sí rankea. Datos: tarea 18 verificada en el build: `/agenda/navidad` ya recibe links de 22 páginas (portada, `/agenda`, Nochebuena, fin de año), queda por medir (≥ 50 impr. al 27/12). `npm run check` en verde.

**Tarea 19 (Hecha 19/12: la Ciudad sigue sin anunciar la temporada 2026-2027, la guía lo dice con fecha 19/12; sumado link a `/agenda/este-finde`; no se afirma "gratis", las piletas públicas cuestan) (Alta, orquestador 18/12, M-1812): guía de piletas para el arranque del verano.** `/blog/piletas-en-buenos-aires-para-pasar-el-dia` trae 394 impr. y 10 clics (CTR 2,5 %, pos. 8,2) y como landing 17 sesiones con 94 % de interacción: es la guía de temporada que más rinde y la demanda sube desde el 21/12. Hacer: (1) verificar en la fuente oficial la apertura de la temporada 2026-2027 de las piletas de la Ciudad (Parque Sarmiento, Parque Chacabuco, etc.) y de los clubes/parques de la guía, y poner las gratis primero; (2) título y descripción con «verano 2026-2027» y lo que se busca («piletas para pasar el día», «gratis», barrio), sin precios; (3) enlaces internos desde `/agenda/gratis`, `/agenda/este-finde` y la portada en días de calor. Meta: ≥ 20 clics a 28 días al 26/12.

## 2026-12-17 (jueves): segunda ronda diaria

**Meta:** 400 sesiones en diciembre al 16/12 (218 de Google, 141 directas, 33 de redes, 8 sin asignar). Ritmo de 7 días: 21 por día; proyección 715 contra la meta de 5.000; faltan unas 307 por día. No está en camino. Search Console sin clics nuevos: las más vistas siguen siendo eventos terminados (polo 1.525 impr., 2 clics) y fichas de lugar en pos. 8 a 11 con 0 clics (Albamonte 251, Al Fondo Bar 115, Bien être café 83, Bounce Park 50); ya tienen título nuevo y se miden en su fecha (18/12 y 28/12).

**GEO (WebSearch, 17/12):** para "qué hacer este finde en Buenos Aires 19 al 21 de diciembre" salen Revista Gente (LINDA), Time Out, Meteored, El Destape y quehacemos.com.ar; chehagamos.com no aparece. Lo que citan y nuestra agenda no tiene: Historietas Interplanetarias (Planetario, 19 y 20), Sergio Pángaro & Baccarat (Bencich, 20), Mercados Navideños (Parque de los Patricios, 19 y 20) y Feria de la Chinita (Parque Los Andes, 20). Pasan al curador (tarea 2 y 11), solo con fuente oficial.

**Cerré hoy:** técnica: la última descripción repetida (dos funciones de "Esperando a Godot", `ct-12y1eqm` y `ct-1x11g2d`) ahora suma "Función del <fecha>" cuando el título se repite (`descripcionFicha` en `src/seo/meta.ts`). Auditoría: 0 errores, 0 huérfanas, 0 cortas, 0 repetidas, 0 cortadas. Datos: ritmo y GEO medidos; las fichas de agenda con fecha futura ya tenían título nuevo en la ronda de la mañana, no hay números nuevos para otro cambio. `npm run check` en verde.

## 2026-12-16 (miércoles): ronda diaria

**Meta:** 374 sesiones en diciembre al 15/12 (200 de Google, 138 directas, 27 de redes, 9 sin asignar). Ritmo de 7 días: 22 por día; proyección 726 contra la meta de 5.000; faltan unas 290 por día. No está en camino. Search Console (hasta el 14/12): `/agenda/fin-de-ano` 121 impr., 12 clics (9,9 %, pos. 6,1); `/agenda/gratis` 213 impr., 10 clics (pos. 8,3); `/agenda/este-finde` 237 impr., 6 clics (2,5 %, pos. 9,4); `/agenda/diciembre-2026` 150 impr., 3 clics (2 %, pos. 8,6). Las mayores impresiones siguen siendo eventos terminados (polo, Malika Ayane, Escalandrum): no hay título que tocar. Albamonte (251 impr., pos. 10,5) y los quick wins se miden desde el 28/12.

**GEO (WebSearch, 16/12):** para "qué hacer el 31 de diciembre 2026 en Buenos Aires" salen Time Out, allevents y agendas navideñas (El Enviador, Turismo de Bolsillo, Buenos Aires 123); ninguna confirma fuegos ni cuenta regresiva oficial para 2026. Ventaja nuestra: `/agenda/fin-de-ano` solo lista lo que su fuente confirma, con fecha de verificación. Tareas 9 y 11 siguen con el curador.

**Cerré hoy:** técnica: auditoría con 0 errores, 0 huérfanas, 0 cortas, 0 repetidas, 0 cortadas (sin avisos pendientes). Datos: títulos nuevos con artista, lugar y día para dos fichas que vienen y estaban en pos. 8,4 con 0 y 1 clic (Buenos Aires Cumbia, sábado 19; Desfile Mágico Alparamis gratis, domingo 20) en `EVENT_SEO_TITLE_OVERRIDES`; se miden el 30/12. `npm run check` en verde.

## 2026-12-16 (control de calidad del orquestador)

**Las 5 búsquedas con más impresiones (Search Console 16/11 a 14/12).** Search Console no da la página por búsqueda: la asigno por la página que rankea en `pages`.

| Búsqueda | Impr. | Pos. | CTR | Página (inferida) | ¿Responde? |
|---|---|---|---|---|---|
| albamonte | 251 | 10,5 | 0 % | ficha del lugar/evento (se mide desde el 28/12) | Es de marca: la ficha existe, falta autoridad interna |
| al fondo bar | 101 | 8,8 | 0 % | ficha Al Fondo Bar (título nuevo en `quickWins.ts` el 11/12) | Sí, medir el 18/12 |
| a que hora es la final de polo | 63 | 9,7 | 0 % | `/agenda/tba-qw6co2` (1.517 impr., 2 clics, pos. 9,2) | No sirve: el evento terminó |
| a que hora se juega la final de polo en palermo | 37 | 9,4 | 0 % | idem | Idem |
| a que hora es la final del abierto de polo | 32 | 9,2 | 0 % | idem | Idem |

**Causa de la caída de Google.** Cae demanda, no posición: las posiciones se mantienen en 8 a 10 y lo que traía tráfico era puntual. El feriado del 8/12 (`/agenda/feriado-8-de-diciembre`: 70 clics de 1.242 impr.) y la final del polo (4 de las 5 búsquedas top) ya pasaron; las sesiones diarias fueron 62 el 7 y el 8 y desde el 9 oscilan entre 8 y 28. Falta la demanda siguiente (Navidad, 31/12), que recién sube del 20/12.

**GEO/AEO (WebSearch, 16/12): chehagamos.com no aparece en ninguna.**
- "qué hacer hoy en Buenos Aires": Time Out (`/es/buenos-aires/que-hacer-hoy-en-buenos-aires`) y turismo.buenosaires.gob.ar ("Qué hacer esta semana").
- "planes para este finde en Buenos Aires": Time Out (`agenda-fin-de-semana`), Meteored (listas por fecha, "12 al 14 de diciembre"), iProfesional, Forbes Argentina. La oficial dice "actualizada el 20/11".
- "qué hacer en Navidad en Buenos Aires 2026": Forbes Argentina, Time Out (Parque de la Navidad, cenas), turismo.buenosaires.gob.ar ("Navidad en la Ciudad", 12 al 20/12), iProfesional (eventos gratuitos), Fever.
Qué tienen y nos falta: títulos con la fecha exacta del finde ("del 19 al 21 de diciembre") y la oficial, el programa "Navidad en la Ciudad".

**Tareas nuevas**
| # | Tarea | Consulta exacta y página | Meta |
|---|---|---|---|
| 14 | Título de `/agenda/este-finde` con las fechas del finde (ej. "Planes para este finde en Buenos Aires: 19 al 21 de diciembre") y el primer párrafo con la fecha de verificación | "planes para este finde en buenos aires" / `/agenda/este-finde` (237 impr., pos. 9,4, CTR 2,5 %) | Pos. 5 o mejor y CTR 5 % para el 10/01 | **Hecha 17/12: título SEO "Planes para este finde en Buenos Aires: <fechas>".**
| 15 | Que `/agenda/hoy` responda "qué hacer hoy en Buenos Aires" con la fecha del día y el conteo de planes en el título | "qué hacer hoy en buenos aires" / `/agenda/hoy` (sin impresiones aún) | Entrar al top 20 antes del 31/12 | **Hecha 17/12: ya llevaba la fecha del día en título y h1; sin conteo para no pasar el largo.**
| 16 | Sumar "Navidad en la Ciudad" y el concierto gratis de la Banda Sinfónica (Usina del Arte, 18/12) a la curaduría si la fuente oficial lo confirma | "qué hacer en navidad en buenos aires 2026" / `/agenda/navidad` | Pos. 10 o mejor antes del 24/12 |
| 17 | Redirigir o aclarar las páginas del polo terminado (1.517 impr., 2 clics): ofrecer "qué hacer este finde" como salida | `/agenda/tba-qw6co2` | Recuperar clics de 100 impr. al finde |
| 18 | **Alta (orquestador, 17/12).** `/agenda/navidad` con 0 impresiones en 28 días: enlaces internos desde la portada, `/agenda`, `/agenda/nochebuena` y `/agenda/fin-de-ano` (que ya rankea, pos. 6,1) y los planes del 25/12 arriba de todo; Navidad es feriado y la demanda sube desde el 20/12 | "qué hacer en navidad en buenos aires" / `/agenda/navidad` | ≥ 50 impresiones al 27/12 (M-1712) |

## 2026-12-15 (martes): ronda diaria

**Meta:** 333 sesiones en diciembre al 14/12 (180 de Google, 131 directas, 17 de redes, 5 sin asignar). Ritmo de 7 días: 25 por día; proyección 758 contra la meta de 5.000; faltan unas 275 por día. No está en camino. Search Console: sin datos nuevos de clics; lo que más muestra (la final de polo, 1.435 impr., 2 clics; Escalandrum; streamers) son eventos ya terminados que redirigen o dicen "ya terminó", así que no hay título para tocar.

**GEO (WebSearch, 15/12):** para "qué hacer en Navidad 24 y 25 en Buenos Aires" salen Time Out (cenas de Nochebuena, Parque de la Navidad), Forbes Argentina, la guía oficial "Navidad en la Ciudad" y Meteored. Las guías son casi todas de 2025: nuestra página `/agenda/navidad` con fuente y fecha de 2026 es la ventaja; tarea 11 sigue con el curador.

**Cerré hoy:** técnica: las 2 descripciones repetidas (Almagna y Felisberto, Almagro; El Método Kairós y El Grito, Palermo) ahora llevan nombre y dirección propios (`PLACE_SEO_DESCRIPTIONS`). Auditoría: 0 errores, 0 huérfanas, 0 cortas, 0 repetidas, 0 cortadas. Datos: ritmo y GEO medidos; nada que cambiar por números.

## 2026-12-14 (lunes): ronda diaria

**Meta:** 327 sesiones en diciembre al 13/12 (173 de Google, 131 directas, 16 de redes, 7 sin asignar). Ritmo de 7 días: 33 por día; proyección 921 contra la meta de 5.000; faltan unas 260 por día. No está en camino. Search Console (hasta el 12/12): `/agenda/feriado-8-de-diciembre` 1.242 impr., 70 clics; `/agenda/fin-de-ano` 82 impr., 10 clics (12,2 %, pos. 5,7); `/agenda/gratis` 167 impr., 10 clics (pos. 8,6); `/agenda/este-finde` 159 impr., 4 clics (pos. 9,5; ya lleva fecha en el título). Sin datos de Search Console, no se tocó ningún título que ya esté midiendo.

**GEO (WebSearch, 14/12):** para "qué hacer el finde del 18 al 20 de diciembre" aparece Prensa Libre (Feria de Agronomía, Floralis, festival de Villa Pueyrredón) y Time Out. Nuestra agenda ya tiene el concierto de la Floralis; la feria de Agronomía y el festival de Villa Pueyrredón no los vimos: queda para el curador (tarea 2 y 11) con su fuente.

**Cerré hoy:** técnica: la última página huérfana (`/agenda/cur-the-jazz-room-nueva-orleans`: función el 13/12 y otra el 14/02) queda enlazada; `masAdelante` ahora suma lo que ya empezó pero tiene días sueltos después del mes (`src/events/month.ts`, con test). Auditoría: 0 errores, 0 huérfanas, 0 cortas, 0 repetidas, 0 cortadas. Datos: títulos y descripciones de Bien être café (30 impr., pos. 9,5) y Albamonte (26 impr., pos. 10,5) en `quickWins.ts`; se miden desde el 28/12.

## 2026-12-13 (domingo): ronda diaria

**Meta:** 306 sesiones en diciembre al 12/12 (158 de Google, 126 directas, 15 de redes, 7 sin asignar). Ritmo de 7 días: 33 por día; proyección 933 contra la meta de 5.000; faltan unas 248 por día. No está en camino. Search Console (hasta el 11/12) no trae datos nuevos para decidir: `/agenda/feriado-8-de-diciembre` 1.241 impr., 70 clics; `/agenda/fin-de-ano` 70 impr., 9 clics (12,9 %, pos. 5,8); `/agenda/gratis` 100 impr., 7 clics (pos. 9,2) ya en primera página. Hormiga Negra y los quick wins siguen sin cumplir 14 días (se miden el 20/12 y el 22/12).

**GEO (WebSearch, 13/12):** para "qué hacer el finde del 19 y 20 de diciembre" salen El Economista, Prensa Libre y Time Out. Lo que citan (Noche de las Librerías el 19, Paseo de Navidad en Plaza Sicilia, Desfile Alparamis del 20) ya está en nuestra agenda curada: no hay hueco que cubrir hoy. Tareas 2, 9 y 11 siguen con el curador.

**Cerré hoy:** técnica: las 2 páginas huérfanas (un evento de febrero y uno de marzo de 2027, que ninguna página mensual enlazaba) quedan enlazadas desde una sección nueva "Más adelante" en la página del mes siguiente (`masAdelante` en `src/events/month.ts`, con test). Datos: ritmo y GEO medidos; sin números nuevos para cambiar títulos.

## 2026-12-12 (sábado): ronda diaria

**Datos:** `latest.json` sigue siendo el del 11/12 (hasta el 10/12: 271 sesiones, 142 de Google, 34 por día, faltan 464 por día; la meta de 10.000 no está en camino). Sin datos nuevos de Search Console hoy: no se tocaron títulos por números. **GEO (WebSearch):** para "qué hacer en Navidad en Buenos Aires" salen Time Out (cenas de Nochebuena, Parque de la Navidad), Revista Gente (5 paseos gratis el 25), el cronograma oficial de servicios del 24 y 25 y agendas de ferias navideñas. Oportunidad: el Parque de la Navidad en Plaza Seeber (Palermo) no está en nuestra agenda: el curador lo verifica en su fuente antes de sumarlo.

(Ronda anterior, 11/12, abajo.)

## 2026-12-11 (viernes): ronda diaria

**Meta:** 271 sesiones en diciembre al 10/12 (142 orgánicas de Google, 112 directas, 10 de redes, 7 sin asignar). Ritmo de 7 días: 34 por día; proyección 985 contra 10.000; faltan unas 9.730 (464 por día). No está en camino: la meta de 10.000 solo se acerca con páginas de fechas (Navidad, 31/12) que hoy recién empiezan a indexarse.

**Search Console (hasta el 09/12):** `/agenda/feriado-8-de-diciembre` sube a 1.239 impr., 70 clics (pos. 8,4); `/agenda/fin-de-ano` ya aparece (43 impr., 6 clics, pos. 5,7) y `/agenda/gratis` 48 impr. en pos. 11,6. Búsquedas con clic: "que hacer el 31 de diciembre en buenos aires" (pos. 3,4), "planes para el 31 de diciembre" (pos. 6,3). `lowCtr`: la guía del finde largo (163 impr., 1,8 %, ya reescrita el 09/12) y un evento vencido. `noResults`: 3 búsquedas sueltas, sin patrón.

**GEO (WebSearch, 11/12):** para "qué hacer el 31 de diciembre en Buenos Aires 2026" salen Time Out, Buenos Aires Connect (20 opciones), allevents y la San Silvestre (16.ª edición, 31/12, 7:30, 8 km desde 9 de Julio y Perón). Piletas de la Ciudad: sigue sin anuncio oficial 2026-2027 (la guía ya lo dice). Lo que podemos superar: la página del 31/12 con la carrera de la mañana y las cenas del último día, cada una con su fuente.

| # | Tarea | Página o búsqueda | Por qué (el dato) | Visitas esperadas | Tipo | Estado |
|---|---|---|---|---|---|---|
| 1 | Páginas de las fechas que vienen (Navidad, 31/12, Año Nuevo, findes de enero) con título y fechas exactas | "qué hacer el 31 de diciembre en buenos aires" (pos. 3, 1 clic) | El feriado del 8 fue lo que más trajo | Alta | Mejorar | Hecho (09/12, SEO-01): Nochebuena, Navidad, 31/12, Año Nuevo y Reyes indexables desde hoy y en el sitemap, con 8+ planes que su fuente confirma para ese día; enlazadas desde la portada, la agenda, la página del 8 y la guía de fiestas. Falta: findes de enero |
| 2 | Que la curaduría sume fichas "gratis" en barrios sur y oeste | `/agenda/gratis` (pos. 21) | Pocas impresiones, aparece | Alta | Mejorar | Pendiente (curador) |
| 3 | Guía de Navidad y Año Nuevo a primera página | "qué hacer en Navidad y Año Nuevo" | Pos. 15,2, la más cercana | Media | Mejorar | En curso (09/12): ya enlaza a las páginas de Navidad y Año Nuevo |
| 4 | Guía del finde largo: pasada la fecha, apuntar al próximo finde | guía del 8 de diciembre | 127 impr., CTR 1,6 % | Media | Mejorar | Hecho (09/12, desde ayer) |
| 5 | Versión en inglés de Navidad/Año Nuevo con `alternate` | "Christmas in Buenos Aires" | Turistas | Alta (orquestador, 10/12: palanca del día, meta en `content/orquestador/mejoras.md`) | Crear | Hecho (11/12): guía `christmas-and-new-years-in-buenos-aires` con `alternate` y su par en español |
| 6 | Títulos de Café Plaza y Acuario Bar (nearTop, pos. 6 a 10 y 7) | "café plaza caballito", "acuario bar fotos" | 18 y 2 impr., 1 clic | Baja | Mejorar | Hecho (09/12), medir desde el 23/12 |
| 7 | Probar otra variante de título en la guía de pareja (pos. 66,7) | "planes en pareja" | Cambió el 06/12; esperar 14 días (20/12) | Baja | Mejorar | En medición |
| 8 | 224 textos cortados con "…" (descripciones de agenda con título largo) | `/agenda/ct-*`, `/agenda/cur-*` | Backlog técnico (eran 381 el 11/12 y 253 esta mañana) | Baja | Técnico | En curso: -29 el 12/12 (prueba solo la sala y sin el año antes de cortar); falta acortar títulos largos |
| 11 | Sumar el Parque de la Navidad (Plaza Seeber) y paseos gratis del 25 si su fuente lo confirma | "qué hacer en navidad en buenos aires" | Aparece en Time Out y Revista Gente | Media | Mejorar | Pendiente (curador) |
| 13 | Título y descripción de 2 fichas de agenda en pos. 8 a 10 que casi no reciben clics: que respondan la búsqueda (artista o concierto, lugar, día, "gratis" si la fuente lo dice); sin precios ni horarios garantizados | `/agenda/cur-margarita-en-vivo-campo-de-polo` (80 impr., 0 clics, pos. 9,7), `/agenda/cur-concierto-de-navidad-floralis-2026` (67 impr., 1 clic, pos. 7,9) | 147 impr. y 1 clic; un concierto de Navidad se busca más en las dos semanas previas | Alta (orquestador, 13/12: palanca del día, meta en `content/orquestador/mejoras.md`) | Mejorar | Hecho (15/12): títulos nuevos con artista, lugar y días en `EVENT_SEO_TITLE_OVERRIDES` (`meta.ts`); se miden el 29/12 |
| 12 | Hormiga Negra (Almagro) de pos. 11 a la primera página: ya tiene título nuevo (08/12) y no alcanzó; falta autoridad interna. Enlazarla desde la intro de Almagro (`BARRIO_INTROS`), las guías de cervecerías/after office y 2 fichas vecinas, y sumarle a la ficha lo que su fuente dice (estilos, horario de barrio) | "hormiga negra almagro" (84 impr., pos. 11,7) + 3 variantes (49 impr., pos. 10 a 11) | 133 impr. en 4 búsquedas, 0 clics: la búsqueda de marca más grande que tenemos fuera del top 10 | Alta (orquestador, 12/12: palanca del día, meta en `content/orquestador/mejoras.md`) | Mejorar | En curso (13/12): Almagro nombra a Hormiga Negra en su intro; falta enlazar desde guías y fichas vecinas |
| 9 | Que `/agenda/fin-de-ano` mencione la San Silvestre del 31/12 si la curaduría la tiene verificada | "que hacer el 31 de diciembre en buenos aires" (pos. 3,4) | Fuente: sansilvestrebuenosaires.com | Media | Mejorar | Pendiente (curador) |
| 10 | Títulos y descripciones de 4 páginas con 0 clics: Lacadé, Al Fondo Bar, cine Parque de la Memoria, festival de streamers | "bodegon de racing" (8,4), "al fondo bar" (10,2), "cine bajo las estrellas parque de la memoria" (9,5), festival de streamers (56 impr., 9,5) | 16 a 56 impr., 0 clics | Baja | Mejorar | Hecho (11/12), medir el 18/12. Lacadé y Al Fondo: título y meta en `quickWins.ts`. Streamers: la descripción ya no dice "otras actividades" (`eventMetaDescription`). Cine: ya terminó y redirige al lugar, no se toca |

## Métrica de las páginas de fechas (SEO-01, 09/12/2026)
- **Qué se mide:** sesiones que llegan desde Google a cada página de fecha en los dos días previos y en su día: `/agenda/nochebuena`,
  `/agenda/navidad`, `/agenda/fin-de-ano`, `/agenda/ano-nuevo` y `/agenda/dia-de-reyes`.
- **Contra qué:** `/agenda/feriado-8-de-diciembre` trajo 74 sesiones de Google del 06 al 08/12: 4, 37 el día anterior y 33 el
  feriado (GA4, consultado el 09/12; el pedido de SEO-01 hablaba de 73). Meta: cada página, 74 o más en esos tres días.
- **Cómo:** GA4, sesiones con `sessionSource` = google y `landingPage` = la página, por `date`; Search Console, clics e
  impresiones de esa URL. Se anota acá el 26/12 (24 y 25), el 02/01 (31 y 1/1) y el 07/01 (Reyes).
- **Para que no caigan a noindex:** el 1/1 tiene 8 planes, justo el mínimo, y el 24/12 tiene 9: la curaduría suma más
  para esos días.

## Lo que pasó con la vez anterior
- Quick wins del 06/12 y 08/12 (Hormiga Negra, Peñón del Águila): faltan 14 días; se miden el 20/12 y el 22/12. Hormiga Negra sigue en pos. 11,2-11,7 con 0 clics (105 impr.).
- Páginas de fechas (SEO-01): `/agenda/fin-de-ano` ya trae clics (6) con CTR 14 %; las demás se miden el 26/12, 02/01 y 07/01.
- Descripciones repetidas y contenido corto: siguen en 0.

## Lo que cerré hoy (12/12)
- Técnica: `eventMetaDescription` ahora prueba, antes de caer al texto cortado, la versión con solo la sala y la versión sin el año. Textos cortados 253 → 224, con test nuevo. Auditoría: 0 errores, 0 huérfanas, 0 cortas, 0 repetidas. `npm run check` en verde.
- Datos/GEO: ritmo medido (sin datos nuevos), búsqueda de Navidad revisada y tarea 11 anotada.

## Lo que cerré el 11/12
- Técnica: las descripciones de `/agenda/<id>` arrancaban con "X es una propuesta de ... en la Ciudad de Buenos Aires..." y se cortaban con "…". Ahora `eventMetaDescription` (`src/events/eventSummary.ts`) pone primero qué es, dónde y cuándo ("Airbag en el Estadio River Plate: música en vivo en ..., el viernes 11 de diciembre de 2026") y, si no entra en 160, cae al resumen de siempre. Textos cortados: 381 → 200. Auditoría: 0 errores, 0 huérfanas, 0 cortas, 0 repetidas.
- Datos/GEO: medido el ritmo (34 por día, 464 necesarias), el crecimiento de la página del 8/12 y de fin-de-ano, y la competencia del 31/12 (San Silvestre, Time Out). Sin títulos nuevos: los quick wins aún no cumplen 14 días y los `nearTop` son fichas de eventos vencidos.
- `npm run check` en verde.

## Bitácora
- 07/12: la guía de piletas trae 350 impr. y 9 clics; las guías de temporada rankean en pos. 8 a 15 con dominio nuevo.
- 08/12: el feriado del 8 es lo que mejor convierte (hoy 606 impr., 39 clics, pos. 8,2).
- 10/12: una página de fecha pasada se vuelve huérfana si solo la enlazaba "Fechas que vienen"; los mensuales la sostienen.
- 10/12: Google ya trae 135 de 252 sesiones (54 %), contra 14 % el 08/12.
- 11/12: abrir la descripción con "qué es, dónde y cuándo" en vez de la frase de relleno liberó 181 de 381 descripciones cortadas sin perder datos; mirar el CTR de las fichas de evento desde el 25/12.
- 12/12: probar la sala sola y la fecha sin año rescató 29 descripciones más sin perder datos; quedan 224, casi todas de títulos muy largos.
- 13/12: los eventos que empiezan después del mes siguiente quedaban huérfanos (solo estaban en el sitemap); una sección "Más adelante" en la página del mes los enlaza y la auditoría baja a 0 huérfanas. Google ya trae 158 de 306 sesiones (52 %).
- 14/12: una función suelta lejana (13/12 y 14/02) dejaba la ficha sin ningún link entrante: la auditoría ya está en 0 avisos. Google trae 173 de 327 sesiones (53 %); el ritmo sigue en 33 por día contra 260 necesarios.
- 15/12: las fichas de lugar nuevas con la misma frase base ("Sala independiente en X que Time Out…") se repiten; cada una necesita nombre y dirección en la descripción. Las impresiones más altas de la semana (final de polo, 1.435) son de eventos terminados: lo que rinde son las fechas que vienen. Google trae 180 de 333 sesiones (54 %); ritmo 25 por día contra 275 necesarios.
- 16/12: lo que aparece en pos. 7 a 9 con 0 clics suele ser un evento ya terminado (Malika Ayane, polo, Escalandrum): solo vale tocar el título de fichas con fecha futura (Cumbia el 19, Alparamis el 20). Google trae 200 de 374 sesiones (53 %); ritmo 22 por día contra 290 necesarios.
- 17/12: dos funciones del mismo título compartían la descripción ("en cartelera" sin fecha); sumar la fecha de inicio solo cuando el título se repite deja la auditoría en 0 repetidas sin tocar las demás. Google trae 218 de 400 sesiones (55 %); ritmo 21 por día contra 307 necesarios. Las guías de agenda del finde de otros medios llevan la fecha exacta; nosotros aún no aparecemos en esa búsqueda.
