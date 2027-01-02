---
name: hagamos-redes-comunicacion
description: Use to produce or review any social video of Che, hagamos in one of the 12 owner-approved faceless formats (Se termina, Gratis y bueno, La historia detrás, ¿Mito o verdad?, ¿De qué barrio es?, Plan según el cielo, Armá tu salida, A o B, El barrio que no te contaron, Cómo hacer X sin sufrir, La ciudad en números, Escapada sin auto alquilado). Maps each format to its Remotion mold, the shared rules (voice, music, Albus, subtitles, no repeats, calendar) and the steps to get a piece into the queue.
---

# Comunicación en redes: los 12 formatos aprobados

Cómo se comunica la marca en redes desde el 13/12/2026. **La fuente de verdad es `docs/REDES_MOLDES.md`** (playbook con
la ficha completa de cada formato, cita del dueño y ganchos de ejemplo): leé la fila del formato antes de producir.
Esta skill es el mapa rápido. El formato 14 (comercial de marca) tiene su propia skill: `hagamos-video-comercial`.

## Los 12 formatos y su molde

| # | Formato (`molde`) | Componente en `remotion/moldes/src/` | La promesa |
|---|---|---|---|
| 1 | Se termina (`se-termina`) | `Comercial2.tsx` + `AlbusAnim.tsx` | Planes que terminan pronto: urgencia real |
| 2 | Gratis y bueno (`gratis-y-bueno`) | `Ritmo.tsx` / `Gratis.tsx` | 3 planes gratis que parecen pagos |
| 3 | La historia detrás (`historia-detras`) | `Historia.tsx` | Un lugar y el dato que nadie cuenta |
| 4 | ¿Mito o verdad? (`mito-o-verdad`) | `Mito.tsx` | 3 creencias porteñas con veredicto y fuente |
| 5 | ¿De qué barrio es? (`de-que-barrio`) | `Barrio.tsx` | Juego: 3 lugares, opciones A/B/C |
| 6 | Plan según el cielo (`plan-segun-el-cielo`) | `CieloV2.tsx` (base `Cielo.tsx`) | El pronóstico real dispara el plan |
| 7 | Armá tu salida (`arma-tu-salida`) | `Salida.tsx` | Una noche entera armada en un barrio |
| 8 | A o B (`a-o-b`) | `Duelo.tsx` | Duelo de dos lugares con datos comparables |
| 9 | El barrio que no te contaron (`barrio-que-no`) | `Rincon.tsx` | Un rincón cerca que parece otro lugar |
| 10 | Cómo hacer X sin sufrir (`sin-sufrir`) | `Guia.tsx` | Guía de 3 pasos + yapa |
| 11 | La ciudad en números (`ciudad-numeros`) | `Numeros.tsx` | Un número con fuente hecho imagen |
| 12 | Escapada sin auto alquilado (`escapada-sin-auto`) | `Escapada.tsx` | Un pueblo a ≤4 h en transporte público |

El contenido de cada pieza vive en un armador de `Root.tsx` (`armarB`, `armarS2`, `armarE`, …): se cambia el
contenido, no el molde. Un molde nuevo entra a `MOLDES` de `scripts/social/pieza-molde.mjs` solo cuando el dueño lo aprueba.

## Reglas comunes (todas del dueño; el detalle y las fechas, en el playbook)

- **Fotos sin apuro (dueño, 21/12/2026: «las fotos no tienen que moverse tan rápido»; quejas en Instagram)**: cada foto queda **al menos 2 s** en pantalla y cambia en el primer golpe después de los 2 s. Lo que va al golpe es la música, el texto, los números y los destellos, nunca el cambio de foto. Regla en código: `FOTO_MIN` y `espaciar()` en `remotion/moldes/src/ritmoFotos.ts` (todo montaje de fotos pasa por ahí).
- **Verdad**: datos verificados con fuente; sin precios ni horarios garantizados; nunca «Confirmalo en la fuente».
- **Sin repetir**: ningún lugar dos veces en 30 días (`node scripts/social/sin-repetir.mjs AAAA-MM-DD`); historia 2 por semana.
- **Regla de oro: nada de alcohol** (dueño, 02/01/2027), ni mostrado ni nombrado, en ninguna red: `remotion/moldes/auto/BRIEF_AGENTE.md`.
- **Contexto calendario**: cada pieza sale de `scripts/social/seleccionar.mjs`; nada de after office en finde o feriado,
  nada al aire libre con lluvia, nada cerrado el feriado.
