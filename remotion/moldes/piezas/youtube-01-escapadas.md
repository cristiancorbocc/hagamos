# YouTube horizontal 01 — «5 escapadas a menos de 2 horas de Buenos Aires» (piloto)

**Estado:** v2 armada el 14/12/2026 para que el dueño la apruebe. No está en la cola ni se publicó.
**v1 rechazada (14/12, dueño):** «el pacing es bastante flat… muy informativo… la gente no va a ver más allá del
segundo 10 o 15… necesito picos… números… más color… un editor de video con calidad profesional senior… el cierre más
corto, un call to action: "Para más planes, consultá en chehagamos.com"… me gusta el bus con la valijita». La v2
(`remotion/moldes/src/Doc2.tsx`, composición `doc-escapadas2`, 3:42) cambia todo eso; las reglas quedaron en la skill
`hagamos-video-comercial` («Piezas largas horizontales»).
**Pedido del dueño (14/12/2026):** «además de los shorts de YouTube, me gustaría agregar vídeos en formato estándar…
una vez por semana y con una duración mayor». Se le recomendaron guías de 4 a 6 min con intención de búsqueda en vez
de mini-documentales, y contestó «Sí, armalo».

## El formato (formato 15, «Buenos Aires en 5 minutos»)

- 16:9, 1920×1080, 30 fps, 4 a 6 minutos. Uno por semana (propuesta: jueves a la tarde, cuando se planea el finde).
- Tema = una búsqueda real con su guía en el sitio. Cada video lleva a su sección o artículo, y el sitio enlaza el video.
- Estructura v2 (dueño 14/12): kilómetro 0 en el Obelisco desde el cuadro 0 → cinco números del recorrido + promesa del
  remate → capítulos que arrancan con el cuentakilómetros gigante rodando por la ruta hasta el km del destino, nombre
  enorme y tiempo en auto → un pico cada 5 a 8 s (número que cuenta en un bloque, lista que salta, «★ LO MEJOR»,
  etiqueta «OJO», número a pantalla completa) → gancho a pantalla completa que vende el capítulo siguiente → remate
  «¿Cuál elegir?» → cierre de 5 s «Más escapadas en chehagamos.com» con Albus y la valija. Sin pedir comentarios.
- Montaje al pulso de la música (120 bpm, fase medida con `fase.py`); el drop del segundo tema cae en «Kilómetro 172».
  Tomas con látigo y golpe de zoom; bloques en tinta y papel, naranja de acento, amarillo solo en etiquetas.
- Subtítulos abajo siempre prendidos (frases cortas, la palabra que suena en amarillo); crédito de cada foto arriba a
  la derecha; cuentakilómetros y avance de capítulos arriba a la izquierda. Nada se superpone (revisado en hoja de cuadros).
- Música: cortina fija de Pixabay: «Road Adventure» (51604229) hasta Areco y «Afro House» (artissizm) hasta el final.
  Ninguna tiene Content ID (`banco-musical/pixabay.json`). Efectos: barrido, golpe, pop, sello y tic del proyecto.
- Voz: Elena (es-AR), velocidad +13 %, un archivo por bloque (`public/doc/w-*.mp3` + tiempos por palabra).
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

## Guion (voz) — v2

Entero en `remotion/moldes/piezas/youtube-01-guion.json` (voz de Elena a +13 %). Hilo conductor: el cuentakilómetros desde
el Obelisco (km 0 → 32 → 87 → 103 → 120 → 172). El intro abre con cinco números y promete el remate («Y al final, te digo
cuál elegir según tu plan»); cada capítulo dice «Lo mejor: …» y cierra vendiendo el siguiente («Pero si lo que buscás es
comer, la que sigue es para vos»). Remate: «¿Cuál elegir? Si tenés medio día: Tigre…». Cierre de 5 s: «Más escapadas,
en chehagamos punto com» + Albus con la valija.

**Números y sus fuentes** (búsqueda del 14/12/2026; lo dudoso quedó afuera):
- Tigre: 220 km² de islas (Wikipedia, «Partido de Tigre»); Puerto de Frutos 1938 (dato del sitio); más de 500 puestos
  (C5N, dato del municipio).
- Uribelarrea: 1282 habitantes (censo 2010; Wikipedia, «Uribelarrea»); fundada en 1890; iglesia inaugurada en 1890.
- Lobos: laguna de unas 800 ha (guía turística, ruta0.com; se dice «800 hectáreas»); capital nacional del paracaidismo
  (dato del sitio); Perón nació en Lobos en 1895.
- Areco: fundada en 1730; Puente Viejo de 1857, Monumento Nacional (Billiken); Fiesta de la Tradición desde 1939
  (Wikipedia); capital de la tradición gaucha.
- San Pedro: Escalera de las Flores, 114 escalones con mosaicos (La Nación, 12/04/2024); Vuelta de Obligado,
  20/11/1845, tres cadenas cruzaron el Paraná (La Nación, 21/11/2025); capital nacional de la ensaimada (Wikipedia).
- Kilómetros: distancia aproximada en ruta desde el Obelisco, consistente con los tiempos del sitio.
- Afuera por dudosos: películas filmadas en Uribelarrea, poblaciones 2022 de Lobos y San Pedro (las fuentes no coinciden).

## Para YouTube

**Título:** 5 escapadas a menos de 2 horas de Buenos Aires (Tigre, Lobos, Areco y más)

**Descripción:**

```
Cinco escapadas a menos de dos horas en auto desde el Obelisco: el Delta, un pueblo de campo, una laguna enorme,
la capital de la tradición gaucha y las barrancas del Paraná. Las 44 escapadas en auto, con cómo llegar, qué hacer
y dónde comer: https://www.chehagamos.com/yt/escapadas

0:00 Intro
0:31 Km 32 · Tigre y el Delta (25 min)
1:07 Km 87 · Uribelarrea (1 h 10 min)
1:41 Km 103 · Laguna de Lobos (1 h 20 min)
2:11 Km 120 · San Antonio de Areco (1 h 25 min)
2:46 Km 172 · San Pedro (menos de 2 h)
3:20 ¿Cuál elegir según tu plan?

Confirmá horarios en la fuente oficial de cada lugar antes de salir.

Fotos (Wikimedia Commons): Sombra Inquieta, Horacio Cambeiro, Federico Zabala, Roberto Fiadone, ProtoplasmaKid, Rodrigob876, Fernando Archuby, Vlasta x,
Aleposta, Dario Alpern (CC BY-SA 4.0); Fernando bonsembiante, Pablozeta, Danirepe, Macarenatielli, Analia Caprodossi
(CC BY-SA 3.0); François Bianco (CC BY-SA 2.0); Irisfz (CC BY 3.0); Ezerma (CC0); Loctus31, Banfield, Thialfi
(dominio público). Música: «Road Adventure» (51604229) y «Afro House» (artissizm), Pixabay.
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
