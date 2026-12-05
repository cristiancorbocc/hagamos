#!/usr/bin/env python3
"""Fotos que nos mandan fotógrafos (www.chehagamos.com/fotosbuenosaires) → banco visual de Buenos Aires.

Antes de correr esto, una persona ya leyó el mail y confirmó dos cosas:
- el fotógrafo escribió la frase de aceptación ("Soy autor de estas fotos y acepto las condiciones...");
- dijo qué lugar y barrio es cada foto, cómo quiere figurar, su Instagram y su portfolio (los dos son obligatorios:
  se comparten en cada comunicación que usa la foto).

Qué hace con cada foto:
1. **Revisa el archivo**: tiene que ser una foto de verdad (JPEG, PNG o WebP mirados en los bytes) de 40 MB como
   máximo. El HEIC del iPhone no se lee acá: se le pide al fotógrafo en JPEG o se convierte antes.
2. **Borra todos los metadatos**: EXIF, GPS (los celulares guardan dónde se sacó), modelo de cámara y perfiles. Endereza
   la foto según la orientación de la cámara antes de borrarla.
3. **Mide la calidad** con el mismo filtro que las fotos de bancos (scripts/fetch_ba_images.py): ancho mínimo, nitidez,
   contraste y color. Si no pasa, no entra y dice por qué (para contestarle al fotógrafo).
4. **Guarda dos copias**, ninguna en git:
   - la de trabajo, en .cache/banco-visual/fuentes/<id>.jpg;
   - la de resguardo, en banco-visual-ba/recibidas/<id>.jpg (no se puede volver a bajar de ningún lado: hacer copia
     de esta carpeta).
5. **La anota en banco-visual-ba/catalogo.json** como fuente con:
   - `origen: "fotografo"`, su Instagram, su portfolio y el crédito obligatorio ("Foto: <nombre> (@usuario)");
   - el permiso: fecha y versión de las condiciones aceptadas.

   El mail del fotógrafo NO se guarda en el repo.

Después se usa como cualquier fuente: stylize_image.py --fuente <id> y generate_video.py --toma <id>:<mov>.

Si el fotógrafo pide retirarla (condición 7: hay 7 días):
- `--retirar <id>` la marca como no apta y borra las dos copias;
- después hay que sacar las piezas y publicaciones que la usan (el comando las lista).

Uso:
  python scripts/visual/fotos_recibidas.py --archivo ~/Downloads/IMG_1234.jpg --id fotografo-juanperez-violetas \\
      --autor "Juan Pérez" --instagram https://www.instagram.com/juanperez/ --portfolio https://juanperez.com \\
      --tema "Salón de Las Violetas" \\
      --barrio Almagro --lugar-real --aceptado 2026-12-06
  python scripts/visual/fotos_recibidas.py --retirar fotografo-juanperez-violetas
"""

from __future__ import annotations

import argparse
import re
import sys
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import ba_visual as bv  # noqa: E402
from PIL import Image, ImageOps  # noqa: E402

RECIBIDAS = bv.BANCO / "recibidas"
CONDICIONES = "https://www.chehagamos.com/fotosbuenosaires"
# La misma versión que muestra la página (src/pages/LegalPages.tsx, FOTOGRAFOS_VERSION).
VERSION_CONDICIONES = "2026-12-05"
MAX_BYTES = 40 * 1024 * 1024
FIRMAS = {b"\xff\xd8\xff": "JPEG", b"\x89PNG\r\n\x1a\n": "PNG"}


def tipo_real(datos: bytes) -> str | None:
    for firma, nombre in FIRMAS.items():
        if datos.startswith(firma):
            return nombre
    if datos[:4] == b"RIFF" and datos[8:12] == b"WEBP":
        return "WEBP"
    if datos[4:12] in (b"ftypheic", b"ftypheix", b"ftypmif1", b"ftyphevc"):
        return "HEIC"
    return None


def limpiar(ruta: Path) -> Image.Image:
    """Abre la foto, la endereza y devuelve una imagen RGB sin ningún metadato."""
    datos = ruta.read_bytes()
    if len(datos) > MAX_BYTES:
        raise SystemExit(f"{ruta.name}: pesa {len(datos) // (1024 * 1024)} MB (máximo 40).")
    tipo = tipo_real(datos)
    if tipo == "HEIC":
        raise SystemExit(f"{ruta.name}: es HEIC (iPhone). Pedile la foto en JPEG (Ajustes > Cámara > Formatos > Más compatible) o convertila antes.")
    if not tipo:
        raise SystemExit(f"{ruta.name}: no es una foto JPEG, PNG ni WebP (bytes iniciales {datos[:8].hex()}).")
    with Image.open(ruta) as im:
        im.verify()
    with Image.open(ruta) as im:
        if im.format != tipo:
            raise SystemExit(f"{ruta.name}: dice ser {tipo} pero se lee como {im.format}.")
        derecha = ImageOps.exif_transpose(im)
        # Copiar solo los píxeles: así no viaja nada del EXIF, el GPS, el XMP ni el perfil de la cámara.
        return Image.frombytes("RGB", derecha.size, derecha.convert("RGB").tobytes())


def medir(img: Image.Image, ruta_tmp: Path) -> tuple[dict, str | None]:
    import fetch_ba_images as fbi  # el mismo filtro que las fotos de bancos

    bv.guardar_jpeg(img, ruta_tmp)
    calidad = fbi.medir_calidad(ruta_tmp)
    motivo = fbi.motivo_rechazo({"ancho": img.width, "alto": img.height}, calidad)
    if motivo and motivo.startswith("panorámica"):
        motivo = None  # la regla de panorámicas es para las tarjetas del sitio; una foto que nos mandan se recorta igual
    return calidad, motivo


