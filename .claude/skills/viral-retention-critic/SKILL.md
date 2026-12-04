---
name: viral-retention-critic
description: Use before rendering any Che, hagamos social post (video, versus, paseo, adivina, placas, carousel) to audit retention second by second, demand visual pattern interrupts and reject weak openings. Mandatory gate between the script/plan and production.
---

# Crítico de retención (filtro obligatorio antes de producir)

Lo corre `redes-produccion` (o quien arme el guion) **antes** de `render.mjs`, y `redes-edicion` lo vuelve a pasar con
el video armado (`sheet.mjs <fecha> --animado`). Si el veredicto es RECHAZADO, no se renderiza: se reescribe y se
vuelve a pasar. Como máximo 3 vueltas; si no pasa, esa publicación no sale (mejor dos buenas que cuatro flojas).

Manda sobre este skill: la voz y las reglas de `docs/REDES_PLAYBOOK.md` (sin precios, sin clickbait que no
cumplimos, datos solo del sitio, se entiende sin sonido) y `hagamos-redes-calidad`.

## 1. Apertura (0 a 2 s): la placa 1 decide todo
Rechazá si falla cualquiera:
- **Se entiende en 1 segundo sin sonido**: 3 a 8 palabras grandes, una sola idea.
- **Tensión o curiosidad concreta**: una pregunta, un contraste, un número o una situación reconocible
  ("Viernes, 22 h. ¿Pizza de parado o sentado?"). Nada de "Hoy te traemos…", "¿Sabías que…?" genérico,
  "Los mejores planes" sin más, ni el logo primero.
- **Promesa que el video cumple** (si dice "3 planes gratis", hay 3 y son gratis según el sitio).
- **Palabra buscable** cuando se pueda (Buenos Aires, finde, gratis, el barrio): ayuda a `social-seo-packager`.

Fórmulas de gancho que suelen funcionar (elegí una y nombrala en la crítica): número primero · contraste A o B ·
situación porteña reconocible · pregunta que el video contesta · mito o "lo que nadie te dice" (solo si el dato es
real y con fuente) · antes y después · "si te gusta X, andá a Y" · cuenta regresiva · ubicación + momento
("Domingo en San Telmo") · desafío ("¿Adivinás qué es?").

## 2. Auditoría cada 4 segundos
Armá una tabla por tramo (0-4 s, 4-8 s, 8-12 s…) con: qué se ve · qué texto hay · qué cambia · riesgo de que se vaya.
En cada tramo tiene que pasar **al menos una interrupción visual** (pattern interrupt):
- cambio de foto o de plano, zoom o paneo que cambia de dirección;
- texto nuevo que aparece (número, respuesta, giro);
- cambio de color o de estilo de placa;
- revelación (la respuesta del "adivina", el ganador del versus);
- B-roll filmado (`dynamic-media-fetcher`) entre fotos fijas.
Rechazá un tramo de 4 s donde no cambia nada, o con más de 12 palabras en pantalla.

## 3. Cierre
- Última placa: una pregunta fácil de contestar en comentarios o "guardalo/mandáselo a…", y chehagamos.com.
- El cierre devuelve al gancho (loop): si empezó con una pregunta, la respuesta o la pregunta al público al final.

## 4. Veredicto (formato fijo, en el pizarrón del equipo y en la respuesta al manager)
```
CRÍTICA DE RETENCIÓN — <fecha>-<N> · <formato>
Gancho: <fórmula> · nota 1-5 · por qué
Tramos: 0-4 ✓ (interrupción: …) · 4-8 ✗ (nada cambia) · …
Cierre: ✓/✗
Veredicto: APROBADO / RECHAZADO
Cambios obligatorios: 1) … 2) …
```
Aprobado = gancho 4 o 5, ningún tramo ✗ y cierre ✓.

## 5. Después de publicar
A las 48 h, `analytics-postmortem` dice si el gancho ganó. Anotá en `content/social/aprendizajes.md` y en
`content/learnings-log.md` qué fórmula de gancho ganó o perdió, con números, para afinar este filtro.
