# Formato 14 · pieza 3: «La Agenda» (v1)

Ficha para rehacerlo, versionarlo o usarlo de base. Criterio general: skill `hagamos-video-comercial`.
Herramientas comunes: `marca-01-manifiesto.md`. Estructura hermana: `marca-02-escapadas.md`.

## Estado

- Sale el **miércoles 16/12/2026 a las 22:00** en IG, FB, TikTok, YouTube y Threads.
  - Pieza `content/social/cola/2026-12-16-4.json`, molde `marca`.
  - Video en `public/redes/v/2026-12-16-4.mp4` (26,3 s).
- Pedido del dueño (14/12): «armar el 16/12 en moldes con el comercial 3».
- Se puede repetir **una sola vez**. Ese repetido todavía no está programado.

## Guion de la locución (Elena, `voz.py`, RATE +10 %)

1. **Toma `q-a`** («agenda» cae en el drop, golpe 12): «¡Che! ¿Qué hay para hacer hoy en Buenos Aires? Abrí la
   agenda: teatro, música en vivo, cine, ferias y planes gratis.»
2. **Toma `q-b`** (entra en el golpe 24): «Elegí el día, el finde, o tocá gratis. Cada plan te dice dónde es y de dónde
   sale el dato. Y se actualiza todos los días.»
3. **Toma `j-c`** del manifiesto («Sin» en el golpe 47): «Sin cuenta y sin vueltas. Che, hagamos. Entrá a chehagamos
   punto com.»

Armador `armarM16` en `src/Root.tsx`; componente `MarcaAgenda` en `src/Marca3.tsx`.

## Estructura (golpes de 60/148 s)

| Golpes | Escena |
|---|---|
| 0–12 | Gancho: fotos al golpe, ¡CHE! → ¿QUÉ HAY PARA HACER → HOY? + chip EN BUENOS AIRES; la cámara acelera desde «Abrí» |
| 12 | DROP: LA AGENDA / DE BUENOS AIRES en papel (destello) |
| «teatro»–24 | Látigo de fotos: TEATRO, MÚSICA, CINE, FERIAS, GRATIS (una por palabra) |
| 24–«Cada» | ELEGÍ + HOY / ESTE FINDE / GRATIS, celular con `/agenda?cuando=hoy`, `?cuando=finde`, `?gratis=1` |
| «Cada»–«actualiza» | CADA PLAN + chips DÓNDE ES / DE DÓNDE SALE, celular con la ficha de los villancicos de Palermo (bajando hasta «Fuente») |
| «actualiza»–47 | SE ACTUALIZA / TODOS LOS DÍAS: almanaque que se tilda al golpe |
| 47–52 | SIN CUENTA / SIN VUELTAS (pared de fotos de planes) |
| 52–57,5 | Marca: globo + palabra; Albus con el **celular** (la agenda en el bolsillo) |
| 57– | Cierre: TU PLAN / DE HOY, / AL TOQUE + chehagamos.com que se escribe |

- Música: Stylish Beat (`pix-stylish-504589-c30.mp3`, desde 0,395 s) **entra en el golpe 2**, así su drop cae en el 12.
- Capturas: `cap-ag.mjs` y `cap-plan.mjs` con el reloj del navegador fijo en el 16/12 21:30. El celular arranca
  **debajo del párrafo de conteos** de la agenda: el comercial nunca muestra cifras del día que envejecen.

## Fotos (Wikimedia Commons, crédito en el pie de cada red)

`p16/cerv2` Roberto Fiadone CC BY-SA 3.0 · `p16/cor3`, `p16/cor7` ProtoplasmaKid CC BY-SA 4.0 · `p16/rex2` FLfotos
CC BY-SA 4.0 · `p16/dor1` Hersims CC BY-SA 4.0 · `p16/pm1` Jorge Láscar CC BY-SA 3.0 · `p16/pm2` Green Mostaza CC BY 4.0 ·
`p16/ros3` Roberto Fiadone CC BY-SA 4.0 · `a-sax` Sally V CC BY-SA 4.0 · `s-pue1` Liam Quinn CC BY-SA 2.0 · `floralis`
Deensel CC BY 2.0. Detalle en `public/p16/creditos.json` del proyecto de moldes.

## Respaldo

Fuentes, voces, fotos y videos: `C:\Users\ACER\HAGAMOS_fuentes\video-comercial\2026-12-16\`.

## Versión horizontal 16:9 para YouTube (16/12/2026)

- Pedido del dueño (16/12): todos los comerciales también en horizontal para YouTube, como videos normales (no Shorts).
- Componente `src/MarcaH3.tsx` (`MarcaAgendaH`), mismas voces, golpes y efectos que el vertical; nada importante debajo de y=880 (subtítulos abajo, `zonaAbajo` 30).
- Cambios de layout: gancho con degradé lateral; LA AGENDA con la tira a todo el ancho; látigos de ±1920; celular a la derecha; «se actualiza» con una tira de 14×2 casilleros; pared 3×3.
- `p16/dor1-h.jpg`: recorte del 85 % arriba a la izquierda de `dor1` para sacar la marca de agua del fotógrafo, que en 16:9 quedaba a la vista (solo en `public/`, fuera de git).
- Render: composición `marca3-youtube-h` (1920×1080, 30 fps), `node node_modules/@remotion/cli/remotion-cli.js render src/index.ts marca3-youtube-h out/x.mp4 --codec=h264 --crf=16`; después `ffmpeg -c:v libx264 -crf 19 -preset slow -maxrate 12M -bufsize 24M -c:a aac -b:a 192k -movflags +faststart` → `content/youtube/comercial-agenda-horizontal.mp4` (no entra en `public/`: pasa los 25 MiB).
- Miniatura 1280×720: composición `mini-h-agenda` (`src/MiniaturasH.tsx`) → `content/youtube/comercial-agenda-horizontal.jpg`.
- **Cortina re-sincronizada** (pedido del dueño, 16/12: «prestá atención a la cortina… para que haga sentido con los recursos y movimiento dentro del video»): análisis del tema (148 bpm exactos, primer golpe en 0,40 s) → su corte de bajo está en los golpes 32 a 35 del tema y su drop en el 36. El vertical arrancaba el tema desde 0, así que el drop del video caía en un compás sin nada. En el 16:9 la cortina arranca en el golpe 26 del tema (`DESDE_H` en `Root.tsx`): el bajo se va durante la subida y vuelve justo en el drop del video. Medido en el render.
- Mezcla: voz −20,5 LUFS, cortina −34,5 LUFS (~14 dB abajo, el nivel del manifiesto aprobado; la v1 con música «casi muda» se rechazó).
- Estado: render listo el 16/12/2026, **esperando el OK del dueño** antes de programarlo en YouTube (huella sha256 en la pieza).
