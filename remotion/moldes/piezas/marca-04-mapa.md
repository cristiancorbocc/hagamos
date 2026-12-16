# Formato 14 · pieza 4: «El Mapa» (v1)

Ficha para rehacerlo, versionarlo o usarlo de base. Criterio general: skill `hagamos-video-comercial`.
Herramientas comunes: `marca-01-manifiesto.md`. Estructura hermana: `marca-03-agenda.md`.

## Estado

- Sale el **jueves 17/12/2026 a las 22:00** en IG, FB, TikTok, YouTube y Threads.
  - Pieza `content/social/cola/2026-12-17-4.json`, molde `marca`.
  - Video en `public/redes/v/2026-12-17-4.mp4`.
- Pedido: el dueño respondió «Pedírselo» (16/12) a armar los 6 moldes del 17/12; el comercial del día es el Mapa.
- Se puede repetir **una sola vez**. Ese repetido todavía no está programado.

## Guion de la locución (Elena, `voz.py`, RATE +10 %)

1. **Toma `mp-a`** («mapa» cae en el drop, golpe 12): «¡Che! ¿Qué hay para hacer cerca tuyo? Abrí el mapa de Buenos
   Aires: lugares, planes de la semana y escapadas.»
2. **Toma `mp-b`** (entra en el golpe 24): «Tocá cerca mío y ves lo que tenés a unas cuadras. Filtrá por comer, salir o
   aire libre. Y cada punto te lleva a su ficha, con cómo llegar.»
3. **Toma `j-c`** del manifiesto («Sin» en el golpe 47): «Sin cuenta y sin vueltas. Che, hagamos. Entrá a chehagamos
   punto com.»

Armador `armarM17` en `src/Root.tsx`; componente `MarcaMapa` en `src/Marca4.tsx`.

## Estructura (golpes de 60/148 s)

| Golpes | Escena |
|---|---|
| 0–12 | Gancho: fotos al golpe, ¡CHE! → ¿QUÉ HAY PARA HACER → CERCA TUYO? |
| 12 | DROP: EL MAPA / DE BUENOS AIRES en papel: cuadrícula de calles que se dibuja y 8 pines que caen cada medio golpe |
| «lugares»–24 | Látigo de fotos: LUGARES, PLANES, ESCAPADAS |
| 24–«Filtrá» | TOCÁ / CERCA MÍO → A UNAS / CUADRAS: celular con `/mapa` (ciudad → cerca, aro sobre el punto azul) y la lista «Planes a menos de 2 km» bajando |
| «Filtrá»–«cada» | FILTRÁ + COMER / SALIR / AIRE LIBRE: panel de filtros y el mapa filtrado |
| «cada»–47 | CADA PUNTO + chips SU FICHA / CÓMO LLEGAR: ficha de Plaza Serrano y Palermo Soho, aro en «Cómo llegar» |
| 47–52 | SIN CUENTA / SIN VUELTAS |
| 52–57,5 | Marca: globo + palabra; Albus con la **lupa** (busca lo que hay cerca) |
| 57– | Cierre: TU PLAN, / A UNAS / CUADRAS + chehagamos.com que se escribe |

- Música: Stylish Beat (`pix-stylish-504589-c30.mp3`, desde 0,395 s), cortina fija bajo la voz, igual que el 3.
- El celular mide 392 px y termina arriba de la franja de subtítulos (revisión de la hoja del 16/12: en la v0, con
  440 px, los subtítulos tapaban el botón «Cómo llegar»).

## Capturas

- `scratchpad/cap-mapa*.mjs` (Playwright, celular 390 px, ubicación simulada en Palermo Soho −34.5889, −58.4300).
- **No** usar `clock.setFixedTime` en `/mapa`: congela el fundido de las teselas de Leaflet y el mapa sale vacío.
- La ficha se toma desde la lista «Planes a menos de 2 km» (el popup de Leaflet no siempre trae el link).
- Ninguna cifra del día en pantalla (el contador de lugares del mapa queda chico y fuera del foco).

