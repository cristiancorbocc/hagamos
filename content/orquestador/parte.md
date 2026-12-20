# Parte del orquestador · 2026-12-19 23:35 (Buenos Aires)

> Lo escribe `node scripts/orquestador.mjs`. Lo lee el orquestador (`.claude/agents/orquestador.md`), que despacha a
> cada responsable, verifica y le deja al dueño solo lo que necesita una charla o una decisión.

**Estado general: 🔴**

## Redes (relojito)

- 🟡 Turnos de hoy ya vencidos: 6.
  - 12:30 (`publicado/2026-12-19.json`): salió 15 min tarde (threads)
  - 20:30 (`publicado/2026-12-19-8.json`): salió 12 min tarde (threads)
- 🟢 Fallos de ayer y hoy (`content/social/turnos/`): sin fallos sin recuperar (ayer y hoy)
- 🟡 Puntualidad de la semana: 12/12 al 18/12: 92 % en hora (202 de 220; Instagram 95 %, Facebook 98 %, TikTok (bandeja) 98 %, YouTube 96 %, Threads 73 %). Misma pieza dos veces a la vista: 0. En la red sin registro: 0. Detalle: `node scripts/social/puntualidad.mjs`.
- 🟢 Pinterest (5 pines por día): hoy 5/5 (tocaban 5 a las 23:35), último pin 2026-12-19 20:33.
- Seguidores (la meta de las redes): Instagram 79 (sin 7 días) · Facebook 1 (sin 7 días) · YouTube 14 (sin 7 días) · Threads 1 (sin 7 días) · TikTok 24 (sin 7 días)
- 🟢 TikTok (lo publica el dueño desde la bandeja): 19 publicados, 1 en bandeja, 0 perdidos (más de 24 h sin publicar) de 20 enviados. Se publican desde la notificación de TikTok.
- 🟢 Cola de las próximas 24 h: todos los turnos tienen pieza y validan.

## Robots y agentes

| | Quién | Área | Estado | Si falla, lo arregla |
|---|---|---|---|---|
| 🟢 | Robot de agenda + Quality Gate (03:30) | Contenido | al día | guardian-sitio (workflow agenda-diaria.yml) |
| 🟢 | Curador de la agenda (01:00) | Contenido | al día | curador-agenda |
| 🔴 | Curador de Escapadas (01:00) | Contenido | sin correr hace 36 h | curador-escapadas |
| 🟢 | Curador gastronómico (15:00) | Contenido | al día | curador-gastronomico |
| 🟢 | Mejora diaria (09:00) | Producto | al día | rutina mejora diaria (/mejora-diaria) |
| 🟢 | Robot guardián (06:00) | Salud del sitio | al día | guardian-sitio (workflow guardian.yml) |
| 🟢 | Agente guardián (06:30) | Salud del sitio | al día | guardian-sitio |
| 🟢 | Revisión visual y flujos del robot (06:00) | UX/UI | al día | guardian-ux (qa:visual y qa:flujos en guardian.yml) |
| 🟢 | Guardián de UX/UI (07:15) | UX/UI | al día | guardian-ux |
| 🟢 | Analista SEO/GEO (10:00) | SEO/GEO | al día | analista-seo-geo |
| 🟢 | Reporte de GA4 y Search Console (04:30) | Medición | al día | workflow analytics-diario.yml (secretos GA_*) |
| 🔴 | Informe de datos de redes (06:00) | Redes | sin correr hace 41 h | social-media-manager → redes-datos |
| 🟢 | Robot de Pinterest (5 pines por día, 10:27 a 20:27) | Redes | al día | social-media-manager (scripts/social/pinterest.mjs; credenciales: docs/REDES_CONEXION.md § Pinterest) |
| 🟢 | Rutina de redes (cola del día siguiente) | Redes | al día | social-media-manager |

## Puntualidad de los robots de Actions

> Horario del cron contra la hora en que el robot guardó en main (descontando lo que tarda). 🟢 hasta 30 min, 🟡 hasta 2 h, 🔴 más o no llegó. GitHub atrasa los crons hasta 2 h.

| | Robot | Detalle |
|---|---|---|
| 🔴 | Agenda + Quality Gate | tocaba 12-19 03:30 ART; guardó 12-19 09:50, atraso 369 min |
| 🟢 | Analytics diario | tocaba 12-19 04:30 ART; guardó 12-19 04:48, atraso 15 min |
| 🟢 | Robot guardián | tocaba 12-19 06:00 ART; guardó 12-19 07:02, atraso 50 min |
| 🟢 | Pistas de redes | tocaba 12-19 00:20 ART; guardó 12-19 00:49, atraso 28 min |
| 🟢 | Resumen semanal (lunes) | cron cambiado después de la última hora programada: se mide desde la próxima |
| 🟡 | Agenda desde la PC (Teatrina) | no sube hace 37 h: prender la PC o mirar C:\Users\ACER\HAGAMOS_agenda-pc\agenda-pc.log |

- Actions: 12019 min en 2026-12 en 2396 corridas (top 3: CI 5512 min, Subida a Cloudflare 2432 min, Redes 1554 min)

## Experimentos (registro único)

- 20 experimentos para leer esta semana, 11 sin datos (3 con la fecha ya vencida; detalle en content/experimentos.md)

## Sitio en producción

- 🟢 www.chehagamos.com responde (6 páginas clave, la más lenta 461 ms) · 1643 planes en la guía (piso 1000)
- 🔴 Recorrido del robot guardián: 3 páginas con problemas
- 🔴 Cobertura de la agenda: 923 planes vigentes · la última corrida del curador no barrió las boleterías (Fever, Ticketek, AllAccess…) · bloqueadas conocidas (403 al robot, las cubre el curador): AllAccess, Teatrina, Palacio Libertad · Firecrawl: quedan 0 de 1000 hasta el 06/01 (0 por día), curadores en pausa por ritmo · gasto del período por quién: navegador 0 · lecturas gratis por el navegador propio: 1

## Números (medición)

🟡 Últimos 7 días contra los 7 anteriores.

| Indicador | Valor |
|---|---|
| Sesiones (7 días) | 167 (▼ 27 %) |
| Sesiones con interacción (7 días) | 113 (▼ 43 %) |
| Tasa de interacción (1 − rebote) | 68 % |
| Permanencia promedio | 230 s (▲ 4 %) |
| Meta del mes | 457 de 2000 (22.9 %) · ritmo 7 d 24/día · hace falta 119/día |
| ↳ Google | 111 sesiones (▼ 20 %) · 47 s · rebote 32 % |
| ↳ Bing | 3 sesiones · 3 s · rebote 100 % |
| ↳ Redes sociales | 27 sesiones (▲ 145 %) · 128 s · rebote 19 % |
| ↳ Directo | 28 sesiones (▼ 63 %) · 42 s · rebote 43 % |
| ↳ Otros sitios | 0 sesiones (▼ 100 %) · 0 s · rebote — % |

- 🟡 Meta del mes fuera de ritmo: proyección 769 contra 2000.
- 🟡 Directo cayó 63 % contra la semana anterior.

## 👤 Para charlar con el dueño

- 👤 Para el dueño: el banco de fotos de referencia de comer está lleno; hay que ampliarlo (`ref-gastronomia`) o conseguir fotos exactas de Commons para seguir sumando. _(content/gastronomia/bitacora.md)_
