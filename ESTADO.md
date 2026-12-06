# ESTADO — Che, hagamos

Foto viva del proyecto. Se actualiza al final de cada tarea (protocolo de auto-memoria en `CLAUDE.md`).
Máximo ~120 líneas: reemplazar lo viejo, no apilar. Última actualización: **06/12/2026**.

## Corre solo (100% automático)

Horas de Buenos Aires (UTC−3).

| Hora | Qué | Dónde | Deja rastro en |
|---|---|---|---|
| 01:00 | Curador de la agenda (todo el contenido de la agenda) | Rutina nube `trig_019HZoSK6NDm3bzkRHkDRW5t` | `content/curated-events.json`, `content/agenda/bitacora.md` |
| 01:00 | Curador de escapadas | Rutina nube `trig_012wybdKFjxkCaNN2uPhX1Mu` | `src/escapadas/escapadas.ts` |
| 04:30 | Analytics diario | Actions `analytics-diario.yml` | `content/analytics/` |
| 06:00 | Social Media Manager + equipo (arma la cola del día) | Rutina nube `trig_01UVC7AjynJQFc7zD8p43qXM` | `content/social/cola/` |
| 06:00 | Robot guardián (recorre producción) | Actions `guardian.yml` | `content/guardian/` |
| 06:30 | Agente guardián (arregla lo roto) | Rutina nube `trig_01FbqQKzyR4YvgwYDAL3GqXv` | `content/guardian/bitacora.md` |
| 08:00 | Reporte diario | Actions `reporte-diario.yml` | `content/` |
| 09:00 | Mejora diaria: lugares (todas las categorías, todos los barrios), fotos, revisión de diseño UX/UI, blog, 3 propuestas | Rutina nube `trig_01N918exM2aYCrsZiMxYGNNM` | `DECISIONS.md`, `context/product-roadmap-log.md` |
| 10:00 cada 48 h | Analista SEO/GEO | Rutina nube `trig_0198rWHC3DmnDLxdpXJL9WSo` | `content/seo/prioridades.md` |
| 10:30 | Avisar a buscadores (IndexNow) | Actions `buscadores.yml` | — |
| 08:00, 10:30, 12:30, 15:30, 17:30, 18:30, 20:30, 22:00 | Publicar en IG, FB, TikTok y YouTube | Actions `redes.yml` (cron + Worker `infra/reloj-redes`) | `content/social/publicado/`, `datos/` |
| Lun, mié, vie 09:00 | Importar agenda y build | Actions `agenda-semanal.yml` | `content/events.json` |
| Lunes | Resumen semanal, reporte semanal, banco sin créditos | Actions `semanal.yml`, `reporte-semanal.yml`, `banco-libre.yml` | `content/semanal/` |
| Cada push a main | CI completo + deploy de Cloudflare Pages | `ci.yml` + Cloudflare | — |

## Cambios recientes (lo último arriba)

- 06/12: Actions al mínimo: `buscadores.yml` solo diario (sin push ni espera de 4 min), `ci.yml` ignora `content/**` y `*.md`, `redes.yml` de 32 a 8 cron (uno de respaldo por turno, 23 min después; el Worker dispara a horario). Estimado: de ~6.000 a ~1.500 min/mes.
- 06/12: auditoría de secretos en los 429 commits de todas las ramas: ninguno expuesto (solo patrones del control de seguridad, un ejemplo `YOUR_MAPBOX_ACCESS_TOKEN` y `.env.example` vacío). El ID de GA4 y la clave de IndexNow son públicos por diseño.
- 06/12: las 11 skills externas quedaron versionadas en `.claude/skills/`.
- 06/12: limpieza aprobada por el dueño: borradas copias viejas de skills, prompts, plantillas, propuestas descartadas y scripts sin uso (incluido Pollinations); paquete v1.4 movido a `docs/paquete-v1.4/` y roadmaps a `docs/archivo/`. Falta actualizar `ba-visual-director` (menciona `generate_image.py`).
- 06/12: reorganización: `CLAUDE.md` corto con protocolo de auto-memoria, este `ESTADO.md`,
  `DIAGNOSTICO_ARQUITECTURA.md`, 11 skills externas (marketingskills + social-media-skills, solo texto, MIT),
  `.agents/brand-profile.md`, `.agents/product-marketing.md` y skill propia `web-dev`.
- 06/12: curadores a la 01:00; analista cada 48 h; mejora diaria sin priorizar categorías + revisión diaria de diseño.
- 06/12: tarjetas de "Esta semana" parejas (placa de marca cuando no hay foto); límite de CSS 11 kB.
- 06/12: repo público → Actions gratis; las publicaciones de redes volvieron a salir.
- 06/12: 12 lugares nuevos (speakeasies, bodegones, restaurantes por barrio) y 5 páginas de barrio nuevas.

## Pendiente

- Desde la sesión principal (esta no puede escribir en `.claude/`): mover `.agents/skills/web-dev/` a `.claude/skills/web-dev/`; archivar en `docs/archivo/skills-viejas/` las skills duplicadas (candidata clara: `frontend-design`, igual al plugin `frontend-design`); sacar la mención a `scripts/generate_image.py` de `ba-visual-director`; corregir en `hagamos-infra` y `hagamos-agent-ops` las rutas del paquete v1.4 (ahora `docs/paquete-v1.4/`) y `DECISIONES_PENDIENTES.md` (ahora `docs/archivo/`).
- 👤 Dueño: decidir si las redes muestran precio y horario. Pedido del 06/12 ("precio real, GRATIS si es libre,
  horario/tip"), pero la base hoy no guarda precios (decisión 03/12) y `validate.mjs`/`variedad.mjs` frenan precios.
  Mientras tanto: GRATIS cuando es libre; precio/horario solo si están en la base, si no "confirmalo en la fuente".
- Anti-repetición de 21 días por lugar: hoy el control (`variedad.mjs`) frena lugares de los últimos 7 días y fotos
  de 21. Falta `data/social_history.json` y subir lugares a 21 días (ver propuesta en el diagnóstico).
- Ojo con el CI: los cambios en `content/**` (agenda curada) ya no pasan el control completo en GitHub; los curadores corren `npm run check` antes de pushear y Cloudflare frena si el build falla.
- GA4 cuenta pruebas de localhost y bots: falta excluirlos.
- Barrios sin gastronomía: Agronomía, Constitución, La Paternal, Parque Avellaneda, Versalles, Villa Real,
  Villa Riachuelo, Villa Soldati (`docs/ANALISIS_PLANES_BARRIOS.md`).

## Próximos pasos

1. Primera corrida de los curadores a la 01:00 y de la revisión de diseño (07/12): mirar sus bitácoras.
2. Mirar que los 8 turnos de redes de mañana salgan a horario con el Worker y el respaldo nuevo.
3. Seguir sumando 10–15 lugares por día hasta la meta 10x (750).
