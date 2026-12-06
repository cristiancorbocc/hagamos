---
name: dynamic-media-fetcher
description: Use when a Che, hagamos social video needs filmed B-roll instead of only still photos: searches free banks (Wikimedia Commons, Pixabay, Coverr) per script scene with scripts/social/broll.mjs, ranks candidates and keeps license and credit.
---

# Buscador de B-roll

Para que los videos no sean solo fotos fijas con zoom. Lo usa `redes-produccion` después de que el guion pasó por
`viral-retention-critic` (que pide interrupciones visuales cada 4 segundos), y `redes-edicion` elige qué clip va.

## Cómo se usa
```
node scripts/social/broll.mjs <fecha>[-N] --escenas "tango en la calle|obelisco de noche|pizza al horno"
node scripts/social/broll.mjs <fecha>[-N] --escenas "…" --bajar     # baja el mejor de cada escena a tmp-broll/
```
Deja `content/social/broll/<fecha>[-N].json` con hasta 8 candidatos por escena: fuente, página, archivo, tamaño,
duración y crédito. Descarta los planos genéricos de gente posando a cámara y ordena primero los de 5 a 30 s, después
los que más huelen a atmósfera (detalle, luz, textura) y, entre ellos, los más altos (más margen para recortar a 9:16).

**Atmósfera primero (06/12/2026):** pedí escenas por categoría — vibra, luz, textura, calle, mesa, arte — con planos
detalle ("cobblestone close up", "neon sign rain", "wine glass pouring"), no "people having fun". Las búsquedas del
banco están en `content/social/banco/busquedas.json` y el filtro en `scripts/social/atmosfera.mjs`. Ningún clip se
repite en 45 días (`visual-history.mjs`).

| Banco | Clave | Licencia y crédito |
|---|---|---|
| Wikimedia Commons | No hace falta | Libre (CC BY, CC BY-SA, dominio público): crédito con autor y licencia |
| Pixabay | `PIXABAY_API_KEY` (secreto de GitHub; corre en Actions) | Licencia de Pixabay; damos crédito igual |
| Coverr | `COVERR_API_KEY` (opcional; se pide por email a Coverr, lo decide el dueño) | Sin atribución obligatoria; damos crédito. Se excluyen los videos hechos con IA y los premium |

## Reglas (no se negocian)
- **Mirá cada clip antes de usarlo** (el primer cuadro y uno del medio). Ejemplo real del 04/12/2026: buscando
  "Buenos Aires night", el primer resultado de Commons era un tranvía de Bruselas.
- **Un lugar concreto solo con un clip de ese lugar.** Lo genérico (gente brindando, pizza al horno, pasos de
  tango) va como ilustrativo, nunca para decir "esto es Güerrín".
- **Nada generado por IA**, nada con marcas de agua, nada con caras en primer plano de gente que no sabe que la
  filman si el clip la expone (preferí planos generales).
- **Alto mínimo 1080 px** (para un vertical 1080×1920 sin pixelar); en el video final, el control de calidad
  (`calidad.mjs`) sigue mandando.
- **Crédito siempre**, en el caption o en la descripción: copiá el campo `credit`.
- `tmp-broll/` no se sube al repositorio; lo que se publica lo arma GitHub Actions.

## Estado
El buscador funciona hoy y deja la lista de candidatos y la descarga para revisión. El formato `paseo` ya usa clips
de **Pixabay** como fondo: en la placa, `"video": { "url": "https://cdn.pixabay.com/…mp4", "start": 0, "height": 1080,
"credit": "Video: … / Pixabay" }` (lo controla `formatPlan.mjs`). Los de Commons y Coverr todavía no entran al video:
es el siguiente paso de ingeniería (anotado en `content/learnings-log.md`).
