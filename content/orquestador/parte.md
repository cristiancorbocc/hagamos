# Parte del orquestador · 2026-12-27 23:37 (Buenos Aires)

> Lo escribe `node scripts/orquestador.mjs`. Lo lee el orquestador (`.claude/agents/orquestador.md`), que despacha a
> cada responsable, verifica y le deja al dueño solo lo que necesita una charla o una decisión.

**Estado general: 🔴**

## Redes (relojito)

- 🔴 Turnos de hoy ya vencidos: 6.
  - 18:30 (`publicado/2026-12-27-7.json`): salió 88 min tarde (facebook, tiktok, youtube)
  - 20:30 (`publicado/2026-12-27-8.json`): salió 82 min tarde (threads)
  - 22:00 (`publicado/2026-12-27-4.json`): falta en threads
- 🟡 Fallos de ayer y hoy (`content/social/turnos/`): 1 fallo(s) sin recuperar entre ayer y hoy: threads ×1 (2026-12-27-4: Error validating access token: The session has been invalidated because the user changed t)
- 🟡 Puntualidad de la semana: 20/12 al 26/12: 86 % en hora (173 de 201; Instagram 92 %, Facebook 91 %, TikTok (bandeja) 88 %, YouTube 91 %, Threads 70 %). Misma pieza dos veces a la vista: 0. En la red sin registro: 1. Detalle: `node scripts/social/puntualidad.mjs`.
- 🟢 Pinterest (5 pines por día): hoy 5/5 (tocaban 5 a las 23:37), último pin 2026-12-27 19:27.
- Seguidores (la meta de las redes): Instagram 11 (sin 7 días) · Facebook 3 (+2 en 7 días) · YouTube 27 (+10 en 7 días) · Threads 1 (0 en 7 días) · TikTok 44 (+19 en 7 días)
- 🟢 TikTok (lo publica el dueño desde la bandeja): 19 publicados, 1 en bandeja, 0 perdidos (más de 24 h sin publicar) de 20 enviados. Se publican desde la notificación de TikTok.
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
| 🟡 | Agenda desde la PC (Teatrina) | no se pudo medir: la copia del repo es corta (git fetch --unshallow y repetí) |

- Actions: 28476 min en 2026-12 en 3853 corridas (top 3: CI 10012 min, Subida a Cloudflare 6646 min, Redes 3786 min)

## Páginas clave en Google

- 🟡 1 de 30 páginas clave para mirar: 🟡 `/agenda/finde-30-y-31-de-enero`: Google no la relee desde el 16/12. Qué hacer: docs/SEO_GEO.md § Alarma de indexación

## Experimentos (registro único)

- 28 experimentos para leer esta semana, 15 sin datos (21 con la fecha ya vencida; detalle en content/experimentos.md)

## Sitio en producción

- 🟢 www.chehagamos.com responde (6 páginas clave, la más lenta 378 ms) · 2017 planes en la guía (piso 1000)
- 🟢 Recorrido del robot guardián: 2000 páginas sin problemas
- 🟢 Cobertura de la agenda: 1211 planes vigentes · próximos 14 días: 93 % con hora (meta 90) y 58 % con costo confirmado (meta 80) · Firecrawl: quedan 516 de 1000 hasta el 06/01 (52 por día) · gasto del período por quién: curador 44, import-events 4, navegador 0 · lecturas gratis por el navegador propio: 54

## Números (medición)

🟡 Últimos 7 días contra los 7 anteriores.

| Indicador | Valor |
|---|---|
| Sesiones (7 días) | 596 (▲ 217 %) |
| Sesiones con interacción (7 días) | 449 (▲ 245 %) |
| Tasa de interacción (1 − rebote) | 75 % |
| Permanencia promedio | 133 s (▼ 37 %) |
| Meta del mes | 1089 de 2000 (54.5 %) · ritmo 7 d 85/día · hace falta 183/día |
| ↳ Google | 237 sesiones (▲ 90 %) · 67 s · rebote 17 % |
| ↳ Bing | 6 sesiones (▲ 20 %) · 10 s · rebote 67 % |
| ↳ Otros buscadores | 3 sesiones (▲ 200 %) · 66 s · rebote 0 % |
| ↳ IAs (ChatGPT, Perplexity, Gemini, Copilot, Claude) | 220 sesiones · 56 s · rebote 27 % |
| ↳ Redes sociales | 15 sesiones (▼ 44 %) · 122 s · rebote 33 % |
| ↳ Directo | 114 sesiones (▲ 280 %) · 62 s · rebote 33 % |
| ↳ Las IAs mandan a | /agenda/este-finde (35) · /agenda/hoy (31) · /agenda/navidad (25) · /agenda/fin-de-ano (12) · /agenda/nochebuena (11) · 60 % a páginas de fecha |
| ↳ Qué hace esa gente | 34 fueron a entradas o a la fuente · 2 compartieron · 3 guardaron |

- 🟡 Meta del mes fuera de ritmo: proyección 1514 contra 2000.
- 🟡 Redes sociales cayó 44 % contra la semana anterior.
- 🟡 Posible robot en Analytics: pantalla 432x984, Spanish, Argentina (San Nicolas de los Arroyos): 3 sesiones, 0 % con interacción, 0 s. Sumar la firma al filtro (docs/AUDITORIA_ANALYTICS.md).

## Mediciones de hoy y vencidas

- 🟢 ninguna para hoy ni vencida.

## Vencimientos y orden

- 🟢 Vencimiento de tokens: 2 al día.
- 🟡 ESTADO.md: 134 líneas (la regla es ~120): condensar ESTADO.md.

## 👤 Para charlar con el dueño

- 👤 Para el dueño: bajar las fotos de Salto y Suipacha desde otra red (comando en la bitácora del 26/12) para que entren las dos. _(content/escapadas/bitacora.md)_
- 👤 Para el dueño: si el 10/01 siguen sin fuente de 2026, conviene que una sesión con red mire a mano Doda, V_ONCE y La Ópera antes del tope del 16/01. _(content/guardian/bitacora.md)_

## Avisos del parte

- 🟡 El repo es una copia corta (shallow): las edades pueden salir falsas. Corré `git fetch --unshallow` y repetí.
