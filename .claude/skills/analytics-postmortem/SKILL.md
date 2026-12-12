---
name: analytics-postmortem
description: Use to learn from real Che, hagamos social metrics: run scripts/social/postmortem.mjs over the queue plus API data and owner-exported CSVs, find winning patterns (format, time slot, pillar, style, music) and update the shared learnings.
---

# Post-mortem con datos reales

Lo usa `redes-datos` cada día (y el balance de los lunes); el Social Media Manager decide con su informe.

## 1. Correr
```
node scripts/social/postmortem.mjs        → content/social/postmortem.md
```
- Une cada publicación de la cola con sus números de TikTok (`content/social/datos/tiktok.json`). Primero por el
  texto y, si TikTok lo devuelve sin título, por la hora del turno (±3 h).
- Si el dueño baja métricas a mano (exportación de Instagram o TikTok Studio), van como CSV a
  `content/social/datos/csv/` con columnas `fecha,hora,red,vistas,likes,comentarios,compartidos,guardados`.
  Sin nombres de usuario ni datos personales.
- Cuenta solo publicaciones con 48 h o más.

## 2. Leer sin engañarse
- **Menos de 3 publicaciones en un grupo = pista, no conclusión.** El script lo marca así.
- Gana un grupo que supera al promedio en 20 % o más; pierde el que queda 20 % o más abajo.
- Una variable por vez: compará solo publicaciones cuyo `experimento.cambio` sea esa variable. Si cambiaron dos
  cosas a la vez, no hay conclusión.
- Las cuentas son chicas: el alcance de Instagram todavía no sirve para concluir (pocos seguidores). TikTok y YouTube sí.
- Cruzá con el sitio: visitas desde cada red en `content/analytics/latest.json` → `social`.

## 3. Escribir lo aprendido
- En `content/social/aprendizajes.md` (el diario del equipo de redes): fecha, qué ganó y qué perdió, con números, y
  qué se hace distinto mañana.
- En `content/learnings-log.md` (el log compartido de todos los agentes): solo el aprendizaje que sirve fuera de
  redes, en una línea ("Las listas de 5 planes rinden el doble que las historias: también en el blog conviene la lista").
- Lo que gana se repite y se escala; lo que pierde dos veces, se deja (`docs/REDES_PLAYBOOK.md` §8).

## 4. Formatos creativos (F01–F20, derogados: hoy rigen los 12 formatos editoriales) — cada lunes
- `postmortem.mjs` agrupa también por `formatoCreativo`. Con eso, el lunes se completa la sección "Evaluaciones
  semanales" de `context/format-evolution-log.md`: guardados y compartidos por 1.000 vistas y retención de cada
  formato, resultado de cada lab (F17–F20) y qué se promueve o se retira (8 → 6 → 4 por día).
- Las hipótesis de laboratorio de la semana siguiente salen del radar (`trend-pulse-scanner`) y las ejecuta
  `chehagamos-creative-director`.
