"""Biblioteca común del banco visual de Buenos Aires (skill ba-visual-director).

La usan stylize_image.py y generate_video.py. Tiene cinco partes:
- PLACEMENTS: tamaños y zonas seguras por formato. Los números y sus fuentes están en
  docs/investigacion-visual-redes.md.
- PRESETS: las tres estéticas porteñas, solo con los colores de marca.
- Descarga segura:
  - pasa por scripts/lib/descarga-segura.mjs, que usa media-safety.mjs (bancos permitidos, tipo real del archivo,
    tamaño máximo y nada de EXIF);
  - acá se vuelve a mirar el archivo: que sea JPEG, que no pase de 15 MB y que no traiga EXIF.
- Catálogo: banco-visual-ba/catalogo.json, con fuentes (fotos de origen y su licencia) y piezas (lo que se hizo).
- Reencuadre, gradación, viñeta, grano y texto, con Pillow y numpy.

Nada de esto genera imágenes con IA: toda pieza sale de una foto real con licencia libre.
"""

from __future__ import annotations

import json
import math
import os
import shutil
import subprocess
import sys
import urllib.parse
import urllib.request
from dataclasses import dataclass
from datetime import date
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFile, ImageFilter, ImageFont

RAIZ = Path(__file__).resolve().parent.parent.parent
BANCO = RAIZ / "banco-visual-ba"
CATALOGO = BANCO / "catalogo.json"
CACHE_FUENTES = RAIZ / ".cache" / "banco-visual" / "fuentes"
REVISION = BANCO / "_revision"
AYUDANTE_DESCARGA = RAIZ / "scripts" / "lib" / "descarga-segura.mjs"
UA = "CheHagamosBot/1.0 (https://www.chehagamos.com)"
MAX_BYTES_FOTO = 15 * 1024 * 1024  # igual que MAX_IMAGE_BYTES de media-safety.mjs

# Colores de marca (los mismos que remotion/src/marca.ts y scripts/social/render.mjs).
NARANJA = (0xFF, 0x4A, 0x1C)
NOCHE = (0x12, 0x12, 0x12)
PAPEL = (0xFF, 0xF7, 0xF2)
SOL = (0xFF, 0xC2, 0x1A)
MARCA = {"naranja": NARANJA, "noche": NOCHE, "papel": PAPEL, "sol": SOL}


def hexa(rgb: tuple[int, int, int]) -> str:
    return "#{:02x}{:02x}{:02x}".format(*rgb)


# ---------------------------------------------------------------------------------------------------------------
# Placements y zonas seguras (píxeles del lienzo completo). Ver docs/investigacion-visual-redes.md §2.
# ---------------------------------------------------------------------------------------------------------------


@dataclass(frozen=True)
class Placement:
    clave: str
    ancho: int
    alto: int
    # Margen de la zona universal: arriba, abajo, izquierda, derecha.
    margen: tuple[int, int, int, int]
    # Lo que tapa cada red: (nombre, x, y, ancho, alto). Solo para --debug-safezones.
    tapas: tuple[tuple[str, int, int, int, int], ...]
    redes: str
    carpeta: str

    @property
    def resolucion(self) -> str:
        return f"{self.ancho}x{self.alto}"

    @property
    def zona(self) -> tuple[int, int, int, int]:
        """Zona de texto universal: x, y, ancho, alto."""
        arriba, abajo, izq, der = self.margen
        return izq, arriba, self.ancho - izq - der, self.alto - arriba - abajo


