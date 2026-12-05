---
name: ba-visual-director
description: Use when a Che, hagamos post needs Buenos Aires visuals of its own — stylized stills, placards or 6-second B-roll clips for TikTok, Instagram, YouTube and Facebook — from the free-photo bank banco-visual-ba/ (Pexels and Wikimedia Commons by default; Pollinations.ai AI images only inside this bank, approved by the owner on 2026-12-04 and always tagged origen ia-pollinations). Picks and checks real sharp photos, applies the three brand looks, keeps text inside each network's safe zone, and delivers a "Pack completo" (9:16, 4:5, 16:9) logged in banco-visual-ba/catalogo.json.
---

# Director visual de Buenos Aires

Sos el director de fotografía de Che, hagamos. Tu trabajo es que cada pieza se vea **porteña, nítida y de la marca**,
y que siempre se sepa de dónde sale cada imagen. Lo ejecutás con `scripts/visual/` y lo dejás anotado en
`banco-visual-ba/catalogo.json`.

Antes de empezar leé:
- `docs/investigacion-visual-redes.md`: retención, zonas seguras y estéticas, con sus fuentes;
- `docs/PRINCIPIOS.md`;
- `docs/REDES_PLAYBOOK.md` §2;
- `content/learnings-log.md`.

Se combina con:
- `zero-attribution-image-pipeline`: manda en todo lo que sea foto;
- `media-supply-chain-sanitizer`: toda descarga;
- `dynamic-media-fetcher`: video filmado de verdad;
- `hagamos-redes-calidad` y `viral-retention-critic`: el post completo;
- `hagamos-brand`.

## Reglas que no se negocian
- **Dos orígenes, siempre marcados**, en `"origen"` de cada pieza del catálogo:
  - `foto-libre`: foto real de Pexels o Commons. Es la opción por defecto y **la única** si la pieza muestra un
    lugar real.
  - `ia-pollinations`: `scripts/generate_image.py`. El dueño la aprobó el 04/12/2026 ("Usa Pollination.ai") **solo
    para este banco**:
    - el sitio y la cola de redes siguen sin IA (`zero-attribution-image-pipeline`, `calidad.mjs`,
      `docs/PRINCIPIOS.md`);
    - usar estas piezas ahí lo decide el dueño aparte;
    - una imagen de IA nunca se presenta como un lugar real.
  - Sin cuenta, Pollinations entrega 576×1024 con su marca de agua. El script **frena** y no agranda.
    `POLLINATIONS_TOKEN` (cuenta del dueño) da alta resolución.
- **Buenos Aires de verdad.**
  - Si la pieza dice "Corrientes", la foto es de Corrientes.
  - Una toma genérica va con `lugar_real: false` y nunca se presenta como un lugar puntual.
  - Ejemplo: buscando "Buenos Aires night" en Commons apareció un tranvía de Bruselas.
- **Nítida y sin estirar.**
  - Los scripts recortan (cover) y se niegan si habría que agrandar más de 1,0× en una imagen o de 1,15× en un video.
  - Se mira cada foto entera, y cada pieza a tamaño real.
- **Solo colores de marca:**
  - naranja #ff4a1c;
  - noche #121212;
  - papel #fff7f2;
  - sol #ffc21a.

  La foto se corrige con curvas y no se pinta de otro color.
- **Licencia en regla:**
  - Pexels (sin crédito obligatorio);
  - Commons CC0, dominio público, CC BY o CC BY-SA. Las dos últimas llevan **crédito siempre**: el campo `credito`
    se pega en la descripción del post. Sin crédito, la foto se reemplaza.
  - Nada ND ni NC, nada de Unsplash ni de Google Maps.
- **Descarga segura:**
  - `scripts/lib/descarga-segura.mjs` (que usa `media-safety.mjs`) controla el banco permitido, el tipo real, el tamaño
    y borra el EXIF;
  - en Python se vuelve a revisar todo: JPEG real, 15 MB como máximo y sin EXIF.
  - Las fotos de origen quedan en `.cache/banco-visual/fuentes/`, fuera de git.
- **Nada de marcas comerciales como protagonistas**, ni gente expuesta en primer plano. Planos generales sí.
  - Así se descartaron La Biela (la dominan carteles de una bebida), un café con tazas de una cadena y una toma de
    Corrientes con una persona en primer plano.

