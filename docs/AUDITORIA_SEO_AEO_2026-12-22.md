# Auditoría SEO y AEO + plan para subir sesiones por día (22/12/2026)

Pedido del dueño: auditoría de SEO y AEO del proyecto y mejoras para acelerar las sesiones por día.
Fuentes: Search Console (22/11 al 20/12, datos del repo), GA4 (1 al 21/12), 274 páginas de producción leídas el 22/12,
los 7 sitemaps, velocidad medida con Chromium (celular simulado) y `content/geo/`. **Todavía no se cambió nada del sitio.**

## 1. Resumen

- **La base técnica está sana** (0 errores, todo en 200, canónicas bien) y **Google está creciendo**: sin contar el feriado
  del 8/12, los clics pasaron de 62 a 138 en siete días de reporte (15/12 a 22/12, +123 %).
- **El ritmo es 32 sesiones por día** (proyección de diciembre: 879 de 2.000). La meta de diciembre no se alcanza.
- **El problema no es la cantidad de páginas.** De ~2.200 en el sitemap, 143 recibieron alguna visita orgánica en diciembre.
  El freno es posición (~9, fondo de la primera página), falta de autoridad y páginas que Google muestra unos días y suelta.
- **Lo que rinde son las páginas de fecha y de "qué hacer"**: 22 páginas de ese tipo dieron 115 de los 298 clics.
- **AEO: Google ya nos cita, ChatGPT no.** Las funciones de IA de Google dieron 714 impresiones y 22 clics, casi todo desde
  el 17/12. En ChatGPT, 0 de 17 preguntas y 3 sesiones en diciembre.
- **Search Console, revisado el 22/12 a la noche:** 2.360 páginas indexadas y 227 afuera (dato al 17/12), 0 enlaces externos.

## 2. Qué trae visitas

| Tipo de página (top 200 de Search Console) | Páginas | Impresiones | Clics | CTR | Posición |
|---|---:|---:|---:|---:|---:|
| Agenda: fechas, finde, mes, gratis | 22 | 2.579 | 115 | 4,5 % | 9,0 |
| Fichas de evento | 114 | 5.095 | 79 | 1,6 % | 9,0 |
| Fichas de lugar y listas | 38 | 2.637 | 41 | 1,6 % | 10,2 |
| Guías del blog | 8 | 1.121 | 30 | 2,7 % | 9,6 |
| Planes por barrio | 6 | 293 | 11 | 3,8 % | 9,2 |

Con la misma posición, una página de fecha rinde casi el triple que una ficha. Y al subir a la posición 5 o 6, el CTR
llega a ~10 % (`/agenda/fin-de-ano` 9,9 % en 6,1; `/agenda/enero-2027` 9,7 % en 5,0, con pocas impresiones).

Otros canales (GA4, reporte limpio, últimos 7 días): Google 141 sesiones (103 la semana previa), directo 46, redes 27, Bing 7, IAs 3.
Solo ~8 % de las sesiones de Google son de alguien que vuelve.

## 3. Hallazgos

| ID | Gravedad | Hallazgo | Evidencia |
|---|---|---|---|
| **SA-01** | 🔴 Urgente | **Google tiene copias viejas de las páginas de fecha.** `/agenda/fin-de-ano` pasó de 18 impresiones el 14/12 a 0 desde el 15/12 | Indexadas y con canónica correcta. Último rastreo: fin de año y Nochebuena 5/12; finde 2 y 3/1, 11/12 (sin impresiones). Navidad se releyó el 17/12 y volvió a aparecer; este finde, 21/12; Año Nuevo, 22/12. **Causa probable, no probada:** versión vieja que Google no relee (ver SA-03 y SA-04) |
| **SA-02** | 🔴 Alta | **Nadie mide la indexación ni detecta estos cortes.** La rutina diaria leyó los 121 como "sin cambios de fondo" una semana | `ga-report.mjs` guarda acumulados de 28 días y 200 páginas (11.937 de las 37.600 impresiones reales); no usa la API de inspección de URLs. Piletas también estuvo quieta (391) del 9 al 17/12 y volvió sola |
| **SA-03** | 🔴 Alta | **El sitemap dice "cambió hoy" en casi todo**, así que la fecha no le sirve a Google | 930 de 930 en agenda y 913 de 920 en lugares con fecha 22/12. SEO-02 lo había arreglado, pero la huella incluye bloques que cambian solos ("Qué hay en el barrio los próximos días", "Hoy:") |
| **SA-04** | 🔴 Alta | **Las fichas de evento son callejones sin salida**: el HTML no enlaza al barrio, la categoría, la sala ni el finde | Mediana de 2 links en el contenido; en `teatrina-1049mk5`, ninguno a otra sección. "Combinar con algo cerca" aparece solo con JavaScript y si hay coordenadas |
| **SA-05** | 🟠 Media | **353 eventos de Teatrina sin hora ni descripción** entran a Google con texto casi idéntico | 353 de 732 eventos importados. Son nuevos (desde el 18/12): riesgo de calidad, todavía sin daño medido |
| **SA-06** | 🟠 Media | **Direcciones que no dicen nada**: `/agenda/tba-qw6co2` | ~590 de 930 URLs de agenda |
| **SA-07** | 🟠 Media | **Todos los lugares se declaran `TouristAttraction`**, también restaurantes, bares, teatros y museos | `src/seo/meta.ts:229`. Falta `Restaurant`, `BarOrPub`, `Museum`, `Park`… |
| **SA-08** | 🟠 Media | **El celular tarda en responder** | Laboratorio, celular lento, 1 o 2 corridas: bloqueo de 2,4 a 4,6 s en portada y este finde; imagen principal de la portada a 5,6–10,9 s. Es indicio: no hay datos de usuarios reales y la PC estaba en uso |
| **SA-09** | 🟠 Media | **Se gastan rondas diarias en títulos de fichas de marca** que casi no pueden dar clics | "albamonte" 251 impr. y 0 clics; "al fondo bar" 240 y 0; "bien être café" 105 y 0: quien busca el nombre probablemente quiere el Instagram o el mapa |
| **SA-10** | 🟠 Media | **Autoridad**: dominio de un mes sin enlaces de otros sitios. Es el techo de todo lo demás | Search Console → Enlaces: **0 externos** (puede tardar en registrarlos). "Qué hacer este finde" lo ganan Time Out, Meteored, La Nación y turismo de la Ciudad |
| **SA-11** | 🟡 Baja | El schema `Event` no trae `organizer` ni `performer`, y casi nunca `offers` | 0 de 145 con organizador o artista; 119 de 145 sin oferta. Son recomendados, no obligatorios |
| **SA-12** | 🟡 Baja | 50 de 58 lugares con el mismo título ("qué es, qué hacer y cómo llegar") y 35 de 58 con foto ilustrativa | Muestra del 22/12 |

