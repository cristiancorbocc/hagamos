# Parte del orquestador · 2026-12-10 23:37 (Buenos Aires)

> Lo escribe `node scripts/orquestador.mjs`. Lo lee el orquestador (`.claude/agents/orquestador.md`), que despacha a
> cada responsable, verifica y le deja al dueño solo lo que necesita una charla o una decisión.

**Estado general: 🔴**

## Redes (relojito)

- 🟢 Turnos de hoy ya vencidos: 6, todos salieron en las 5 redes.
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
| 🔴 | Revisión visual y flujos del robot (06:00) | UX/UI | sin correr hace 40 h | guardian-ux (qa:visual y qa:flujos en guardian.yml) |
| 🟢 | Guardián de UX/UI (07:15) | UX/UI | al día | guardian-ux |
| 🟢 | Analista SEO/GEO (10:00) | SEO/GEO | al día | analista-seo-geo |
| 🟢 | Reporte de GA4 y Search Console (04:30) | Medición | al día | workflow analytics-diario.yml (secretos GA_*) |
| 🔴 | Informe de datos de redes (06:00) | Redes | sin correr hace 41 h | social-media-manager → redes-datos |
| 🟢 | Robot de Pinterest (5 pines por día, 10:27 a 20:27) | Redes | al día | social-media-manager (scripts/social/pinterest.mjs; credenciales: docs/REDES_CONEXION.md § Pinterest) |
| 🟢 | Rutina de redes (cola del día siguiente) | Redes | al día | social-media-manager |

## Sitio en producción

- 🟢 www.chehagamos.com responde (6 páginas clave, la más lenta 367 ms)
- 🟢 Recorrido del robot guardián: 1003 páginas sin problemas
- 🟡 Cobertura de la agenda: 359 planes vigentes · por debajo del mínimo: Feria 3/10 · fuentes abiertas sin leer: Palacio Libertad (desde 2026-12-08, 2 d), Complejo Teatral de Buenos Aires (desde 2026-12-08, 2 d); ver el resumen de agenda-diaria.yml

## Números (medición)

🟡 Últimos 7 días contra los 7 anteriores.

| Indicador | Valor |
|---|---|
| Sesiones (7 días) | 231 (▲ 437 %) |
| Sesiones con interacción (7 días) | 206 |
| Tasa de interacción (1 − rebote) | 89 % |
| Permanencia promedio | 200 s (▲ 85 %) |
| Meta del mes | 252 de 10000 (2.5 %) · ritmo 7 d 33/día · hace falta 444/día |
| ↳ Google | 135 sesiones · 60 s · rebote 8 % |
| ↳ Redes sociales | 6 sesiones · 5 s · rebote 17 % |
| ↳ Directo | 89 sesiones (▲ 368 %) · 32 s · rebote 13 % |
| ↳ Otros sitios | 4 sesiones · 0 s · rebote 100 % |

- 🟡 Meta del mes fuera de ritmo: proyección 978 contra 10000.

## 👤 Para charlar con el dueño

- Sumadas: Ranchos y su laguna (129 km, 103 min por OSRM; Nominatim -35.51601, -58.3188; banda `dia`+`finde`) y Magdalena y la costa (104 km, 85 min por OSRM; Nominatim -35.08064, -57.51775; banda `dia`+`finde`). Fuentes abiertas hoy: dos notas de Canal 26 (2026/03 y 2026/08) para Ranchos; Infobae (02/10/2026, Parque Costero del Sur) para Magdalena; turismomagdalena.gob.ar abre, pero su dominio no pasa la ortografía (.cspell/palabras.txt está fuera de mi carpeta) y no lo usé: 👤 Para el dueño: sumar 'turismomagdalena' a .cspell/palabras.txt para citar al municipio y ampliar la ficha (casco histórico, estancias, Circuito del Lago). magdalena.gob.ar/turismo dio 503 y brandsen.gob.ar/turismo 404. _(content/escapadas/bitacora.md)_
- 👤 Para el dueño: los sellos Michelin sin dirección frenan la tanda; si podés, habilitá el navegador de Playwright para abrir guide.michelin.com (docs/AGENTES.md). _(content/gastronomia/bitacora.md)_
