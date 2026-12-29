# Reportes para anunciantes (dueño, 20/12/2026)

"Cada vez que tengamos un anunciante, un reporte bien brandeado de cómo viene performando su publicidad: un buen
reporte también es parte de la comunicación de marca." Empezamos con Boardbuster (patrocinio de `/juegos`, desde el
16/12/2026).

## Reglas

- **Veraz.** Solo números de GA4 (personas, sin robots ni pruebas internas, mismo filtro que los demás reportes). Con
  menos de 100 vistas el texto dice "muestra chica" y no habla de rendimiento. Si no hubo clics, lo dice.
- **Sin precios ni datos privados en el repo** (es público). Config pública: `src/monetizacion/anunciantes.ts`.
  Mail, saludo y precios: solo en `C:\Users\ACER\HAGAMOS_privado\publicidad\anunciantes.json` (molde sin datos reales:
  `scripts/anunciantes/anunciantes.example.json`). Los reportes salen a `...\publicidad\reportes\`, nunca al repo.
- **No se manda nada solo.** El script deja archivos y un `.txt` con asunto y destinatario. El dueño aprueba el primer
  envío de cada anunciante; los siguientes, también hasta que diga lo contrario.
- Firma: "ClaudiA · Asistente de IA de Che, hagamos" (igual que las propuestas de difusión).

## Cada cuándo

- Semanal, los lunes, durante el primer mes de cada anunciante.
- Después, mensual, el 1.º (período: el mes anterior).
- Al terminar la campaña (`fin` en `anunciantes.ts`): reporte final del período completo.

## Cómo se genera

```
& "C:\Users\ACER\.local\node\node.exe" scripts/anunciantes/reporte.mjs boardbuster
& "C:\Users\ACER\.local\node\node.exe" scripts/anunciantes/reporte.mjs boardbuster --desde 2026-12-16 --hasta 2026-12-31
& "C:\Users\ACER\.local\node\node.exe" scripts/anunciantes/reporte.mjs boardbuster --demo   # datos de juguete, sin red
```

Por defecto: desde el inicio de la campaña (o el 1.º del mes anterior si ya lleva más de un mes) hasta ayer. Necesita
`GA_PROPERTY_ID` y `GA_SA_KEY` (entorno o `.env.local`, buscado hacia arriba desde la carpeta actual); sin ellos avisa y
sale. Genera `<id>-<hasta>.html` (para abrir y revisar), `-correo.html` (cuerpo del mail, logo como `cid:logo`),
`.pdf` (Chromium de Playwright), `logo-che-hagamos.png` y `.txt` (asunto, destinatario, cómo armar el borrador).
`--borrador`: en el repo no hay una vía propia para crear borradores de Gmail, así que queda el `.txt`; una sesión con
el conector de Gmail crea el borrador con el cuerpo HTML y el PDF adjunto.

Qué mide: vistas de las rutas del anunciante (aproximación a impresiones), personas, clics en su pieza (evento y
`content_type` en `anunciantes.ts`), CTR, días con más vistas, canal y dispositivo. El reporte habla solo del sitio: las
piezas de redes solo existen si el anunciante contrató «Web + redes» (Boardbuster no las contrató, 20/12/2026). Si el anunciante tiene `guias` en `anunciantes.ts`, el reporte suma «Tu rubro en Google y en las IAs» con impresiones, clics y posición promedio de Search Console (si Search Console falla, sale sin esa parte). Las frases de "Qué funcionó" y "Qué vamos a hacer" las arma el
script con reglas simples (`armarAnalisis`): es un borrador, editalo en el `-correo.html` antes de mandar.

## Anunciante nuevo

1. Sumarlo a `ANUNCIANTES` (id, marca, rubro, rutas, evento de clic, inicio, cupón si es público).
2. Cargar su contacto en el `anunciantes.json` privado.
3. Correr `--demo`, mirar el PDF, y recién después el real.

## Paso a paso para el dueño (primer envío)

1. Abrí PowerShell en la carpeta del proyecto y corré el comando de arriba (sin `--demo`).
2. Abrí `C:\Users\ACER\HAGAMOS_privado\publicidad\reportes\boardbuster-<fecha>.pdf` y leelo entero.
3. Si querés cambiar una frase, avisame y la ajusto (o editá el `-correo.html`).
4. Pedime "armá el borrador de Gmail del reporte de Boardbuster": queda en Borradores de chehagamos@gmail.com.
5. Revisalo en Gmail y mandalo vos. Respuesta esperada: ninguna; si preguntan, contesta ClaudiA.

## One-pager semanal (dueño, 20/12/2026)

`node scripts/anunciantes/reporte.mjs <id> --onepager` (o `"formato": "onepager"` en el `anunciantes.json` privado): una
página con los espacios que ocupa (vistas, clics y CTR de cada uno, y "Nuevo: desde…" si se sumó en la semana), los tres
números de la semana, el acumulado del mes (desde el 1 o el inicio de la medición) y un gráfico de línea con las
vistas de la tarjeta semana a semana, desde que salió, con su total. Las semanas de antes de medir llevan una marca «sin medir» y no se unen a
la línea (nunca un cero ni visitas a páginas); no hay semanas futuras. En el PDF la línea es un SVG; en el mail se arma con una tabla, porque Gmail no admite SVG. Sin análisis, sin estrategia y **sin SEO/GEO** (con Boardbuster compite con la suya); no invita a
pedir otros períodos. Período por defecto: los 7 días que terminan ayer (para mandarlo el lunes), nunca antes del 21/12/2026.
Material de venta y modelos: Drive, carpeta Comercial
(01 Para vender, 02 Reportes a anunciantes, 03 Anunciantes) y la "Guía comercial (INTERNA)".

## Números que cierran (dueño, 29/12/2026: «El reporte tiene que tener consistencia… que esté chequeado 1000 veces»)

- **Una palabra, una medida.** *Vistas* = veces que la tarjeta estuvo en pantalla (`anuncio_visible`, ≥50 % 1 s, `item_id` =
  marca, `label` = ubicación); hay dato desde el 21/12/2026. *Visitas* = entradas a una página (`screenPageViews`): va en el
  reporte largo y en el diario, nunca en el one-pager ni sumada con las vistas.
- **Una sola fuente.** «Analytics diario» (04:30) corre `scripts/anunciantes/medir.mjs` y deja
  `content/analytics/anunciantes/<id>.json`: vistas y clics por día y ubicación. Todos los números del one-pager salen de esas
  filas (`armarOnePager`); nadie los copia a mano.
- **Control que frena** (`src/monetizacion/controlReporte.ts`, con tests): las filas contra Analytics por día y en total; que
  la medición sea de hoy y cubra la semana; ubicaciones sin cargar, filas repetidas o más clics que vistas; la segunda lectura
  con el conector (`--plan` y `--datos`), si se hace; y los números escritos en el HTML terminado, recalculados aparte.
- **Si algo no cierra**, `reporte.mjs` no deja ningún archivo para mandar (borra los de ese período), escribe
  `<base>-FRENADO.txt` con el motivo y sale con código 3. Qué hacer: correr «Analytics diario», armar una vez más y, si se
  frena de nuevo, avisar al dueño. Nunca armarlo a mano. El reporte diario de las 08:00 trae el resultado del control: los
  lunes siempre, otros días solo si falla.
- **La tarea de los lunes** (`che-hagamos-reporte-boardbuster`, en la compu del dueño) trae main sola antes de armar. Antes de
  mandar busca en el HTML «Tus espacios hoy», «En lo que va de» y «Visitas semanales», y lee `periodo`, `ubicaciones`,
  `clics`, `mtd`, `semanas` y `filtroSoloPersonas` de `--plan`: si se cambia uno de esos nombres, hay que cambiar también la
  tarea o el reporte no sale. Un test cuida los textos.
- Analytics termina de contar hasta 2 días después. Si una semana ya enviada cambia, el reporte siguiente lo dice.
