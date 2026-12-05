#!/usr/bin/env python3
"""Estiliza una foto libre de Buenos Aires para redes (skill ba-visual-director). Sin IA.

Qué hace:
1. Baja la foto con la descarga segura:
   - pasa por scripts/lib/descarga-segura.mjs y media-safety.mjs (bancos permitidos, tipo real y nada de EXIF);
   - acá se vuelve a revisar: que sea JPEG, que no pase de 15 MB y que no traiga EXIF.
2. La reencuadra al placement (9x16, 4x5, 16x9 o 1x1). Recorta sin estirar, centrada en el foco anotado, y frena si
   habría que agrandarla.
3. Aplica la estética (golden-recoleta, nocturno-corrientes o editorial-palermo): curvas, balance, viñeta y grano
   fino.
4. Si se pide, pone texto con Archivo 800, siempre dentro de la zona segura universal del placement.
5. Guarda un JPEG sin metadatos en banco-visual-ba/<placement>/ y anota la pieza en banco-visual-ba/catalogo.json.

Uso:
  # registrar una foto de origen (una vez)
  python scripts/visual/stylize_image.py --registrar-fuente --id pexels-33476541 --pexels 33476541 \
      --tema "Obelisco de noche" --barrio "San Nicolás" --foco 0.5,0.45 --lugar-real
  python scripts/visual/stylize_image.py --registrar-fuente --id commons-la-biela --commons "La Biela Recoleta.jpg" \
      --tema "La Biela, café de Recoleta" --barrio Recoleta --foco 0.5,0.5 --lugar-real

  # hacer piezas
  python scripts/visual/stylize_image.py --fuente pexels-33476541 --placement 9x16,4x5,16x9 \
      --estetica nocturno-corrientes --texto "Corrientes|no duerme" --debug-safezones

  python scripts/visual/stylize_image.py --reconstruir           # rehace las imágenes del catálogo que falten
  python scripts/visual/stylize_image.py --marcar img-x publicado
"""

from __future__ import annotations

import argparse
import sys
import zlib
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import ba_visual as bv  # noqa: E402

CORTO = {"golden-recoleta": "golden", "nocturno-corrientes": "nocturno", "editorial-palermo": "editorial"}


def foco_de(fuente: dict, pl: bv.Placement, forzado: str | None) -> tuple[float, float]:
    if forzado:
        x, y = (float(v) for v in forzado.split(","))
        return x, y
    por = fuente.get("foco_por_placement", {}).get(pl.clave)
    return tuple(por or fuente.get("foco", [0.5, 0.5]))  # type: ignore[return-value]


def registrar_fuente(a: argparse.Namespace) -> None:
    cat = bv.cargar_catalogo()
    if a.pexels:
        fuente = {
            "id": a.id, "origen": "pexels", "pexels": int(a.pexels),
            "url_descarga": bv.url_pexels(a.pexels, lado=a.lado, vertical=not a.horizontal),
            "pagina": f"https://www.pexels.com/photo/{a.pexels}/",
            "autor": a.autor or "Fotógrafo de Pexels (figura en la página; Pexels no exige crédito)",
            "licencia": "Pexels (uso comercial, sin atribución obligatoria)",
            "requiere_credito": False, "credito": None,
        }
    elif a.commons:
        info = bv.info_commons(a.commons, ancho=a.lado)
        lic = info["licencia"]
        if not lic or "ND" in lic.upper() or "NC" in lic.upper():
            raise SystemExit(f"Licencia no apta para recortar y publicar: {lic or 'desconocida'}.")
        pide = "BY" in lic.upper()
        fuente = {
            "id": a.id, "origen": "wikimedia-commons", "url_descarga": info["url_descarga"], "pagina": info["pagina"],
            "autor": a.autor or info["autor"], "licencia": lic, "licencia_url": info["licencia_url"],
            "requiere_credito": pide,
            "credito": f"Foto: {a.autor or info['autor']} / Wikimedia Commons, {lic}" if pide else None,
        }
    else:
        raise SystemExit("Decí de dónde sale la foto: --pexels <id> o --commons <archivo>.")
    fuente.update({
        "tema": a.tema, "barrio": a.barrio, "foco": [float(v) for v in a.foco.split(",")],
        "lugar_real": bool(a.lugar_real), "apta": True, "revisada": str(date.today()), "nota": a.nota or "",
    })
    if not a.tema or not a.barrio:
        raise SystemExit("Faltan --tema y --barrio (o el tema si es ilustrativa).")
    cat["fuentes"] = [f for f in cat["fuentes"] if f["id"] != a.id] + [fuente]
    ancho, alto = bv.verificar_archivo(bv.bajar_fuente(fuente))
    fuente["resolucion_origen"] = f"{ancho}x{alto}"
    bv.guardar_catalogo(cat)
    print(f"Fuente {a.id} registrada ({ancho}×{alto}, {fuente['licencia']}). Mirala entera antes de usarla:")
    print(f"  {bv.CACHE_FUENTES / (a.id + '.jpg')}")


