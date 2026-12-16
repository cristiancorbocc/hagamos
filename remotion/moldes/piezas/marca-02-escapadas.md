# Formato 14 · pieza 2: «Escapadas» (v1)

Ficha completa para rehacerlo, versionarlo o usarlo de base. Criterio general: skill `hagamos-video-comercial`.
Pieza 1 y herramientas comunes: `marca-01-manifiesto.md`.

## Estado

- Se publica el **martes 15/12/2026 a las 22:00** en IG, FB, TikTok, YouTube y Threads.
  - Pieza `content/social/cola/2026-12-15-4.json`, molde `marca`.
  - Video en `public/redes/v/2026-12-15-4.mp4`.
- Pedido del dueño (14/12): seguir con la pieza 2 del comercial (respuesta «Si» a «¿armo la pieza 2 del comercial?»).
- Se puede repetir **una sola vez**. Ese repetido todavía no está programado.
- Por qué Escapadas y no Armá tu salida: Armá tu salida mostraba actividades vencidas (bug abierto en ESTADO), y el
  comercial no puede mostrar un dato viejo. Armá tu salida entra como pieza cuando el bug esté arreglado.

## Guion de la locución (Elena, `voz.py`, RATE +10 %)

1. **Toma `k-a`** (corrida; «Escapate» cae en el drop, golpe 10): «¡Che! ¿Finde largo y no sabés adónde ir?
   Escapate de Buenos Aires: pueblos, lagunas, ríos y campo, a menos de cuatro horas en auto.»
2. **Toma `k-b`** (entra en el golpe 29,5): «¿Tenés más días? En avión: montañas, glaciares, cataratas y quebradas, de dos
   a cuatro días. Cada escapada te dice cuánto tardás y qué hacer.»
3. **Toma `j-c`** del manifiesto (misma firma de marca, «Sin» en el golpe 57): «Sin cuenta y sin vueltas. Che, hagamos.
   Entrá a chehagamos punto com.»

Ubicación: armador `armarM14b` en `src/Root.tsx`. «Finde largo» vale hasta el 03/01/2027 (25/12 y 01/01 caen viernes):
si se repite después, cambiar la toma A.

## Estructura (golpes de 60/148 s)

| Golpes | Escena | Fondo |
|---|---|---|
| 0–10 | Gancho: fotos de escapadas al golpe, «¡CHE!», «¿FINDE LARGO?», «¿ADÓNDE IR?»; la cámara acelera y la música se corta (9,4–10) con subida | foto |
| 10 | Drop en «Escapate»: «ESCAPATE» + «DE BUENOS AIRES», ruta con líneas amarillas que corre, destello | papel |
| palabras | Látigo de fotos con etiqueta por palabra: PUEBLOS, LAGUNAS, RÍOS, CAMPO | foto |
| «menos»–29,5 | «A MENOS DE 4 HORAS» (tragamonedas) + chip EN AUTO; sube el celular con /escapadas real y saltan 3 tarjetas reales (San Isidro, Tigre, Campanópolis) | tinta |
| 29,5–«avión» | «¿TENÉS MÁS DÍAS?» y un almanaque que se pinta al corchea | papel |
| «avión» | Quiebre corto de música; el avión cruza con su estela, «EN AVIÓN» | tinta |
| palabras | MONTAÑAS, GLACIARES, CATARATAS, QUEBRADAS | foto |
| «de dos a cuatro días» | «DE 2 A 4 DÍAS» con tragamonedas | papel |
| «Cada»–57 | «CADA ESCAPADA», chips CUÁNTO TARDÁS y QUÉ HACER, celular con /escapadas/en-avion y tarjetas reales (Jujuy, Bariloche, San Martín de los Andes) | tinta |
| 57–62 | «SIN CUENTA.» formulario tachado, pared de 9 fotos de escapadas, «SIN VUELTAS.» | papel/foto |
| 62–67,5 | Logo; Albus con la acción nueva **`valija`** (camina con su valija de rueditas y saluda; cruza un avioncito) | tinta |
| 67–fin | Revelado circular: «TU PRÓXIMA ESCAPADA, AL TOQUE», la web que se tipea, «SIN REGISTRARTE · GRATIS» | papel |

## Materiales

- **Capturas del sitio** (14/12, producción, GA4 y Meta bloqueados): páginas largas `k-l-esc.jpg` y `k-l-avion.jpg`
  (`herramientas/capturas-sitio.mjs` con las rutas de Escapadas); tarjetas recortadas `k-c1..3` (auto) y `k-b1..3` (avión).
  Las cifras de la página («44», «22») no se nombran: crecen.