- **Gancho literal** desde el cuadro 0 (texto en pantalla ya en el primer cuadro), sin metáforas. La pantalla nunca
  contradice a la voz. Siempre se entiende que es **Buenos Aires**.
- **Voz**: Elena con golpe y promesa; locución corrida (una sola línea discursiva, cortes solo en pausas naturales).
- **Subtítulos** abajo y siempre prendidos; nada se superpone (subtítulos, textos, mapas): un diseño por escena.
- **Música**: Pixabay Music sin Content ID, acorde al tema, como **cortina fija a −39 LUFS** (nunca sube ni baja con la
  voz) más efectos suaves. **TikTok también se sube con música.**
- **Vara manifiesto (dueño, 15/12/2026):** todos los videos nuevos con la potencia y el nivel de edición del
  comercial-manifiesto; lo ya programado queda como está. Lista de 9 puntos en `docs/REDES_MOLDES.md` («Vara
  manifiesto»); el acabado (desenfoque + grano) lo pone solo `conPotencia` en `Root.tsx`.
- **Albus 2.0** (guía de uso: `docs/ALBUS_PERSONAJE.md`; no habla; nunca Bondi): aparece de vez en cuando y solo si suma; su acción sale del tema del video (en el tren para
  una escapada en tren, con paraguas si llueve).
- **Fotos**: Commons con crédito, nunca IA, Google Maps ni Unsplash; sin caras reconocibles ni marcas legibles.
- **Paleta**: la del brandbook (`DESIGN.md`).
- **Cifras oficiales** (dueño, 15/12/2026): un número que habla de «Buenos Aires» (cuántos teatros, bares, museos…) sale de
  la fuente oficial (Ciudad, Nación, organismo del sello), nunca del conteo de nuestra guía, y todo el video (desglose,
  porcentajes, barrios) sigue sobre ese dato: la guía no se nombra (si la Ciudad dice 300 y la guía tiene 44, parece
  que cubrimos el 15 %). Desgloses por barrio: BA Data (data.buenosaires.gob.ar). Para no generar hate.
- **Nada cortado** (dueño, 15/12/2026): ningún texto ni etiqueta sale del cuadro; las etiquetas van debajo del texto
  largo, no al costado. Se revisa en la hoja de cuadros antes de subir.
- **Copys de juego** (dueño, 15/12/2026): desafío («¿Qué tanta cultura porteña tenés?») y envío («Mandáselo a quien
  va a errar en todas»); nunca «Si sos porteño, las sacás», «¿Cuántas sacaste?» ni «al que se cree más porteño».

## Pasos para sacar una pieza

1. Elegir formato y tema con `seleccionar.mjs` y `sin-repetir.mjs`; leer la fila del formato en `docs/REDES_MOLDES.md`.
2. Fotos (Commons) y voz (`voz.py`); música del banco de Pixabay (`banco-musical/pixabay.json`) con su cortina.
   Control de la locución (dueño 14/12/2026), si la skill `yt-edit` está instalada (solo en la compu del dueño; en la nube
   se saltea, nunca frena): `python -I C:\Users\ACER\.claude\skills\yt-edit\deadair.py <voz>.srt --floor 0.6`
   → cero frases que arrancan dos veces (`REPEAT`) y ningún silencio de más de 0,6 s salvo pausas SSML a propósito.
   En un Short, un silencio largo en los primeros 3 s es fuga del gancho: se corrige antes del render.
   Las skills `yt-*` analizan; el estilo lo deciden estas reglas y `docs/REDES_MOLDES.md`.
3. Armador en `Root.tsx` → render de los 3 cortes (instagram, tiktok, youtube) → hoja de cuadros → medir la mezcla.
4. Al dueño solo lo que pide aprobación (formato nuevo o cambio de molde). Pieza en la cola con `molde` y
   `piezaDelDueno` → `node scripts/social/pieza-molde.mjs <stem> <video>` → `node scripts/social/validate.mjs <fecha>`.
5. Cadencia: 6 por día hasta el 31/01/2027 inclusive, 4 por día desde el 01/02/2027 (dueño, 29/12/2026); cada pieza lista 24 h antes.
6. Retención de Shorts (dueño 14/12/2026): cuando el dueño pasa el CSV de retención de YouTube Studio de un Short,
   `python -I C:\Users\ACER\.claude\skills\yt-retention\retention.py <csv> --duration <s> --transcript <voz>.srt`;
   la caída más grande y un solo cambio van a `content/learnings-log.md` y a la fila del formato en el playbook.
