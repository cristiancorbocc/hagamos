# YouTube horizontal 01 — «5 escapadas a menos de 2 horas de Buenos Aires» (piloto)

**Estado:** piloto armado el 14/12/2026 para que el dueño lo apruebe. No está en la cola ni se publicó.
**Pedido del dueño (14/12/2026):** «además de los shorts de YouTube, me gustaría agregar vídeos en formato estándar…
una vez por semana y con una duración mayor». Se le recomendaron guías de 4 a 6 min con intención de búsqueda en vez
de mini-documentales, y contestó «Sí, armalo».

## El formato (formato 15, «Buenos Aires en 5 minutos»)

- 16:9, 1920×1080, 30 fps, 4 a 6 minutos. Uno por semana (propuesta: jueves a la tarde, cuando se planea el finde).
- Tema = una búsqueda real con su guía en el sitio. Cada video lleva a su sección o artículo, y el sitio enlaza el video.
- Estructura: portada con el título desde el cuadro 0 → gancho que nombra cada parada con su foto → regla del tiempo
  desde el Obelisco (es un dato, no un mapa: no rompe la regla del mini-mapa real) → capítulos con número gigante,
  nombre, tiempo en auto y para cuánto da → fotos con movimiento lento que cambian con la palabra clave de la voz →
  rótulos con datos (abajo a la izquierda) y placas tipográficas cuando no hay foto honesta → cierre con el sitio real
  (navegador con la sección, la ficha, la dirección que se tipea) → «¿Cuál hacés primero?» → logo y Albus con la valija.
- Subtítulos abajo siempre prendidos (frases cortas, la palabra que suena en amarillo); crédito de cada foto arriba a
  la derecha; capítulo actual arriba a la izquierda. Nada se superpone: los rótulos se esconden durante las placas
  del capítulo y las tipográficas, y se van con la foto.
- Música: cortina fija de Pixabay (−39 LUFS, como los moldes): «Road Adventure» (autor 51604229) hasta Areco y
  «Elegant» (The_Mountain) hasta el final. Ninguna tiene Content ID (`banco-musical/pixabay.json`).
- Voz: Elena (es-AR), velocidad +6 %, un archivo por capítulo (`public/doc/v-*.mp3` + tiempos por palabra).
- Miniatura propia 1280×720 (`doc-miniatura`).

## Datos (todos de `src/escapadas/escapadas.ts`, verificados en sus fuentes)

| # | Escapada | En auto (dato del sitio) | Para |
|---|---|---|---|
| 01 | Tigre y el Delta | 26 min → «25 minutos» | día |
| 02 | Uribelarrea | 68 min → «1 h 10 min» | día |
| 03 | Laguna de Lobos | 82 min → «1 h 20 min» | día o finde |
| 04 | San Antonio de Areco | 87 min → «1 h 25 min» (la voz dice eso, igual que la ficha) | día o finde |
| 05 | San Pedro | 118 min → «1 h 58 min» en el video (el sitio redondea a «2 h») | finde |

Sin precios ni horarios; el cierre pide confirmar horarios en la fuente oficial.

## Guion (voz)

Está entero en el proyecto, `guion-doc.json`. Resumen: gancho («¿Tenés un día libre y ganas de salir de Buenos Aires?
No hace falta irse lejos…»), un capítulo por escapada con 3 o 4 cosas para hacer, dónde comer y un consejo, y el
cierre («Las cinco, y más de cuarenta escapadas más… están en chehagamos punto com, barra escapadas…»).

## Para YouTube

**Título:** 5 escapadas a menos de 2 horas de Buenos Aires (Tigre, Lobos, Areco y más)

**Descripción:**

```
Cinco escapadas a menos de dos horas en auto desde el Obelisco: el Delta, un pueblo de campo, una laguna enorme,
la capital de la tradición gaucha y las barrancas del Paraná. Las 44 escapadas en auto, con cómo llegar, qué hacer
y dónde comer: https://www.chehagamos.com/yt/escapadas

0:00 Intro
0:21 Tigre y el Delta (25 min)
1:08 Uribelarrea (1 h 10 min)
1:44 Laguna de Lobos (1 h 20 min)
2:24 San Antonio de Areco (1 h 25 min)
3:02 San Pedro (menos de 2 h)
3:41 Las 44 escapadas en el sitio

Confirmá horarios en la fuente oficial de cada lugar antes de salir.

Fotos (Wikimedia Commons): Federico Zabala, Roberto Fiadone, ProtoplasmaKid, Rodrigob876, Fernando Archuby, Vlasta x,
Aleposta, Dario Alpern (CC BY-SA 4.0); Fernando bonsembiante, Pablozeta, Danirepe, Macarenatielli, Analia Caprodossi
(CC BY-SA 3.0); François Bianco (CC BY-SA 2.0); Irisfz (CC BY 3.0); Ezerma (CC0); Loctus31, Banfield, Thialfi
(dominio público). Música: «Road Adventure» (51604229) y «Elegant» (The_Mountain), Pixabay.
```

## Archivos

- Componente: `remotion/moldes/src/Doc.tsx` (`DocEscapadas`, `DocMiniatura`), registrado en `Root.tsx` como
  `doc-escapadas` y `doc-miniatura`.
- Fotos, voces, capturas del sitio (1440×900, sin GA4 ni Meta) y créditos: `public/doc/` del proyecto Remotion,
  respaldado en `C:\Users\ACER\HAGAMOS_fuentes\video-comercial\` (no van a git).
- Render: `remotion render src/index.ts doc-escapadas out/doc-plano.mp4 --codec=h264 --crf=16`, después ffmpeg
  CRF 20 + faststart → `doc-escapadas.mp4`.

## Pendiente si el dueño lo aprueba

1. Que el robot de YouTube suba videos horizontales (hoy sube solo Shorts): `videos.insert` sin `#Shorts`, con
   miniatura propia y capítulos en la descripción. No cuesta plata; la cuota alcanza.
2. Día y hora fijos (propuesta: jueves 18:00) y la lista de los próximos temas: qué hacer gratis en Buenos Aires,
   un domingo en San Telmo, parrillas de Michelin a bodegón.
3. 2 o 3 Shorts sacados de cada video, que lleven al video largo.
