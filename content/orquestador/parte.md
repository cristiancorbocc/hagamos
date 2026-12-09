# Parte del orquestador · 2026-12-09 11:59 (Buenos Aires)

> Lo escribe `node scripts/orquestador.mjs`. Lo lee el orquestador (`.claude/agents/orquestador.md`), que despacha a
> cada responsable, verifica y le deja al dueño solo lo que necesita una charla o una decisión.

**Estado general: 🔴**

## Redes (relojito)

- 🟢 Turnos de hoy ya vencidos: 2, todos salieron en las 5 redes.
- 🟡 Cola de las próximas 24 h: todos los turnos tienen pieza y validan.
  - 🟡 feriado 2026-12-25 (Navidad): 1 reservas validan, hacen falta 2
  - 🟡 feriado 2027-01-01 (Año Nuevo): 1 reservas validan, hacen falta 2

## Robots y agentes

| | Quién | Área | Estado | Si falla, lo arregla |
|---|---|---|---|---|
| 🟢 | Robot de agenda + Quality Gate (03:30) | Contenido | al día | guardian-sitio (workflow agenda-diaria.yml) |
| 🟢 | Curador de la agenda (01:00) | Contenido | al día | curador-agenda |
| 🔴 | Curador de Escapadas (01:00) | Contenido | sin correr hace 35 h | curador-escapadas |
| 🟢 | Mejora diaria (09:00) | Producto | al día | rutina mejora diaria (/mejora-diaria) |
| 🟢 | Robot guardián (06:00) | Salud del sitio | al día | guardian-sitio (workflow guardian.yml) |
| 🟢 | Agente guardián (06:30) | Salud del sitio | al día | guardian-sitio |
| 🟢 | Revisión visual y flujos del robot (06:00) | UX/UI | al día | guardian-ux (qa:visual y qa:flujos en guardian.yml) |
| 🟢 | Guardián de UX/UI (07:15) | UX/UI | al día | guardian-ux |
| 🟢 | Analista SEO/GEO (10:00) | SEO/GEO | al día | analista-seo-geo |
| 🟢 | Reporte de GA4 y Search Console (04:30) | Medición | al día | workflow analytics-diario.yml (secretos GA_*) |
| 🟢 | Informe de datos de redes (06:00) | Redes | al día | social-media-manager → redes-datos |
| 🔴 | Robot de Pinterest (5 pines por día, 10:27 a 20:27) | Redes | nunca dejó rastro | social-media-manager (scripts/social/pinterest.mjs; credenciales: docs/REDES_CONEXION.md § Pinterest) |
| 🟢 | Rutina de redes (cola del día siguiente) | Redes | al día | social-media-manager |

## Sitio en producción

- 🟢 www.chehagamos.com responde (6 páginas clave, la más lenta 414 ms)
- 🟢 Recorrido del robot guardián: 893 páginas sin problemas
- 🟡 Cobertura de la agenda: 263 planes vigentes · por debajo del mínimo: total 263/300, Fiesta 11/15, Feria 0/10, Gastronomía 2/10, stand-up 4/10 · fuentes abiertas sin leer: Palacio Libertad (desde 2026-12-08, 1 d), Complejo Teatral de Buenos Aires (desde 2026-12-08, 1 d); ver el resumen de agenda-diaria.yml

## Números (medición)

🟡 Últimos 7 días contra los 7 anteriores.

| Indicador | Valor |
|---|---|
| Sesiones (7 días) | 215 (▲ 1094 %) |
| Sesiones con interacción (7 días) | 199 |
| Tasa de interacción (1 − rebote) | 93 % |
| Permanencia promedio | 210 s (=) |
| Meta del mes | 226 de 10000 (2.3 %) · ritmo 7 d 31/día · hace falta 425/día |
| ↳ Google | 121 sesiones · 62 s · rebote 6 % |
| ↳ Redes sociales | 5 sesiones · 6 s · rebote 20 % |
| ↳ Directo | 90 sesiones (▲ 1186 %) · 33 s · rebote 10 % |
| ↳ Otros sitios | 3 sesiones · 0 s · rebote 100 % |

- 🟡 Meta del mes fuera de ritmo: proyección 939 contra 10000.

## 👤 Para charlar con el dueño

- 👤 Para el dueño: el robot de las 6:00 sigue sin dejar `visual.json`; conviene revisar ese workflow. _(content/ux/bitacora.md)_