PLACEMENTS: dict[str, Placement] = {
    "9x16": Placement(
        "9x16", 1080, 1920, (290, 560, 80, 200),
        (
            ("TikTok: pestañas", 0, 0, 1080, 150),
            ("Shorts: búsqueda y menú", 0, 0, 1080, 290),
            ("TikTok: botones", 940, 800, 140, 700),
            ("Shorts: botones", 888, 700, 192, 900),
            ("TikTok: descripción y sonido", 0, 1440, 1080, 480),
            ("Shorts: canal, Suscribirse y título", 0, 1360, 1080, 560),
            ("Reels: descripción y audio", 0, 1500, 1080, 420),
        ),
        "TikTok, Instagram Reels, YouTube Shorts, Facebook Reels, Historias",
        "9x16",
    ),
    "4x5": Placement(
        "4x5", 1080, 1350, (70, 90, 70, 70),
        (
            ("Grilla 3:4: recorte izquierdo", 0, 0, 34, 1350),
            ("Grilla 3:4: recorte derecho", 1046, 0, 34, 1350),
            ("Etiquetas de personas o productos", 0, 1260, 1080, 90),
        ),
        "Feed y carruseles de Instagram y Facebook",
        "4x5",
    ),
    "16x9": Placement(
        "16x9", 1920, 1080, (54, 140, 96, 96),
        (
            ("Barra de reproducción en pausa", 0, 940, 1920, 140),
            ("Duración en la miniatura", 1620, 940, 300, 140),
        ),
        "YouTube (video y miniatura), video de Facebook",
        "16x9",
    ),
    "1x1": Placement(
        "1x1", 1080, 1080, (60, 60, 135, 135),
        (
            ("Grilla 3:4: recorte izquierdo", 0, 0, 135, 1080),
            ("Grilla 3:4: recorte derecho", 945, 0, 135, 1080),
        ),
        "Feed de Facebook e Instagram (cuadrado)",
        "1x1",
    ),
}


def placements_pedidos(valor: str) -> list[Placement]:
    claves = list(PLACEMENTS) if valor == "todos" else [v.strip() for v in valor.split(",") if v.strip()]
    faltan = [c for c in claves if c not in PLACEMENTS]
    if faltan:
        raise SystemExit(f"Placement desconocido: {', '.join(faltan)}. Opciones: {', '.join(PLACEMENTS)} o todos.")
    return [PLACEMENTS[c] for c in claves]


# ---------------------------------------------------------------------------------------------------------------
# Estéticas (docs/investigacion-visual-redes.md §3). Valores de 0 a 255 en las curvas.
# ---------------------------------------------------------------------------------------------------------------

PRESETS: dict[str, dict] = {
    "golden-recoleta": {
        "nombre": "Golden Hour en Recoleta",
        "curva": [(0, 12), (64, 68), (128, 136), (192, 204), (255, 250)],
        "canal": {"r": [(128, 144)], "g": [(128, 139)], "b": [(128, 128)]},
        "luces": (SOL, 0.08),
        "sombras": None,
        "saturacion": 1.06,
        "vineta": 0.22,
        "grano": 3.0,
        "texto": {"barra": NARANJA, "letra": PAPEL, "acento": SOL},
        "paleta": [NARANJA, SOL, PAPEL],
    },
    "nocturno-corrientes": {
        "nombre": "Nocturno Corrientes y Obelisco",
        "curva": [(0, 18), (40, 24), (128, 126), (200, 214), (255, 255)],
        "canal": {"b": [(40, 30)]},
        "luces": (NARANJA, 0.10),
        "sombras": (NOCHE, 0.18),
        "saturacion": 1.10,
        "vineta": 0.30,
        "grano": 4.0,
        "texto": {"barra": SOL, "letra": NOCHE, "acento": NARANJA},
        "paleta": [NOCHE, SOL, NARANJA],
    },
    "editorial-palermo": {
        "nombre": "Editorial Palermo",
        "curva": [(0, 20), (128, 134), (235, 247), (255, 250)],
        "canal": {"r": [(128, 137)]},
        "luces": (PAPEL, 0.06),
        "sombras": None,
        "saturacion": 0.94,
        "vineta": 0.10,
        "grano": 2.0,
        "texto": {"barra": PAPEL, "letra": NOCHE, "acento": NARANJA},
        "paleta": [PAPEL, NOCHE, NARANJA],
    },
    # Tratamiento unificado de la marca (06/12/2026): el mismo que aplica Remotion (remotion/src/editorial.tsx,
    # <Tratamiento/>) sobre fotos de Commons y bancos, para que todo se vea de la misma casa aunque venga de lugares
    # distintos: contraste suave, saturación baja, sombras cálidas y grano fino.
    "marca-unificada": {
        "nombre": "Tratamiento de marca (unificado)",
        "curva": [(0, 16), (64, 62), (128, 130), (200, 210), (255, 246)],
        "canal": {"r": [(128, 134)], "b": [(128, 122)]},
        "luces": (PAPEL, 0.05),
        "sombras": (NARANJA, 0.06),
        "saturacion": 0.88,
        "vineta": 0.16,
        "grano": 3.5,
        "texto": {"barra": NARANJA, "letra": PAPEL, "acento": SOL},
        "paleta": [NARANJA, PAPEL, NOCHE],
    },
}

