# Parte del orquestador · 2026-12-31 23:41 (Buenos Aires)

> Lo escribe `node scripts/orquestador.mjs`. Lo lee el orquestador (`.claude/agents/orquestador.md`), que despacha a
> cada responsable, verifica y le deja al dueño solo lo que necesita una charla o una decisión.

**Estado general: 🔴**

## Redes (relojito)

- 🟢 Turnos de hoy ya vencidos: 6, todos salieron en las 5 redes del robot (TikTok, a la bandeja).
- 🟢 Fallos de ayer y hoy (`content/social/turnos/`): sin fallos sin recuperar (ayer y hoy)
- 🔴 Puntualidad de la semana: 24/12 al 30/12: 84 % en hora (152 de 181; Instagram 50 %, Facebook 89 %, TikTok (bandeja) 89 %, YouTube 91 %, Threads 69 %). Misma pieza dos veces a la vista: 0. En la red sin registro: 0. Detalle: `node scripts/social/puntualidad.mjs`.
- 🟢 Pinterest (5 pines por día): hoy 5/5 (tocaban 5 a las 23:41), último pin 2026-12-31 20:30.
- Seguidores (la meta de las redes): Instagram 95 (sin 7 días) · Facebook 3 (+1 en 7 días) · YouTube 28 (+9 en 7 días) · Threads 1 (0 en 7 días) · TikTok 54 (+23 en 7 días)
- 🟢 TikTok (lo publica el dueño desde la bandeja): 17 publicados, 1 en bandeja, 0 perdidos (más de 24 h sin publicar) de 18 enviados. Se publican desde la notificación de TikTok.
- 🟢 Cola de las próximas 24 h: todos los turnos tienen pieza y validan.

## Robots y agentes

| | Quién | Área | Estado | Si falla, lo arregla |
|---|---|---|---|---|
| 🟢 | Robot de agenda + Quality Gate (03:30) | Contenido | al día | guardian-sitio (workflow agenda-diaria.yml) |
| 🟢 | Curador de la agenda (01:00) | Contenido | al día | curador-agenda |
| 🔴 | Curador de Escapadas (01:00) | Contenido | sin correr hace 45 h | curador-escapadas |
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
| 🟢 | Agenda + Quality Gate | tocaba 12-31 03:30 ART; guardó 12-31 04:02, atraso 20 min |
| 🟢 | Analytics diario | tocaba 12-31 04:30 ART; guardó 12-31 04:48, atraso 15 min |
| 🟢 | Robot guardián | tocaba 12-31 06:00 ART; guardó 12-31 07:04, atraso 52 min |
| 🟢 | Pistas de redes | tocaba 12-31 00:20 ART; guardó 12-31 00:47, atraso 26 min |
| 🔴 | Resumen semanal (lunes) | tocaba 12-28 08:47 ART; guardó 12-28 11:53, atraso 183 min |
| 🟢 | Pistas de Instagram: lectura real | leyó 12 de 13 cuentas (2026-12-31) |
| 🟢 | Métricas de @chehagamos.ba | 28 piezas; 4 reels sin reconocer |
| 🟢 | Agenda desde la PC (Teatrina) | subió hace 13 h |
| 🟡 | Prometido: Reporte diario (08:00) | GitHub no contestó |

- Actions: 35552 min en 2026-12 en 4702 corridas (top 3: CI 12456 min, Subida a Cloudflare 8684 min, Redes 4438 min)

## Páginas clave en Google

- 🟢 30 páginas clave aparecen bien

## Experimentos (registro único)

- 31 experimentos para leer esta semana, 18 sin datos (19 con la fecha ya vencida; detalle en content/experimentos.md)

## Sitio en producción

- 🟢 www.chehagamos.com responde (6 páginas clave, la más lenta 323 ms) · 2400 planes en la guía (piso 1000)
- 🟢 Recorrido del robot guardián: 2000 páginas sin problemas
- 🟡 Cobertura de la agenda: 1609 planes vigentes · la última corrida del curador no barrió las boleterías (Fever, Ticketek, AllAccess…) · próximos 14 días: 91 % con hora (meta 90) y 61 % con costo confirmado (meta 80) · barrido de hoy: 74 de 82 fuentes abrieron · Firecrawl: quedan 407 de 1000 hasta el 06/01 (70 por día) · gasto del período por quién: curador 66, import-events 8, navegador 0 · lecturas gratis por el navegador propio: 168

## Números (medición)

🟡 Últimos 7 días contra los 7 anteriores.

| Indicador | Valor |
|---|---|
| Sesiones (7 días) | 1021 (▲ 299 %) |
| Sesiones con interacción (7 días) | 764 (▲ 292 %) |
| Tasa de interacción (1 − rebote) | 75 % |
| Permanencia promedio | 149 s (▼ 6 %) |
| Meta del mes | 1673 de 2000 (83.7 %) · ritmo 7 d 146/día · hace falta 327/día |
| ↳ Google | 369 sesiones (▲ 138 %) · 90 s · rebote 17 % |
| ↳ Bing | 8 sesiones (=) · 65 s · rebote 50 % |
| ↳ Otros buscadores | 3 sesiones (▼ 25 %) · 38 s · rebote 0 % |
| ↳ IAs (ChatGPT, Perplexity, Gemini, Copilot, Claude) | 455 sesiones (▲ 1720 %) · 59 s · rebote 29 % |
| ↳ Redes sociales | 17 sesiones (▲ 13 %) · 68 s · rebote 35 % |
| ↳ Directo | 167 sesiones (▲ 241 %) · 66 s · rebote 30 % |
| ↳ Las IAs mandan a | /agenda/hoy (85) · /agenda/este-finde (57) · /agenda/fin-de-ano (55) · /agenda/navidad (27) · /agenda/gratis (13) · 60 % a páginas de fecha |
| ↳ Qué hace esa gente | 55 fueron a entradas o a la fuente · 8 compartieron · 3 guardaron |

- 🟡 Meta del mes fuera de ritmo: proyección 1819 contra 2000.

## Mediciones de hoy y vencidas

- 🟢 ninguna para hoy ni vencida.

## Vencimientos y orden

- 🟢 Vencimiento de tokens: 2 al día.
- 🟢 ESTADO.md: 118 líneas, dentro de la regla.

## 👤 Para charlar con el dueño

- 👤 Para el dueño: `npm run check` falla en el control de peso del JS (150,2 kB contra el límite de 150 kB), sin relación con las escapadas; por eso hoy subo solo la bitácora y no las fechas `verified`. _(content/escapadas/bitacora.md)_
- 👤 Para el dueño: sigue pendiente decidir si Kuro Kuma (abrió en junio de 2025, menos de 2 años) se mantiene. _(content/gastronomia/bitacora.md)_
- 👤 Para el dueño: antes del 16/01 alguien con red debería mirar a mano V_ONCE, The Argentine Experience (¿Gorriti o Fitz Roy?) y La Ópera (¿Bar Notable?). _(content/guardian/bitacora.md)_
- 👤 Para el dueño: el tope de 150 kB de JS está al límite exacto y frena un arreglo de una línea; ¿subirlo 1 kB o que el robot achique más los datos de la portada? Propuesta (cambia la portada o el menú): sumar un enlace «Publicá tu evento» visible arriba (menú o bloque de la portada), no solo en el pie. _(content/ux/bitacora.md)_