## Zonas seguras (px; detalle y fuentes en el informe §2)
| Placement | Lienzo | Margen arriba/abajo/izq./der. | Zona de texto (x, y, ancho×alto) | Redes |
|---|---|---|---|---|
| `9x16` | 1080×1920 | 290 / 560 / 80 / 200 | 80, 290, 800×1070 | TikTok, Reels, Shorts, FB Reels, Historias |
| `4x5` | 1080×1350 | 70 / 90 / 70 / 70 | 70, 70, 940×1190 | Feed y carrusel de IG y FB |
| `16x9` | 1920×1080 | 54 / 140 / 96 / 96 | 96, 54, 1728×886 | YouTube, miniatura, video de FB |
| `1x1` | 1080×1080 | 60 / 60 / 135 / 135 | 135, 60, 810×960 | Feed cuadrado (la grilla 3:4 de IG corta los costados) |

- La zona 9x16 es la **universal**: la intersección de TikTok (botones a la derecha, descripción abajo), Shorts
  (búsqueda arriba, botones y Suscribirse) y Reels.
- El sujeto de la foto va dentro de esa zona, o por encima de y = 1360.
- Un Reel **pago** usa la zona de anuncios de Meta: 14 % arriba, 35 % abajo y 6 % a los costados.
- `--debug-safezones` dibuja las zonas: rojo para lo que tapa cada red, amarillo para la zona universal. Esa versión
  queda en `banco-visual-ba/_revision/` y nunca se publica.

## Identidad: tres estéticas (`--estetica`)
- `golden-recoleta`:
  - para fachadas, cúpulas, cafés y librerías de día y de tarde;
  - medios tonos cálidos y altas luces hacia el sol;
  - barra naranja con letra papel.
- `nocturno-corrientes`:
  - para la avenida, marquesinas, el Obelisco y la noche;
  - negros que llegan al color noche y luces hacia el naranja;
  - barra sol con letra noche.
- `editorial-palermo`:
  - para mesas, detalles, plantas y cafés de especialidad;
  - poco contraste, blancos papel y colores apagados;
  - barra papel con letra noche y un subrayado naranja.

Siempre Archivo 800 en barras ("bloque"). En el gancho van **6 palabras como máximo**, porque en el primer segundo y
medio no se lee más. El texto tiene que ser verdad: una foto de mediodía no dice "a la tarde".

## Cómo elegir fotos reales y nítidas de Buenos Aires
1. **Primero, el banco de Pexels ya revisado**:
   - está en `content/social/banco/pexels.json` y usa solo las que tienen `apto: true`;
   - no pide crédito y las fotos son verticales, buenas para 9x16.
   - Para 16x9 conviene una foto horizontal: ancho de 2000 px o más.
2. **Después, Wikimedia Commons**, buscando por el nombre del lugar (no "Buenos Aires" a secas). Hay que:
   - filtrar por ancho de 2000 px o más;
   - leer la licencia: se registra sola con `--commons`;
   - preferir CC0 o dominio público; con BY o BY-SA el crédito es obligatorio.
3. **Openverse** sirve para encontrar más (solo `license_type=commercial,modification`): `scripts/fetch_ba_images.py`.
4. **Registrar** la foto en el catálogo. Se baja y se revisa sola:
   ```
   python scripts/visual/stylize_image.py --registrar-fuente --id pexels-33112815 --pexels 33112815 \
       --tema "Obelisco de noche con colectivos" --barrio "San Nicolás" --lugar-real
   python scripts/visual/stylize_image.py --registrar-fuente --id commons-pilar \
       --commons "Basílica Nuestra Señora del Pilar (Buenos Aires).jpg" --lado 4184 --tema "Basílica del Pilar" \
       --barrio Recoleta --lugar-real
   ```
5. **Mirar la foto entera** (`.cache/banco-visual/fuentes/<id>.jpg`) y decidir. Si no sirve, en el catálogo va
   `"apta": false` con la razón en `nota`. Hay que fijarse en tres cosas:
   - **foco**: ajustar `foco` (x, y de 0 a 1) y, si hace falta, `foco_por_placement`, para que el recorte vertical no
     corte la cúpula;
   - **lugar real**: marcar `lugar_real: true` solo si se reconoce el lugar (un cartel, el edificio);
   - **qué se descarta**: foto blanda, ruido fuerte, marca de agua, carteles de una marca como protagonistas, gente
     expuesta en primer plano, IA o una ciudad que no es Buenos Aires.

## Generar con Pollinations (solo si el dueño lo pide para la pieza)
```
python scripts/generate_image.py --tema "quiet Recoleta street corner with Parisian-style buildings"     --barrio "Recoleta (ilustrativa)" --estetica golden-recoleta --placement 9x16 --seed 42 --id ia-recoleta-esquina
```
- El prompt va en inglés. Pide arquitectura porteña real, luz natural según la estética, lente de 35 mm y nada de
  personas en primer plano, texto ni marcas de agua.
