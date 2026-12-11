# Mejoras del orquestador

Una palanca por día, con meta medible y fecha de revisión (`.claude/agents/orquestador.md` §5). Lo último arriba.
A los 7 días: ✅ funcionó (pasa a estándar y a `content/learnings-log.md`) o ❌ no (se deja y se prueba otra).

| Fecha | Palanca | Responsable | Meta | Revisión | Resultado |
|---|---|---|---|---|---|
| 11/12/2026 | Búsquedas en pos. 8 a 10 con 0 clics que no tenían quick win: "bodegon de racing" (Lacadé, 15 impr.), "al fondo bar" (16 impr.) y el festival de streamers en BA Ferial (lowCtr, 56 impr.): título y descripción que responden la búsqueda exacta | `analista-seo-geo` (`src/seo/quickWins.ts`, `eventMetaDescription`) | ≥ 3 clics en total en esas 3 páginas y CTR > 0 en cada una | 18/12/2026 | |
| 10/12/2026 | Turistas en temporada alta: versión en inglés de Navidad, 31/12 y Año Nuevo (`/en/…` con `hreflang`). Las páginas de fechas son lo que más trae (feriado del 8: 39 clics, 606 impr.) y en inglés no tenemos ninguna; Bing e IAs siguen en 0 sesiones | Rutina mejora diaria (prioridades SEO, tarea 5 subida a Alta por el orquestador); la mide `analista-seo-geo` | ≥ 50 impresiones en Search Console para búsquedas en inglés de Navidad/Año Nuevo en Buenos Aires y ≥ 5 sesiones de Google a esas páginas | 17/12/2026 (y 02/01) | |
| 09/12/2026 | Fechas exactas en los títulos de las páginas de fechas (Navidad, Año Nuevo, findes): en las búsquedas tipo IA ganan las notas con el día en el título (Meteored, Forbes); la guía del finde largo tiene CTR 1,6 % en pos. 9,1 | `analista-seo-geo` (`src/events/fechas.ts`, prioridades tarea 1) | CTR de la guía del finde largo de 1,6 % a 4 % y `/agenda/navidad` y `/agenda/fin-de-ano` en el top 10 de Search Console | 16/12/2026 (y 23/12) | |
| 08/12/2026 | Medir redes → sitio por pieza: hoy hay UTM solo en Facebook y en las historias de IG, sin la pieza (`utm_content`); las redes traen 3 de 166 sesiones desde Argentina y no se sabe cuál | Orquestador → `publish.mjs`/`captions.mjs` (todas las redes con `utm_source`/`utm_medium=social` y `utm_content=<stem>`), lo lee `redes-datos` | Que `latest.json` → `social.rows` muestre la pieza en ≥ 80 % de las sesiones desde redes | 15/12/2026 | |