def recibir(a: argparse.Namespace) -> None:
    if not re.fullmatch(r"fotografo-[a-z0-9-]+", a.id):
        raise SystemExit("El id va en minúsculas y empieza con 'fotografo-' (ej.: fotografo-juanperez-violetas).")
    m = re.fullmatch(r"https://(?:www\.)?instagram\.com/([A-Za-z0-9._]{1,30})/?", a.instagram or "")
    if not m:
        raise SystemExit("--instagram tiene que ser el link a su perfil: https://www.instagram.com/<usuario>/")
    if not (a.portfolio or "").startswith("https://") or "instagram.com" in a.portfolio:
        raise SystemExit("--portfolio tiene que ser un link https a su trabajo (web, Behance, Flickr...), distinto del Instagram.")
    usuario = m.group(1)
    date.fromisoformat(a.aceptado)
    cat = bv.cargar_catalogo()
    if any(f["id"] == a.id for f in cat["fuentes"]):
        raise SystemExit(f"Ya hay una fuente {a.id}: elegí otro id.")

    img = limpiar(Path(a.archivo).expanduser())
    trabajo = bv.CACHE_FUENTES / f"{a.id}.jpg"
    calidad, motivo = medir(img, trabajo)
    if motivo:
        trabajo.unlink(missing_ok=True)
        raise SystemExit(f"No entra al banco: {motivo}. Contestale al fotógrafo con esto y pedile otra versión.")
    ancho, alto = bv.verificar_archivo(trabajo)
    resguardo = RECIBIDAS / f"{a.id}.jpg"
    resguardo.parent.mkdir(parents=True, exist_ok=True)
    resguardo.write_bytes(trabajo.read_bytes())

    fuente = {
        "id": a.id, "origen": "fotografo", "url_descarga": None, "archivo": bv.relativa(resguardo),
        "pagina": a.portfolio, "autor": a.autor, "instagram": f"https://www.instagram.com/{usuario}/", "portfolio": a.portfolio,
        "licencia": f"Permiso de uso de Che, hagamos (condiciones {VERSION_CONDICIONES})",
        "requiere_credito": True, "credito": f"Foto: {a.autor} (@{usuario})",
        "permiso": {"aceptado": a.aceptado, "condiciones": CONDICIONES, "version": VERSION_CONDICIONES},
        "tema": a.tema, "barrio": a.barrio, "foco": [0.5, 0.5], "lugar_real": bool(a.lugar_real), "apta": True,
        "revisada": str(date.today()), "nota": a.nota or "", "resolucion_origen": f"{ancho}x{alto}", "calidad": calidad,
    }
    cat["fuentes"].append(fuente)
    bv.guardar_catalogo(cat)
    print(f"OK {a.id}: {ancho}×{alto}, nitidez {calidad['nitidez']}, sin metadatos. Crédito: \"{fuente['credito']}\".")
    print(f"Resguardo (no está en git): {bv.relativa(resguardo)}")


def retirar(fid: str) -> None:
    cat = bv.cargar_catalogo()
    fuente = next((f for f in cat["fuentes"] if f["id"] == fid), None)
    if not fuente or fuente.get("origen") != "fotografo":
        raise SystemExit(f"No hay una foto de fotógrafo con id {fid}.")
    fuente["apta"] = False
    fuente["nota"] = f"Retirada a pedido del fotógrafo el {date.today()} (condición 7: 7 días para sacarla de todos lados)."
    for ruta in (bv.CACHE_FUENTES / f"{fid}.jpg", RECIBIDAS / f"{fid}.jpg"):
        ruta.unlink(missing_ok=True)
    piezas = [p for p in cat["piezas"] if fid in p.get("fuentes", [])]
    for p in piezas:
        p["estado"] = "descartado"
        (bv.RAIZ / p["ruta"]).unlink(missing_ok=True)
    bv.guardar_catalogo(cat)
    print(f"Retirada {fid}: borradas sus copias y {len(piezas)} pieza(s) del banco.")
    for p in piezas:
        print(f"  - {p['id']} ({p['ruta']}): si se publicó, borrar esa publicación en cada red.")
    print("Buscá también su nombre de archivo en content/social/ y en public/ por si se usó fuera del banco.")


def main() -> None:
    bv.consola_utf8()
    p = argparse.ArgumentParser(description="Fotos de fotógrafos (chehagamos.com/fotosbuenosaires) al banco visual.")
    p.add_argument("--archivo", help="la foto tal como llegó")
    p.add_argument("--id", help="fotografo-<nombre>-<lugar>")
    p.add_argument("--autor", help="cómo quiere figurar (nombre o @usuario)")
    p.add_argument("--instagram", help="link a su perfil de Instagram (obligatorio)")
    p.add_argument("--portfolio", help="link https a su portfolio: web, Behance, Flickr (obligatorio)")
    p.add_argument("--tema", help="qué muestra la foto")
    p.add_argument("--barrio")
    p.add_argument("--lugar-real", action="store_true", help="se reconoce el lugar")
    p.add_argument("--aceptado", help="fecha del mail con la frase de aceptación (AAAA-MM-DD)")
    p.add_argument("--nota")
    p.add_argument("--retirar", metavar="ID", help="el fotógrafo pidió sacarla")
    a = p.parse_args()
    if a.retirar:
        retirar(a.retirar)
        return
    faltan = [n for n in ("archivo", "id", "autor", "instagram", "portfolio", "tema", "barrio", "aceptado") if not getattr(a, n)]
    if faltan:
        raise SystemExit("Faltan datos: " + ", ".join("--" + n.replace("_", "-") for n in faltan))
    recibir(a)


if __name__ == "__main__":
    main()
