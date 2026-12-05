#!/usr/bin/env python3
"""Imágenes generadas con IA (Pollinations.ai) para el banco visual de Buenos Aires (skill ba-visual-director).

Decisión del dueño (04/12/2026: "Usa Pollination.ai"):
- La IA se aprobó **solo para este banco** (`banco-visual-ba/`).
- El sitio y la cola de redes siguen con sus reglas: `zero-attribution-image-pipeline`, `calidad.mjs` y
  `docs/PRINCIPIOS.md`, todas sin IA. Usar estas imágenes ahí lo decide el dueño aparte.
- Cada pieza queda marcada en el catálogo con `"origen": "ia-pollinations"`, para que siempre se sepa qué es IA.

Qué hace:
1. Arma un prompt en inglés:
   - tema de Buenos Aires, arquitectura porteña real;
   - luz natural según la estética y lente de 35 mm;
   - sin personas en primer plano, sin texto ni marca de agua.
2. Pide a https://image.pollinations.ai/prompt/... el ancho y alto exactos del placement, con `--seed` (misma semilla
   y mismo prompt dan la misma imagen).
3. Si el servidor tarda o falla, reintenta con espera creciente.
4. La baja con la verificación de media-safety (scripts/visual/descarga-pollinations.mjs):
   - tipo real y tamaño máximo;
   - recodifica, así que no queda EXIF (Pollinations guarda ahí el prompt).
5. **Frena si llegó más chica que lo pedido.** Sin clave, Pollinations entrega 576×1024 con su marca de agua aunque se
   pida 1080×1920, y agrandarla daría una imagen pixelada.
   - Con `POLLINATIONS_TOKEN` en el entorno (una cuenta que crea el dueño) se pide en alta.
   - `--aceptar-baja` la guarda igual, pero solo en `_revision/`: nunca en el banco.
6. Le aplica la estética de marca (curvas, viñeta, grano) y el texto opcional dentro de la zona segura. La anota en
   banco-visual-ba/catalogo.json.

Cuando hace falta que la arquitectura sea fiel (un edificio real, un lugar puntual), no se genera:
- `--foto-libre <fuente>` procesa una foto real ya registrada (Openverse o Wikimedia), con scripts/visual/stylize_image.py.
- Una imagen de IA nunca se presenta como un lugar real.

Uso:
  python scripts/generate_image.py --tema "Recoleta cafe terrace under jacaranda trees" --estetica golden-recoleta \
      --placement 9x16 --seed 42 --id ia-recoleta-cafe
  python scripts/generate_image.py --foto-libre commons-pilar --placement 16x9 --estetica golden-recoleta
"""

from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
import time
import urllib.parse
import zlib
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent / "visual"))

import ba_visual as bv  # noqa: E402
from PIL import Image  # noqa: E402

AYUDANTE = bv.RAIZ / "scripts" / "visual" / "descarga-pollinations.mjs"
# Sin cuenta: la API clásica (gratis, chica y con marca de agua). Con POLLINATIONS_TOKEN (clave sk_ de la cuenta del
# dueño, enter.pollinations.ai/keys): la API nueva, que es la única que acepta la clave (docs oficiales, 05/12/2026).
BASE_CLASICA = "https://image.pollinations.ai/prompt/"
BASE_CUENTA = "https://gen.pollinations.ai/image/"
BASE = BASE_CUENTA if os.environ.get("POLLINATIONS_TOKEN") else BASE_CLASICA
CACHE_IA = bv.RAIZ / ".cache" / "banco-visual" / "ia"

LUZ = {
    "golden-recoleta": "warm late-afternoon golden hour sunlight, long soft shadows",
    "nocturno-corrientes": "night, real street lights and theatre marquee glow, deep shadows",
    "editorial-palermo": "soft overcast natural daylight, clean and calm",
}
ESTILO = (
    "photorealistic documentary photograph, Buenos Aires Argentina, real porteño architecture "
    "(French-style Beaux-Arts facades, wrought-iron balconies, sidewalk trees), {luz}, shot on a 35mm lens, f/8, "
    "sharp focus, natural colors, no people in the foreground, no text, no logos, no watermark"
)