### AEO
- **Bien:** todos los robots de IA entran (probado con 6), respuesta directa arriba, FAQ, fechas y fuentes visibles, `llms.txt`.
- **Límite:** `llms.txt` y el marcado especial no dan ventaja en Google; su [guía oficial](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
  pide lo mismo que el SEO: contenido propio, técnica limpia y reputación. **No invertir más tiempo ahí.**
- **Medir todas las semanas** Search Console → Rendimiento → IA generativa (beta): 253 páginas citadas; Plaza Sicilia, piletas y finde del 9/1 traen más clics.
- **Falta medir:** Bing Webmaster tiene desde febrero un [reporte gratis de citas en Copilot](https://blogs.bing.com/webmaster/February-2026/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview)
  (qué páginas citan y con qué búsqueda). Reemplaza buena parte de la medición manual, que hoy queda casi toda "sin medir".
- **Qué puede citar una IA que no tenga Time Out:** datos propios. Tenemos 1.784 planes con fuente: "cuántos planes gratis
  hay este finde por barrio" es un dato que nadie más publica.

## 4. Plan para subir sesiones por día

### Tanda 1 · 23 al 26/12 (lo que más rinde por hora)
1. ✅ Pedida a Google la relectura de fin de año, Nochebuena y finde 2 y 3/1 (**Solicitar indexación**, 22/12 a la noche, OK del dueño). Google las releyó las tres esa misma noche (23:24 a 23:57), siguen indexadas (visto el 23/12). Falta ver si vuelven las impresiones: datos del 23 y 24/12 desde el 26/12. **SA-01**
   Comparación del 23/12 (Google Argentina, «qué hacer el 31 de diciembre en Buenos Aires»): nuestra página volvió a aparecer, 7.ª de la segunda página (antes del 15/12, posición media 5,8). Lo que tienen las primeras: la lista con hora y lugar desde el primer renglón (quevibra, 48 horarios de la noche contra 30 planes nuestros), «Año Nuevo 2027» en el título (nosotros no) y qué abre y qué cierra (vidrierabuenosaires). Aplicado el 23/12 (dueño: «Hacelos y publicalos»): lista por hora arriba (`PlanesPorHora.tsx`), «Año Nuevo 2027» en título y texto, 5 planes más (35; de los demás no hay fuente oficial abierta) y qué abre y qué cierra (`src/events/queAbre31.ts`, dato por fecha: volver a mirar el 29 y 30/12 los museos de la Ciudad, bancos y trenes). Relectura pedida a Google el 23/12 a la tarde (dueño: «Sí, pedila»).
   Cuánto suman páginas nuevas (23/12): las 69 de `/planes/<barrio>-<tipo>` trajeron 14 sesiones del 6 al 22/12; la del feriado del 8/12, 70 clics sola. Cruzar fecha + barrio + tipo daría 10 a 40 sesiones por mes (estimación): primero las fechas. Páginas armadas al momento y WebMCP quedan como ideas, sin decisión del dueño. **SA-01**
2. ✅ (22/12) Reforzar `/agenda/fin-de-ano`, `/agenda/ano-nuevo` y `/agenda/finde-2-y-3-de-enero`: links desde la portada, este finde y
   las fichas del 31/12 y 1/1. **SA-01**
3. ✅ (22/12, `src/pages/EventEnlaces.tsx`) Links fijos en el HTML de cada ficha de evento: barrio, categoría, su finde o fecha y la sala si tiene ficha. **SA-04**
4. ✅ (22/12, `scripts/indexacion.mjs`; primera corrida 23/12 04:30) Alarma de indexación: clics e impresiones **por día** de las 30 páginas clave + inspección de URLs con la cuenta de servicio
   que ya usa el robot; rojo si una deja de aparecer 3 días. **SA-02**
5. ✅ (22/12, `src/seo/lastmod.ts`) Sacar de la huella del sitemap los bloques que cambian solos. **SA-03**

### Tanda 2 · 27/12 al 10/1
6. ✅ (22/12, `src/events/fechas.ts`) Findes automáticos hasta fin de 2028. De paso se arregló que la página de cada finde daba 404 desde el domingo, y Carnaval desde el martes feriado. **Fábrica de fechas:** cada finde y feriado con página enlazada 3 o 4 semanas antes. El 8/12 dio 65 clics en tres días.
   Próximas: findes de enero, Reyes (6/1), Carnaval (8 y 9/2), San Valentín.
7. ✅ (22/12) Regla para el analista; título de los meses con cantidad de planes y "de noche" sin números chicos. **Títulos: solo páginas de "qué hacer"** en posición 5 a 12 (gratis, este finde, diciembre/enero, piletas, planes por
   barrio). Dejar de tocar títulos de fichas de marca. **SA-09**
8. ⏸ **No se hizo, por los datos** (Search Console, 22/12): en 4 días las fichas de Teatrina suman 235 impresiones y 4 clics en posición 10,7, y suben. Revisar el 05/01: las que lleven 14 días o más sin una sola impresión pasan a `noindex`. **SA-05**
9. ✅ (22/12, `src/seo/placeType.ts`) Tipo correcto de schema por lugar. **SA-07**
10. ✅ (22/12) Bing Webmaster: el sitio ya estaba dado de alta y chehagamos@gmail.com entra. Lo lee Claude todas las semanas.

### Tanda 3 · enero
11. ✅ (22/12, `vite.config.ts` y `src/events/horario.ts`) El navegador ya no valida ni compara los planes repetidos en cada visita: recibe la agenda armada. Celular lento simulado, 3 corridas, con la PC ocupada (indicio): bloqueo de la portada de 1,2–1,9 s a 0,8–1,0 s; este finde de 2,1–4,9 s a 1,7–1,9 s. Bajar el JavaScript que bloquea portada y este finde. **SA-08**
12. ✅ (22/12, `src/events/idsLegibles.ts`; rige desde la importación del 23/12) Direcciones legibles **solo para eventos nuevos**; las viejas no se tocan, para no perder lo ganado. **SA-06**
13. ✅ (22/12, `/planes/gratis-por-barrio` y `/api/gratis.json`) Página de datos propios, actualizada sola: planes gratis por barrio y por finde, con método y fecha.
14. ✅ (22/12, `src/components/FechasQueVienen.tsx`) **Que vuelvan:** al final de cada página de fecha, "el próximo finde" y el calendario suscribible que ya existe.
15. ✅ (22/12) El sello se arma solo en la página de Publicá tu evento; los mails de respuesta no cambiaron. Autoridad sin mandar mensajes: sello "Recomendado" y link de la ficha a cada organizador que use "Publicá tu evento".

### Qué esperar (estimación, no promesa)

| Escenario, fin de enero | Sesiones por día | Supuesto |
|---|---:|---|
| Seguir igual | 35 a 45 | Google crece más lento que esta semana |
| Tandas 1 y 2 | 55 a 75 | Las páginas de fecha pasan de posición 9 a 6 y no se caen del índice |
| 100 por día | marzo o después | Hace falta autoridad (SA-10) |

**Control:** 05/01 y 19/01. Clics de Google por día (hoy ~20), páginas clave indexadas y páginas con al menos un clic.

## 5. Lo que necesita al dueño 👤

**A. Search Console: hecho.** El dueño dio acceso a chehagamos@gmail.com el 22/12; lo revisa Claude.

**B. Bing Webmaster: hecho.** Leído el 22/12 (datos al 20/12):
- Sitemap sin errores, leído el 20/12, 1.800 URLs. 6 clics y 191 impresiones desde el 14/12.
- **Copilot nos citó 17 veces** desde el 16/12 (10 el 20/12), en 4 fichas de evento; todavía no muestra con qué búsquedas.
- Aviso "NOARCHIVE" en 34 fichas de lugares: **no está en el sitio** (código sin esa etiqueta y 5 de las 34 revisadas en vivo). No tocar nada; mirar si se va solo.
- Aviso de 1 página fuera del sitemap (mercado navideño de Parque Patricios): hoy ya está adentro.
- "Pocos enlaces de sitios de calidad": coincide con SA-10.

## 6. Qué no se pudo medir
- Velocidad con usuarios reales: Google todavía no junta datos suficientes y la API de PageSpeed no tenía cupo.
- Copilot, Perplexity y Gemini: sin medir en la ronda del 21/12.
