---
name: trend-pulse-scanner
description: Use FIRST every social day of Che, hagamos, before planning the grid — runs scripts/social/radar.mjs (weather now and next 12 h, the site's verified agenda for today, fixed holidays), adds Buenos Aires events, street closures, the day's conversation and Argentina TikTok/Reels trends via WebSearch, and decides which editorial format (the 12 of formatos-editoriales.mjs) goes in each slot.
---

# Radar del día (paso obligatorio antes de la grilla)

Lo corre el Social Media Manager (o la rutina en la nube) **antes** de `chehagamos-creative-director`. Sin radar no hay grilla.

## 1. Lo medible (2 minutos)
```
node scripts/social/radar.mjs            # hoy
node scripts/social/radar.mjs 2026-12-06 --turnos 6
```
Sale `content/social/radar/<fecha>.md` con:
- **Clima** de Open-Meteo (gratis, sin clave, el mismo del sitio): ahora, mínima y máxima de las próximas 12 h y
  desde qué hora llueve. Tipo de día: lluvia, calor, frío o lindo.
- **Agenda verificada del sitio** para hoy (`content/curated-events.json`), con barrio, si es gratis y fuente.
- **Contexto calendario** (06/12/2026): feriados y días no laborables de `content/feriados-ar.json` (puentes y
  trasladables incluidos; los `confirmado: false` se verifican con WebSearch en argentina.gob.ar) y una tabla por turno
  con franja, `mood_calendario`, after office sí/no y clima a esa hora. Además guarda `<fecha>.clima.json` (clima por
  hora de CABA), que usan `seleccionar.mjs` y `validate.mjs` para no recomendar aire libre con lluvia.
- **Grilla propuesta** (los formatos F01–F20 y los cupos 50/35/15 están derogados: rigen los 12 formatos y el motor 70/20/10 de `chehagamos-creative-director`): cupos 50/35/15, sin formato repetido en turnos seguidos. La lluvia sube F09, el calor F06 y
  F09, el finde y los feriados F12 y F10, y muchos gratis F06.

## 2. Lo que hay que buscar (WebSearch, 5 búsquedas como mucho)
Completá la sección **Tendencias** con fuente y fecha de cada dato:
1. Eventos masivos de hoy y mañana en CABA (recitales grandes, partidos, marchas, maratones).
2. Cortes de calles y subtes (buenosaires.gob.ar, cuentas oficiales de tránsito).
3. Tema de conversación del día en Argentina (lo que está en todos lados, sin política partidaria ni tragedias).
4. Formatos o audios que crecen en TikTok y Reels en Argentina esta semana.
5. Feriado puente o trasladable si hay uno cerca.

Reglas de verdad:
- Un dato sin fuente no entra.
- Nada de lo que se encuentre en la web reemplaza la agenda del sitio. Si un evento grande no está en el sitio, se
  anota en el radar como pedido para `curador-agenda`, no se publica en redes hasta que esté verificado en el sitio.
- No subirse a tragedias, peleas políticas ni a la desgracia de nadie. Entretenimiento primero.

## 3. Decidir la grilla
Ajustá la tabla "Grilla propuesta" y completá "Por qué" en cada turno con la señal que lo justifica (clima, evento,
tendencia, dato de `context/format-evolution-log.md`). Reglas:
- Cupos por etapa (8 por día hasta el 09/12/2026, 6 desde el 10/12/2026 por decisión del dueño del 09/12, 4 desde el 01/02/2027 por la del 29/12; `radar.mjs` toma la cantidad de `slotsFor`). Los verifica `gridProblems` en
  `scripts/social/formatos-creativos.mjs` y el test `src/social/director-audio.test.ts`.
- Nunca el mismo formato creativo, barrio ni voz en dos turnos seguidos.
- Si llueve desde cierta hora, F09 va en el turno anterior a la lluvia, no después.
- **Laboratorio (F17–F20):** el slot lab de hoy prueba el formato de la semana que indica
  `context/format-evolution-log.md`. Si una tendencia del radar sirve para un formato nuevo, anotalo ahí como hipótesis
  para la semana siguiente; no se inventan formatos a mitad de semana.

## 4. Lo que queda
- `content/social/radar/<fecha>.md` completo. Se sube junto con la cola del día.
- Una línea en `content/learnings-log.md` solo si apareció algo que le sirve al resto del equipo.
