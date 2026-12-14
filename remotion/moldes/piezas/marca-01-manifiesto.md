# Formato 14 · pieza 1: el manifiesto «Che, hagamos» (v3)

Ficha completa para rehacerlo, versionarlo o usarlo de base. Criterio general: skill `hagamos-video-comercial`.
Playbook: fila 14 de `docs/REDES_MOLDES.md`.

## Estado

- Se publica el **lunes 14/12/2026 a las 22:00** en IG, FB, TikTok, YouTube y Threads.
  - Pieza `content/social/cola/2026-12-14-4.json`, molde `marca`.
  - Video en `public/redes/v/2026-12-14-4.mp4`.
  - El paseo de Balvanera que tenía ese turno quedó en `content/social/retiradas/2026-12-14-4.json`.
- Pedido del dueño (14/12): «Este último vídeo quiero que salga mañana».
- Se puede repetir **una sola vez**. Ese repetido todavía no está programado.

## Historia de versiones (qué pidió el dueño en cada vuelta)

| Versión | Qué tenía | Respuesta del dueño | Cambio |
|---|---|---|---|
| v1 (13/12) | El celular se desplazaba, titulares y música casi muda | «No me gustó. Le falta ritmo… La edición y los efectos siguen siendo muy básicos… Clase mundial» | v2: todo al beat (148 bpm), cortes en el golpe, drop, látigos, desenfoque de movimiento, cortina a −30 LUFS |
| v2 (13–14/12) | Fondos naranja | «No quiero ese naranja chillón» | Se le mostraron ladrillo, azul noche, crema y tinta. Respuesta: «mantené los colores del brandbook… sólo no uses ese naranja como tono principal». Quedaron tinta y papel alternados, con naranja solo de acento |
| v2 | Conteos del día | «calcula aprox 1000 planes… agenda dinámica de constante actualización» | «casi 1000 planes» y «se actualiza todos los días» (conteo real del 13/12: unos 880) |
| v2 | Voz en frases grabadas por separado | «En el segundo 6 la locución se rompe. No mantiene una línea discursiva. Recordá que los planes son en Buenos Aires» | v3: tres tomas corridas y «EN BUENOS AIRES» en pantalla |

La v1 quedó guardada como `src/Marca-v1.tsx.bak` en la copia de respaldo (abajo).

## Guion de la locución (Elena, `voz.py`, RATE +10 %)

1. **Toma `j-a`** (entra en 0,17 s): «¡Che! ¿Qué hacemos hoy en Buenos Aires? Decime con quién salís y te tiro tres planes
   al toque: qué hacer y dónde comer cerca.» Con esa ubicación, «qué hacer» cae justo en el drop.
2. **Toma `j-b`**: «Toda la agenda de la ciudad, casi mil planes que se actualizan todos los días. Todo en un mapa, cerca
   tuyo. Escapadas para el finde. Y juegos para jugar en la mesa.» Se corta solo en sus pausas naturales:
   - `j-b1`: 0,04–4,27 s
   - `j-b2`: 4,91–6,88 s
   - `j-b3`: 7,54–8,96 s
   - `j-b4`: 9,63–11,39 s

   Cada tramo entra en el golpe de su escena: b1 en el golpe 21,5, b2 en el 32,5, b3 en el 38 y b4 con «juegos» en el 42.
3. **Toma `j-c`** («Sin» en el golpe 47): «Sin cuenta y sin vueltas. Che, hagamos. Entrá a chehagamos punto com.»

La ubicación sale del armador `armarM14` en `src/Root.tsx`, con las funciones `poner` y `enGolpe`. Los tiempos de cada
palabra quedan en `c.w` (`buenos`, `casi`, `sin2`, `hagamos`…) y la imagen se engancha a esos nombres.

## Estructura (golpes de 60/148 s; `T(b)` = segundos)

| Golpes | Escena | Fondo |
|---|---|---|
| 0–9,5 | Gancho: fotos al golpe, «¡CHE!», «¿QUÉ HACEMOS», «HOY» relleno de foto + «EN BUENOS AIRES» en la palabra «Buenos»; zoom que atraviesa la O | papel |
| 9,5–12,5 | Con quién: EN PAREJA, CON AMIGOS, EN GRUPO, EN FAMILIA, cada uno con su foto | foto |
| 12,5–17 | «Y TE TIRO», «3» tragamonedas, PLANES y el sello AL TOQUE; la música se corta y sube | tinta |
| 17–21,5 | Drop: el celular con Armá tu salida cae con sacudón y destello; 3 tarjetas reales al corchea; chip «QUÉ HACER + DÓNDE COMER CERCA» | tinta |
| 21,5–32,5 | AGENDA: «CASI 1000 PLANES», «SE ACTUALIZA TODOS LOS DÍAS» | tinta |
| 32,5–38 | MAPA: «CERCA TUYO», «TODA LA CIUDAD EN UN MAPA» | papel |
| 38–42 | ESCAPADAS: «AUTO O AVIÓN», «PARA EL FINDE» | tinta |
| 42–47 | JUEGOS: «DESAFÍO DIARIO», «PARA JUGAR EN LA MESA» | papel |
| 47–52 | «SIN CUENTA.», formulario tachado, pared de 9 fotos, «SIN VUELTAS.» | papel/foto |
| 52–57 | Logo: el globo y la palabra «che, hagamos» al golpe; Albus con la acción `celular` | tinta |
| 57–fin | Revelado circular: «TU PRÓXIMO PLAN, AL TOQUE», la web que se tipea, «SIN REGISTRARTE · GRATIS» | papel |

