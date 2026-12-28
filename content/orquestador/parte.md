# Parte del orquestador · 2026-12-28 11:45 (Buenos Aires)

> Lo escribe `node scripts/orquestador.mjs`. Lo lee el orquestador (`.claude/agents/orquestador.md`), que despacha a
> cada responsable, verifica y le deja al dueño solo lo que necesita una charla o una decisión.

**Estado general: 🔴**

## Redes (relojito)

- 🔴 Turnos de hoy ya vencidos: 1.
  - 08:00 (`publicado/2026-12-28-3.json`): salió 64 min tarde (threads)
- 🟡 Fallos de ayer y hoy (`content/social/turnos/`): 2 fallo(s) sin recuperar entre ayer y hoy: threads ×1 (2026-12-27-4: Error validating access token: The session has been invalidated because the user changed t); general ×1 (2026-12-27-8: falta el video public/redes/v/2026-12-27-8.mp4)
- 🔴 Puntualidad de la semana: 21/12 al 27/12: 83 % en hora (161 de 194; Instagram 90 %, Facebook 88 %, TikTok (bandeja) 86 %, YouTube 89 %, Threads 65 %). Misma pieza dos veces a la vista: 0. En la red sin registro: 1. Detalle: `node scripts/social/puntualidad.mjs`.
- 🟢 Pinterest (5 pines por día): hoy 2/5 (tocaban 1 a las 11:45), último pin 2026-12-28 11:31.
- Seguidores (la meta de las redes): Instagram 11 (sin 7 días) · Facebook 3 (+1 en 7 días) · YouTube 27 (+10 en 7 días) · Threads 1 (0 en 7 días) · TikTok 46 (+18 en 7 días)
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
| 🟢 | Agenda + Quality Gate | tocaba 12-28 03:30 ART; guardó 12-28 03:59, atraso 18 min |
| 🟢 | Analytics diario | tocaba 12-28 04:30 ART; guardó 12-28 04:48, atraso 15 min |
| 🟢 | Robot guardián | tocaba 12-28 06:00 ART; guardó 12-28 07:02, atraso 50 min |
| 🟢 | Pistas de redes | tocaba 12-28 00:20 ART; guardó 12-28 00:46, atraso 26 min |
| 🔴 | Resumen semanal (lunes) | tocaba 12-28 08:47 ART y no llegó (van 174 min); lo último fue 12-21 11:54 |
| 🟢 | Agenda desde la PC (Teatrina) | subió hace 1 h |

- Actions: 29530 min en 2026-12 en 3996 corridas (top 3: CI 10271 min, Subida a Cloudflare 7110 min, Redes 3902 min)

## Páginas clave en Google

- 🟡 1 de 30 páginas clave para mirar: 🟡 `/agenda/finde-30-y-31-de-enero`: Google no la relee desde el 16/12. Qué hacer: docs/SEO_GEO.md § Alarma de indexación

## Experimentos (registro único)

- 30 experimentos para leer esta semana, 15 sin datos (21 con la fecha ya vencida; detalle en content/experimentos.md)

## Sitio en producción

- 🟢 www.chehagamos.com responde (6 páginas clave, la más lenta 460 ms) · 2121 planes en la guía (piso 1000)
- 🟢 Recorrido del robot guardián: 2000 páginas sin problemas
- 🟢 Cobertura de la agenda: 1305 planes vigentes · próximos 14 días: 91 % con hora (meta 90) y 59 % con costo confirmado (meta 80) · Firecrawl: quedan 515 de 1000 hasta el 06/01 (55 por día) · gasto del período por quién: curador 44, import-events 5, navegador 0 · lecturas gratis por el navegador propio: 55

## Números (medición)

🟡 Últimos 7 días contra los 7 anteriores.

| Indicador | Valor |
|---|---|
| Sesiones (7 días) | 748 (▲ 286 %) |
| Sesiones con interacción (7 días) | 564 (▲ 315 %) |
| Tasa de interacción (1 − rebote) | 75 % |
| Permanencia promedio | 130 s (▼ 38 %) |
| Meta del mes | 1290 de 2000 (64.5 %) · ritmo 7 d 110/día · hace falta 178/día |
| ↳ Google | 278 sesiones (▲ 124 %) · 69 s · rebote 17 % |
| ↳ Bing | 6 sesiones (=) · 10 s · rebote 67 % |
| ↳ Otros buscadores | 5 sesiones (▲ 400 %) · 45 s · rebote 0 % |
| ↳ IAs (ChatGPT, Perplexity, Gemini, Copilot, Claude) | 317 sesiones (▲ 31600 %) · 54 s · rebote 27 % |
| ↳ Redes sociales | 15 sesiones (▼ 44 %) · 112 s · rebote 33 % |
| ↳ Directo | 148 sesiones (▲ 323 %) · 61 s · rebote 43 % |
| ↳ Las IAs mandan a | /agenda/este-finde (56) · /agenda/hoy (42) · /agenda/fin-de-ano (28) · /agenda/navidad (26) · /agenda/gratis (12) · 58 % a páginas de fecha |
| ↳ Qué hace esa gente | 42 fueron a entradas o a la fuente · 3 compartieron · 3 guardaron |

- 🟡 Meta del mes fuera de ritmo: proyección 1730 contra 2000.
- 🟡 Redes sociales cayó 44 % contra la semana anterior.
- 🟡 Posible robot en Analytics: pantalla 432x984, Spanish, Argentina (San Nicolas de los Arroyos): 3 sesiones, 0 % con interacción, 0 s. Sumar la firma al filtro (docs/AUDITORIA_ANALYTICS.md).

## Mediciones de hoy y vencidas

- 🟡 2 para mirar hoy o vencidas.
  - 🟡 `citas-ias-lunes` (28/12, es hoy): Citas de IAs del lunes (se salteó el 14/12) → content/seo/citas-ias.md
  - 🟡 `evento-filtro-embudo` (28/12, es hoy): Evento `filtro` y embudo de GA4 → Google Analytics 4 (Eventos y Exploración de embudo)

## Vencimientos y orden

- 🟢 Vencimiento de tokens: 2 al día.
- 🟡 ESTADO.md: 136 líneas (la regla es ~120): condensar ESTADO.md.

## 👤 Para charlar con el dueño

- 👤 Para el dueño: Commons bloquea la nube con 429 hace días; bajar las fotos desde otra red para que entren escapadas nuevas. _(content/escapadas/bitacora.md)_
- 👤 Para el dueño: igual que ayer, antes del 16/01 conviene que alguien con red mire a mano La Ópera y V_ONCE. _(content/guardian/bitacora.md)_
- 👤 Para el dueño: sigue pendiente la propuesta de sumar un botón "+" de Mi lista en cada tarjeta de la agenda. _(content/ux/bitacora.md)_
