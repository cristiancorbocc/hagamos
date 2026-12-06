# Banco visual de Buenos Aires

Imágenes estilizadas y clips B-roll propios para TikTok, Instagram, YouTube y Facebook. Lo opera la skill
`ba-visual-director`; las reglas y las fuentes están en `docs/investigacion-visual-redes.md`.

Cada pieza dice su `origen`:
- `foto-libre`: foto real de Pexels o Wikimedia Commons, con licencia y autor. Es la opción por defecto.
- `ia-pollinations`: imagen generada con Pollinations (script retirado el 06/12/2026: el plan gratis no servía). El dueño la aprobó el 04/12/2026 solo para este
  banco; el sitio y la cola de redes siguen sin IA, salvo que el dueño decida otra cosa.

| Carpeta | Lienzo | Para |
|---|---|---|
| `9x16/` | 1080×1920 | TikTok, Reels, Shorts, Facebook Reels, Historias |
| `4x5/` | 1080×1350 | Feed y carruseles de Instagram y Facebook |
| `16x9/` | 1920×1080 | YouTube (video y miniatura), video de Facebook |
| `1x1/` | 1080×1080 | Feed cuadrado |
| `_revision/` | | Versiones con zonas seguras dibujadas y cuadros sueltos. **No se publican** |

## `catalogo.json`
- `fuentes`: cada foto de origen, con estos datos:
  - banco, URL de descarga, página, autor y licencia;
  - si pide crédito, y el texto listo (`credito`);
  - tema, barrio y foco del recorte;
  - si muestra el lugar real (`lugar_real`) y si es apta (`apta`; si no, la `nota` dice por qué).
- `piezas`: cada imagen o video, con estos datos:
  - ID, tipo, ruta, placement, resolución y redes;
  - barrio y tema, estética y paleta (los colores de marca y los dominantes);
  - licencia, autor, URL de la fuente y crédito;
  - estado: `revision`, `disponible`, `publicado` o `descartado`;
  - la receta para rehacerla.

## Por qué las fotos y los videos no van a git
- Un clip de 6 s pesa entre 8 y 16 MB por formato. El repo crecería cientos de MB por mes y git guarda todo para
  siempre.
- Todo se rehace igual desde la receta del catálogo. Lo que importa (qué foto, qué licencia, qué recorte y qué
  estética) sí queda versionado.
- Así un repositorio público no se convierte en un banco de fotos de Pexels: su licencia no permite armar un servicio
  parecido.

Para rehacer el banco:
```
pip install -r scripts/visual/requirements.txt
python scripts/visual/stylize_image.py --reconstruir
python scripts/visual/generate_video.py --reconstruir
```

## Fotos que nos mandan fotógrafos
La convocatoria está en www.chehagamos.com/fotosbuenosaires. Se llega desde el pie del sitio; no está en el menú.

**Antes de cargar una foto**, alguien lee el mail y confirma tres cosas:
- que el fotógrafo escribió la frase de aceptación;
- qué lugar y barrio es cada foto;
- cómo quiere figurar, su Instagram y su portfolio (los dos son obligatorios).

**Para cargarla:**
```
python scripts/visual/fotos_recibidas.py --archivo <foto> --id fotografo-<nombre>-<lugar> --autor "<nombre>" \
    --instagram https://www.instagram.com/<usuario>/ --portfolio <https://...> --tema "<qué muestra>" --barrio <barrio> --lugar-real --aceptado <AAAA-MM-DD del mail>
```

**Qué hace el script:**
- borra EXIF y GPS;
- mide la calidad con el mismo filtro que las fotos de bancos;
- guarda un resguardo en `recibidas/`, fuera de git. Esa foto no se puede volver a bajar de ningún lado: hay que hacer copia de esa carpeta;
- la anota en `catalogo.json` con `origen: "fotografo"`, el permiso (fecha y versión de las condiciones) y el crédito obligatorio;
- las piezas que salen de esa foto quedan como `foto-fotografo`.

El mail del fotógrafo no se guarda en el repo.

**Si pide retirarla:** `--retirar <id>`. Hay 7 días para sacarla de todos lados, y el script lista las piezas a borrar en redes.