# B-roll atmosférico por categoría (content/social/banco/busquedas.json, mismo archivo que banco-libre.mjs y broll.mjs):
# planos detalle, luz y textura; nunca el plano frontal de gente posando a cámara.
CATEGORIAS_ATMOSFERA = ("vibra", "luz", "textura", "calle", "mesa", "arte")
TAGS_GENERICOS = ("portrait", "selfie", "posing", "model", "smiling", "looking at camera", "headshot", "businessman", "office")


def busquedas_atmosfera(categoria: str | None = None) -> list[str]:
    """Búsquedas para Pexels/Pixabay de una categoría (o de todas)."""
    import json as _json

    ruta = Path(__file__).resolve().parents[2] / "content" / "social" / "banco" / "busquedas.json"
    cats = _json.loads(ruta.read_text(encoding="utf-8")).get("categorias", {})
    if categoria:
        return list(cats.get(categoria, []))
    return [q for c in CATEGORIAS_ATMOSFERA for q in cats.get(c, [])]


def es_generico(tags: str) -> bool:
    """True si los tags delatan la foto de banco genérica (descartarla)."""
    t = (tags or "").lower()
    return any(x in t for x in TAGS_GENERICOS)


def lut(puntos: list[tuple[int, int]]) -> np.ndarray:
    xs, ys = zip(*sorted(puntos))
    return np.clip(np.interp(np.arange(256), xs, ys), 0, 255).astype(np.uint8)


def gradar(img: Image.Image, preset: dict) -> Image.Image:
    """Curvas, balance por canal, tinte de luces y sombras y saturación. Viñeta y grano van aparte (ver acabado)."""
    base = preset["curva"]
    canales = []
    for i, c in enumerate("rgb"):
        extra = preset["canal"].get(c, [])
        puntos = dict(base)
        puntos.update(dict(extra))
        canales.append(lut(list(puntos.items())))
    arr = np.asarray(img.convert("RGB"), dtype=np.uint8)
    arr = np.stack([canales[i][arr[..., i]] for i in range(3)], axis=-1).astype(np.float32) / 255.0
    lum = arr @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    if preset["luces"]:
        color, cuanto = preset["luces"]
        peso = (np.clip((lum - 0.6) / 0.4, 0, 1) ** 1.5 * cuanto)[..., None]
        arr = arr * (1 - peso) + np.array(color, dtype=np.float32) / 255.0 * peso
    if preset["sombras"]:
        color, cuanto = preset["sombras"]
        peso = (np.clip((0.35 - lum) / 0.35, 0, 1) * cuanto)[..., None]
        arr = arr * (1 - peso) + np.array(color, dtype=np.float32) / 255.0 * peso
    gris = (arr @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32))[..., None]
    arr = gris + (arr - gris) * preset["saturacion"]
    return Image.fromarray((np.clip(arr, 0, 1) * 255 + 0.5).astype(np.uint8))


_VINETAS: dict[tuple[int, int, float], np.ndarray] = {}


def mascara_vineta(ancho: int, alto: int, cuanto: float) -> np.ndarray:
    clave = (ancho, alto, cuanto)
    if clave not in _VINETAS:
        y, x = np.mgrid[0:alto, 0:ancho].astype(np.float32)
        r = np.hypot((x - ancho / 2) / (ancho / 2), (y - alto / 2) / (alto / 2)) / math.sqrt(2)
        t = np.clip((r - 0.35) / 0.65, 0, 1)
        _VINETAS[clave] = (1 - cuanto * (t * t * (3 - 2 * t)))[..., None].astype(np.float32)
    return _VINETAS[clave]