- **Fotos de Commons** en alta (bajadas por `media-safety.mjs`, 2600 px), sin caras ni marcas; créditos en el texto de
  IG, FB y YouTube (campo `creditos`):

  | Archivo | Foto en Commons | Autor | Licencia |
  |---|---|---|---|
  | `e2-pueblo-v.jpg` | Uribelarrea 2.jpg (recorte vertical sin personas) | Fernando Archuby | CC BY-SA 4.0 |
  | `e2-campo.jpg` | Carlos Keen Estación y Molino.jpg | Roberto Fiadone | CC BY-SA 3.0 |
  | `e2-laguna.jpg` | Laguna de lobos, atardecer.jpg | Rodrigob876 | CC BY-SA 4.0 |
  | `e2-rio.jpg` | Villa Paranacito - descansando - panoramio.jpg | yamiljm | CC BY-SA 3.0 |
  | `e2-montana.jpg` | Fitz Roy El Chalten sunrise-13.jpg | Almonroth | CC BY-SA 3.0 |
  | `e2-glaciar.jpg` | Glaciar Perito Moreno1 - Argentina.JPG | Diego Delso | CC BY-SA 3.0 |
  | `e2-catarata.jpg` | Boca de la Garganta del Diablo en Cataratas del Iguazú 01.jpg | MIKEMDP | CC BY-SA 4.0 |
  | `e2-quebrada.jpg` | Cerro de los Siete Colores 02.jpg | Bernard Gagnon | CC BY-SA 4.0 |
  | `e2-llao.jpg` | Llao Llao Peninsula.jpg | Fernando | CC BY-SA 4.0 |
  | `e2-mendoza.jpg` | Mañanas mendocinas.JPG | Analía Fiocca Solimei | CC BY-SA 4.0 |
  | `e2-ushuaia.jpg` | Canal Beagle, Ushuaia, Tierra del Fuego, Argentina, 2026.jpg | Vlasta x | CC BY-SA 4.0 |

- **Música**: la misma del manifiesto («Stylish Beat», prettyjohn1, Pixabay, sin Content ID), cortina fija −30 LUFS:
  la serie comercial comparte firma sonora. Quiebres: golpes 9,4–10 y medio golpe antes de «avión».

## Render

- Composiciones `marca2-instagram`, `marca2-tiktok`, `marca2-youtube` (`MarcaEscapadas` en `src/Marca2.tsx`, que importa
  las herramientas exportadas de `Marca.tsx`).
- Mismos comandos que la pieza 1 (render CRF 16 y compresión CRF 21, maxrate 8M) → `plana-marca2-*.mp4`.

## Dónde está cada cosa

- **En git**: `remotion/moldes/src/Marca2.tsx`, `Marca.tsx`, `Root.tsx` (`armarM14b`), `AlbusAnim.tsx` (acción `valija`).
- **Fuera de git**: respaldo en `C:\Users\ACER\HAGAMOS_fuentes\video-comercial\` (fotos `e2-*`, voces `k-*`, capturas
  `k-*`, finales en `finales/`).

## Versión horizontal 16:9 para YouTube (16/12/2026)

- Pedido del dueño (16/12): todos los comerciales también en horizontal para YouTube, como videos normales (no Shorts).
- Componente `src/MarcaH2.tsx` (`MarcaEscapadasH`), mismas voces, golpes y efectos que el vertical; nada importante debajo de y=880 (subtítulos abajo, `zonaAbajo` 30).
- Cambios de layout: texto a la izquierda, celular de /escapadas a la derecha con las tarjetas al costado; la ruta del drop cruza los 1920 px; «DE 2 A 4 DÍAS» en una línea; almanaque a la derecha; pared 3×3; Albus con la valija a la derecha del logo.
- Foto del pueblo: en 16:9 va la original `e2-pueblo.jpg` (misma foto de Commons, Fernando Archuby) encuadrada arriba, con la iglesia y el cielo: las personas quedan fuera del cuadro.
- Render: composición `marca2-youtube-h` (1920×1080, 30 fps), `node node_modules/@remotion/cli/remotion-cli.js render src/index.ts marca2-youtube-h out/x.mp4 --codec=h264 --crf=16`; después `ffmpeg -c:v libx264 -crf 19 -preset slow -maxrate 12M -bufsize 24M -c:a aac -b:a 192k -movflags +faststart` → `content/youtube/comercial-escapadas-horizontal.mp4` (no entra en `public/`: pasa los 25 MiB).
- Miniatura 1280×720: composición `mini-h-escapadas` (`src/MiniaturasH.tsx`) → `content/youtube/comercial-escapadas-horizontal.jpg`.
- **Cortina re-sincronizada** (pedido del dueño, 16/12: «prestá atención a la cortina… para que haga sentido con los recursos y movimiento dentro del video»): análisis del tema (148 bpm exactos, primer golpe en 0,40 s) → su corte de bajo está en los golpes 32 a 35 del tema y su drop en el 36. El vertical arrancaba el tema desde 0, así que el drop del video caía en un compás sin nada. En el 16:9 la cortina arranca en el golpe 26 del tema (`DESDE_H` en `Root.tsx`): el bajo se va durante la subida y vuelve justo en el drop del video. Medido en el render.
- Mezcla: voz −20,5 LUFS, cortina −34,5 LUFS (~14 dB abajo, el nivel del manifiesto aprobado; la v1 con música «casi muda» se rechazó).
- Estado: render listo el 16/12/2026, **esperando el OK del dueño** antes de programarlo en YouTube (huella sha256 en la pieza).
