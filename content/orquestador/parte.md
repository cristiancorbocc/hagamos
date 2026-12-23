# Parte del orquestador · 2026-12-23 12:19 (Buenos Aires)

> Lo escribe `node scripts/orquestador.mjs`. Lo lee el orquestador (`.claude/agents/orquestador.md`), que despacha a
> cada responsable, verifica y le deja al dueño solo lo que necesita una charla o una decisión.

**Estado general: 🔴**

## Redes (relojito)

- 🟢 Turnos de hoy ya vencidos: 1, todos salieron en las 5 redes del robot (TikTok, a la bandeja).
- 🟡 Fallos de ayer y hoy (`content/social/turnos/`): 1 fallo(s) sin recuperar entre ayer y hoy: general ×1 (2026-12-23-9: falta el video public/redes/v/2026-12-23-9.mp4)
- 🟡 Puntualidad de la semana: 16/12 al 22/12: 93 % en hora (200 de 214; Instagram 98 %, Facebook 98 %, TikTok (bandeja) 95 %, YouTube 98 %, Threads 79 %). Misma pieza dos veces a la vista: 0. En la red sin registro: 0. Detalle: `node scripts/social/puntualidad.mjs`.
- 🟢 Pinterest (5 pines por día): hoy 2/5 (tocaban 1 a las 12:19), último pin 2026-12-23 11:06.
- Seguidores (la meta de las redes): Instagram 94 (sin 7 días) · Facebook 2 (sin 7 días) · YouTube 17 (sin 7 días) · Threads 1 (sin 7 días) · TikTok 31 (sin 7 días)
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

- Actions: 21683 min en 2026-12 en 3274 corridas (top 3: CI 8125 min, Subida a Cloudflare 4725 min, Redes 2680 min)

## Páginas clave en Google

- 🔴 2 de 30 páginas clave para mirar: 🔴 `/agenda/cur-corporum-solidorum-cierre-nora-fisch`: Google no la tiene indexada (No se ha encontrado (404)) · 🟡 `/agenda/finde-6-y-7-de-febrero`: Google no la tiene indexada (Google no reconoce esta URL). Qué hacer: docs/SEO_GEO.md § Alarma de indexación

## Experimentos (registro único)

- 22 experimentos para leer esta semana, 10 sin datos (10 con la fecha ya vencida; detalle en content/experimentos.md)

## Sitio en producción

- 🟢 www.chehagamos.com responde (6 páginas clave, la más lenta 315 ms) · 1776 planes en la guía (piso 1000)
- 🟡 Recorrido del robot guardián: 1 fuentes caídas
- 🟡 Cobertura de la agenda: 940 planes vigentes · bloqueadas conocidas (403 al robot, las cubre el curador): Teatrina, Palacio Libertad, AllAccess · Firecrawl: quedan 0 de 1000 hasta el 06/01 (0 por día), curadores en pausa por ritmo · gasto del período por quién: navegador 0 · lecturas gratis por el navegador propio: 10

## Números (medición)

🟡 Últimos 7 días contra los 7 anteriores.

| Indicador | Valor |
|---|---|
| Sesiones (7 días) | 232 (▲ 57 %) |
| Sesiones con interacción (7 días) | 168 (▲ 66 %) |
| Tasa de interacción (1 − rebote) | 72 % |
| Permanencia promedio | 179 s (▼ 36 %) |
| Meta del mes | 603 de 2000 (30.2 %) · ritmo 7 d 33/día · hace falta 156/día |
| ↳ Google | 144 sesiones (▲ 82 %) · 42 s · rebote 24 % |
| ↳ Bing | 8 sesiones · 14 s · rebote 63 % |
| ↳ Otros buscadores | 4 sesiones · 51 s · rebote 25 % |
| ↳ IAs (ChatGPT, Perplexity, Gemini, Copilot, Claude) | 10 sesiones · 45 s · rebote 20 % |
| ↳ Redes sociales | 18 sesiones (▼ 18 %) · 195 s · rebote 17 % |
| ↳ Directo | 48 sesiones (▲ 4 %) · 52 s · rebote 40 % |
| ↳ Otros sitios | 0 sesiones (▼ 100 %) · 0 s · rebote — % |

- 🟡 Meta del mes fuera de ritmo: proyección 900 contra 2000.
- 🟡 Posible robot en Analytics: pantalla 432x984, Spanish, Argentina (San Nicolas de los Arroyos, Buenos Aires): 4 sesiones, 0 % con interacción, 2 s. Sumar la firma al filtro (docs/AUDITORIA_ANALYTICS.md).
- 🟡 Posible robot en Analytics: pantalla 440x956, Spanish, Argentina (Buenos Aires): 3 sesiones, 0 % con interacción, 0 s. Sumar la firma al filtro (docs/AUDITORIA_ANALYTICS.md).

## Mediciones de hoy y vencidas

- 🟢 ninguna para hoy ni vencida.

## Vencimientos y orden

- 🟢 Vencimiento de tokens: 2 al día.
- 🟢 ESTADO.md: 119 líneas, dentro de la regla.

## 👤 Para charlar con el dueño

- Nota: `npm run check` falló por el peso del JS (151,0 kB, límite 150 kB), ajeno a Escapadas (igual que el 21/12). Descarté las correcciones de Luján y dejo solo la bitácora. 👤 Para el dueño: bajar el JS inicial por debajo de 150 kB. ✅ Resuelto (22/12, segunda corrida: JS 147,6 kB, check de peso en verde). Pendiente para mañana: aplicar el texto corregido de Luján (sin casa del Virrey, primer tren ni paseos en bote; fuente de apoyo Wikipedia) y verified. _(content/escapadas/bitacora.md)_
- 👤 Para el dueño / redes:** agregar "ubicás" a `.cspell/palabras.txt` o corregir ese texto; frena el check de todos. _(content/gastronomia/bitacora.md)_

## Avisos del parte

- 🟡 El repo es una copia corta (shallow): las edades pueden salir falsas. Corré `git fetch --unshallow` y repetí.
