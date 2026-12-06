---
name: watch
description: Manual local video review (QA of our own renders, benchmarking reference Reels/TikToks) with few ffmpeg frames. Never in workflows.
---

# watch: mirar un video con pocos cuadros

Creada el 06/12/2026 (pedido del dueño). **Solo uso manual en sesiones locales.** Prohibido llamarla desde
`.github/workflows/` (`redes.yml`, `ci.yml` ni ninguno): `npm run seguridad` frena cualquier workflow que la nombre.

## Comando

```
node .claude/skills/watch/watch.mjs <video.mp4>              # 1 cuadro cada 2 s (por defecto) + hoja.jpg
node .claude/skills/watch/watch.mjs <video.mp4> --cada 1.5   # 1 cuadro cada 1,5 s (mínimo 1 s, máximo 40 cuadros)
node .claude/skills/watch/watch.mjs <video.mp4> --cortes     # segundos de cada corte y duración media del plano
node .claude/skills/watch/watch.mjs <video.mp4> --audio      # audio.wav 16 kHz mono para escuchar o medir
node .claude/skills/watch/watch.mjs --limpiar                # borra todo lo extraído: SIEMPRE al terminar
```

- Todo va a `/tmp/watch-audit/<video>/` (en Windows, `%TEMP%\watch-audit\`), nunca al repo.
- ffmpeg: el del sistema o, si no hay, el que trae Remotion (`remotion/node_modules/@remotion/compositor-*`).
  `FFMPEG_PATH` lo fuerza. Sin dependencias nuevas (la hoja usa `sharp`, que ya está).
- **Mirá primero `hoja.jpg`** (una sola imagen con todos los cuadros, el segundo de cada uno y la zona segura 9:16
  punteada en celeste: 250 px arriba, 420 abajo, 140 a la derecha, de `docs/REDES_PLAYBOOK.md`). Abrí un
  `f_###.jpg` (540 px) solo si hace falta leer un detalle. Así el contexto no se llena de imágenes.

## Uso 1: QA visual de renders propios

Antes de aprobar un Reel o una prueba (por ejemplo `/tmp/test-reel-v2.mp4` o `reports/redes-editorial-prueba/`):
- tarjetas o placas sin foto, cuadros negros o vacíos;
- textos cortados, encimados o fuera de la zona punteada (franja de abajo y columna de botones);
- subtítulos con palabras pegadas, desfasados del plano o que siguen arriba de la placa de cierre;
- gancho: el cuadro 0,0 s tiene que decir algo (si arranca sin texto, el gancho llega tarde);
- `--cortes`: ritmo (plano medio de 1,5 a 3 s en Reels); `--audio` si hay dudas de volumen o música.
Devolvé la lista con el segundo exacto de cada problema y el archivo que lo genera (`video.mjs`, `remotion/`).

## Uso 2: benchmarking de referencias

Cuando el dueño pasa un video de TikTok/Reels de referencia: se analiza **solo un archivo local**. Los links no se
descargan desde acá (términos de las redes y derechos): pedile que lo baje él. Sacá estructura, no contenido:
- gancho: qué pasa en el primer segundo y medio (texto, movimiento, pregunta);
- ritmo: `--cortes` → cantidad de cortes y plano medio;
- composición: dónde va el texto, tamaño relativo, colores, uso de la zona segura;
- cierre: llamado a la acción y en qué segundo.
Nunca copiar textos, música ni imágenes de la referencia; lo aprendido va a `content/social/datos/LEARNINGS.md` con
fecha y "benchmark".

## Al terminar

`node .claude/skills/watch/watch.mjs --limpiar` y confirmar que no quedó nada en `/tmp/watch-audit/`.

## Bitácora

- 06/12/2026: prueba sobre `reports/redes-editorial-prueba/reel-micro-itinerario.mp4` (no existía
  `/tmp/test-reel-v2.mp4`). 14,5 s, 10 cuadros cada 1,5 s, 9 cortes (plano medio 1,5 s). Encontró: 0,0 s sin texto
  (gancho tarde); en 7,5 s "Evitá la fila…" encimado con otro texto y bajo la franja de 420 px; nombres de paradas y
  descripciones (Mercado, Mafalda, El Federal) dentro de la franja de abajo; en 12 y 13,5 s los subtítulos del
  Federal siguen sobre la placa "Guardalo".
- 06/12/2026: `test-reel-v2.mp4` (23,2 s, 16 cuadros, plano medio 2,1 s): v2 corrige gancho y zonas; quedan
  entradas de texto cortadas en transiciones, subtítulo "punto com" y el 3 tapando al 2 en el mini-mapa.
- 06/12/2026 (dueño, "Oka"): queda solo para archivos locales; no se agregan descargas de links de redes.