def acabado(img: Image.Image, preset: dict, semilla: int) -> Image.Image:
    """Viñeta fija al cuadro y grano fino de luminancia (en video cambia en cada cuadro, como en película)."""
    arr = np.asarray(img, dtype=np.float32)
    arr *= mascara_vineta(img.width, img.height, preset["vineta"])
    if preset["grano"]:
        rng = np.random.default_rng(semilla)
        ruido = rng.normal(0, preset["grano"], size=(img.height, img.width, 1)).astype(np.float32)
        arr += ruido
    return Image.fromarray(np.clip(arr + 0.5, 0, 255).astype(np.uint8))


# ---------------------------------------------------------------------------------------------------------------
# Reencuadre
# ---------------------------------------------------------------------------------------------------------------


def rect_cover(src_w: int, src_h: int, ancho: int, alto: int, foco: tuple[float, float], zoom: float = 1.0):
    """Rectángulo (x, y, w, h) en la foto de origen que cubre el placement, centrado en el foco y sin salirse."""
    escala = max(ancho / src_w, alto / src_h) * zoom
    w, h = ancho / escala, alto / escala
    cx, cy = foco[0] * src_w, foco[1] * src_h
    x = min(max(cx - w / 2, 0.0), src_w - w)
    y = min(max(cy - h / 2, 0.0), src_h - h)
    return x, y, w, h


def agrandado(src_w: int, src_h: int, ancho: int, alto: int, zoom: float = 1.0) -> float:
    """Cuánto se agranda la foto para cubrir el placement (más de 1 = se inventan píxeles)."""
    return max(ancho / src_w, alto / src_h) * zoom


def encuadrar(img: Image.Image, pl: Placement, foco: tuple[float, float], max_agrandado: float = 1.0) -> Image.Image:
    factor = agrandado(img.width, img.height, pl.ancho, pl.alto)
    if factor > max_agrandado:
        raise SystemExit(
            f"La foto ({img.width}×{img.height}) es chica para {pl.resolucion}: habría que agrandarla {factor:.2f}× "
            f"(máximo {max_agrandado}×). Buscá una foto más grande."
        )
    x, y, w, h = rect_cover(img.width, img.height, pl.ancho, pl.alto, foco)
    recorte = img.resize((pl.ancho, pl.alto), Image.LANCZOS, box=(x, y, x + w, y + h), reducing_gap=3.0)
    return recorte.filter(ImageFilter.UnsharpMask(radius=1.1, percent=55, threshold=2))


# ---------------------------------------------------------------------------------------------------------------
# Texto (Archivo 800) dentro de la zona segura
# ---------------------------------------------------------------------------------------------------------------


def nodo() -> str:
    """Node, para la descarga segura y la tipografía. En algunas máquinas no está en el PATH."""
    for c in (os.environ.get("NODE"), shutil.which("node"), str(Path.home() / ".local" / "node" / "node.exe")):
        if c and Path(c).exists():
            return c
    raise SystemExit("No encuentro Node (hace falta para la descarga segura). Instalalo o poné su ruta en NODE.")


def fuente_archivo(peso: int = 800) -> str:
    """TTF de Archivo armado por scripts/social/fonts.mjs (la misma letra de las placas)."""
    codigo = f"import {{ archivoTtf }} from './scripts/social/fonts.mjs'; console.log(archivoTtf({int(peso)}));"
    salida = subprocess.run([nodo(), "--input-type=module", "-e", codigo], cwd=RAIZ, capture_output=True, text=True)
    ruta = salida.stdout.strip().splitlines()[-1] if salida.stdout.strip() else ""
    if salida.returncode or not Path(ruta).exists():
        raise SystemExit(f"No pude armar la tipografía Archivo: {salida.stderr.strip()[:300]}")
    return ruta


