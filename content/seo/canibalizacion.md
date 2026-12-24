# Canibalización de búsquedas (SEO 7 → 7,5, 11/12/2026)

Método: se agruparon las ~640 URLs de los sitemaps por intención (título, h1, descripción, `query` de cada guía). Datos de
Search Console: solo los que cita `content/seo/prioridades.md` (no hay exportación por consulta y URL en el repo);
donde no hay datos manda "la más completa". Se revisa de nuevo con cada ronda de Search Console.

| # | Búsqueda | Páginas que competían | Ganadora | Decisión |
|---|---|---|---|---|
| 1 | "qué hacer el 8 de diciembre / finde largo de diciembre" | guía `/blog/que-hacer-el-fin-de-semana-largo-de-diciembre-en-buenos-aires` (163 impr., CTR 1,8 %) y `/agenda/feriado-8-de-diciembre` (1.239 impr., 70 clics) | `/agenda/feriado-8-de-diciembre` | La guía (fecha ya pasada, tabla vencida) se retira y va con **301** a la página de la fecha (`BLOG_REDIRECCIONES` en `functions/_middleware.ts`). Sale del sitemap solo (se arma desde las guías publicadas). |
| 2 | "qué hacer con chicos en Buenos Aires" | `/familia` (28 planes, una página por edad) y la guía `/blog/que-hacer-con-chicos-en-buenos-aires` (mismo título, mismos bloques de planes) | `/familia` | Se diferencia: la guía pasa a "Salir con chicos: lugares, parques y museos por edad" y enlaza arriba a `/familia`. |
| 3 | "qué hacer en Palermo / Recoleta / San Telmo" | guías de barrio del blog contra los títulos de `/agenda/zona/*` ("Qué hacer en Recoleta y alrededores", etc.) | guías del blog | Los títulos de zona pasan a "Agenda de zona Norte: eventos en Recoleta y Belgrano" (eventos con fecha, otra intención). |
| 4 | "qué hacemos hoy" | portada ("¿Qué hacemos hoy en Buenos Aires?") y `/arma-tu-salida` ("Qué hacemos hoy: armá tu salida") | portada | `/arma-tu-salida` pasa a "Armá tu salida en Buenos Aires: plan para hoy, con dónde comer cerca". |
| 5 | "qué hacer gratis en Buenos Aires" | guía `/blog/que-hacer-gratis...` (evergreen) y `/agenda/gratis` (finde con fechas) y `/planes/<barrio>-gratis` | cada una en su intención | Sin cambios: títulos ya distintos (parques y paseos / finde con fechas / por barrio) y se enlazan entre sí. |
| 6 | Navidad y Año Nuevo | guía `que-hacer-en-navidad...` y páginas de fecha `/agenda/nochebuena`, `/navidad`, `/fin-de-ano`, `/ano-nuevo` | guía para la búsqueda general; páginas de fecha para el día | La guía enlaza a Navidad, al 31 (faltaba, sumado el 24/12) y a Año Nuevo. |
| 7 | Calor, verano y piletas | tres guías con títulos distintos (hora por hora / si te quedás / piletas) | cada una | Sin cambios; se miden en la próxima ronda. |
| 8 | Español contra inglés | pares con `alternate` y hreflang | — | No compiten: idioma distinto. |
| 9 | "finde largo" (general) y "qué hacer en <feriado>" | `/agenda/findes-largos` (nueva, 11/12) y las páginas de cada fecha (`/agenda/navidad`, `/agenda/feriado-8-de-diciembre`, `/agenda/ano-nuevo`…) | cada una en su intención | La general lista los próximos findes largos con fechas y cantidad de planes, y enlaza a la página de cada feriado (que sigue siendo la que responde "qué hacer ese día"); no repite sus listas. |

Pendiente: cuando Search Console muestre dos URLs con impresiones para la misma consulta, sumar la fila acá.
