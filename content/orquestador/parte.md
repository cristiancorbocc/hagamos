# Parte del orquestador · 2026-12-26 23:38 (Buenos Aires)

> Lo escribe `node scripts/orquestador.mjs`. Lo lee el orquestador (`.claude/agents/orquestador.md`), que despacha a
> cada responsable, verifica y le deja al dueño solo lo que necesita una charla o una decisión.

**Estado general: 🟡**

## Redes (relojito)

- 🟢 Turnos de hoy ya vencidos: 6, todos salieron en las 5 redes del robot (TikTok, a la bandeja).
- 🟢 Fallos de ayer y hoy (`content/social/turnos/`): sin fallos sin recuperar (ayer y hoy)
- 🟡 Puntualidad de la semana: 19/12 al 25/12: 86 % en hora (179 de 207; Instagram 94 %, Facebook 91 %, TikTok (bandeja) 88 %, YouTube 91 %, Threads 70 %). Misma pieza dos veces a la vista: 0. En la red sin registro: 0. Detalle: `node scripts/social/puntualidad.mjs`.
- 🟢 Pinterest (5 pines por día): hoy 5/5 (tocaban 5 a las 23:38), último pin 2026-12-26 19:33.
- Seguidores (la meta de las redes): Instagram 11 (sin 7 días) · Facebook 3 (+2 en 7 días) · YouTube 27 (+13 en 7 días) · Threads 1 (0 en 7 días) · TikTok 40 (+16 en 7 días)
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
| 🟡 | Agenda desde la PC (Teatrina) | no se pudo medir: la copia del repo es corta (git fetch --unshallow y repetí) |

- Actions: 27029 min en 2026-12 en 3706 corridas (top 3: CI 9602 min, Subida a Cloudflare 6212 min, Redes 3577 min)

## Páginas clave en Google

- 🟢 30 páginas clave aparecen bien

## Experimentos (registro único)

- 26 experimentos para leer esta semana, 13 sin datos (19 con la fecha ya vencida; detalle en content/experimentos.md)

## Sitio en producción

- 🟢 www.chehagamos.com responde (6 páginas clave, la más lenta 317 ms) · 1862 planes en la guía (piso 1000)
- 🟢 Recorrido del robot guardián: 2000 páginas sin problemas
- 🟢 Cobertura de la agenda: 1058 planes vigentes · próximos 14 días: 92 % con hora (meta 90) y 57 % con costo confirmado (meta 80) · Firecrawl: quedan 957 de 1000 hasta el 06/01 (88 por día) · gasto del período por quién: curador 42, import-events 2, navegador 0 · lecturas gratis por el navegador propio: 53

## Números (medición)

🟡 Últimos 7 días contra los 7 anteriores.

| Indicador | Valor |
|---|---|
| Sesiones (7 días) | 442 (▲ 165 %) |
| Sesiones con interacción (7 días) | 345 (▲ 205 %) |
| Tasa de interacción (1 − rebote) | 78 % |
| Permanencia promedio | 132 s (▼ 42 %) |
| Meta del mes | 898 de 2000 (44.9 %) · ritmo 7 d 63/día · hace falta 184/día |
| ↳ Google | 195 sesiones (▲ 76 %) · 61 s · rebote 17 % |
| ↳ Bing | 6 sesiones (▲ 100 %) · 7 s · rebote 67 % |
| ↳ Otros buscadores | 4 sesiones · 51 s · rebote 25 % |
| ↳ IAs (ChatGPT, Perplexity, Gemini, Copilot, Claude) | 128 sesiones · 63 s · rebote 20 % |
| ↳ Redes sociales | 12 sesiones (▼ 56 %) · 170 s · rebote 25 % |
| ↳ Directo | 96 sesiones (▲ 269 %) · 62 s · rebote 29 % |

- 🟡 Meta del mes fuera de ritmo: proyección 1276 contra 2000.
- 🟡 Redes sociales cayó 56 % contra la semana anterior.
- 🟡 Posible robot en Analytics: pantalla 432x984, Spanish, Argentina (San Nicolas de los Arroyos): 3 sesiones, 0 % con interacción, 0 s. Sumar la firma al filtro (docs/AUDITORIA_ANALYTICS.md).

## Mediciones de hoy y vencidas

- 🟢 ninguna para hoy ni vencida.

## Vencimientos y orden

- 🟢 Vencimiento de tokens: 2 al día.
- 🟢 ESTADO.md: 130 líneas, dentro de la regla.

## 👤 Para charlar con el dueño

- Nada pendiente que dependa del dueño.

## Avisos del parte

- 🟡 El repo es una copia corta (shallow): las edades pueden salir falsas. Corré `git fetch --unshallow` y repetí.
