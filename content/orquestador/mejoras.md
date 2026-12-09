# Mejoras del orquestador

Una palanca por día, con meta medible y fecha de revisión (`.claude/agents/orquestador.md` §5). Lo último arriba.
A los 7 días: ✅ funcionó (pasa a estándar y a `content/learnings-log.md`) o ❌ no (se deja y se prueba otra).

| Fecha | Palanca | Responsable | Meta | Revisión | Resultado |
|---|---|---|---|---|---|
| 09/12/2026 | Fechas exactas en los títulos de las páginas de fechas (Navidad, Año Nuevo, findes): en las búsquedas tipo IA ganan las notas con el día en el título (Meteored, Forbes); la guía del finde largo tiene CTR 1,6 % en pos. 9,1 | `analista-seo-geo` (`src/events/fechas.ts`, prioridades tarea 1) | CTR de la guía del finde largo de 1,6 % a 4 % y `/agenda/navidad` y `/agenda/fin-de-ano` en el top 10 de Search Console | 16/12/2026 (y 23/12) | |
| 08/12/2026 | Medir redes → sitio por pieza: hoy hay UTM solo en Facebook y en las historias de IG, sin la pieza (`utm_content`); las redes traen 3 de 166 sesiones desde Argentina y no se sabe cuál | Orquestador → `publish.mjs`/`captions.mjs` (todas las redes con `utm_source`/`utm_medium=social` y `utm_content=<stem>`), lo lee `redes-datos` | Que `latest.json` → `social.rows` muestre la pieza en ≥ 80 % de las sesiones desde redes | 15/12/2026 | |