def armar_prompt(tema: str, estetica: str) -> str:
    return f"{tema}, " + ESTILO.format(luz=LUZ[estetica])


def url_pollinations(prompt: str, ancho: int, alto: int, seed: int, modelo: str) -> str:
    q = urllib.parse.urlencode({"width": ancho, "height": alto, "seed": seed, "model": modelo, "nologo": "true",
                                "enhance": "false", "safe": "true"})
    return BASE + urllib.parse.quote(prompt, safe="") + "?" + q


def generar(url: str, destino: Path, reintentos: int, espera: float) -> dict:
    destino.parent.mkdir(parents=True, exist_ok=True)
    ultimo = ""
    for intento in range(1, reintentos + 1):
        salida = subprocess.run([bv.nodo(), str(AYUDANTE), url, str(destino)], cwd=bv.RAIZ, capture_output=True, text=True)
        linea = (salida.stdout.strip().splitlines() or ["{}"])[-1]
        try:
            res = json.loads(linea)
        except json.JSONDecodeError:
            res = {"ok": False, "error": salida.stderr.strip()[:200]}
        if res.get("ok"):
            return res
        ultimo = res.get("error", "sin detalle")
        if intento < reintentos:
            pausa = espera * 2 ** (intento - 1)
            print(f"  Pollinations no respondió bien ({ultimo}); reintento {intento + 1}/{reintentos} en {pausa:.0f} s",
                  file=sys.stderr)
            time.sleep(pausa)
    raise SystemExit(f"Pollinations falló {reintentos} veces: {ultimo}")


