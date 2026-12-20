# Parte del orquestador · 2026-12-20 11:48 (Buenos Aires)

> Lo escribe `node scripts/orquestador.mjs`. Lo lee el orquestador (`.claude/agents/orquestador.md`), que despacha a
> cada responsable, verifica y le deja al dueño solo lo que necesita una charla o una decisión.

**Estado general: 🟡**

## Redes (relojito)

- 🟡 Turnos de hoy ya vencidos: 1.
  - 08:00 (`publicado/2026-12-20-3.json`): salió 16 min tarde (threads)
- 🟢 Fallos de ayer y hoy (`content/social/turnos/`): sin fallos sin recuperar (ayer y hoy)
- 🟡 Puntualidad de la semana: 13/12 al 19/12: 92 % en hora (198 de 215; Instagram 98 %, Facebook 98 %, TikTok (bandeja) 98 %, YouTube 96 %, Threads 72 %). Misma pieza dos veces a la vista: 0. En la red sin registro: 0. Detalle: `node scripts/social/puntualidad.mjs`.
- 🟢 Pinterest (5 pines por día): hoy 1/5 (tocaban 1 a las 11:48), último pin 2026-12-20 10:30.
- Seguidores (la meta de las redes): Instagram 81 (sin 7 días) · Facebook 1 (sin 7 días) · YouTube 15 (sin 7 días) · Threads 1 (sin 7 días) · TikTok 24 (sin 7 días)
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
| 🟢 | Agenda + Quality Gate | tocaba 12-20 03:30 ART; guardó 12-20 03:58, atraso 17 min |
| 🟢 | Analytics diario | tocaba 12-20 04:30 ART; guardó 12-20 04:49, atraso 16 min |
| 🟢 | Robot guardián | tocaba 12-20 06:00 ART; guardó 12-20 07:02, atraso 50 min |
| 🟢 | Pistas de redes | tocaba 12-20 00:20 ART; guardó 12-20 00:48, atraso 27 min |
| 🟢 | Resumen semanal (lunes) | cron cambiado después de la última hora programada: se mide desde la próxima |
| 🟡 | Agenda desde la PC (Teatrina) | no sube hace 49 h: prender la PC o mirar C:\Users\ACER\HAGAMOS_agenda-pc\agenda-pc.log |

- Actions: 13424 min en 2026-12 en 2587 corridas (top 3: CI 5922 min, Subida a Cloudflare 2757 min, Redes 1721 min)

## Experimentos (registro único)

- 21 experimentos para leer esta semana, 13 sin datos (detalle en content/experimentos.md)

## Sitio en producción

- 🟢 www.chehagamos.com responde (6 páginas clave, la más lenta 314 ms) · 1503 planes en la guía (piso 1000)
- 🟢 Recorrido del robot guardián: 1932 páginas sin problemas
- 🟡 Cobertura de la agenda: 763 planes vigentes · bloqueadas conocidas (403 al robot, las cubre el curador): AllAccess, Teatrina, Palacio Libertad · Firecrawl: quedan 0 de 1000 hasta el 06/01 (0 por día), curadores en pausa por ritmo · gasto del período por quién: navegador 0 · lecturas gratis por el navegador propio: 3

## Números (medición)

🟡 Últimos 7 días contra los 7 anteriores.

| Indicador | Valor |
|---|---|
| Sesiones (7 días) | 188 (▼ 18 %) |
| Sesiones con interacción (7 días) | 130 (▼ 33 %) |
| Tasa de interacción (1 − rebote) | 69 % |
| Permanencia promedio | 211 s (▲ 5 %) |
| Meta del mes | 492 de 2000 (24.6 %) · ritmo 7 d 27/día · hace falta 126/día |
| ↳ Google | 125 sesiones (▼ 11 %) · 47 s · rebote 30 % |
| ↳ Bing | 5 sesiones · 18 s · rebote 60 % |
| ↳ Otros buscadores | 1 sesiones · 4 s · rebote 100 % |
| ↳ Redes sociales | 27 sesiones (▲ 125 %) · 130 s · rebote 15 % |
| ↳ Directo | 30 sesiones (▼ 59 %) · 54 s · rebote 43 % |
| ↳ Otros sitios | 0 sesiones (▼ 100 %) · 0 s · rebote — % |

- 🟡 Meta del mes fuera de ritmo: proyección 816 contra 2000.
- 🟡 Directo cayó 59 % contra la semana anterior.

## Mediciones de hoy y vencidas

- 🟢 ninguna para hoy ni vencida.

## Vencimientos y orden

- 🟢 Vencimiento de tokens: 2 al día.
- 🟢 ESTADO.md: 81 líneas, dentro de la regla.

## 👤 Para charlar con el dueño

- 👤 Para el dueño: el banco de fotos de referencia de comer está lleno; hay que ampliarlo (`ref-gastronomia`) o conseguir fotos exactas de Commons para seguir sumando. _(content/gastronomia/bitacora.md)_
