#!/usr/bin/env python3
"""Clips B-roll de Buenos Aires a partir de fotos libres (skill ba-visual-director). Sin IA.

- MP4 H.264, 30 fps, yuv420p y faststart; sin audio ni metadatos. Listo para TikTok, Reels, Shorts, Facebook y
  YouTube.
- Ken Burns y paneo suave a velocidad constante, desde el cuadro 0: lo que capta la atención es que algo empiece a
  moverse (docs/investigacion-visual-redes.md §1).
- El movimiento es subpíxel:
  - cada cuadro se arma con una transformación afín de punto flotante (Pillow, bicúbico) sobre la foto en alta;
  - no se usa zoompan de ffmpeg, que redondea al píxel y tiembla.
- La foto se grada una sola vez con la estética. La viñeta queda fija al cuadro; el grano, a la mitad que en las
  fotos, cambia cada 2 cuadros.
- Transiciones limpias:
  - corte seco;
  - fundido corto, de 8 cuadros por defecto.
- Sale en 9x16, 4x5 y 16x9 (o los placements que se pidan). Cada uno se reencuadra desde la foto original, no desde
  otro video.
- --debug-safezones: además, una copia con las zonas dibujadas en _revision/. Esa copia no se publica.
- --hoja: guarda a tamaño real el cuadro 0, el de 1,5 s, uno limpio de cada toma y el último, para mirarlos antes de
  aprobar.

Uso:
  python scripts/visual/generate_video.py --id vid-noche-obelisco \
      --toma pexels-33112815:acercar --toma pexels-37919823:der \
      --estetica nocturno-corrientes --placement 9x16,4x5,16x9 --duracion 6 --hoja --debug-safezones
  python scripts/visual/generate_video.py --reconstruir     # rehace los videos del catálogo que falten

Movimientos: acercar, alejar, izq, der, subir, bajar.
"""

from __future__ import annotations

import argparse
import io
import json
import subprocess
import sys
import zlib
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import ba_visual as bv  # noqa: E402
from PIL import Image  # noqa: E402

ZOOM = 1.08  # 8 % en 6 s: se nota sin marear en una pantalla de 6 pulgadas
PANEO = 0.05  # corrimiento máximo: 5 % del ancho o alto del recorte
MAX_AGRANDADO = 1.15  # con el zoom máximo, no más de 1,15 píxeles de salida por píxel de la foto
MOVIMIENTOS = ("acercar", "alejar", "izq", "der", "subir", "bajar")


def preparar(fuente: dict, pl: bv.Placement, preset: dict) -> tuple[Image.Image, tuple[float, float]]:
    """Foto gradada a la escala de trabajo: con el zoom máximo, un píxel de la foto por píxel de salida."""
    img = bv.abrir_fuente(fuente)
    agr = bv.agrandado(img.width, img.height, pl.ancho, pl.alto)
    if agr * ZOOM > MAX_AGRANDADO:
        raise SystemExit(
            f"{fuente['id']} ({img.width}×{img.height}) es chica para un video {pl.resolucion}: habría que agrandarla "
            f"{agr * ZOOM:.2f}× (máximo {MAX_AGRANDADO}×)."
        )
    escala = min(1.0, agr * ZOOM)
    if escala < 1.0:
        img = img.resize((round(img.width * escala), round(img.height * escala)), Image.LANCZOS, reducing_gap=3.0)
    foco = fuente.get("foco_por_placement", {}).get(pl.clave) or fuente.get("foco", [0.5, 0.5])
    return bv.gradar(img, preset), (float(foco[0]), float(foco[1]))


def rect_en(img: Image.Image, pl: bv.Placement, foco: tuple[float, float], mov: str, t: float):
    """Rectángulo de la foto que se ve en el instante t (de 0 a 1), con movimiento lineal."""
    if mov == "acercar":
        return bv.rect_cover(img.width, img.height, pl.ancho, pl.alto, foco, 1.0 + (ZOOM - 1.0) * t)
    if mov == "alejar":
        return bv.rect_cover(img.width, img.height, pl.ancho, pl.alto, foco, ZOOM - (ZOOM - 1.0) * t)
    x, y, w, h = bv.rect_cover(img.width, img.height, pl.ancho, pl.alto, foco, ZOOM)
    s = (t - 0.5) * 2  # de -1 a 1
    if mov in ("izq", "der"):
        dx = PANEO * w
        x = x + (s if mov == "der" else -s) * dx / 2
        x = min(max(x, 0.0), img.width - w)
    else:
        dy = PANEO * h
        y = y + (s if mov == "bajar" else -s) * dy / 2
        y = min(max(y, 0.0), img.height - h)
    return x, y, w, h


