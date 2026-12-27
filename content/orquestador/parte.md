# Parte del orquestador · 2026-12-27 11:48 (Buenos Aires)

> Lo escribe `node scripts/orquestador.mjs`. Lo lee el orquestador (`.claude/agents/orquestador.md`), que despacha a
> cada responsable, verifica y le deja al dueño solo lo que necesita una charla o una decisión.

**Estado general: 🔴**

## Redes (relojito)

- 🟢 Turnos de hoy ya vencidos: 1, todos salieron en las 5 redes del robot (TikTok, a la bandeja).
- 🟢 Fallos de ayer y hoy (`content/social/turnos/`): sin fallos sin recuperar (ayer y hoy)
- 🟡 Puntualidad de la semana: 20/12 al 26/12: 86 % en hora (173 de 201; Instagram 92 %, Facebook 91 %, TikTok (bandeja) 88 %, YouTube 91 %, Threads 70 %). Misma pieza dos veces a la vista: 0. En la red sin registro: 0. Detalle: `node scripts/social/puntualidad.mjs`.
- 🟢 Pinterest (5 pines por día): hoy 1/5 (tocaban 1 a las 11:48), último pin 2026-12-27 10:30.
- Seguidores (la meta de las redes): Instagram 11 (sin 7 días) · Facebook 3 (+2 en 7 días) · YouTube 27 (+10 en 7 días) · Threads 1 (0 en 7 días) · TikTok 43 (+18 en 7 días)
- 🟢 TikTok (lo publica el dueño desde la bandeja): 18 publicados, 1 en bandeja, 0 perdidos (más de 24 h sin publicar) de 19 enviados. Se publican desde la notificación de TikTok.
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
| 🟢 | Agenda + Quality Gate | tocaba 12-27 03:30 ART; guardó 12-27 04:01, atraso 20 min |
| 🟢 | Analytics diario | tocaba 12-27 04:30 ART; guardó 12-27 04:48, atraso 15 min |
| 🟢 | Robot guardián | tocaba 12-27 06:00 ART; guardó 12-27 07:02, atraso 51 min |
| 🟢 | Pistas de redes | tocaba 12-27 00:20 ART; guardó 12-27 00:46, atraso 25 min |
| 🔴 | Resumen semanal (lunes) | tocaba 12-21 08:47 ART; guardó 12-21 11:54, atraso 184 min |
| 🟢 | Agenda desde la PC (Teatrina) | subió hace 1 h |

- Actions: 28476 min en 2026-12 en 3853 corridas (top 3: CI 10012 min, Subida a Cloudflare 6646 min, Redes 3786 min)

## Páginas clave en Google

- 🟡 1 de 30 páginas clave para mirar: 🟡 `/agenda/finde-30-y-31-de-enero`: Google no la relee desde el 16/12. Qué hacer: docs/SEO_GEO.md § Alarma de indexación

## Experimentos (registro único)

- 27 experimentos para leer esta semana, 14 sin datos (21 con la fecha ya vencida; detalle en content/experimentos.md)

## Sitio en producción

- 🟢 www.chehagamos.com responde (6 páginas clave, la más lenta 337 ms) · 2016 planes en la guía (piso 1000)
- 🟢 Recorrido del robot guardián: 2000 páginas sin problemas
- 🟢 Cobertura de la agenda: 1211 planes vigentes · próximos 14 días: 93 % con hora (meta 90) y 58 % con costo confirmado (meta 80) · Firecrawl: quedan 955 de 1000 hasta el 06/01 (93 por día) · gasto del período por quién: curador 42, import-events 4, navegador 0 · lecturas gratis por el navegador propio: 54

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
- 🟢 ESTADO.md: 130 líneas, dentro de la regla.

## 👤 Para charlar con el dueño

- 👤 Para el dueño: bajar las fotos de Salto y Suipacha desde otra red (comando en la bitácora del 26/12) para que entren las dos. _(content/escapadas/bitacora.md)_
- 👤 Para el dueño: si el 10/01 siguen sin fuente de 2026, conviene que una sesión con red mire a mano Doda, V_ONCE y La Ópera antes del tope del 16/01. _(content/guardian/bitacora.md)_
- 👤 Para el dueño: proponemos sumar un botón "+" de Mi lista en cada tarjeta de la agenda (hoy hay que abrir el plan y bajar). _(content/ux/bitacora.md)_
