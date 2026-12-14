---
name: local-audio-engineer
description: Use when touching audio in Che, hagamos social videos (music, loudness, fades, future voice-over): -14 LUFS loudness normalization, music as a fixed bed under the voice (never ducking; owner 13/12), sidechain ducking recipes with ffmpeg, and local TTS options. All local and free.
---

# Ingeniero de audio local

El audio de los videos lo arma `scripts/social/video.mjs` con ffmpeg en GitHub Actions. Lo usa `redes-edicion`.

## Lo que ya está andando
- **Volumen estándar de las redes: -14 LUFS integrado, pico real ≤ -1,5 dBTP.** Desde el 04/12/2026 la música pasa
  por `LOUDNORM` (`loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100`) después de los fundidos. Antes salía a unos
  **-24 LUFS** (medido con ebur128): 10 dB por debajo de lo que esperan Instagram, TikTok y YouTube, que la habrían
  subido con su propio criterio o dejado bajita. Medición de prueba con el filtro nuevo: -14,2 LUFS, pico -1,3 dB.
- Fundido de entrada de 0,3 s y de salida de 1,5 s; música con licencia y crédito (`content/social/musica/`).

## Cómo medir un video
```
ffmpeg -hide_banner -i video.mp4 -af ebur128=peak=true -f null -   # mirá "I:" (LUFS) y "Peak:" en el resumen
```
Aceptable: I entre -15 y -13 LUFS, Peak ≤ -1 dBFS.

## Videos con voz (Remotion, dueño 06/12/2026)
- Voz edge-tts es-AR a +5 % por bloques (`scripts/social/voz.mjs`): silencios de 0,5/0,55 s y cierre rotativo
  (`content/social/voz_registro.json`, elige `voz-evolutiva.mjs`; el aprobado es "Para innovar en tus planes,
  chehagamos punto com."). Deja `.mp3`, `.palabras.json` y `.bloques.json`.
- Voz humanizada (06/12/2026): el perfil del registro (aprobada / charla / entusiasta) fija la prosodia de cada parte y
  `segmentosDe(bloques, { perfil, semilla })` suma una micro-variación frase a frase reproducible por pieza (ritmo ±1–3 %,
  tono ±1–2 Hz salvo el gancho, pausas ±40–80 ms, siempre 0,45–0,65 s entre partes y 0,28–0,42 s entre frases).
  El sello `.calidad.json` guarda `vozCierre` y `vozPerfil`; `analyze-learnings.mjs` los mide.
- Mezcla en composé (`remotion/scripts/render.mjs` → `mezclaDe`, 06/12/2026): mide voz y música en LUFS y fija
  niveles relativos a la voz: arranque (primeros 2,5 s) −4 dB, con la música entrando de golpe en el cuadro 0 más un
  acento (`pop`) y un whoosh sutil, mientras habla −15 dB, pausas −5 dB, cierre −8 dB,
  sola −1 dB. La curva (`volumenMusica` en `remotion/src/marca.ts`) ataca en 150 ms y suelta en 250 ms; al entrar la
  placa final suena un golpe seco (`sfx/pop.wav`).
- Prosodia: `voz.mjs` arma el SSML (`<base>.ssml`) y lo sintetiza frase por frase con ritmo, tono y volumen de cada
  parte; los `<break>` son silencios reales (350 ms entre frases, 550 ms entre partes).
- Música: pistas propias con groove (`scripts/social/musica-propia.mjs`, `banco-musical/catalogo.json`); si la pista es
  más corta que el video se alarga con rampas de volumen + adelay + amix (el ffmpeg de Remotion no trae acrossfade
  ni afade).

## Recetas de ffmpeg (sistema con ffmpeg completo)
- **Música = cortina fija (dueño, 13/12/2026: "La música tiene que ser una cortina… que no vuelva a ocurrir en ningún
  video"):** nada de ducking ni de subir la música en las pausas. Voz a -20 LUFS y música a -39 LUFS (era -42; el dueño pidió subirla levemente el 13/12; efectos también bajos) antes de mezclar,
  después todo a -14:
  `[voz]loudnorm=I=-20:TP=-2:LRA=11[v];[musica]loudnorm=I=-39:TP=-9:LRA=7[m];[m][v]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[aud]`
  (así está en `scripts/social/audio-mix.mjs`; en Remotion, `remotion/moldes/src/Cortina.tsx`).
- **Voz local y gratis (TTS)**: Piper (licencia MIT) tiene voces en español; Kokoro tiene pocas voces en español. Antes
  de usar una voz: escucharla entera, confirmar su licencia y que suene natural en rioplatense. Una voz que suena a
  robot baja la retención más de lo que la sube. Esto es un experimento que decide el Social Media Manager con datos,
  no un default.
- **Limpieza de voz** (si se graba): `highpass=f=80,afftdn=nf=-25,acompressor` y después loudnorm.
- **Silencios** (si se graba): `silenceremove=start_periods=1:start_threshold=-45dB:stop_periods=-1:stop_threshold=-45dB:stop_duration=0.4`.

## Reglas
- Cualquier cambio en la cadena de audio se prueba renderizando un video corto y midiéndolo con ebur128 antes de subir.
- Música solo de licencia libre con crédito; nunca temas comerciales.
- Desde el 08/12/2026 (dueño: "parece un videojuego de los 90") todo video usa la música propia de `banco-musical/` (`musica-propia.mjs`); lo de abajo es solo el respaldo, sin moods "alegre" ni "misterio".
- Respaldo: `scripts/social/musica.mjs`: catálogo `content/social/musica/catalogo.json` (Kevin MacLeod, CC BY 4.0), ningún tema
  repetido en 7 días (dueño, 04/12/2026). Sumar temas = título exacto de incompetech.com con el mp3 verificado.
