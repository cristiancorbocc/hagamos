# Parte del orquestador · 2027-01-01 23:38 (Buenos Aires)

> Lo escribe `node scripts/orquestador.mjs`. Lo lee el orquestador (`.claude/agents/orquestador.md`), que despacha a
> cada responsable, verifica y le deja al dueño solo lo que necesita una charla o una decisión.

**Estado general: 🔴**

## Redes (relojito)

- 🟢 Turnos de hoy ya vencidos: 6, todos salieron en las 5 redes del robot (TikTok, a la bandeja).
- 🟢 Fallos de ayer y hoy (`content/social/turnos/`): sin fallos sin recuperar (ayer y hoy)
- 🔴 Puntualidad de la semana: 25/12 al 31/12: 88 % en hora (160 de 182; Instagram 0 %, Facebook 93 %, TikTok (bandeja) 91 %, YouTube 96 %, Threads 73 %). Misma pieza dos veces a la vista: 0. En la red sin registro: 0. Detalle: `node scripts/social/puntualidad.mjs`.
- 🟢 Pinterest (5 pines por día): hoy 5/5 (tocaban 5 a las 23:38), último pin 2027-01-01 20:31.
- Seguidores (la meta de las redes): Instagram 95 (+84 en 7 días) · Facebook 3 (+1 en 7 días) · YouTube 29 (+8 en 7 días) · Threads 1 (0 en 7 días) · TikTok 55 (+24 en 7 días)
- 🟢 TikTok (lo publica el dueño desde la bandeja): 17 publicados, 2 en bandeja, 0 perdidos (más de 24 h sin publicar) de 19 enviados. Se publican desde la notificación de TikTok.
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
| 🟢 | Agenda + Quality Gate | cron cambiado después de la última hora programada: se mide desde la próxima |
| 🟢 | Analytics diario | cron cambiado después de la última hora programada: se mide desde la próxima |
| 🟢 | Robot guardián | cron cambiado después de la última hora programada: se mide desde la próxima |
| 🟢 | Pistas de redes | cron cambiado después de la última hora programada: se mide desde la próxima |
| 🟢 | Resumen semanal (lunes) | cron cambiado después de la última hora programada: se mide desde la próxima |
| 🟢 | Pistas de Instagram: lectura real | leyó 12 de 13 cuentas (2027-01-01) |
| 🟢 | Métricas de @chehagamos.ba | 28 piezas; 4 reels sin reconocer |
| 🟡 | Agenda desde la PC (Teatrina) | no se pudo medir: la copia del repo es corta (git fetch --unshallow y repetí) |

- Actions: 640 min en 2027-01 en 82 corridas (top 3: CI 241 min, Subida a Cloudflare 152 min, Moldes automáticos 119 min)

## Páginas clave en Google

- 🔴 1 de 30 páginas clave para mirar: 🔴 `/agenda/cur-mercado-navideno-parque-patricios-2026`: sin impresiones desde el 28/12 (antes, 18 por día). Qué hacer: docs/SEO_GEO.md § Alarma de indexación

## Experimentos (registro único)

- 31 experimentos para leer esta semana, 18 sin datos (21 con la fecha ya vencida; detalle en content/experimentos.md)

## Sitio en producción

- 🟢 www.chehagamos.com responde (6 páginas clave, la más lenta 299 ms) · 2381 planes en la guía (piso 1000)
- 🟢 Recorrido del robot guardián: 2000 páginas sin problemas
- 🟢 Cobertura de la agenda: 1574 planes vigentes · próximos 14 días: 90 % con hora (meta 90) y 66 % con costo confirmado (meta 80) · bloqueadas conocidas (403 al robot, las cubre el curador): Teatrina, AllAccess · barrido de hoy: 71 de 82 fuentes abrieron · Firecrawl: quedan 299 de 1000 hasta el 06/01 (62 por día) · gasto del período por quién: curador 95, import-events 9, navegador 0 · lecturas gratis por el navegador propio: 220

## Números (medición)

🟡 Últimos 7 días contra los 7 anteriores.

| Indicador | Valor |
|---|---|
| Sesiones (7 días) | 1136 (▲ 289 %) |
| Sesiones con interacción (7 días) | 831 (▲ 281 %) |
| Tasa de interacción (1 − rebote) | 73 % |
| Permanencia promedio | 146 s (▲ 12 %) |
| Meta del mes | 0 de 2227 (0 %) · ritmo 7 d 0/día · hace falta 72/día |
| ↳ Google | 385 sesiones (▲ 129 %) · 95 s · rebote 17 % |
| ↳ Bing | 9 sesiones (▲ 50 %) · 58 s · rebote 56 % |
| ↳ Otros buscadores | 7 sesiones (▲ 75 %) · 65 s · rebote 29 % |
| ↳ IAs (ChatGPT, Perplexity, Gemini, Copilot, Claude) | 502 sesiones (▲ 968 %) · 59 s · rebote 28 % |
| ↳ Redes sociales | 18 sesiones (▲ 50 %) · 52 s · rebote 33 % |
| ↳ Directo | 212 sesiones (▲ 285 %) · 58 s · rebote 39 % |
| ↳ Otros sitios | 2 sesiones · 15 s · rebote 50 % |
| ↳ Las IAs mandan a | /agenda/hoy (95) · /agenda/fin-de-ano (72) · /agenda/este-finde (57) · /agenda/navidad (24) · /agenda/gratis (13) · 61 % a páginas de fecha |
| ↳ Qué hace esa gente | 65 fueron a entradas o a la fuente · 11 compartieron · 5 guardaron |

- 🟡 Meta del mes fuera de ritmo: proyección 0 contra 2227.
- 🟡 Posible robot en Analytics: pantalla 1280x1200, English, United States ((not set)): 11 sesiones, 0 % con interacción, 2 s. Sumar la firma al filtro (docs/AUDITORIA_ANALYTICS.md).
- 🟡 Posible robot en Analytics: pantalla 1280x1200, English, Singapore (Singapore): 8 sesiones, 0 % con interacción, 1 s. Sumar la firma al filtro (docs/AUDITORIA_ANALYTICS.md).

## Mediciones de hoy y vencidas

- 🟢 ninguna para hoy ni vencida.

## Vencimientos y orden

- 🟢 Vencimiento de tokens: 2 al día.
- 🟢 ESTADO.md: 126 líneas, dentro de la regla.

## 👤 Para charlar con el dueño

- 👤 Para el dueño: sigue pendiente decidir si Kuro Kuma (abrió en junio de 2025, menos de 2 años) se mantiene. _(content/gastronomia/bitacora.md)_
- 👤 Para el dueño: propuesta (cambia la portada): un acceso a «Con chicos» visible arriba en la portada, sin bajar 5 pantallas. _(content/ux/bitacora.md)_

## Avisos del parte

- 🟡 El repo es una copia corta (shallow): las edades pueden salir falsas. Corré `git fetch --unshallow` y repetí.
