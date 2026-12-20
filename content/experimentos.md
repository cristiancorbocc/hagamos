# Experimentos (2026-12-20)

> Lo escribe `node scripts/experimentos.mjs --reporte` desde `content/experimentos.json` (registro único). La propuesta es del evaluador:
> la decisión escrita la deja quien cierra el experimento. Reglas: `.claude/agents/orquestador.md` y `daily-product-growth-engine`.

**21 experimentos para leer esta semana, 13 sin datos (detalle en content/experimentos.md).** Abiertos: 23 de 31.

## Para leer esta semana (o vencidos)

| Id | Área | Qué se prueba | Lectura | Propuesta | Dato o qué falta |
|---|---|---|---|---|---|
| M-1412-threads-a-horario | redes | Threads a horario: reintento en la misma corrida cuando rechaza la tarjeta del link | 21/12 | sin datos | sin cálculo automático: node scripts/social/puntualidad.mjs (Threads en hora, 15 al 21/12) |
| M-0812-redes-por-pieza | medicion | Redes al sitio con la pieza en la URL (utm_content en todas las redes) | 22/12 | perdió (adelanto, aún no vence) | 10 % de 10 sesiones traen la pieza |
| M-1512-terminadas-con-google | seo | Fichas terminadas que Google ya muestra no se caen por el tope | 22/12 | perdió (adelanto, aún no vence) | /agenda/tba-qw6co2: clicks 2 (meta >= 3); /agenda/tba-1amf7xu: clicks 2 (meta >= 3) |
| S-0612-penon-aguila | seo | Quick win del 08/12 en el Peñón del Águila | 22/12 | sin datos | Search Console no trae peñón del águila / penon del aguila |
| M-1010-ingles-navidad | seo | Versión en inglés de Navidad, 31/12 y Año Nuevo | 23/12 | sin datos | Search Console no trae christmas / new year / nochevieja / new years |
| M-1111-cero-clics | seo | Título y descripción para la búsqueda exacta en Lacadé, Al Fondo y el festival de streamer | 23/12 | sin datos | Search Console no trae /lugares/lacade / /lugares/al-fondo-bar / /agenda/cur-generacion-festival-de-streamers-ba-ferial |
| M-1212-hormiga-negra | seo | Hormiga Negra (Almagro) a la primera página: enlaces internos y ficha más completa | 23/12 | sin datos | Search Console no trae hormiga negra; Search Console no trae hormiga negra |
| M-1612-que-hacer-hoy | seo | /agenda/hoy responde «qué hacer hoy en Buenos Aires» | 23/12 | perdió (adelanto, aún no vence) | que hacer hoy / qué hacer hoy / planes hoy / agenda buenos aires hoy / que hacer en buenos aires hoy: impressions 1 (meta >= 30) |
| M-2012-experimentos-sin-ceguera | medicion | El registro de experimentos lee las páginas y búsquedas de pocas impresiones | 23/12 | sin datos | sin cálculo automático: undefined |
| S-0612-guia-pareja | seo | Otra variante de título en la guía de pareja | 23/12 | sin datos | Search Console no trae /blog/que-hacer-en-pareja-en-buenos-aires |
| S-0912-cafe-plaza-acuario | seo | Títulos de Café Plaza y Acuario Bar (pos. 6 a 10) | 23/12 | perdió (adelanto, aún no vence) | /lugares/cafe-plaza-caballito: position 9,3 (meta <= 8); /lugares/cafe-plaza-caballito: clicks 1 (meta >= 2) |
| G-0412-bib-gourmand | seo | Guía "Restaurantes con Bib Gourmand en Buenos Aires" (11 fichas, mapa, FAQ) | 24/12 | ganó (adelanto, aún no vence) | /blog/bib-gourmand-buenos-aires: position 8,3 (meta <= 15) |
| G-1112-findes-de-enero | producto | Páginas de los findes de enero con planes confirmados por su fuente | 25/12 | sin datos | sin cálculo automático: GA4: sesiones de Google a las páginas de findes de enero (latest.json no trae el cruce por página y canal) |
| G-1112-nos-vemos-el-31 | producto | "Nos vemos el 31": invitación por WhatsApp desde la página de fin de año | 25/12 | perdió (adelanto, aún no vence) | 6 share (28 días) |
| P2 | producto | El botón "Mandar al grupo" genera compartidos por WhatsApp. | 25/12 | perdió (adelanto, aún no vence) | 6 |
| P4 | redes | Un cierre con motivo concreto y link a la página exacta trae más gente desde las redes. | 25/12 | perdió (adelanto, aún no vence) | 11 |
| M-1812-piletas | seo | La guía de piletas llega al verano con el doble de clics | 26/12 | sin datos | el rango de Search Console (2026-11-20 a 2026-12-18) termina antes del cambio (2026-12-18) |
| M-1912-redes-fecha | redes | Instagram lleva al sitio en la semana de Navidad | 26/12 | sin datos | sin cálculo automático: content/analytics/latest.json → social.byNetworkArgentina.instagram.sessions |
| P3 | redes | Los lenguajes de edición collage y giro 3D enganchan más que la clásica. | 26/12 | sin datos | retención media y vistas por edición en content/social/aprendizajes.md y personas por pieza en por-pieza.mjs (todavía no hay cálcu |
| S-0912-paginas-fechas | seo | Páginas de fechas (Nochebuena, Navidad, 31/12, Año Nuevo, Reyes): sesiones de Google en su | 26/12 | sin datos | sin cálculo automático: GA4: sessionSource = google y landingPage = cada página, por fecha (el 26/12 las del 24 y 25; el 02/01 las |
| M-1712-navidad | seo | /agenda/navidad entra en Google antes del 25/12 | 27/12 | sin datos | Search Console no trae /agenda/navidad |

## Abiertos más adelante

| Id | Área | Qué se prueba | Lectura | Propuesta | Dato o qué falta |
|---|---|---|---|---|---|
| G-1412-citas-ia | medicion | Citas en IAs: % de 20 preguntas fijas donde ChatGPT, Copilot, Perplexity, Gemini o Google  | 01/01 | sin datos | sin cálculo automático: content/geo/citas.json (node scripts/geo/citas.mjs --sumar) → meses → pct_preguntas_citadas; preguntas en  |
| P5 | redes | Un corte de 12 a 16 s en loop retiene más y llega a más no seguidores que el video de 21 a | – | sin datos | cuando video.mjs arme el corte corto; el cierre es 2 semanas después |

## Cerrados

| Id | Área | Qué se prueba | Lectura | Propuesta | Dato o qué falta |
|---|---|---|---|---|---|
| R-0512-ab-parques-gratis | redes | Prueba A/B del flujo nuevo: pieza 05/12 08:00 "Sábado sin gastar" (3 parques gratis) (cerrado: sin datos) | 07/12 | sin datos | Sin medición posible (16/12/2026): la pieza A/B 2026-12-05-3 («Sábado sin gastar») se retiró y nunca salió (content/social/retirad |
| P1 | seo | Respuesta directa arriba y preguntas frecuentes con el título de la búsqueda suben la posi (cerrado: perdió) | 14/12 | perdió | SE DESCARTA (14/12/2026): dato 8,2 (impresiones 391) contra línea base 8,2 y umbral ≤ 7 con impresiones ≥ 391; fuente: Search Cons |
| R-F17-mate-o-cafe | redes | Lab F17: pregunta binaria "¿mate o café?" con 2 planes por respuesta (cerrado: sin datos) | 14/12 | sin datos | Sin medición posible (16/12/2026): no hay ninguna pieza publicada con formatoCreativo F17 (en todo content/social solo una trae fo |
| R-F18-plan-en-3-fotos | redes | Lab F18: tres fotos sin texto y el plan en la última (cerrado: sin datos) | 14/12 | sin datos | Sin medición posible (16/12/2026): ninguna pieza publicada con formato F18, y la retención media no la traen los json de content/s |
| R-F19-lo-que-nadie-te-dice | redes | Lab F19: consejos prácticos verificados (cómo llegar, qué llevar) (cerrado: sin datos) | 14/12 | sin datos | Sin medición posible (16/12/2026): ninguna pieza publicada con formato F19 (postmortem.md: formato creativo «–»). Laboratorio reem |
| R-F20-respuesta-a-comentario | redes | Lab F20: responder en video a una pregunta real de un comentario (cerrado: sin datos) | 14/12 | sin datos | Sin medición posible (16/12/2026): ninguna pieza publicada con formato F20 (postmortem.md: formato creativo «–»). Laboratorio reem |
| M-0909-fechas-exactas | seo | Fechas exactas en los títulos de las páginas de fechas (cerrado: ganó) | 16/12 | ganó | Ganó en lo medible (16/12/2026, content/analytics/latest.json, Search Console 16/11 a 14/12): /agenda/feriado-8-de-diciembre CTR 5 |
| M-1312-fichas-agenda-ctr | seo | Título y descripción de 2 fichas de agenda en posición 8 a 10 con CTR bajo (Margarita en v (cerrado: perdió) | 20/12 | perdió | Perdió (20/12/2026, content/analytics/latest.json, Search Console 20/11 a 18/12): 1 clic en total en las 2 fichas (meta ≥ 4). Los  |
