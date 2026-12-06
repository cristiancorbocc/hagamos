# Investigación visual para redes: retención, zonas seguras y estéticas porteñas

Informe técnico del banco visual propio (`banco-visual-ba/`, skill `ba-visual-director`). Fecha: 04/12/2026.
Lo usan diseño (`redes-diseno`), edición (`redes-edicion`) y los scripts de `scripts/visual/`.

**Origen de las imágenes.** Desde el 04/12/2026, por decisión del dueño ("Usa Pollination.ai"), el banco tiene dos
orígenes y cada pieza dice el suyo en `catalogo.json`:
- `"origen": "foto-libre"`: foto real de Pexels o Wikimedia Commons (Openverse para buscar), con licencia y autor.
  **Es la opción por defecto** y la única cuando la pieza muestra un lugar real.
- `"origen": "ia-pollinations"`: imagen generada con Pollinations (script retirado el 06/12/2026: el plan gratis no servía). Nunca se presenta como un lugar real.

Esto vale **solo para este banco**. El sitio y la cola de redes siguen sin IA (`zero-attribution-image-pipeline`,
`calidad.mjs`, `docs/PRINCIPIOS.md`). Usar estas imágenes ahí lo decide el dueño aparte.

**Prueba del 04/12/2026, sin cuenta de Pollinations.**
- Pidiendo 1080×1920 con el modelo `flux`, el servicio devolvió **576×1024** con el modelo `sana` y su **marca de agua**
  (aunque se pidió `nologo`). En el EXIF venían el prompt y el modelo.
- La imagen salió blanda y con las fachadas deformadas. Agrandarla daría un post pixelado como el que el dueño
  rechazó el 03/12.
- Por eso el generador **frena si la imagen llega más chica que lo pedido**. Para usarlo en serio hace falta una cuenta
  de Pollinations (`POLLINATIONS_TOKEN`): la crea el dueño si quiere.

**Cómo leer los números.**
- Ninguna red publica zonas seguras oficiales para posteos orgánicos. Las cifras de abajo salen de las guías de
  anuncios de Meta y TikTok y de comprobadores de terceros, y **no coinciden entre sí**.
- Elegimos el margen más prudente que sigue siendo usable. Cuando la fuente es una guía de anuncios o de un tercero,
  lo decimos.
- Se revisan cada seis meses, o antes si una red cambia la interfaz.

---

## 1. Retención visual: qué pasa en el primer segundo y medio

