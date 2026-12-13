# Parte del orquestador · 2026-12-12 23:33 (Buenos Aires)

> Lo escribe `node scripts/orquestador.mjs`. Lo lee el orquestador (`.claude/agents/orquestador.md`), que despacha a
> cada responsable, verifica y le deja al dueño solo lo que necesita una charla o una decisión.

**Estado general: 🔴**

## Redes (relojito)

- 🟡 Turnos de hoy ya vencidos: 6.
  - 08:00 (`publicado/2026-12-12-3.json`): salió 14 min tarde (threads)
  - 20:30 (`publicado/2026-12-12-8.json`): salió 14 min tarde (threads)
- 🔴 Puntualidad de la semana: 10/12 al 11/12: 88 % en hora (59 de 67; Instagram 92 %, Facebook 92 %, TikTok (bandeja) 87 %, YouTube 85 %, Threads 85 %). Misma pieza dos veces a la vista: 1. En la red sin registro: 0. Detalle: `node scripts/social/puntualidad.mjs`.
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
| 🔴 | Informe de datos de redes (06:00) | Redes | sin correr hace 41 h | social-media-manager → redes-datos |
| 🟢 | Robot de Pinterest (5 pines por día, 10:27 a 20:27) | Redes | al día | social-media-manager (scripts/social/pinterest.mjs; credenciales: docs/REDES_CONEXION.md § Pinterest) |
| 🟢 | Rutina de redes (cola del día siguiente) | Redes | al día | social-media-manager |

## Puntualidad de los robots de Actions

> Horario del cron contra la hora en que el robot guardó en main (descontando lo que tarda). 🟢 hasta 30 min, 🟡 hasta 2 h, 🔴 más o no llegó. GitHub atrasa los crons hasta 2 h.

| | Robot | Detalle |
|---|---|---|
| 🔴 | Agenda + Quality Gate | tocaba 12-12 03:30 ART; guardó 12-12 11:40, atraso 479 min |
| 🔴 | Analytics diario | tocaba 12-12 04:30 ART; guardó 12-12 20:18, atraso 945 min |
| 🔴 | Robot guardián | tocaba 12-12 06:00 ART; guardó 12-12 21:59, atraso 948 min |
| 🔴 | Pistas de redes | tocaba 12-12 00:20 ART y no llegó (van 1393 min) |
| 🟡 | Resumen semanal (lunes) | tocaba 12-07 09:00 ART; guardó 12-07 10:05, atraso 62 min |

- Actions: 6482 min en 2026-12 en 1491 corridas (top 3: CI 3376 min, Avisar a buscadores 987 min, Redes 971 min)

## Experimentos (registro único)

- 13 experimentos para leer esta semana, 10 sin datos (1 con la fecha ya vencida; detalle en content/experimentos.md)

## Sitio en producción

- 🟢 www.chehagamos.com responde (6 páginas clave, la más lenta 404 ms)
- 🟢 Recorrido del robot guardián: 1246 páginas sin problemas
- 🟡 Cobertura de la agenda: 417 planes vigentes · la última corrida del curador no barrió las boleterías (Fever, Ticketek, AllAccess…)

## Números (medición)

🟡 Últimos 7 días contra los 7 anteriores.

| Indicador | Valor |
|---|---|
| Sesiones (7 días) | 230 (▼ 30 %) |
| Sesiones con interacción (7 días) | 199 |
| Tasa de interacción (1 − rebote) | 87 % |
| Permanencia promedio | 222 s (▲ 202 %) |
| Meta del mes | 288 de 5000 (5.8 %) · ritmo 7 d 33/día · hace falta 236/día |
| ↳ Google | 139 sesiones (▲ 1290 %) · 59 s · rebote 12 % |
| ↳ Redes sociales | 11 sesiones (▲ 450 %) · 163 s · rebote 9 % |
| ↳ Directo | 76 sesiones (▲ 65 %) · 39 s · rebote 14 % |
| ↳ Otros sitios | 4 sesiones · 5 s · rebote 75 % |

- 🟡 Meta del mes fuera de ritmo: proyección 948 contra 5000.

## 👤 Para charlar con el dueño

- Nada pendiente que dependa del dueño.
