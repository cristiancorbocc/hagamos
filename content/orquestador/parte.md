# Parte del orquestador · 2026-12-17 23:35 (Buenos Aires)

> Lo escribe `node scripts/orquestador.mjs`. Lo lee el orquestador (`.claude/agents/orquestador.md`), que despacha a
> cada responsable, verifica y le deja al dueño solo lo que necesita una charla o una decisión.

**Estado general: 🔴**

## Redes (relojito)

- 🟡 Turnos de hoy ya vencidos: 6.
  - 08:00 (`publicado/2026-12-17-3.json`): salió 15 min tarde (threads)
  - 12:30 (`publicado/2026-12-17.json`): salió 14 min tarde (threads)
- 🟢 Fallos de ayer y hoy (`content/social/turnos/`): sin fallos sin recuperar (ayer y hoy)
- 🟡 Puntualidad de la semana: 10/12 al 16/12: 92 % en hora (206 de 225; Instagram 96 %, Facebook 98 %, TikTok (bandeja) 96 %, YouTube 93 %, Threads 76 %). Misma pieza dos veces a la vista: 0. En la red sin registro: 0. Detalle: `node scripts/social/puntualidad.mjs`.
- 🟢 TikTok (lo publica el dueño desde la bandeja): 19 publicados, 1 en bandeja, 0 perdidos (más de 24 h sin publicar) de 20 enviados. Se publican desde la notificación de TikTok.
- 🟡 Cola de las próximas 24 h: faltan 6: 2026-12-18 08:00 (sin pieza); 2026-12-18 12:30 (sin pieza); 2026-12-18 15:30 (sin pieza); 2026-12-18 18:30 (sin pieza); 2026-12-18 20:30 (sin pieza); 2026-12-18 22:00 (sin pieza)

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
| 🔴 | Robot de Pinterest (5 pines por día, 10:27 a 20:27) | Redes | sin correr hace 51 h | social-media-manager (scripts/social/pinterest.mjs; credenciales: docs/REDES_CONEXION.md § Pinterest) |
| 🟢 | Rutina de redes (cola del día siguiente) | Redes | al día | social-media-manager |

## Puntualidad de los robots de Actions

> Horario del cron contra la hora en que el robot guardó en main (descontando lo que tarda). 🟢 hasta 30 min, 🟡 hasta 2 h, 🔴 más o no llegó. GitHub atrasa los crons hasta 2 h.

| | Robot | Detalle |
|---|---|---|
| 🟢 | Agenda + Quality Gate | tocaba 12-17 03:30 ART; guardó 12-17 03:52, atraso 11 min |
| 🟢 | Analytics diario | tocaba 12-17 04:30 ART; guardó 12-17 04:48, atraso 16 min |
| 🟡 | Robot guardián | tocaba 12-17 06:00 ART; guardó 12-17 06:59, atraso 47 min |
| 🟢 | Pistas de redes | tocaba 12-17 00:20 ART; guardó 12-17 00:47, atraso 27 min |
| 🔴 | Resumen semanal (lunes) | tocaba 12-14 08:47 ART; guardó 12-14 11:52, atraso 182 min |

- Actions: 9568 min en 2026-12 en 2044 corridas (top 3: CI 4863 min, Subida a Cloudflare 1682 min, Redes 1274 min)

## Experimentos (registro único)

- 14 experimentos para leer esta semana, 9 sin datos (1 con la fecha ya vencida; detalle en content/experimentos.md)

## Sitio en producción

- 🟢 www.chehagamos.com responde (6 páginas clave, la más lenta 388 ms) · 1180 planes en la guía (piso 1000)
- 🟢 Recorrido del robot guardián: 1557 páginas sin problemas
- 🟡 Cobertura de la agenda: 422 planes vigentes · la última corrida del curador no barrió las boleterías (Fever, Ticketek, AllAccess…) · Firecrawl: quedan 403 de 1000 hasta el 06/01 (20 por día)

## Números (medición)

🟡 Últimos 7 días contra los 7 anteriores.

| Indicador | Valor |
|---|---|
| Sesiones (7 días) | 147 (▼ 36 %) |
| Sesiones con interacción (7 días) | 99 (▼ 52 %) |
| Tasa de interacción (1 − rebote) | 67 % |
| Permanencia promedio | 301 s (▲ 51 %) |
| Meta del mes | 397 de 2000 (19.9 %) · ritmo 7 d 21/día · hace falta 107/día |
| ↳ Google | 83 sesiones (▼ 39 %) · 45 s · rebote 39 % |
| ↳ Redes sociales | 27 sesiones (▲ 350 %) · 123 s · rebote 19 % |
| ↳ Directo | 37 sesiones (▼ 57 %) · 39 s · rebote 30 % |
| ↳ Otros sitios | 0 sesiones (▼ 100 %) · 0 s · rebote — % |

- 🟡 Meta del mes fuera de ritmo: proyección 712 contra 2000.
- 🟡 Google cayó 39 % contra la semana anterior.
- 🟡 Directo cayó 57 % contra la semana anterior.

## 👤 Para charlar con el dueño

- 👤 Para el dueño: habilitar el acceso a internet del entorno de la nube para los dominios de salas y de la Ciudad (docs/AGENTES.md). _(content/agenda/bitacora.md)_
- 👤 Para el dueño: toqué fuera de mi lista `src/places/count.ts` (ESCAPADAS_COUNT 69) y `.cspell/palabras.txt` (dominios de fuentes), cambios mínimos que piden los tests. _(content/escapadas/bitacora.md)_
- 👤 Alguien tiene que bajar el CSS a 11 kB o subir el límite en `scripts/check-size.mjs`; mientras tanto el check de main está en rojo y esta tanda espera en la rama. _(content/gastronomia/bitacora.md)_