def cuadro(img: Image.Image, pl: bv.Placement, rect) -> Image.Image:
    x, y, w, h = rect
    sx, sy = w / pl.ancho, h / pl.alto
    # Centro de píxel a centro de píxel: (u + 0,5) · s − 0,5
    datos = (sx, 0.0, x + 0.5 * sx - 0.5, 0.0, sy, y + 0.5 * sy - 0.5)
    return img.transform((pl.ancho, pl.alto), Image.AFFINE, datos, resample=Image.BICUBIC)


def bmp(img: Image.Image) -> bytes:
    """Cada cuadro viaja a ffmpeg como BMP sin comprimir: el ffmpeg de Remotion no trae el lector rawvideo."""
    buf = io.BytesIO()
    img.save(buf, "BMP")
    return buf.getvalue()


def abrir_ffmpeg(ruta: Path, pl: bv.Placement, fps: int) -> subprocess.Popen:
    ruta.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        bv.ffmpeg(), "-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "bmp",
        "-framerate", str(fps), "-i", "-", "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-profile:v", "high",
        "-pix_fmt", "yuv420p", "-r", str(fps), "-movflags", "+faststart", "-map_metadata", "-1", str(ruta),
    ]
    return subprocess.Popen(cmd, stdin=subprocess.PIPE)


def sondear(ruta: Path) -> dict:
    """Lo que de verdad quedó en el archivo (ffprobe), para el catálogo."""
    probe = str(Path(bv.ffmpeg()).with_name("ffprobe" + Path(bv.ffmpeg()).suffix))
    salida = subprocess.run(
        [probe, "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=codec_name,width,height,r_frame_rate,nb_frames,pix_fmt:format=duration,size",
         "-of", "json", str(ruta)], capture_output=True, text=True, check=True,
    )
    d = json.loads(salida.stdout)
    s, f = d["streams"][0], d["format"]
    num, den = (int(v) for v in s["r_frame_rate"].split("/"))
    return {"codec": s["codec_name"], "resolucion": f"{s['width']}x{s['height']}", "fps": round(num / den, 3),
            "cuadros": int(s.get("nb_frames", 0)), "pix_fmt": s["pix_fmt"], "duracion_s": round(float(f["duration"]), 3),
            "peso_bytes": int(f["size"])}


