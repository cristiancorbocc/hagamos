# Scorecard de Che, hagamos

Tablero de producto: **12 aspectos, cada uno de 1 a 10**, y qué tiene que pasar (con número) para que valga 10.
Lo lee y actualiza la rutina **Mejora diaria** (skill `daily-product-growth-engine`): una nota solo cambia con un
dato nuevo, y cada día salen propuestas para subir la más baja y las dos que tocan por rotación. Creado por pedido
del dueño el 11/12/2026 ("un producto de 10 puntos en todos los aspectos, con mejoras constantes").

**Norte (resultado, no aspecto):** visitas del mes. Hoy 271 en diciembre al 10/12 contra la meta de 10.000.
Los 12 aspectos son las palancas que lo mueven.

## Notas de hoy · 11/12/2026 · promedio 4,5

| # | Aspecto | Nota | Dato de hoy (fuente) | 10 es… | Responsable que lo mueve solo |
|---|---|---|---|---|---|
| A1 | Agenda: cobertura y frescura | 6 | 359 planes vigentes, 110 en los próximos 3 días; Feria 3/10 del mínimo; 2 fuentes sin leer desde el 08/12 (`content/orquestador/parte.md`) | ≥1.000 planes vigentes, todas las categorías sobre su mínimo, los 48 barrios con ≥5 planes en la semana, 0 vencidos a la vista | `curador-agenda`, `agenda-diaria.yml` |
| A2 | Lugares y escapadas | 5 | 317 lugares, 34 escapadas (`src/places/`, `src/escapadas/`) | ≥1.000 lugares con ≥10 por barrio en los 48; ≥100 escapadas | `curador-gastronomico`, `curador-escapadas`, Mejora diaria |
| A3 | Verdad y confianza | 8 | Guardián: 0 problemas en 1.033 páginas, 0 fuentes caídas; Quality Gate diario | 100 % con fuente de ≤90 días, revisión rotativa al día, 0 errores reportados por la gente | `guardian-sitio`, `revision-rotativa.mjs` |
| A4 | Fotos reales | 4 | 69 de 317 lugares y 310 de 346 actividades muestran la placa, no una foto (`context/growth-snapshot.md`) | 100 % de fichas con foto real (exacta o de referencia), 0 placas a la vista | Mejora diaria (`zero-attribution-image-pipeline`) |
| A5 | UX/UI y accesibilidad | 8 | 17/20 en las 4 últimas superficies (`content/ux/bitacora.md`) | 20/20 en todas las superficies, 0 fallas en `qa:flujos` | `guardian-ux` |
| A6 | Velocidad y técnica | 7 | Rendimiento 3/4 en la revisión de UX; 0 errores de SEO técnico | 4/4 en todas las superficies; Core Web Vitals en verde en celular | `guardian-ux`, `guardian-sitio` |
| A7 | Google (SEO) | 3 | 142 visitas orgánicas en diciembre; las mejores páginas en posición 8–9 (`content/seo/prioridades.md`) | Top 3 en las 50 búsquedas clave de "qué hacer en Buenos Aires" (fechas, barrios, gratis, hoy, finde) | `analista-seo-geo` |
| A8 | IAs (ChatGPT, Perplexity, AI Overviews) | 1 | 0 sesiones desde IAs; 0 de 5 búsquedas medibles nos citan (`content/seo/citas-ias.md`) | Citados en ≥60 % de las 25 búsquedas del tablero; IAs ≥5 % de las visitas | `analista-seo-geo` (`geo-aeo-architect`) |
| A9 | Redes y comunidad | 2 | Instagram 15 seguidores, 44 vistas promedio; TikTok 108; redes traen 10 visitas en el mes | Redes ≥20 % de las visitas y crecimiento de seguidores todas las semanas en las 5 redes | `social-media-manager` y su equipo |
| A10 | Retención y recomendación | 6 | Tasa de interacción 89 %, permanencia 200 s; directo creciendo (`content/orquestador/parte.md`). Falta medir cuántos vuelven | ≥30 % de la gente vuelve en 30 días; compartir por WhatsApp medido y creciendo | Mejora diaria (propuestas UX) |
| A11 | Turistas (inglés) | 3 | Hay páginas en inglés (What's on, day trips, walks, guía de Navidad); sin dato propio de visitas en inglés | Todo lo indexable clave en inglés con `alternate`; turistas ≥15 % de las visitas | `analista-seo-geo`, Mejora diaria |
| A12 | Negocio (ingresos) | 1 | Modelo decidido el 07/12 (afiliados → Destacados para salas → Concierge), ningún link activo (`DECISIONS.md`, `docs/AFILIADOS.md`) | Ingresos recurrentes que cubren los costos y crecen todos los meses, sin romper la confianza | Dueño (cuentas y acuerdos); Claude propone |

Cómo se pone una nota: 10 = cumple todo lo de "10 es…"; cada punto menos, una parte clara que falta. Sin dato,
la nota no sube ("falta medir" también es una propuesta válida). Nunca se inventa un número.

## Rotación (para que todos los aspectos reciban propuestas)

Cada día: **la nota más baja** + **dos por rotación**. En 6 días pasan los 12.

| Día | Rotación |
|---|---|
| Lunes | A1 Agenda · A7 Google |
| Martes | A2 Lugares · A8 IAs |
| Miércoles | A3 Verdad · A9 Redes |
| Jueves | A4 Fotos · A10 Retención |
| Viernes | A5 UX/UI · A11 Turistas |
| Sábado | A6 Velocidad · A12 Negocio |
| Domingo | Las dos notas más bajas después de la del día (nada se repite) |

## Historial (una línea por día que cambie alguna nota)

- 11/12/2026: primera foto. Promedio 4,5. Las más bajas: A8 IAs (1), A12 Negocio (1), A9 Redes (2).