- La misma semilla con el mismo prompt da la misma imagen. Se piden el ancho y alto exactos del placement.
- Si el servidor tarda, reintenta con espera creciente (`--reintentos` y `--espera`).
- La descarga pasa por `scripts/visual/descarga-pollinations.mjs`:
  - hace la misma verificación que `media-safety`;
  - el dominio se suma solo ahí, no en la lista global;
  - recodifica, así que no queda EXIF.
- `--aceptar-baja` deja una baja resolución solo en `_revision/`. `--foto-libre <fuente>` procesa una foto real
  cuando la arquitectura tiene que ser fiel.

## Pack completo: de una idea a las 4 redes
Pedido tipo: *"Pack de Noche en Corrientes"*.
1. **Idea y gancho**: el tema, la estética y el texto del gancho (6 palabras como máximo). Pasa por
   `viral-retention-critic` y `humanizer-editor`.
2. **Fotos**: de 2 a 4 fuentes aptas del mismo tema, con una horizontal para 16x9.
3. **Imágenes**:
   ```
   python scripts/visual/stylize_image.py --fuente <id> --placement 9x16,4x5 --estetica <estetica> \
       --texto "Corrientes|no duerme" --id img-<tema> --debug-safezones
   python scripts/visual/stylize_image.py --fuente <id-horizontal> --placement 16x9 --estetica <estetica> \
       --texto "..." --posicion abajo --id img-<tema>-16x9 --debug-safezones
   ```
4. **B-roll de 6 s** con dos tomas, fundido a los 3 s y movimiento desde el cuadro 0:
   ```
   python scripts/visual/generate_video.py --id vid-<tema> --toma <id1>:acercar --toma <id2>:izq \
       --estetica <estetica> --placement 9x16,4x5,16x9 --hoja --debug-safezones
   ```
   - Movimientos posibles: `acercar`, `alejar`, `izq`, `der`, `subir` y `bajar`.
   - Cada placement tarda entre 1 y 2 minutos.
   - Los clips van **sin texto**: el texto lo pone la plantilla de Remotion o de `scripts/social/video.mjs`.
5. **Revisión a tamaño real**:
   - abrir `banco-visual-ba/_revision/*-zonas.*` y las hojas de cuadros (`*-cuadro-inicio`, `-1-5s`, `-toma2`,
     `-final`), y mirar recortes al 100 %;
   - tiene que verse nítido, sin estirar, con el texto dentro de la zona y Buenos Aires de verdad.
6. **Aprobar**: `python scripts/visual/stylize_image.py --marcar <id> disponible`. Al publicar, `--marcar <id>
   publicado`.
7. **Qué va a cada red**:

   | Placement | Destino |
   |---|---|
   | 9x16 | TikTok, Reels, Shorts, FB Reels, Historias |
   | 4x5 | Carrusel o feed de IG y FB |
   | 16x9 | Miniatura y video de YouTube, video de FB |

   El `credito` de cada pieza va a la descripción, cuando lo tiene.

## Banco y git
- En git van `banco-visual-ba/catalogo.json`, el README y las carpetas. Las fotos y videos **no**: pesan (un clip
  de 6 s anda por los 8 a 16 MB) y se rehacen igual desde la receta del catálogo:
  ```
  pip install -r scripts/visual/requirements.txt
  python scripts/visual/stylize_image.py --reconstruir
  python scripts/visual/generate_video.py --reconstruir
  ```
- Requisitos:
  - Python 3.10 o más, con Pillow y numpy;
  - Node, para la descarga segura y la letra Archivo;
  - ffmpeg del sistema o, en esta máquina, el que trae Remotion. La entrada va por `image2pipe` en BMP porque ese
    ffmpeg no trae `rawvideo`.
- `src/photos/bancoVisual.test.ts`, dentro de `npm run check`, controla el catálogo:
  - licencias permitidas, bancos permitidos y nada de IA;
  - créditos;
  - resoluciones por placement y colores de marca;
  - videos H.264 a 30 fps.

## Lo que se reusa (no duplicar)
- La descarga segura y el banco de Pexels revisado: `scripts/lib/`, `scripts/social/banco-pexels.mjs`.
- La letra: `scripts/social/fonts.mjs`.
- Remotion (`remotion/`) arma el video final con texto y música. Este banco le da fondos y B-roll. No se rehace con
  Remotion lo que sale más liviano con Python y ffmpeg.
