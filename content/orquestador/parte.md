# Parte del orquestador · 2026-12-18 11:37 (Buenos Aires)

> Lo escribe `node scripts/orquestador.mjs`. Lo lee el orquestador (`.claude/agents/orquestador.md`), que despacha a
> cada responsable, verifica y le deja al dueño solo lo que necesita una charla o una decisión.

**Estado general: 🔴**

## Redes (relojito)

- 🔴 Turnos de hoy ya vencidos: 1.
  - 08:00 (`publicado/2026-12-18-3.json`): salió 138 min tarde
- 🟢 Fallos de ayer y hoy (`content/social/turnos/`): sin fallos sin recuperar (ayer y hoy)
- 🟡 Puntualidad de la semana: 11/12 al 17/12: 91 % en hora (205 de 226; Instagram 96 %, Facebook 98 %, TikTok (bandeja) 96 %, YouTube 93 %, Threads 71 %). Misma pieza dos veces a la vista: 0. En la red sin registro: 0. Detalle: `node scripts/social/puntualidad.mjs`.
- 🟢 TikTok (lo publica el dueño desde la bandeja): 19 publicados, 1 en bandeja, 0 perdidos (más de 24 h sin publicar) de 20 enviados. Se publican desde la notificación de TikTok.
- 🔴 Cola de las próximas 24 h: faltan 5: 2026-12-18 12:30 (sin pieza); 2026-12-18 15:30 (sin pieza); 2026-12-18 20:30 (sin pieza); 2026-12-18 22:00 (sin pieza); 2026-12-19 08:00 (sin pieza)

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
| 🔴 | Robot de Pinterest (5 pines por día, 10:27 a 20:27) | Redes | sin correr hace 63 h | social-media-manager (scripts/social/pinterest.mjs; credenciales: docs/REDES_CONEXION.md § Pinterest) |
| 🟢 | Rutina de redes (cola del día siguiente) | Redes | al día | social-media-manager |

## Puntualidad de los robots de Actions

> Horario del cron contra la hora en que el robot guardó en main (descontando lo que tarda). 🟢 hasta 30 min, 🟡 hasta 2 h, 🔴 más o no llegó. GitHub atrasa los crons hasta 2 h.

| | Robot | Detalle |
|---|---|---|
| 🟢 | Agenda + Quality Gate | tocaba 12-18 03:30 ART; guardó 12-18 03:59, atraso 17 min |
| 🟢 | Analytics diario | tocaba 12-18 04:30 ART; guardó 12-18 04:47, atraso 15 min |
| 🟡 | Robot guardián | tocaba 12-18 06:00 ART; guardó 12-18 06:59, atraso 48 min |
| 🟢 | Pistas de redes | tocaba 12-18 00:20 ART; guardó 12-18 00:46, atraso 25 min |
| 🔴 | Resumen semanal (lunes) | tocaba 12-14 08:47 ART; guardó 12-14 11:52, atraso 182 min |

- Actions: 10463 min en 2026-12 en 2216 corridas (top 3: CI 5135 min, Subida a Cloudflare 1996 min, Redes 1384 min)

## Experimentos (registro único)

- 16 experimentos para leer esta semana, 8 sin datos (4 con la fecha ya vencida; detalle en content/experimentos.md)

## Sitio en producción

- 🟢 www.chehagamos.com responde (6 páginas clave, la más lenta 439 ms) · 1762 planes en la guía (piso 1000)
- 🔴 Recorrido del robot guardián: 2 páginas con problemas · 1 fuentes caídas
- 🟡 Cobertura de la agenda: 1060 planes vigentes · fuentes abiertas sin leer: Teatrina (desde 2026-12-17, 1 d), AllAccess (desde 2026-12-17, 1 d); ver el resumen de agenda-diaria.yml · Firecrawl: quedan 132 de 1000 hasta el 06/01 (6 por día), curadores en pausa por ritmo

## Números (medición)

🟡 Últimos 7 días contra los 7 anteriores.

| Indicador | Valor |
|---|---|
| Sesiones (7 días) | 158 (▼ 33 %) |
| Sesiones con interacción (7 días) | 109 (▼ 47 %) |
| Tasa de interacción (1 − rebote) | 69 % |
| Permanencia promedio | 302 s (▲ 57 %) |
| Meta del mes | 427 de 2000 (21.4 %) · ritmo 7 d 23/día · hace falta 113/día |
| ↳ Google | 96 sesiones (▼ 32 %) · 50 s · rebote 32 % |
| ↳ Bing | 2 sesiones · 5 s · rebote 100 % |
| ↳ Redes sociales | 27 sesiones (▲ 170 %) · 124 s · rebote 19 % |
| ↳ Directo | 33 sesiones (▼ 60 %) · 41 s · rebote 33 % |
| ↳ Otros sitios | 0 sesiones (▼ 100 %) · 0 s · rebote — % |

- 🟡 Meta del mes fuera de ritmo: proyección 749 contra 2000.
- 🟡 Google cayó 32 % contra la semana anterior.
- 🟡 Directo cayó 60 % contra la semana anterior.

## 👤 Para charlar con el dueño

- 👤 El banco de fotos de referencia de gastronomía (`ref-gastronomia`) está al límite: para sumar más lugares de comer sin foto propia hay que ampliarlo. _(content/gastronomia/bitacora.md)_
