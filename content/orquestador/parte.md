# Parte del orquestador · 2026-12-16 23:35 (Buenos Aires)

> Lo escribe `node scripts/orquestador.mjs`. Lo lee el orquestador (`.claude/agents/orquestador.md`), que despacha a
> cada responsable, verifica y le deja al dueño solo lo que necesita una charla o una decisión.

**Estado general: 🔴**

## Redes (relojito)

- 🟢 Turnos de hoy ya vencidos: 6, todos salieron en las 5 redes del robot (TikTok, a la bandeja).
- 🟢 Fallos de ayer y hoy (`content/social/turnos/`): sin fallos sin recuperar (ayer y hoy)
- 🟡 Puntualidad de la semana: 10/12 al 15/12: 91 % en hora (177 de 195; Instagram 95 %, Facebook 97 %, TikTok (bandeja) 95 %, YouTube 92 %, Threads 74 %). Misma pieza dos veces a la vista: 0. En la red sin registro: 0. Detalle: `node scripts/social/puntualidad.mjs`.
- 🟢 TikTok (lo publica el dueño desde la bandeja): 19 publicados, 2 en bandeja, 0 perdidos (más de 24 h sin publicar) de 21 enviados. Se publican desde la notificación de TikTok.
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
| 🟢 | Agenda + Quality Gate | tocaba 12-16 03:30 ART; guardó 12-16 03:51, atraso 10 min |
| 🟢 | Analytics diario | tocaba 12-16 04:30 ART; guardó 12-16 04:47, atraso 15 min |
| 🟡 | Robot guardián | tocaba 12-16 06:00 ART; guardó 12-16 07:00, atraso 48 min |
| 🟢 | Pistas de redes | tocaba 12-16 00:20 ART; guardó 12-16 00:46, atraso 25 min |
| 🔴 | Resumen semanal (lunes) | tocaba 12-14 08:47 ART; guardó 12-14 11:52, atraso 182 min |

- Actions: 9076 min en 2026-12 en 1959 corridas (top 3: CI 4665 min, Subida a Cloudflare 1524 min, Redes 1210 min)

## Experimentos (registro único)

- 13 experimentos para leer esta semana, 8 sin datos (detalle en content/experimentos.md)

## Sitio en producción

- 🟢 www.chehagamos.com responde (6 páginas clave, la más lenta 508 ms) · 1132 planes en la guía (piso 1000)
- 🟢 Recorrido del robot guardián: 1555 páginas sin problemas
- 🟡 Cobertura de la agenda: 429 planes vigentes · fuentes abiertas sin leer: Livepass (desde 2026-12-15, 1 d), AllAccess (desde 2026-12-15, 1 d); ver el resumen de agenda-diaria.yml · Firecrawl: quedan 413 de 1000 hasta el 06/01 (19 por día)

## Números (medición)

🟡 Últimos 7 días contra los 7 anteriores.

| Indicador | Valor |
|---|---|
| Sesiones (7 días) | 148 (▼ 31 %) |
| Sesiones con interacción (7 días) | 101 (▼ 49 %) |
| Tasa de interacción (1 − rebote) | 68 % |
| Permanencia promedio | 280 s (▲ 34 %) |
| Meta del mes | 370 de 5000 (7.4 %) · ritmo 7 d 21/día · hace falta 290/día |
| ↳ Google | 79 sesiones (▼ 35 %) · 49 s · rebote 38 % |
| ↳ Redes sociales | 22 sesiones (▲ 340 %) · 127 s · rebote 14 % |
| ↳ Directo | 46 sesiones (▼ 47 %) · 33 s · rebote 30 % |
| ↳ Otros sitios | 1 sesiones (▼ 67 %) · 20 s · rebote 0 % |

- 🟡 Meta del mes fuera de ritmo: proyección 706 contra 5000.
- 🟡 Google cayó 35 % contra la semana anterior.
- 🟡 Directo cayó 47 % contra la semana anterior.

## 👤 Para charlar con el dueño

- 👤 Para el dueño: toqué fuera de mi lista `src/places/count.ts` (ESCAPADAS_COUNT 68) y `.cspell/palabras.txt` (dominios de fuentes), cambios mínimos que pedían los tests. _(content/escapadas/bitacora.md)_
