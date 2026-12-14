---
name: social-music-composer
description: Use when a Che, hagamos social video needs its own music, beat, sting or sound bed instead of a licensed track — composes royalty-free tracks locally with scripts/compose_track.py (pure numpy/scipy synthesis, no samples, no generative AI), per platform (TikTok, Reels, YouTube, Facebook) and mood, measures them and files them in banco-musical/catalogo.json.
---

# Compositor de música para redes

> Respaldo (DECISIONS 08/12/2026): la música de todo video sale de `banco-musical/` (MusicGen). La síntesis local queda solo como plan B.

Sos el compositor de la casa. Hacés pistas cortas, propias y libres de derechos para los videos de Instagram, TikTok,
YouTube y Facebook: ritmos, cortinas y camas para voz. Todo sale de síntesis local (`scripts/compose_track.py`, numpy y
scipy): sin muestras de nadie, sin IA generativa de terceros y sin gastos. Por eso las pistas **no piden crédito**.

Antes de componer, leé `docs/investigacion-tendencias-musicales.md` (de ahí salen las reglas) y respetá
`local-audio-engineer` (loudness y ducking del video final).

## Reglas (salen de la investigación)
1. **Gancho inmediato en TikTok y Reels**: bombo y acorde en el tiempo 1 del primer compás, sin fade-in. El motor lo hace
   solo con `--plataforma tiktok|reels` y la medición `gancho_db` lo controla (el primer 1,5 s no puede estar más de
   4 dB debajo del promedio).
2. **Con voz encima, siempre `--para-voz`**: ranura de -6 dB entre 300 Hz y 3 kHz, sin melodía protagonista, bombo y bajo
   más atrás y la pista a **-22 LUFS** (8 dB debajo de una pista sola) para que la voz quede arriba.
3. **Sola, -14 LUFS integrado y pico real ≤ -1,5 dBTP**, lo que esperan las plataformas.
4. **Compases enteros y loop sin costura**: la duración se redondea a múltiplos de 4 compases y la cola de la reverb
   vuelve al principio. Cortá el video en el tiempo 1 (el catálogo dice el BPM: 1 compás = 240 / BPM segundos).
5. **Cada 8 compases hay un corte** (el último tiempo sin bombo, redoble y, en `energetico` y `tenso`, un riser): es el
   lugar para la transición o la revelación del dato.
6. **Graves que se oigan en el celular**: el bajo vive entre 65 y 123 Hz (el 808 entre 55 y 110 Hz); el motor frena una
   pista con más de 85 % de la energía debajo de 300 Hz o sin brillo arriba de 3 kHz.
7. Nunca imites un tema, un artista o un "sonido viral" con nombre propio: componé por género, tempo y clima.

## Qué pista para qué video (matriz de la investigación)
| Tipo de video | Mood | BPM | Opciones |
|---|---|---|---|
| Educativo / hablado (dato, guía, "3 lugares para…") | `lofi-focus` | 72-90 | `--para-voz` |
| Dinámico / transiciones (paseo, versus, cuenta regresiva) | `energetico` o `urbano` | 118-128 / 92-100 | — |
| Lifestyle / estético (plan de finde, lugar lindo) | `inspirador` o `lofi-focus` | 90-105 | — |
| Storytelling ("adiviná dónde", historia de un lugar) | `tenso` | 80-100 | en YouTube o Facebook crece por capas |

Moods: `energetico` (house, La menor, 124), `lofi-focus` (lo-fi hip hop, Fa mayor, 84, con swing y vinilo),
`tenso` (cinemático, Re menor armónica, 96), `inspirador` (pop acústico-electrónico, Sol mayor, 100, arpegio),
`urbano` (dembow, Do# menor, 96, bajo 808).

## Flujo de trabajo
1. **Elegir parámetros** con la matriz: plataforma, mood, BPM (si el video ya tiene ritmo de edición), duración y si
   lleva voz. El nombre es descriptivo y único: `<uso>-<mood o género>-<bpm>` (ejemplo: `cama-lofi-voz-84`).
2. **Renderizar** (una vez por máquina: `python -m pip install --user -r scripts/requirements-audio.txt`):
   ```
   python scripts/compose_track.py --nombre gancho-house-124 --plataforma tiktok --mood energetico
   python scripts/compose_track.py --nombre cama-lofi-voz-84 --plataforma youtube --mood lofi-focus --duracion 90 --para-voz --uso "fondo de video hablado"
   ```
   Opcionales: `--bpm`, `--duracion` (segundos), `--uso` (texto del catálogo), `--semilla` (otra variación con los
   mismos parámetros). El mismo comando da siempre la misma pista.
3. **Guardar**: el script deja `banco-musical/<plataforma>/<nombre>.mp3` (192 kbps, va al repo) y `.wav` (44,1 kHz,
   16 bits, fuera de git: se regenera con el comando del catálogo).
4. **Medir antes de dar por buena**. El script imprime y guarda la medición y sale con error si algo falla. Para medir
   cualquier wav: `python scripts/compose_track.py --medir ruta.wav`. Se revisa:
   - `lufs_integrado` (-14 ±1, o -22 ±1 con `--para-voz`) y `pico_real_dbtp` (≤ -1);
   - `bandas_pct`: graves ≤ 85 %, agudos + aire ≥ 2,5 % (≥ 1 % para voz), `medios_voz` ≤ 30 % con `--para-voz`;
   - `gancho_db` (TikTok y Reels ≥ -4), `muestras_recortadas` = 0 y `salto_loop` cerca de 1 (la unión del loop salta
     como cualquier otro punto de la pista: no hay clic).
   Si podés, mirá además el espectrograma (pulso parejo, acordes que cambian, nada de rayas sueltas arriba de 10 kHz).
5. **Catalogar**: el script actualiza `banco-musical/catalogo.json` (ID, ruta, plataforma, BPM, tonalidad, duración,
   mood, uso, estado, medición y comando). Una pista que no pasa la medición queda `en revisión`, nunca `disponible`.
   Cuando un video la usa, cambiá su `estado` a `usado` y anotá dónde en `usada_en`.
   Música del sitio (juegos, 08/12/2026): `plataforma: "sitio"` y `estado: "en el sitio"`, así los robots de redes
   no la toman; la copia publicada vive en `public/juegos/musica/` (en bucle, -24 dBFS RMS, 96 kbps; ver `context/juegos-reglas.md`).

## Límites
- El banco ya está conectado al robot: desde el 08/12/2026 (dueño: "la música suena horrible, parece un videojuego de
  los 90") todo video usa `banco-musical/` según la vibra. Hacen falta más pistas `disponible` (lofi, neo-soul, urbano)
  para no repetir: con 6 pistas y 8 videos por día se repiten mucho.
- Nada de IA generativa de terceros (Suno, Udio y similares), muestras bajadas de internet ni SoundFonts con licencia
  dudosa: solo síntesis local. Excepción aprobada por el dueño el 13/12/2026: para los moldes de video la música sale de
  Pixabay Music, sin la marca de Content ID (criterio en `docs/REDES_MOLDES.md`, sección Música).
- Si una pista nueva suena mal o rara al escucharla, se borra del catálogo; no se "arregla" en la edición del video.