## Fotos (Wikimedia Commons, crédito en el pie de cada red)

`p16/cerv2` Roberto Fiadone CC BY-SA 3.0 · `p16/cor3`, `p16/cor7` ProtoplasmaKid CC BY-SA 4.0 · `p16/rex2` FLfotos
CC BY-SA 4.0 · `p16/dor1` Hersims CC BY-SA 4.0 · `p16/pm1` Jorge Láscar CC BY-SA 3.0 · `p16/pm2` Green Mostaza CC BY 4.0 ·
`p16/ros3` Roberto Fiadone CC BY-SA 4.0 · `a-sax` Sally V CC BY-SA 4.0 · `s-pue1` Liam Quinn CC BY-SA 2.0 · `e-puente`
Miguel CC BY-SA 2.0 · `floralis` Deensel CC BY 2.0. Mapa de las capturas: © colaboradores de OpenStreetMap.

## Respaldo

Fuentes, voces, capturas y videos: `C:\Users\ACER\HAGAMOS_fuentes\video-comercial\2026-12-17\`.

## Cortina corregida en el vertical (16/12/2026, dueño: «Sí, corregilo»)

- El vertical arrancaba el tema desde 0 y su drop no caía en «mapa». Ahora `marca17` usa `musicaDesde: 0,395 + TM(26)`
  (la música sigue entrando en el golpe 2): el bajo se va en los golpes 9 a 11 y vuelve en el 12. Medido en el render.
- Video nuevo en `public/redes/v/2026-12-17-4.mp4` (26,3 s, 17,2 MB), sello y huella sha256 `5eeb1d88…b1db4f`. Imagen igual.

## Versión horizontal 16:9 para YouTube (16/12/2026)

- Pedido del dueño (16/12): todos los comerciales también en horizontal para YouTube, como videos normales (no Shorts).
- Componente `src/MarcaH4.tsx` (`MarcaMapaH`), mismas voces, golpes y efectos que el vertical; nada importante debajo de y=880 (subtítulos abajo, `zonaAbajo` 30).
- Cambios de layout: la cuadrícula de calles y la avenida llenan el ancho y los 8 pines se reparten entre y=520 y 830; celular a la derecha en Cerca mío, Filtrá y Cada punto; chips SU FICHA y CÓMO LLEGAR apilados; pared 3×3; Albus con la lupa a la derecha.
- `p16/dor1-h.jpg` en lugar de `dor1` (marca de agua, igual que la pieza 3).
- Render: composición `marca4-youtube-h` (1920×1080, 30 fps), `node node_modules/@remotion/cli/remotion-cli.js render src/index.ts marca4-youtube-h out/x.mp4 --codec=h264 --crf=16`; después `ffmpeg -c:v libx264 -crf 19 -preset slow -maxrate 12M -bufsize 24M -c:a aac -b:a 192k -movflags +faststart` → `content/youtube/comercial-mapa-horizontal.mp4` (no entra en `public/`: pasa los 25 MiB).
- Miniatura 1280×720: composición `mini-h-mapa` (`src/MiniaturasH.tsx`) → `content/youtube/comercial-mapa-horizontal.jpg`.
- **Cortina re-sincronizada** (pedido del dueño, 16/12: «prestá atención a la cortina… para que haga sentido con los recursos y movimiento dentro del video»): análisis del tema (148 bpm exactos, primer golpe en 0,40 s) → su corte de bajo está en los golpes 32 a 35 del tema y su drop en el 36. El vertical arrancaba el tema desde 0, así que el drop del video caía en un compás sin nada. En el 16:9 la cortina arranca en el golpe 26 del tema (`DESDE_H` en `Root.tsx`): el bajo se va durante la subida y vuelve justo en el drop del video. Medido en el render.
- Mezcla: voz −20,5 LUFS, cortina −34,5 LUFS (~14 dB abajo, el nivel del manifiesto aprobado; la v1 con música «casi muda» se rechazó).
- Estado: render listo el 16/12/2026, **esperando el OK del dueño** antes de programarlo en YouTube (huella sha256 en la pieza).