def hacer(cat: dict, pid_base: str, tomas: list[tuple[str, str]], pl: bv.Placement, estetica: str, duracion: float,
          fps: int, transicion: str, fundido: int, debug: bool, hoja: bool, tema: str | None, varios: bool) -> dict:
    preset = bv.PRESETS[estetica]
    fuentes = [bv.buscar_fuente(cat, fid) for fid, _ in tomas]
    preparadas = [preparar(f, pl, preset) for f in fuentes]
    total = round(duracion * fps)
    n = len(tomas)
    solape = fundido if (transicion == "fundido" and n > 1) else 0
    largo = (total + solape * (n - 1)) / n
    inicios = [round(i * (largo - solape)) for i in range(n)]
    finales = [round(inicios[i] + largo) for i in range(n)]
    finales[-1] = total
    pid = f"{pid_base}-{pl.clave}"  # los videos siempre llevan el placement en el id
    ruta = bv.BANCO / pl.carpeta / f"{pid}.mp4"
    procesos = [abrir_ffmpeg(ruta, pl, fps)]
    if debug:
        procesos.append(abrir_ffmpeg(bv.REVISION / f"{pid}-zonas.mp4", pl, fps))
    # Cuadros para revisar: el primero, el de 1,5 s, uno limpio de cada toma siguiente y el último.
    marcas = {0: "inicio", round(1.5 * fps): "1-5s", total - 1: "final"}
    for i in range(1, n):
        marcas[min(total - 1, inicios[i] + solape + round(0.5 * fps))] = f"toma{i + 1}"
    semilla = zlib.crc32(pid.encode())
    for k in range(total):
        capas = []
        for i, ((img, foco), (_, mov)) in enumerate(zip(preparadas, tomas)):
            if inicios[i] <= k < finales[i]:
                t = (k - inicios[i]) / max(1, finales[i] - inicios[i] - 1)
                capas.append((i, cuadro(img, pl, rect_en(img, pl, foco, mov, t))))
        if len(capas) == 2:
            (i0, a), (_, b) = capas
            alfa = (k - inicios[i0 + 1] + 1) / (solape + 1)
            frame = Image.blend(a, b, alfa)
        else:
            frame = capas[-1][1]
        # En video el grano va a la mitad y cambia cada 2 cuadros: se ve como película y no infla el archivo.
        frame = bv.acabado(frame, {**preset, "grano": preset["grano"] * 0.5}, semilla=semilla + k // 2)
        procesos[0].stdin.write(bmp(frame))
        if debug:
            procesos[1].stdin.write(bmp(bv.dibujar_zonas(frame, pl)))
        if hoja and k in marcas:
            bv.guardar_jpeg(frame, bv.REVISION / f"{pid}-cuadro-{marcas[k]}.jpg")
    for p in procesos:
        p.stdin.close()
        if p.wait():
            raise SystemExit(f"ffmpeg falló armando {pid}.")
    info = sondear(ruta)
    pieza = {
        "id": pid, "tipo": "video", "origen": bv.origen_pieza(fuentes), "ruta": bv.relativa(ruta), "placement": pl.clave, "resolucion": info["resolucion"],
        "redes": pl.redes, "barrio": " / ".join(dict.fromkeys(f["barrio"] for f in fuentes)),
        "tema": tema or " / ".join(dict.fromkeys(f["tema"] for f in fuentes)), "estetica": estetica,
        "paleta": {"marca": [bv.hexa(c) for c in preset["paleta"]], "dominantes": bv.colores_dominantes(preparadas[0][0])},
        **bv.creditos(fuentes), "fuentes": [f["id"] for f in fuentes],
        "video": {**info, "movimientos": [m for _, m in tomas], "transicion": transicion},
        "estado": "revision", "creado": str(date.today()),
        "receta": {"id": pid_base, "tomas": [f"{a}:{b}" for a, b in tomas], "placement": pl.clave, "estetica": estetica,
                   "duracion": duracion, "fps": fps, "transicion": transicion, "fundido": fundido},
    }
    bv.registrar_pieza(cat, pieza)
    print(f"OK {pid} → {pieza['ruta']} ({info['duracion_s']} s, {info['fps']} fps, {info['codec']}, "
          f"{info['peso_bytes'] // 1024} KB)")
    return pieza


def leer_tomas(valores: list[str]) -> list[tuple[str, str]]:
    tomas = []
    for v in valores:
        fid, _, mov = v.partition(":")
        mov = mov or "acercar"
        if mov not in MOVIMIENTOS:
            raise SystemExit(f"Movimiento desconocido: {mov}. Opciones: {', '.join(MOVIMIENTOS)}.")
        tomas.append((fid, mov))
    return tomas


def main() -> None:
    bv.consola_utf8()
    p = argparse.ArgumentParser(description="Clips B-roll de Buenos Aires desde fotos libres (sin IA).")
    p.add_argument("--id", help="id base del clip (se le suma el placement)")
    p.add_argument("--toma", action="append", default=[], help="FUENTE:MOVIMIENTO (se puede repetir)")
    p.add_argument("--placement", default="9x16,4x5,16x9")
    p.add_argument("--estetica", choices=list(bv.PRESETS), default="golden-recoleta")
    p.add_argument("--duracion", type=float, default=6.0)
    p.add_argument("--fps", type=int, default=30)
    p.add_argument("--transicion", choices=["corte", "fundido"], default="fundido")
    p.add_argument("--fundido", type=int, default=8, help="cuadros del fundido")
    p.add_argument("--tema")
    p.add_argument("--debug-safezones", action="store_true")
    p.add_argument("--hoja", action="store_true", help="guarda cuadros sueltos a tamaño real en _revision/")
    p.add_argument("--reconstruir", action="store_true")
    a = p.parse_args()

    cat = bv.cargar_catalogo()
    if a.reconstruir:
        for pieza in [x for x in cat["piezas"] if x["tipo"] == "video"]:
            if (bv.RAIZ / pieza["ruta"]).exists():
                continue
            r = pieza["receta"]
            hacer(cat, r["id"], leer_tomas(r["tomas"]), bv.PLACEMENTS[r["placement"]], r["estetica"], r["duracion"],
                  r["fps"], r["transicion"], r["fundido"], False, False, pieza["tema"], False)
            bv.guardar_catalogo(cat)
        return
    if not a.id or not a.toma:
        raise SystemExit("Faltan --id y al menos una --toma (o --reconstruir).")
    if a.fps != 30:
        print("Aviso: el banco usa 30 fps.", file=sys.stderr)
    tomas = leer_tomas(a.toma)
    pls = bv.placements_pedidos(a.placement)
    for pl in pls:
        hacer(cat, a.id, tomas, pl, a.estetica, a.duracion, a.fps, a.transicion, a.fundido, a.debug_safezones, a.hoja,
              a.tema, len(pls) > 1)
        bv.guardar_catalogo(cat)


if __name__ == "__main__":
    main()
