# Parte del orquestador · 2026-12-11 23:33 (Buenos Aires)

> Lo escribe `node scripts/orquestador.mjs`. Lo lee el orquestador (`.claude/agents/orquestador.md`), que despacha a
> cada responsable, verifica y le deja al dueño solo lo que necesita una charla o una decisión.

**Estado general: 🔴**

## Redes (relojito)

- 🟢 Turnos de hoy ya vencidos: 6, todos salieron en las 5 redes.
- 🟢 Puntualidad de la semana: 10/12 al 10/12: 100 % en hora (30 de 30; Instagram 100 %, Facebook 100 %, TikTok (bandeja) 100 %, YouTube 100 %, Threads 100 %). Misma pieza dos veces a la vista: 0. En la red sin registro: 0. Detalle: `node scripts/social/puntualidad.mjs`.
- 🟢 Cola de las próximas 24 h: todos los turnos tienen pieza y validan.

## Robots y agentes

| | Quién | Área | Estado | Si falla, lo arregla |
|---|---|---|---|---|
| 🟢 | Robot de agenda + Quality Gate (03:30) | Contenido | al día | guardian-sitio (workflow agenda-diaria.yml) |
| 🟢 | Curador de la agenda (01:00) | Contenido | al día | curador-agenda |
| 🟢 | Curador de Escapadas (01:00) | Contenido | al día | curador-escapadas |
| 🟢 | Curador gastronómico (15:00) | Contenido | al día | curador-gastronomico |
| 🟢 | Mejora diaria (09:00) | Producto | al día | rutina mejora diaria (/mejora-diaria) |
| 🟢 | Robot guardián (06:00) | Salud del sitio | al día | guardian-sitio (workflow guardian.yml) |
| 🟢 | Agente guardián (06:30) | Salud del sitio | al día | guardian-sitio |
| 🟢 | Revisión visual y flujos del robot (06:00) | UX/UI | al día | guardian-ux (qa:visual y qa:flujos en guardian.yml) |
| 🟢 | Guardián de UX/UI (07:15) | UX/UI | al día | guardian-ux |
| 🟢 | Analista SEO/GEO (10:00) | SEO/GEO | al día | analista-seo-geo |
| 🟢 | Reporte de GA4 y Search Console (04:30) | Medición | al día | workflow analytics-diario.yml (secretos GA_*) |
| 🟢 | Informe de datos de redes (06:00) | Redes | al día | social-media-manager → redes-datos |
| 🟢 | Robot de Pinterest (5 pines por día, 10:27 a 20:27) | Redes | al día | social-media-manager (scripts/social/pinterest.mjs; credenciales: docs/REDES_CONEXION.md § Pinterest) |
| 🟢 | Rutina de redes (cola del día siguiente) | Redes | al día | social-media-manager |

## Puntualidad de los robots de Actions

> Horario del cron contra la hora en que el robot guardó en main (descontando lo que tarda). 🟢 hasta 30 min, 🟡 hasta 2 h, 🔴 más o no llegó. GitHub atrasa los crons hasta 2 h.

| | Robot | Detalle |
|---|---|---|
| 🟡 | Agenda + Quality Gate | tocaba 12-11 03:30 ART; guardó 12-11 05:31, atraso 109 min |
| 🟡 | Analytics diario | tocaba 12-11 04:30 ART; guardó 12-11 06:23, atraso 110 min |
| 🟡 | Robot guardián | tocaba 12-11 06:00 ART; guardó 12-11 07:42, atraso 90 min |
| 🟡 | Resumen semanal (lunes) | tocaba 12-07 09:00 ART; guardó 12-07 10:05, atraso 62 min |

## Sitio en producción

- 🟢 www.chehagamos.com responde (6 páginas clave, la más lenta 332 ms)
- 🟢 Recorrido del robot guardián: 1033 páginas sin problemas
- 🔴 Cobertura de la agenda: 410 planes vigentes · fuentes abiertas sin leer: Palacio Libertad (desde 2026-12-08, 3 d), Complejo Teatral de Buenos Aires (desde 2026-12-08, 3 d); ver el resumen de agenda-diaria.yml

## Números (medición)

🟡 Últimos 7 días contra los 7 anteriores.

| Indicador | Valor |
|---|---|
| Sesiones (7 días) | 237 (▲ 200 %) |
| Sesiones con interacción (7 días) | 207 |
| Tasa de interacción (1 − rebote) | 87 % |
| Permanencia promedio | 192 s (▲ 18 %) |
| Meta del mes | 271 de 10000 (2.7 %) · ritmo 7 d 34/día · hace falta 464/día |
| ↳ Google | 141 sesiones (▲ 14000 %) · 61 s · rebote 11 % |
| ↳ Redes sociales | 10 sesiones · 44 s · rebote 20 % |
| ↳ Directo | 84 sesiones (▲ 171 %) · 42 s · rebote 14 % |
| ↳ Otros sitios | 4 sesiones · 5 s · rebote 75 % |

- 🟡 Meta del mes fuera de ritmo: proyección 985 contra 10000.

## 👤 Para charlar con el dueño

- Fuentes:** Firecrawl cortó con 429 durante la corrida (créditos agotados): 👤 para el dueño, revisar el plan de Firecrawl; sin él, Ticketek, Atrápalo y las fichas de Passline/AllAccess no se pueden cerrar. WebFetch abre bien: feverup.com/m/<id>, tuentrada.com, livepass.com.ar, entradauno.com. No abren: allaccess.com.ar (403, también fichas), atrapalo.com.ar fichas (JavaScript), ticketek.com.ar fichas (JavaScript). Dominio que necesitó Firecrawl: palaciolibertad.gob.ar, complejoteatral.gob.ar, ticketek.com.ar, allaccess.com.ar (listado), atrapalo.com.ar (listado), alpogo.com, livepass.com.ar, plateanet.com, entradauno.com y laruralticket.com.ar (listados). _(content/agenda/bitacora.md)_
- 👤 Para llegar a 20 hacen falta cafés del sur y oeste que hoy no están en listas abiertas: conviene decidir si se acepta un local con Instagram oficial activo más una sola nota, o si se esperan más notas. _(content/gastronomia/bitacora.md)_