def main() -> None:
    bv.consola_utf8()
    p = argparse.ArgumentParser(description="Imágenes con Pollinations.ai para el banco visual (aprobado por el dueño).")
    p.add_argument("--tema", help="qué mostrar, en inglés (ej.: 'Recoleta cafe terrace under jacaranda trees')")
    p.add_argument("--prompt", help="prompt completo (reemplaza el armado automático)")
    p.add_argument("--barrio", default="Buenos Aires (ilustrativa)")
    p.add_argument("--placement", default="9x16")
    p.add_argument("--estetica", choices=list(bv.PRESETS), default="golden-recoleta")
    p.add_argument("--seed", type=int, default=42)
    p.add_argument("--modelo", default="flux")
    p.add_argument("--reintentos", type=int, default=4)
    p.add_argument("--espera", type=float, default=10.0, help="segundos antes del primer reintento (se duplica)")
    p.add_argument("--texto")
    p.add_argument("--posicion", choices=["arriba", "abajo"], default="arriba")
    p.add_argument("--id")
    p.add_argument("--debug-safezones", action="store_true")
    p.add_argument("--aceptar-baja", action="store_true", help="si llega más chica, guardarla solo en _revision/")
    p.add_argument("--foto-libre", metavar="FUENTE", help="procesar una foto real del catálogo en vez de generar")
    a = p.parse_args()

    if a.foto_libre:
        cmd = [sys.executable, str(bv.RAIZ / "scripts" / "visual" / "stylize_image.py"), "--fuente", a.foto_libre,
               "--placement", a.placement, "--estetica", a.estetica]
        for flag, valor in (("--texto", a.texto), ("--id", a.id)):
            if valor:
                cmd += [flag, valor]
        cmd += ["--posicion", a.posicion] + (["--debug-safezones"] if a.debug_safezones else [])
        raise SystemExit(subprocess.run(cmd).returncode)

    if not (a.tema or a.prompt):
        raise SystemExit("Falta --tema (o --prompt).")
    cat = bv.cargar_catalogo()
    preset = bv.PRESETS[a.estetica]
    lineas = [l.strip() for l in (a.texto or "").split("|") if l.strip()]
    prompt = a.prompt or armar_prompt(a.tema, a.estetica)
    for pl in bv.placements_pedidos(a.placement):
        base = a.id or f"ia-{zlib.crc32(prompt.encode()):08x}-s{a.seed}"
        pid = f"{base}-{pl.clave}" if "," in a.placement or a.placement == "todos" else base
        url = url_pollinations(prompt, pl.ancho, pl.alto, a.seed, a.modelo)
        crudo = CACHE_IA / f"{pid}.jpg"
        print(f"Generando {pid} ({pl.resolucion}, seed {a.seed}, modelo {a.modelo})…")
        res = generar(url, crudo, a.reintentos, a.espera)
        ancho, alto = bv.verificar_archivo(crudo)
        baja = ancho < pl.ancho or alto < pl.alto
        if baja and not a.aceptar_baja:
            raise SystemExit(
                f"Pollinations devolvió {ancho}×{alto} y se pidió {pl.resolucion}. No se agranda (quedaría pixelada). "
                "Para alta resolución hace falta POLLINATIONS_TOKEN (cuenta del dueño); --aceptar-baja la deja solo "
                f"para revisar en {bv.REVISION.relative_to(bv.RAIZ).as_posix()}/."
            )
        with Image.open(crudo) as im:
            img = im.convert("RGB")
        if (img.width, img.height) != (pl.ancho, pl.alto):
            img = bv.encuadrar(img, pl, (0.5, 0.5), max_agrandado=99 if baja else 1.0)
        img = bv.acabado(bv.gradar(img, preset), preset, semilla=zlib.crc32(pid.encode()))
        if lineas:
            img = bv.poner_texto(img, pl, lineas, preset, a.posicion)
        destino = (bv.REVISION / f"{pid}-baja.jpg") if baja else (bv.BANCO / pl.carpeta / f"{pid}.jpg")
        bv.guardar_jpeg(img, destino)
        if a.debug_safezones:
            bv.guardar_jpeg(bv.dibujar_zonas(img, pl), bv.REVISION / f"{pid}-zonas.jpg")
        if baja:
            print(f"Baja resolución ({ancho}×{alto}): quedó solo para revisar en {destino.relative_to(bv.RAIZ).as_posix()}.")
            continue
        fuente = {
            "id": f"fuente-{pid}", "origen": "ia-pollinations", "url_descarga": url,  # la clave nunca va en la URL
           
            "pagina": "https://pollinations.ai", "autor": f"Pollinations.ai (modelo {a.modelo})",
            "licencia": "Imagen generada con IA (Pollinations.ai)", "requiere_credito": False, "credito": None,
            "tema": a.tema or prompt[:80], "barrio": a.barrio, "foco": [0.5, 0.5], "lugar_real": False, "apta": True,
            "revisada": str(date.today()), "prompt": prompt, "seed": a.seed, "modelo": a.modelo,
            "resolucion_origen": f"{ancho}x{alto}", "sha256": res.get("sha256"),
            "nota": "Generada con IA: no muestra un lugar real; no se presenta como tal.",
        }
        cat["fuentes"] = [f for f in cat["fuentes"] if f["id"] != fuente["id"]] + [fuente]
        pieza = {
            "id": pid, "tipo": "imagen", "origen": "ia-pollinations", "ruta": bv.relativa(destino),
            "placement": pl.clave, "resolucion": pl.resolucion, "redes": pl.redes, "barrio": a.barrio,
            "tema": fuente["tema"], "estetica": a.estetica,
            "paleta": {"marca": [bv.hexa(c) for c in preset["paleta"]], "dominantes": bv.colores_dominantes(img)},
            **bv.creditos([fuente]), "fuentes": [fuente["id"]], "texto": lineas or None, "estado": "revision",
            "creado": str(date.today()),
            "receta": {"generador": "pollinations", "prompt": prompt, "seed": a.seed, "modelo": a.modelo,
                       "placement": pl.clave, "estetica": a.estetica, "texto": "|".join(lineas) or None},
        }
        bv.registrar_pieza(cat, pieza)
        bv.guardar_catalogo(cat)
        print(f"OK {pid} → {pieza['ruta']} (IA, marcada en el catálogo)")


if __name__ == "__main__":
    main()
