# Parte del orquestador · 2026-12-28 23:38 (Buenos Aires)

> Lo escribe `node scripts/orquestador.mjs`. Lo lee el orquestador (`.claude/agents/orquestador.md`), que despacha a
> cada responsable, verifica y le deja al dueño solo lo que necesita una charla o una decisión.

**Estado general: 🔴**

## Redes (relojito)

- 🔴 Turnos de hoy ya vencidos: 6.
  - 08:00 (`publicado/2026-12-28-3.json`): salió 632 min tarde (threads)
  - 12:30 (`publicado/2026-12-28.json`): salió 482 min tarde (threads)
- 🟡 Fallos de ayer y hoy (`content/social/turnos/`): 1 fallo(s) sin recuperar entre ayer y hoy: threads ×1 (2026-12-27-4: Error validating access token: The session has been invalidated because the user changed t)
- 🔴 Puntualidad de la semana: 21/12 al 27/12: 83 % en hora (161 de 194; Instagram 90 %, Facebook 88 %, TikTok (bandeja) 86 %, YouTube 89 %, Threads 65 %). Misma pieza dos veces a la vista: 0. En la red sin registro: 1. Detalle: `node scripts/social/puntualidad.mjs`.
- 🟢 Pinterest (5 pines por día): hoy 5/5 (tocaban 5 a las 23:38), último pin 2026-12-28 19:20.
- Seguidores (la meta de las redes): Instagram 95 (sin 7 días) · Facebook 3 (+1 en 7 días) · YouTube 27 (+10 en 7 días) · Threads 1 (0 en 7 días) · TikTok 46 (+18 en 7 días)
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
| 🟢 | Agenda + Quality Gate | cron cambiado después de la última hora programada: se mide desde la próxima |
| 🟢 | Analytics diario | cron cambiado después de la última hora programada: se mide desde la próxima |
| 🟢 | Robot guardián | cron cambiado después de la última hora programada: se mide desde la próxima |
| 🟢 | Pistas de redes | cron cambiado después de la última hora programada: se mide desde la próxima |
| 🟢 | Resumen semanal (lunes) | cron cambiado después de la última hora programada: se mide desde la próxima |
| 🔴 | Pistas de Instagram: lectura real | no leyó ninguna (2026-12-28): Meta 100: Unsupported get request. Object with ID '17841440453287173' does not exist, cannot be loaded due to  |
| 🟢 | Métricas de @chehagamos.ba | 28 piezas; 4 reels sin reconocer |
| 🟡 | Agenda desde la PC (Teatrina) | no se pudo medir: la copia del repo es corta (git fetch --unshallow y repetí) |
| 🟡 | Prometido: Reporte diario (08:00) | GitHub no contestó |
| 🟡 | Prometido: Reporte semanal de visitas (lunes 08:15) | GitHub no contestó |
| 🟡 | Prometido: Análisis semanal de contenido (lunes 08:15) | GitHub no contestó |
| 🟢 | Prometido: Resumen de los lunes | content/semanal/2026-12-28.md |

- Actions: 30602 min en 2026-12 en 4110 corridas (top 3: CI 10529 min, Subida a Cloudflare 7453 min, Redes 3993 min)

## Páginas clave en Google

- 🟢 30 páginas clave aparecen bien

## Experimentos (registro único)

- 28 experimentos para leer esta semana, 15 sin datos (18 con la fecha ya vencida; detalle en content/experimentos.md)

## Sitio en producción

- 🟢 www.chehagamos.com responde (6 páginas clave, la más lenta 382 ms) · 2122 planes en la guía (piso 1000)
- 🟢 Recorrido del robot guardián: 2000 páginas sin problemas
- 🟢 Cobertura de la agenda: 1304 planes vigentes · próximos 14 días: 93 % con hora (meta 90) y 60 % con costo confirmado (meta 80) · Firecrawl: quedan 512 de 1000 hasta el 06/01 (58 por día) · gasto del período por quién: curador 48, import-events 5, navegador 0 · lecturas gratis por el navegador propio: 56

## Números (medición)

🟡 Últimos 7 días contra los 7 anteriores.

| Indicador | Valor |
|---|---|
| Sesiones (7 días) | 748 (▲ 286 %) |
| Sesiones con interacción (7 días) | 569 (▲ 318 %) |
| Tasa de interacción (1 − rebote) | 76 % |
| Permanencia promedio | 137 s (▼ 35 %) |
| Meta del mes | 1269 de 2000 (63.5 %) · ritmo 7 d 107/día · hace falta 183/día |
| ↳ Google | 279 sesiones (▲ 125 %) · 71 s · rebote 16 % |
| ↳ Bing | 6 sesiones (=) · 10 s · rebote 67 % |
| ↳ Otros buscadores | 5 sesiones (▲ 400 %) · 45 s · rebote 0 % |
| ↳ IAs (ChatGPT, Perplexity, Gemini, Copilot, Claude) | 316 sesiones (▲ 31500 %) · 55 s · rebote 26 % |
| ↳ Redes sociales | 15 sesiones (▼ 44 %) · 112 s · rebote 33 % |
| ↳ Directo | 126 sesiones (▲ 260 %) · 64 s · rebote 33 % |
| ↳ Las IAs mandan a | /agenda/este-finde (56) · /agenda/hoy (42) · /agenda/fin-de-ano (28) · /agenda/navidad (26) · /agenda/gratis (12) · 58 % a páginas de fecha |
| ↳ Qué hace esa gente | 42 fueron a entradas o a la fuente · 3 compartieron · 3 guardaron |

- 🟡 Meta del mes fuera de ritmo: proyección 1697 contra 2000.
- 🟡 Redes sociales cayó 44 % contra la semana anterior.
- 🟡 Posible robot en Analytics: pantalla 432x984, Spanish, Argentina (San Nicolas de los Arroyos): 3 sesiones, 0 % con interacción, 0 s. Sumar la firma al filtro (docs/AUDITORIA_ANALYTICS.md).

## Mediciones de hoy y vencidas

- 🟢 ninguna para hoy ni vencida.

## Vencimientos y orden

- 🟢 Vencimiento de tokens: 2 al día.
- 🟢 ESTADO.md: 121 líneas, dentro de la regla.

## 👤 Para charlar con el dueño

- 👤 Para el dueño: Commons bloquea la nube con 429 hace días; bajar las fotos desde otra red para que entren escapadas nuevas. _(content/escapadas/bitacora.md)_
- 👤 Para el dueño: igual que ayer, antes del 16/01 conviene que alguien con red mire a mano La Ópera y V_ONCE. _(content/guardian/bitacora.md)_

## Avisos del parte

- 🟡 El repo es una copia corta (shallow): las edades pueden salir falsas. Corré `git fetch --unshallow` y repetí.
