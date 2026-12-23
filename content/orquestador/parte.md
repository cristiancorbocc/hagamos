# Parte del orquestador · 2026-12-22 23:43 (Buenos Aires)

> Lo escribe `node scripts/orquestador.mjs`. Lo lee el orquestador (`.claude/agents/orquestador.md`), que despacha a
> cada responsable, verifica y le deja al dueño solo lo que necesita una charla o una decisión.

**Estado general: 🔴**

## Redes (relojito)

- 🔴 Turnos de hoy ya vencidos: 6.
  - 12:30 (`publicado/2026-12-22.json`): salió 83 min tarde
  - 15:30 (`publicado/2026-12-22-6.json`): salió 8 min tarde
- 🟢 Fallos de ayer y hoy (`content/social/turnos/`): sin fallos sin recuperar (ayer y hoy)
- 🟡 Puntualidad de la semana: 15/12 al 21/12: 94 % en hora (202 de 216; Instagram 98 %, Facebook 98 %, TikTok (bandeja) 98 %, YouTube 96 %, Threads 79 %). Misma pieza dos veces a la vista: 0. En la red sin registro: 0. Detalle: `node scripts/social/puntualidad.mjs`.
- 🟢 Pinterest (5 pines por día): hoy 5/5 (tocaban 5 a las 23:43), último pin 2026-12-22 19:03.
- Seguidores (la meta de las redes): Instagram 88 (sin 7 días) · Facebook 2 (sin 7 días) · YouTube 17 (sin 7 días) · Threads 1 (sin 7 días) · TikTok 30 (sin 7 días)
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
| 🔴 | Agenda desde la PC (Teatrina) | nunca subió: revisar la tarea de Windows y agenda-pc.log |

- Actions: 18097 min en 2026-12 en 3044 corridas (top 3: CI 7191 min, Subida a Cloudflare 3835 min, Redes 2280 min)

## Páginas clave en Google

- 🟡 sin medir todavía (content/analytics/indexacion.json, workflow "Analytics diario")

## Experimentos (registro único)

- 22 experimentos para leer esta semana, 9 sin datos (4 con la fecha ya vencida; detalle en content/experimentos.md)

## Sitio en producción

- 🟢 www.chehagamos.com responde (6 páginas clave, la más lenta 361 ms) · 1784 planes en la guía (piso 1000)
- 🟡 Recorrido del robot guardián: 1 fuentes caídas
- 🟡 Cobertura de la agenda: 949 planes vigentes · bloqueadas conocidas (403 al robot, las cubre el curador): Teatrina, Palacio Libertad · Firecrawl: quedan 0 de 1000 hasta el 06/01 (0 por día), curadores en pausa por ritmo · gasto del período por quién: navegador 0 · lecturas gratis por el navegador propio: 8

## Números (medición)

🟡 Últimos 7 días contra los 7 anteriores.

| Indicador | Valor |
|---|---|
| Sesiones (7 días) | 221 (▲ 28 %) |
| Sesiones con interacción (7 días) | 160 (▲ 30 %) |
| Tasa de interacción (1 − rebote) | 72 % |
| Permanencia promedio | 200 s (▼ 3 %) |
| Meta del mes | 559 de 2000 (28 %) · ritmo 7 d 32/día · hace falta 145/día |
| ↳ Google | 141 sesiones (▲ 37 %) · 43 s · rebote 26 % |
| ↳ Bing | 7 sesiones · 14 s · rebote 71 % |
| ↳ Otros buscadores | 2 sesiones · 42 s · rebote 50 % |
| ↳ IAs (ChatGPT, Perplexity, Gemini, Copilot, Claude) | 3 sesiones · 82 s · rebote 0 % |
| ↳ Redes sociales | 27 sesiones (▲ 125 %) · 141 s · rebote 15 % |
| ↳ Directo | 46 sesiones (▼ 15 %) · 67 s · rebote 43 % |
| ↳ Otros sitios | 0 sesiones (▼ 100 %) · 0 s · rebote — % |

- 🟡 Meta del mes fuera de ritmo: proyección 879 contra 2000.

## Mediciones de hoy y vencidas

- 🟢 ninguna para hoy ni vencida.

## Vencimientos y orden

- 🟢 Vencimiento de tokens: 2 al día.
- 🟢 ESTADO.md: 114 líneas, dentro de la regla.

## 👤 Para charlar con el dueño

- Nota: `npm run check` falló por el peso del JS (151,0 kB, límite 150 kB), ajeno a Escapadas (igual que el 21/12). Descarté las correcciones de Luján y dejo solo la bitácora. 👤 Para el dueño: bajar el JS inicial por debajo de 150 kB. ✅ Resuelto (22/12, segunda corrida: JS 147,6 kB, check de peso en verde). Pendiente para mañana: aplicar el texto corregido de Luján (sin casa del Virrey, primer tren ni paseos en bote; fuente de apoyo Wikipedia) y verified. _(content/escapadas/bitacora.md)_
- 👤 Para el dueño / redes:** agregar "ubicás" a `.cspell/palabras.txt` o corregir ese texto; frena el check de todos. _(content/gastronomia/bitacora.md)_

## Avisos del parte

- 🟡 El repo es una copia corta (shallow): las edades pueden salir falsas. Corré `git fetch --unshallow` y repetí.
