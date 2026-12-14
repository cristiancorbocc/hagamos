# Parte del orquestador · 2026-12-13 23:33 (Buenos Aires)

> Lo escribe `node scripts/orquestador.mjs`. Lo lee el orquestador (`.claude/agents/orquestador.md`), que despacha a
> cada responsable, verifica y le deja al dueño solo lo que necesita una charla o una decisión.

**Estado general: 🔴**

## Redes (relojito)

- 🟡 Turnos de hoy ya vencidos: 5.
  - 08:00 (`publicado/2026-12-13-3.json`): salió 14 min tarde (threads)
  - 22:00 (`publicado/2026-12-13-4.json`): salió 14 min tarde (threads)
- 🟡 Puntualidad de la semana: 10/12 al 12/12: 89 % en hora (92 de 103; Instagram 90 %, Facebook 95 %, TikTok (bandeja) 91 %, YouTube 90 %, Threads 80 %). Misma pieza dos veces a la vista: 0. En la red sin registro: 0. Detalle: `node scripts/social/puntualidad.mjs`.
- 🟢 TikTok (lo publica el dueño desde la bandeja): 16 publicados, 1 en bandeja, 0 perdidos (más de 24 h sin publicar) de 17 enviados. Se publican desde la notificación de TikTok.
- 🟡 Cola de las próximas 24 h: todos los turnos tienen pieza y validan.
  - 🟡 feriado 2026-12-25 (Navidad): 0 reservas validan, hacen falta 2
  - 🟡 feriado 2027-01-01 (Año Nuevo): 0 reservas validan, hacen falta 2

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
| 🔴 | Agenda + Quality Gate | tocaba 12-13 03:30 ART; guardó 12-13 19:12, atraso 930 min |
| 🔴 | Analytics diario | tocaba 12-13 04:30 ART; guardó 12-13 20:01, atraso 928 min |
| 🔴 | Robot guardián | tocaba 12-13 06:00 ART; guardó 12-13 21:36, atraso 925 min |
| 🔴 | Pistas de redes | tocaba 12-13 00:20 ART; guardó 12-13 14:57, atraso 877 min |
| 🟡 | Resumen semanal (lunes) | tocaba 12-07 09:00 ART; guardó 12-07 10:05, atraso 62 min |

- Actions: 7273 min en 2026-12 en 1626 corridas (top 3: CI 3814 min, Redes 1047 min, Avisar a buscadores 987 min)

## Experimentos (registro único)

- 15 experimentos para leer esta semana, 12 sin datos (1 con la fecha ya vencida; detalle en content/experimentos.md)

## Sitio en producción

- 🟢 www.chehagamos.com responde (6 páginas clave, la más lenta 964 ms)
- 🟢 Recorrido del robot guardián: 1265 páginas sin problemas
- 🟢 Cobertura de la agenda: 440 planes vigentes

## Números (medición)

🟡 Últimos 7 días contra los 7 anteriores.

| Indicador | Valor |
|---|---|
| Sesiones (7 días) | 230 (▼ 30 %) |
| Sesiones con interacción (7 días) | 194 |
| Tasa de interacción (1 − rebote) | 84 % |
| Permanencia promedio | 201 s (▲ 174 %) |
| Meta del mes | 304 de 5000 (6.1 %) · ritmo 7 d 33/día · hace falta 248/día |
| ↳ Google | 140 sesiones (▲ 678 %) · 56 s · rebote 13 % |
| ↳ Redes sociales | 12 sesiones (▲ 300 %) · 175 s · rebote 17 % |
| ↳ Directo | 74 sesiones (▲ 40 %) · 40 s · rebote 18 % |
| ↳ Otros sitios | 4 sesiones · 5 s · rebote 75 % |

- 🟡 Meta del mes fuera de ritmo: proyección 931 contra 5000.

## 👤 Para charlar con el dueño

- 👤 Para el dueño: arreglar el formato de fecha "sept" en la agenda (src/events) o sumarlo al diccionario. _(content/agenda/bitacora.md)_
- 👤 Para el dueño: nada urgente. _(content/gastronomia/bitacora.md)_