def poner_texto(img: Image.Image, pl: Placement, lineas: list[str], preset: dict, posicion: str = "arriba", firma: bool = False) -> Image.Image:
    """Cada línea en su barra de color (estilo 'bloque' de la marca), adentro de la zona universal."""
    zx, zy, zw, zh = pl.zona
    colores = preset["texto"]
    ruta = fuente_archivo(800)
    tam = {"9x16": 104, "4x5": 92, "16x9": 104, "1x1": 80}[pl.clave]
    relleno = round(tam * 0.28)
    while True:
        letra = ImageFont.truetype(ruta, tam)
        anchos = [letra.getbbox(l)[2] - letra.getbbox(l)[0] for l in lineas]
        if max(anchos) + 2 * relleno <= zw or tam <= 36:
            break
        tam -= 4
        relleno = round(tam * 0.28)
    alto_barra = round(tam * 1.22)
    paso = alto_barra + round(tam * 0.12)
    alto_total = paso * len(lineas) - round(tam * 0.12)
    if firma:
        alto_total += round(tam * 0.9)
    if alto_total > zh:
        raise SystemExit("El texto no entra en la zona segura: menos líneas o palabras más cortas.")
    y = zy if posicion == "arriba" else zy + zh - alto_total
    out = img.convert("RGB").copy()
    d = ImageDraw.Draw(out)
    for linea, ancho in zip(lineas, anchos):
        d.rectangle([zx, y, zx + ancho + 2 * relleno, y + alto_barra], fill=colores["barra"])
        d.text((zx + relleno, y + alto_barra / 2), linea, font=letra, fill=colores["letra"], anchor="lm")
        y += paso
    if colores["barra"] == PAPEL:
        # Editorial: la barra papel lleva un subrayado naranja (el único acento).
        d.rectangle([zx, y - round(tam * 0.12) - 1, zx + round(tam * 1.6), y - round(tam * 0.12) + round(tam * 0.1)], fill=colores["acento"])
    if firma:
        chica = ImageFont.truetype(ruta, round(tam * 0.42))
        d.text((zx, y + round(tam * 0.18)), "chehagamos.com", font=chica, fill=PAPEL, stroke_width=2, stroke_fill=NOCHE)
    return out