## Materiales

- **Capturas del sitio** (13/12, en producción, con GA4 y Meta bloqueados): `herramientas/capturas-sitio.mjs`.
  - Pantallas: `m-ideas`, `m-agenda`, `m-mapa`, `m-escapadas` y `m-juegos`.
  - Barras: `m-nav-*`.
  - Tarjetas de Armá tu salida: `m-c1` a `m-c3`.
  - Formulario de cuenta: `w.cuenta`.
- **Fotos de Commons**, sin caras ni marcas legibles. Los créditos van en el texto de IG, FB y YouTube (campo
  `creditos` de la pieza), porque pasan demasiado rápido para un © en pantalla:

  | Archivo | Foto en Commons | Autor | Licencia |
  |---|---|---|---|
  | `floralis.jpg`, `g1.jpg` | Floralis Genérica (27547134408).jpg | Deensel | CC BY 2.0 |
  | `cupula.jpg` | 192 - Buenos Aires - Galerias Pacifico - Janvier 2010.jpg | Martin St-Amant | CC BY-SA 3.0 |
  | `madero.jpg` | Atardecer en Puerto Madero.jpg | Pinpa82 | CC BY-SA 4.0 |
  | `cabnoche.jpg` | Buenos Aires - Monserrat - Cabildo de la Ciudad de Buenos Aires en la noche.JPG | Leandro Kibisz | CC BY-SA 3.0 |
  | `usina.jpg` | Usina del Arte 01.JPG | Gelpgim22 | CC BY-SA 4.0 |
  | `barolo.jpg` | Palacio Barolo (ver molde Mito) | Tadeo GV | CC BY-SA 4.0 |
  | `abasto1.jpg` | Abasto de Buenos Aires.jpg | Nsimean | CC BY-SA 3.0 |
  | `bowl1.jpg` | AMF bowling center.jpg | TenPinGeek | CC BY-SA 3.0 |
  | `climb1.jpg` | ClimbingHolds 20211103 145113.jpg | Ka23 13 | CC BY-SA 4.0 |
  | `libertad1.jpg` | Centro Cultural Kirchner (CCK) - Fachada y flores.jpg | María Costa | CC BY-SA 4.0 |
  | `n-chori.jpg` | Chorizo a la parrilla of Argentina.jpg | Horacio Cambeiro | CC BY-SA 4.0 |
  | `n-empa.jpg` | Empanadas salteñas (al paso).jpg | Leonardovillada | CC BY-SA 4.0 |
  | `d-dj1.jpg` | Don Julio (ver molde Duelo, constante `AMA`) | amanderson2 | CC BY 2.0 |

- **Música**: «Stylish Beat» de prettyjohn1, `pix-stylish-504589.mp3`.
  - Pixabay Music, sin Content ID, 148 bpm; registrado en `banco-musical/pixabay.json`.
  - Se normaliza como cortina fija a −30 LUFS (`herramientas/cortina.mjs`) → `pix-stylish-504589-c30.mp3`, con
    `startFrom` en 0,395 s para que el primer golpe caiga en el cuadro 0.
  - Se corta entre el golpe 16,4 y el 17 y sube con `subida.wav` entre el 13,5 y el 17.
- **Albus**: `AlbusAnim.tsx`, acción `celular` (toca el celular y saltan 3 tarjetitas).

## Render

- Remotion 4.0.548, React 19.3.1, `@remotion/motion-blur`.
- Composiciones `marca-instagram`, `marca-tiktok` y `marca-youtube` (zona segura de abajo: 260, 300 y 220).
- Comandos:
  ```
  node node_modules/@remotion/cli/remotion-cli.js render src/index.ts marca-instagram out/marca-instagram.mp4 --codec=h264 --crf=16 --concurrency=4
  ffmpeg -i out/marca-instagram.mp4 -c:v libx264 -crf 21 -preset slow -maxrate 8M -bufsize 16M -c:a aac -b:a 192k -movflags +faststart out/plana-marca-instagram.mp4
  ```
- Resultado: 26,3 s, 1080×1920, ~15 MB. Mezcla medida en ventanas de 0,25 s: picos de voz −17 dB, mediana −24.
- A la cola: `ffprobe` en el PATH y `node scripts/social/pieza-molde.mjs 2026-12-14-4 <video>`; después
  `node scripts/social/validate.mjs 2026-12-14`.

## Dónde está cada cosa

- **En git**: `remotion/moldes/src/Marca.tsx`, `Root.tsx` (`armarM14`), `AlbusAnim.tsx`, `wordmark.ts` y
  `herramientas/capturas-sitio.mjs`.
- **Fuera de git** (fotos, voces, capturas, música y efectos, que no van al repo público): copia de respaldo en
  **`C:\Users\ACER\HAGAMOS_fuentes\video-comercial\`** (14/12/2026).
  - `public/`: todos los materiales.
  - `src/`: incluida la v1.
  - `finales/`: los 3 cortes publicables.
  - Para volver a renderizar: `npm i remotion@4.0.548 @remotion/cli@4.0.548 @remotion/motion-blur@4.0.548 react react-dom` en esa carpeta.