def hacer(cat: dict, fid: str, pl: bv.Placement, estetica: str, lineas: list[str], posicion: str, firma: bool,
          foco: str | None, pid: str | None, debug: bool, tema: str | None) -> dict:
    fuente = bv.buscar_fuente(cat, fid)
    preset = bv.PRESETS[estetica]
    img = bv.abrir_fuente(fuente)
    img = bv.encuadrar(img, pl, foco_de(fuente, pl, foco))
    img = bv.gradar(img, preset)
    pid = pid or f"img-{fid}-{CORTO[estetica]}-{pl.clave}" + ("-texto" if lineas else "")
    img = bv.acabado(img, preset, semilla=zlib.crc32(pid.encode()))
    if lineas:
        img = bv.poner_texto(img, pl, lineas, preset, posicion, firma)
    ruta = bv.BANCO / pl.carpeta / f"{pid}.jpg"
    bv.guardar_jpeg(img, ruta)
    if debug:
        bv.guardar_jpeg(bv.dibujar_zonas(img, pl), bv.REVISION / f"{pid}-zonas.jpg")
    pieza = {
        "id": pid, "tipo": "imagen", "origen": bv.origen_pieza([fuente]), "ruta": bv.relativa(ruta), "placement": pl.clave, "resolucion": pl.resolucion,
        "redes": pl.redes, "barrio": fuente["barrio"], "tema": tema or fuente["tema"], "estetica": estetica,
        "paleta": {"marca": [bv.hexa(c) for c in preset["paleta"]], "dominantes": bv.colores_dominantes(img)},
        **bv.creditos([fuente]), "fuentes": [fid], "texto": lineas or None,
        "estado": "revision", "creado": str(date.today()),
        "receta": {"fuente": fid, "placement": pl.clave, "estetica": estetica, "texto": "|".join(lineas) or None,
                   "posicion": posicion, "firma": firma, "foco": foco},
    }
    bv.registrar_pieza(cat, pieza)
    print(f"OK {pid} → {pieza['ruta']}" + ("  (+ zonas en _revision/)" if debug else ""))
    return pieza


def main() -> None:
    bv.consola_utf8()
    p = argparse.ArgumentParser(description="Estiliza fotos libres de Buenos Aires para redes (sin IA).")
    p.add_argument("--registrar-fuente", action="store_true")
    p.add_argument("--id")
    p.add_argument("--pexels")
    p.add_argument("--commons")
    p.add_argument("--horizontal", action="store_true", help="Pexels: pedir por ancho (foto horizontal)")
    p.add_argument("--lado", type=int, default=3000, help="lado largo pedido al banco")
    p.add_argument("--autor")
    p.add_argument("--tema")
    p.add_argument("--barrio")
    p.add_argument("--lugar-real", action="store_true", help="la foto muestra de verdad ese lugar de Buenos Aires")
    p.add_argument("--nota")
    p.add_argument("--fuente")
    p.add_argument("--placement", default="9x16", help="9x16, 4x5, 16x9, 1x1, varios separados por coma o 'todos'")
    p.add_argument("--estetica", choices=list(bv.PRESETS), default="golden-recoleta")
    p.add_argument("--texto", help="líneas separadas por | (6 palabras como máximo en total)")
    p.add_argument("--posicion", choices=["arriba", "abajo"], default="arriba")
    p.add_argument("--firma", action="store_true", help="suma chehagamos.com debajo del texto")
    p.add_argument("--foco", help="x,y de 0 a 1; si no, el de la fuente")
    p.add_argument("--debug-safezones", action="store_true")
    p.add_argument("--reconstruir", action="store_true")
    p.add_argument("--marcar", nargs=2, metavar=("ID", "ESTADO"))
    a = p.parse_args()

    if a.registrar_fuente:
        if not a.id:
            raise SystemExit("Falta --id.")
        a.foco = a.foco or "0.5,0.5"
        registrar_fuente(a)
        return
    cat = bv.cargar_catalogo()
    if a.marcar:
        pid, estado = a.marcar
        if estado not in ("revision", "disponible", "publicado", "descartado"):
            raise SystemExit("Estado: revision, disponible, publicado o descartado.")
        pieza = next((x for x in cat["piezas"] if x["id"] == pid), None)
        if not pieza:
            raise SystemExit(f"No hay una pieza {pid}.")
        pieza["estado"] = estado
        if estado == "publicado":
            pieza["publicado"] = str(date.today())
        bv.guardar_catalogo(cat)
        print(f"{pid}: {estado}")
        return
    if a.reconstruir:
        for pieza in [x for x in cat["piezas"] if x["tipo"] == "imagen"]:
            if (bv.RAIZ / pieza["ruta"]).exists():
                continue
            r = pieza["receta"]
            hacer(cat, r["fuente"], bv.PLACEMENTS[r["placement"]], r["estetica"], (r["texto"] or "").split("|") if r["texto"] else [],
                  r["posicion"], r["firma"], r["foco"], pieza["id"], False, pieza["tema"])
            # Rehacer no cambia el estado que tenía.
        bv.guardar_catalogo(cat)
        return
    if not a.fuente:
        raise SystemExit("Falta --fuente (o --registrar-fuente / --reconstruir / --marcar).")
    lineas = [l.strip() for l in (a.texto or "").split("|") if l.strip()]
    if lineas and len(" ".join(lineas).split()) > 6:
        print("Aviso: más de 6 palabras. En el primer segundo y medio no se leen.", file=sys.stderr)
    varios = len(bv.placements_pedidos(a.placement)) > 1
    for pl in bv.placements_pedidos(a.placement):
        hacer(cat, a.fuente, pl, a.estetica, lineas, a.posicion, a.firma, a.foco,
              (f"{a.id}-{pl.clave}" if varios else a.id) if a.id else None, a.debug_safezones, a.tema)
    bv.guardar_catalogo(cat)


if __name__ == "__main__":
    main()