def dibujar_zonas(img: Image.Image, pl: Placement) -> Image.Image:
    """Rojo: lo que tapa la interfaz de cada red. Amarillo: zona universal. Solo para revisar, nunca se publica."""
    base = img.convert("RGBA")
    capa = Image.new("RGBA", base.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(capa)
    for _, x, y, w, h in pl.tapas:
        d.rectangle([x, y, x + w - 1, y + h - 1], fill=(255, 0, 0, 46), outline=(255, 40, 40, 200), width=2)
    zx, zy, zw, zh = pl.zona
    d.rectangle([zx, zy, zx + zw - 1, zy + zh - 1], outline=SOL + (255,), width=6)
    return Image.alpha_composite(base, capa).convert("RGB")


# ---------------------------------------------------------------------------------------------------------------
# Descarga segura y fuentes
# ---------------------------------------------------------------------------------------------------------------


def url_pexels(pexels_id: int | str, lado: int = 3000, vertical: bool = True) -> str:
    """Igual que pexelsUrl() de scripts/social/banco-pexels.mjs: el CDN entrega la foto con el lado pedido."""
    if not str(pexels_id).isdigit():
        raise SystemExit(f"Id de Pexels inválido: {pexels_id}")
    medida = f"h={lado}" if vertical else f"w={lado}"
    return f"https://images.pexels.com/photos/{pexels_id}/pexels-photo-{pexels_id}.jpeg?auto=compress&cs=tinysrgb&{medida}"


def info_commons(titulo: str, ancho: int = 3200) -> dict:
    """Autor, licencia, página y una URL en alta de un archivo de Wikimedia Commons (API pública, sin clave)."""
    p = {
        "action": "query", "format": "json", "titles": titulo if titulo.startswith("File:") else f"File:{titulo}",
        "prop": "imageinfo", "iiprop": "url|size|extmetadata", "iiurlwidth": ancho,
        "iiextmetadatafilter": "LicenseShortName|Artist|LicenseUrl",
    }
    pedido = urllib.request.Request("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(p), headers={"User-Agent": UA})
    with urllib.request.urlopen(pedido, timeout=30) as r:
        datos = json.load(r)
    pagina = next(iter(datos["query"]["pages"].values()))
    ii = pagina["imageinfo"][0]
    meta = ii.get("extmetadata", {})
    import re

    autor = re.sub(r"<[^>]+>", "", meta.get("Artist", {}).get("value", "")).strip()
    return {
        "url_descarga": ii.get("thumburl") or ii["url"],
        "pagina": ii["descriptionurl"],
        "autor": autor or "Autor en la página de Commons",
        "licencia": meta.get("LicenseShortName", {}).get("value", ""),
        "licencia_url": meta.get("LicenseUrl", {}).get("value", ""),
        "ancho_original": ii["width"],
        "alto_original": ii["height"],
    }


def verificar_archivo(ruta: Path) -> tuple[int, int]:
    """Segunda revisión en Python: JPEG de verdad, tamaño máximo y sin EXIF (la primera la hace media-safety.mjs)."""
    datos = ruta.read_bytes()
    if len(datos) > MAX_BYTES_FOTO:
        raise SystemExit(f"{ruta.name}: pesa de más ({len(datos)} bytes).")
    if datos[:3] != b"\xff\xd8\xff":
        raise SystemExit(f"{ruta.name}: no es un JPEG (bytes iniciales {datos[:4].hex()}).")
    with Image.open(ruta) as im:
        if im.format != "JPEG":
            raise SystemExit(f"{ruta.name}: Pillow lo lee como {im.format}, no como JPEG.")
        if len(im.getexif()):
            raise SystemExit(f"{ruta.name}: todavía tiene EXIF; no se usa.")
        im.verify()
    with Image.open(ruta) as im:
        return im.size


def origen_pieza(fuentes: list[dict]) -> str:
    """Cómo se marca una pieza en el catálogo según sus fotos: de fotógrafo (con permiso) o de banco libre."""
    return "foto-fotografo" if any(f.get("origen") == "fotografo" for f in fuentes) else "foto-libre"


def bajar_fuente(fuente: dict) -> Path:
    """Baja la foto de origen una sola vez a .cache/banco-visual/fuentes/ (fuera de git) con la descarga segura."""
    destino = CACHE_FUENTES / f"{fuente['id']}.jpg"
    if not destino.exists() and fuente.get("origen") == "fotografo":
        # Las fotos que nos mandan no se bajan de ningún lado: se restauran desde su resguardo (fotos_recibidas.py).
        resguardo = RAIZ / fuente.get("archivo", "")
        if not fuente.get("archivo") or not resguardo.exists():
            raise SystemExit(f"Falta el resguardo de {fuente['id']} ({fuente.get('archivo')}): pedile la foto otra vez al fotógrafo.")
        destino.parent.mkdir(parents=True, exist_ok=True)
        destino.write_bytes(resguardo.read_bytes())
    if not destino.exists():
        cmd = [nodo(), str(AYUDANTE_DESCARGA), fuente["url_descarga"], str(destino), "--min-ancho", str(fuente.get("min_ancho", 1080))]
        salida = subprocess.run(cmd, cwd=RAIZ, capture_output=True, text=True)
        linea = (salida.stdout.strip().splitlines() or ["{}"])[-1]
        try:
            res = json.loads(linea)
        except json.JSONDecodeError:
            res = {"ok": False, "error": salida.stderr.strip()[:300]}
        if not res.get("ok"):
            raise SystemExit(f"No se pudo bajar {fuente['id']}: {res.get('error')}")
    verificar_archivo(destino)
    return destino


def abrir_fuente(fuente: dict) -> Image.Image:
    with Image.open(bajar_fuente(fuente)) as im:
        return im.convert("RGB")


# ---------------------------------------------------------------------------------------------------------------
# Catálogo
# ---------------------------------------------------------------------------------------------------------------


def cargar_catalogo() -> dict:
    if not CATALOGO.exists():
        return {"version": 1, "actualizado": str(date.today()), "fuentes": [], "piezas": []}
    return json.loads(CATALOGO.read_text(encoding="utf-8"))


def guardar_catalogo(cat: dict) -> None:
    cat["actualizado"] = str(date.today())
    CATALOGO.parent.mkdir(parents=True, exist_ok=True)
    cat["piezas"].sort(key=lambda p: p["id"])
    CATALOGO.write_text(json.dumps(cat, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def buscar_fuente(cat: dict, fid: str) -> dict:
    for f in cat["fuentes"]:
        if f["id"] == fid:
            if not f.get("apta", True):
                raise SystemExit(f"La fuente {fid} está marcada como no apta: {f.get('nota', '')}")
            return f
    raise SystemExit(f"No hay una fuente {fid} en {CATALOGO.relative_to(RAIZ)}. Registrala primero (ver la skill).")


def creditos(fuentes: list[dict]) -> dict:
    """Campos de licencia de una pieza a partir de sus fotos de origen."""
    requiere = any(f.get("requiere_credito") for f in fuentes)
    texto = " · ".join(f["credito"] for f in fuentes if f.get("requiere_credito"))
    return {
        "licencia": " + ".join(dict.fromkeys(f["licencia"] for f in fuentes)),
        "autor": " · ".join(dict.fromkeys(f["autor"] for f in fuentes)),
        "url_fuente": " · ".join(f["pagina"] for f in fuentes),
        "requiere_credito": requiere,
        "credito": texto or None,
        "lugar_real": all(f.get("lugar_real", False) for f in fuentes),
    }


def colores_dominantes(img: Image.Image, n: int = 5) -> list[str]:
    chica = img.convert("RGB").resize((160, round(160 * img.height / img.width)), Image.BILINEAR)
    q = chica.quantize(colors=n, method=Image.Quantize.MEDIANCUT)
    pal = q.getpalette()[: n * 3]
    cuentas = sorted(q.getcolors(), reverse=True)
    return [hexa(tuple(pal[i * 3 : i * 3 + 3])) for _, i in cuentas]


def registrar_pieza(cat: dict, pieza: dict) -> None:
    viejo = next((p for p in cat["piezas"] if p["id"] == pieza["id"]), None)
    if viejo and viejo.get("receta") == pieza.get("receta") and viejo.get("estado") in ("disponible", "publicado"):
        # Rehacer el archivo con la misma receta no borra la revisión ni el historial.
        pieza["estado"] = viejo["estado"]
        if viejo.get("publicado"):
            pieza["publicado"] = viejo["publicado"]
    cat["piezas"] = [p for p in cat["piezas"] if p["id"] != pieza["id"]] + [pieza]


def relativa(ruta: Path) -> str:
    return ruta.resolve().relative_to(RAIZ).as_posix()


def guardar_jpeg(img: Image.Image, ruta: Path) -> None:
    """JPEG 4:4:4 calidad 92, sin metadatos (Pillow no copia EXIF si no se le pasa)."""
    ruta.parent.mkdir(parents=True, exist_ok=True)
    # JPEG progresivo y optimizado de fotos grandes y con mucho detalle: Pillow necesita un búfer del tamaño de la foto.
    ImageFile.MAXBLOCK = max(ImageFile.MAXBLOCK, img.width * img.height * 3)
    img.convert("RGB").save(ruta, "JPEG", quality=92, subsampling=0, optimize=True, progressive=True)


def ffmpeg() -> str:
    """ffmpeg del sistema (GitHub Actions lo trae) o el que viene con Remotion en esta máquina."""
    for c in (os.environ.get("FFMPEG"), shutil.which("ffmpeg")):
        if c:
            return c
    for c in sorted((RAIZ / "remotion" / "node_modules" / "@remotion").glob("compositor-*/ffmpeg*")):
        if c.suffix in ("", ".exe"):
            return str(c)
    raise SystemExit("No encuentro ffmpeg: instalalo o poné su ruta en FFMPEG.")


def consola_utf8() -> None:
    for s in (sys.stdout, sys.stderr):
        try:
            s.reconfigure(encoding="utf-8")
        except Exception:
            pass