### Lo que está medido
| Hallazgo | Fuente | Qué hacemos con eso |
|---|---|---|
| El cerebro reconoce de qué trata una imagen vista **13 ms** | Potter y otros, MIT, 2014 ([MIT News](https://news.mit.edu/2014/in-the-blink-of-an-eye-0116)) | El primer cuadro ya tiene que decir "Buenos Aires" y el tema, sin depender del texto. |
| En **400 ms** la gente ya vio y reaccionó con emoción al 67 % de los anuncios del feed del celular (eye tracking y EEG, unas 900 personas) | Mobile Marketing Association con Neurons Inc, 2019 ([informe](https://mmaglobal.com/files/documents/cognition_research_report_final_-neuronsinc.pdf), [The Drum](https://www.thedrum.com/news/2019/03/12/marketers-need-one-second-mobile-strategy-says-mma-study)) | Un solo foco por cuadro, con contraste alto y el color de marca bien visible. |
| **Lo que capta la atención es que algo empiece a moverse**, no el movimiento que ya venía | Abrams y Christ, *Psychological Science*, 2003 ([PubMed](https://pubmed.ncbi.nlm.nih.gov/12930472/)) | El clip arranca **ya en movimiento** y, cerca de los 1,5 s, hay un cambio (un corte, un cambio de dirección o el texto que entra). Nada de fundidos desde negro. |
| Meta cuenta una "vista" a los **3 s**; "1,5 s para frenar el scroll" es una regla práctica que repiten los blogs, **sin estudio publicado** | Resumen de fuentes de la industria ([Search Engine Land](https://searchengineland.com/high-performing-social-ads-curiosity-482756), [Segwise](https://segwise.ai/blog/anatomy-top-performing-video-ad-frame-by-frame.md)) | Usamos 1,5 s como presupuesto de diseño, no como dato científico. |

### Reglas para el primer segundo y medio
1. **Cuadro 0 = la foto más fuerte**, con el sujeto en el tercio medio superior (lejos de la franja de textos de abajo).
   Nada de negro, logo o placa de título solos al principio.
2. **Un foco, un contraste.** Una sola cosa iluminada: la cúpula, el Obelisco o la taza de café. El resto baja con la
   viñeta. Si hay que entrecerrar los ojos para encontrar el sujeto, la foto no va.
3. **Movimiento desde el cuadro 1**: Ken Burns del 3 al 8 % de zoom en 6 s, más un paneo lento. Más rápido marea en una
   pantalla de 6 pulgadas; más lento se ve como una foto quieta.
4. **Cambio cerca de los 1,5 s**: puede ser un corte limpio a la segunda toma, un cambio de dirección del paneo o la
   entrada del texto. Es la "interrupción" que pide `viral-retention-critic`.
5. **Texto: 6 palabras como máximo en el gancho**, Archivo 800, con contraste de 4,5:1 o más (fondo naranja, noche o
   papel detrás, no texto suelto sobre la foto). Siempre dentro de la zona segura de la sección 2.
6. **Nitidez antes que efecto.** Una foto blanda con grano y viñeta sigue blanda. El mínimo de calidad está en la
   sección 4.
7. **Lugar real o nada.** Si el clip dice "Corrientes", la foto es de Corrientes. Una foto genérica (una taza de café,
   por ejemplo) se marca "ilustrativa" en el catálogo y nunca se presenta como un lugar puntual.

---

## 2. Zonas seguras por placement (en píxeles)

Notación: **margen arriba / abajo / izquierda / derecha**, en píxeles del lienzo completo. "Zona de texto" es el
rectángulo libre que queda: x, y, ancho y alto.

### 2.1 Vertical 9:16, 1080×1920 (TikTok, Reels, Shorts, Facebook Reels, Historias)

| Red | Arriba | Abajo | Izq. | Der. | Qué tapa | Fuente |
|---|---|---|---|---|---|---|
| TikTok | 150 | 480 | 60 | 140 | Arriba, las pestañas Siguiendo y Para ti. A la derecha, la columna de botones (de y≈800 a y≈1500) y la lista de reproducción. Abajo, usuario, descripción y sonido | Comprobadores de terceros a partir de los archivos de anuncios de TikTok ([Socialync](https://www.socialync.io/tools/safe-zones/tiktok), [Vidpros](https://vidpros.com/vertical-video-safe-zone/), [Revid](https://www.revid.ai/tiktok-safe-zone)) |
| Instagram Reels | 220 | 420 | 60 | 140 | Arriba, el encabezado y el recorte 3:4 de la grilla. A la derecha, los botones. Abajo, la descripción y el audio | `docs/REDES_PLAYBOOK.md` y guías de Meta ([Ignite](https://www.ignitesocialmedia.com/content-creation/what-are-the-safe-zones-for-tiktoks-and-instagram-reels/)) |
| Reels con anuncio o promoción (IG y FB) | 270 (14 %) | 672 (35 %) | 65 (6 %) | 65 (6 %) | Interfaz del anuncio y botón de acción | Guía de anuncios de Meta, citada por terceros ([Billo](https://billo.app/blog/meta-ads-safe-zones), [Socialync FB Reels](https://www.socialync.io/tools/safe-zones/facebook-reels)) |
| YouTube Shorts | 290 | 560 | 60 | 192 | Arriba, la búsqueda y el menú. A la derecha, me gusta, comentarios, compartir y remix. Abajo, el canal, el botón Suscribirse y el título | [Socialync Shorts](https://www.socialync.io/tools/safe-zones/youtube-shorts), [Kapwing](https://www.kapwing.com/video-editor/youtube-shorts/safe-zone) (las fuentes dicen entre 300 y 672 abajo; tomamos 560) |
| Facebook Reels | 220 | 480 | 60 | 140 | Igual que Reels, con un poco más de descripción abajo | [Adobe Express](https://www.adobe.com/express/feature/design/safe-zone/facebook), [Socialync](https://www.socialync.io/tools/safe-zones/facebook-reels) |
| Historias (IG y FB) | 250 | 340 | 60 | 60 | Arriba, la barra de progreso y el perfil. Abajo, la caja de respuesta | `docs/REDES_PLAYBOOK.md`, guía de Meta citada por [Outfy](https://www.outfy.com/blog/instagram-safe-zone/) |

**Zona universal 9:16 (la que usamos por defecto).** Es la intersección de todas las de arriba, salvo los Reels con
anuncio:
- Márgenes: **arriba 290, abajo 560, izquierda 80, derecha 200**.
- Zona de texto: **x 80, y 290, 800×1070 px**.
- El sujeto principal de la foto va dentro de esa caja, o al menos por encima de y = 1360.
- Si un día se promociona un Reel pago, se usa la zona de anuncio de Meta (abajo 672).

### 2.2 Feed 4:5, 1080×1350 (feed y carruseles de Instagram y Facebook)
- La grilla del perfil de Instagram es 3:4 desde 2025. Una pieza 4:5 se ve recortada al centro, en unos **1012×1350**:
  se pierden **34 px por lado** ([Oktopost](https://www.oktopost.com/blog/instagram-grid-size-guide/),
  [Neal Schaffer](https://nealschaffer.com/instagram-post-size/), [Kapwing](https://www.kapwing.com/resources/instagrams-new-grid-layout-size-and-dimensions-2025/)).
- En el carrusel, los puntos y los botones van fuera de la foto: no la tapan.
- **Márgenes: arriba 70, abajo 90, izquierda 70, derecha 70**. Zona de texto: **x 70, y 70, 940×1190**.
- El de abajo es un poco mayor: en algunos teléfonos Instagram pone ahí la etiqueta de "productos" o de personas.

### 2.3 Horizontal 16:9, 1920×1080 (YouTube, miniaturas, video de Facebook)
- Tomamos el **área segura de título de TV (90 %)**: **96 px a los costados y 54 arriba y abajo**.
- Además, dos zonas libres:
  - **la esquina de abajo a la derecha, 300×140 px**: es la duración del video en la miniatura de YouTube y en las
    tarjetas del feed;
  - **la franja de abajo, 140 px**: la barra de reproducción cuando el video está en pausa.
- Zona de texto: **x 96, y 54, 1728×886** (margen de abajo de 140), así tampoco pisa la esquina.
- La miniatura de YouTube es **1280×720**. Sale de este mismo lienzo achicado: la esquina libre queda en 200×93
  ([TechSmith](https://www.techsmith.com/blog/youtube-thumbnail-sizes/), [Kapwing](https://www.kapwing.com/resources/youtube-thumbnail-sizes-2025-aspect-ratios-resolution-and-font/)).
- En Facebook, el video horizontal se ve entero en el feed; los controles aparecen abajo al tocarlo.

### 2.4 Cuadrado 1:1, 1080×1080
- Facebook y el feed de Instagram lo muestran entero. En la grilla 3:4 de Instagram, según la fuente, se ve recortado al
  centro (**810×1080**) o con franjas.
- Diseñamos para el peor caso: **todo lo importante dentro de x 135 a 945**.
- **Márgenes: 60 arriba y abajo, 135 a los costados.** Zona de texto: **x 135, y 60, 810×960**.

### 2.5 Cómo se comprueba
- `python scripts/visual/stylize_image.py … --debug-safezones` y `python scripts/visual/generate_video.py …
  --debug-safezones` dibujan las zonas encima de la imagen:
  - rojo, lo que tapa la interfaz;
  - amarillo, la zona universal.
- La versión con zonas dibujadas **nunca se publica**: se guarda aparte, con el sufijo `-zonas`.

---

## 3. Tres estéticas porteñas propias, dentro de la marca

Solo los colores de marca: **naranja #ff4a1c, noche #121212, papel #fff7f2 (y #f6f5f2 en el sitio) y sol #ffc21a**.
- El color de marca va en el texto, en las barras y en un toque de luz.
- La foto se corrige con curvas, pero sus colores no se cambian por otros. Un cielo sigue siendo un cielo: no se
  pinta naranja entero.
- No se usan filtros de otras marcas, duotonos violetas ni neones fuera de la paleta.

### A. Golden Hour en Recoleta (`golden-recoleta`)
- **Para:** fachadas, cúpulas, el cementerio, cafés con luz de tarde, Palais de Glace, la librería del Grand Splendid.
- **Curva:** sombras levantadas apenas (negro en 12/255, que se vea como película) y medios tonos cálidos.
- **Balance:** +6 % en el rojo y +3 % en el verde de los medios tonos. Las altas luces van al **sol #ffc21a**, con una
  mezcla del 8 %.
- **Saturación** 1,06. **Viñeta** suave, del 22 %. **Grano** fino, 3 de cada 255, en luminancia.
- **Texto:** barra naranja con letra papel, o papel con letra noche.
- **Sensación:** tarde de domingo y piedra tibia.

### B. Nocturno Corrientes y Obelisco (`nocturno-corrientes`)
- **Para:** la avenida de noche, marquesinas de teatros, el Obelisco iluminado, colectivos, pizzerías.
- **Curva:** contraste alto (en S) y negros profundos que llegan al **noche #121212**, no al negro puro.
- **Balance:** sombras levemente frías y neutras. Las altas luces (marquesinas y faroles) van al **naranja #ff4a1c**,
  con una mezcla del 10 %.
- **Saturación** 1,10. **Viñeta** del 30 %. **Grano** de 4 de cada 255: de noche, el grano disimula el ruido de la cámara.
- **Texto:** amarillo sol sobre noche, o barra sol con letra noche.
- **Sensación:** "salimos", el centro despierto.

### C. Editorial Palermo (`editorial-palermo`)
- **Para:** cafés de especialidad, librerías, mesas, plantas, detalles. Es la estética de la guía en el sitio.
- **Curva:** suave, con poco contraste y blancos limpios que van al **papel #fff7f2**.
- **Balance:** neutro y un poco cálido. **Saturación** 0,94, con los colores apagados como en una revista.
- **Viñeta** mínima, del 10 %. **Grano** de 2.
- **Texto:** letra noche sobre placa papel, con un acento naranja (una barra o un subrayado).
- **Sensación:** "el plan lindo y tranquilo", fácil de leer.

La receta exacta (curvas y números) está en `scripts/visual/ba_visual.py` (`PRESETS`). Cambiar un preset cambia todo lo
que se regenere después: se anota en `content/learnings-log.md`.

---

## 4. Calidad mínima (no se negocia)
- **Resolución de origen:**
  - el lado que se recorta tiene que cubrir el placement **sin agrandar más de 1,0×** en imágenes, ni de 1,15× en video
    (el zoom del Ken Burns se suma al recorte);
  - si no alcanza, el script se niega;
  - para 9:16 hacen falta por lo menos 1080 px de ancho útil después del recorte.
- **Nada estirado:** el reencuadre siempre recorta (cover), nunca deforma.
- **Foco elegido a mano:** cada foto lleva en el catálogo su punto de interés (`foco`, de 0 a 1). Así el recorte
  vertical no le corta la cúpula al Pilar.
- **Ken Burns sin temblor:**
  - el filtro `zoompan` de ffmpeg redondea al píxel y tiembla (ticket abierto desde 2015:
    [FFmpeg #4298](https://trac.ffmpeg.org/ticket/4298));
  - por eso renderizamos cada cuadro con transformación afín de punto flotante (Pillow, remuestreo bicúbico, sobre la
    foto en alta) y se lo pasamos a ffmpeg en crudo;
  - el movimiento es subpíxel y suave.
- **Se mira cada cuadro a tamaño real** (`--hoja` saca cuadros sueltos en 100 %) antes de marcarlo `disponible`.

---

## 5. Por qué no se reusa Remotion para el B-roll
- `remotion/` arma **videos completos**: texto animado, cortes al compás y música. Pide Chrome sin interfaz y un render
  por composición.
- El B-roll es **material de base sin texto**: 6 s de foto con movimiento, en tres formatos. Hacerlo con Python y ffmpeg
  es más liviano, corre sin navegador y no duplica nada.
- **Lo que sí se reusa:**
  - la descarga segura (`scripts/lib/descarga-segura.mjs`, que usa `media-safety.mjs`);
  - el banco de Pexels ya revisado (`content/social/banco/pexels.json`);
  - la tipografía Archivo (`scripts/social/fonts.mjs`);
  - el ffmpeg que trae Remotion, cuando la máquina no tiene uno propio.
- Los clips del banco después pueden entrar como fondo en las plantillas de Remotion o en los formatos de
  `scripts/social/video.mjs`.

## Fuentes
- MIT News, "In the blink of an eye" (2014): https://news.mit.edu/2014/in-the-blink-of-an-eye-0116
- MMA y Neurons Inc, informe de cognición en el celular (2019): https://mmaglobal.com/files/documents/cognition_research_report_final_-neuronsinc.pdf
- The Drum sobre el estudio de la MMA: https://www.thedrum.com/news/2019/03/12/marketers-need-one-second-mobile-strategy-says-mma-study
- Abrams y Christ (2003), "Motion onset captures attention": https://pubmed.ncbi.nlm.nih.gov/12930472/
- Search Engine Land, anuncios sociales y curiosidad: https://searchengineland.com/high-performing-social-ads-curiosity-482756
- Segwise, análisis cuadro por cuadro: https://segwise.ai/blog/anatomy-top-performing-video-ad-frame-by-frame.md
- Zonas de TikTok: https://www.socialync.io/tools/safe-zones/tiktok · https://vidpros.com/vertical-video-safe-zone/ · https://www.revid.ai/tiktok-safe-zone
- Zonas de Reels: https://www.ignitesocialmedia.com/content-creation/what-are-the-safe-zones-for-tiktoks-and-instagram-reels/ · https://www.outfy.com/blog/instagram-safe-zone/
- Zonas de anuncios de Meta (14/35/6 %): https://billo.app/blog/meta-ads-safe-zones · https://www.socialync.io/tools/safe-zones/facebook-reels · https://www.adobe.com/express/feature/design/safe-zone/facebook
- Zonas de Shorts: https://www.socialync.io/tools/safe-zones/youtube-shorts · https://www.kapwing.com/video-editor/youtube-shorts/safe-zone
- Grilla 3:4 de Instagram: https://www.oktopost.com/blog/instagram-grid-size-guide/ · https://nealschaffer.com/instagram-post-size/ · https://www.kapwing.com/resources/instagrams-new-grid-layout-size-and-dimensions-2025/
- Miniaturas de YouTube: https://www.techsmith.com/blog/youtube-thumbnail-sizes/ · https://www.kapwing.com/resources/youtube-thumbnail-sizes-2025-aspect-ratios-resolution-and-font/
- Temblor de zoompan en ffmpeg: https://trac.ffmpeg.org/ticket/4298
