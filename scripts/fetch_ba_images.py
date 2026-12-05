#!/usr/bin/env python3
"""Baja fotos de Buenos Aires con calidad de revista desde varios bancos, sin repetir y con sus créditos.

Fuentes, en orden de prioridad (auditoría del 05/12/2026; skill ba-visual-director):
1. Pexels (PEXELS_API_KEY): fotos de autor sin atribución obligatoria. Se pide size=large (24 MP o más). La API de
   Pexels no ordena por popularidad: devuelve por relevancia.
2. Unsplash (UNSPLASH_ACCESS_KEY): order_by=relevant. La búsqueda de Unsplash no tiene "popular" (solo relevant o
   latest). Sus reglas de API piden crédito al fotógrafo y a Unsplash, así que van con requiere_credito. El dueño la
   había excluido el 04/12/2026 por eso; la reactivó el 05/12/2026 como fuente editorial, solo con clave.
3. Flickr (FLICKR_API_KEY): sort=interestingness-desc (las más valoradas, no las más nuevas), solo CC BY, CC BY-SA, CC0
   y dominio público, tamaño k (2048 px) u original. Primero la cuenta oficial del Gobierno de la Ciudad.
4. Flickr oficial del Gobierno de la Ciudad SIN clave: muchas de sus fotos (CC BY 2.0) están copiadas en Wikimedia
   Commons con el número de la cuenta; se buscan ahí, en el original grande.
5. Wikimedia Commons (sin clave), en dos pasadas: primero las fotos premiadas por la comunidad (Quality, Valued y
   Featured images) y después el resto, con ancho de 2000 px o más y sin mapas, planos, escudos ni actos oficiales.
6. Openverse (sin clave): último recurso. Suele traer copias chicas de Flickr que el filtro de calidad descarta.

Filtro de calidad (todas las fuentes, después de bajar):
- ancho de 1600 px o más (MIN_ANCHO);
- nitidez: el borde más marcado de la foto (percentil 99 del gradiente) tiene que superar NITIDEZ_MIN. Calibrado con
  el banco: el vitral blando de Las Violetas da 0,88 y las fotos nítidas, de 1,3 para arriba;
- contraste (desvío de la luminancia) y color: se descartan las fotos planas y las de archivo en blanco y negro;
- palabras de ficha enciclopédica o de acto oficial en el título (mapa, plano, escudo, jura, conferencia...).

Seguridad: toda descarga pasa por scripts/lib/descarga-segura.mjs → media-safety.mjs. Esa ruta:
- solo deja bajar de dominios permitidos;
- mira el tipo real del archivo;
- borra EXIF y GPS.
No se usan licencias ND ni NC.

Uso:
    python scripts/fetch_ba_images.py                                  # búsquedas fotográficas por defecto
    python scripts/fetch_ba_images.py "San Telmo cafe" "Teatro Colon Buenos Aires" -n 3
    python scripts/fetch_ba_images.py --salida banco-visual-ba/test-calidad --maximo 6 --reporte
"""

from __future__ import annotations

import argparse
import html
import json
import os
import re
import subprocess
import sys
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
from datetime import date
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
AYUDANTE = RAIZ / "scripts" / "lib" / "descarga-segura.mjs"
SALIDA = RAIZ / ".cache" / "fotos-ba"
# Búsquedas de fotógrafo, no de enciclopedia: lugar + momento o estética. "Buenos Aires" a secas trae fichas y mapas.
QUERIES = [
    "Puerto Madero night",
    "Puente de la Mujer Buenos Aires",
    "Teatro Colon Buenos Aires",
    "Floralis Generica",
    "Recoleta architecture",
    "Palermo Soho street",
    "San Telmo cafe",
    "Caminito La Boca colorful",
    "Obelisco Buenos Aires night",
    "Avenida de Mayo Buenos Aires",
    "Palacio Barolo",
    "Jardin Japones Buenos Aires",
    "Rosedal Palermo",
    "Costanera Sur Buenos Aires",
    "Usina del Arte",
    "Mercado de San Telmo",
]
MIN_ANCHO = 1600
ANCHO_EDITORIAL = 2000  # lo que se pide a las APIs que informan el tamaño antes de bajar
# Más ancha que 2,2:1 es una panorámica: no entra en un video vertical ni en una tarjeta.
MAX_PROPORCION = 2.2
NITIDEZ_MIN = 1.1
CONTRASTE_MIN = 0.12
COLOR_MIN = 0.035
# Nombre genérico, sin datos de nadie.
UA = "che-hagamos-fotos/1.0 (+https://www.chehagamos.com)"
CLAVES = {
    "pexels": "PEXELS_API_KEY",
    "unsplash": "UNSPLASH_ACCESS_KEY",
    "flickr": "FLICKR_API_KEY",
    "pixabay": "PIXABAY_API_KEY",
}
# Cuenta oficial de Flickr del Gobierno de la Ciudad de Buenos Aires (fotos CC BY 2.0).
FLICKR_GCBA = "45122874@N02"
FLICKR_LICENCIAS = {
    "4": ("CC BY 2.0", "https://creativecommons.org/licenses/by/2.0/", True),
    "5": ("CC BY-SA 2.0", "https://creativecommons.org/licenses/by-sa/2.0/", True),
    "9": ("CC0 1.0", "https://creativecommons.org/publicdomain/zero/1.0/", False),
    "10": ("Dominio público (PDM)", "https://creativecommons.org/publicdomain/mark/1.0/", False),
}
# Títulos que delatan una ficha enciclopédica o un acto oficial: no sirven para redes.
SIN_VALOR = re.compile(
    r"\b(mapa|map|plano|plan|escudo|coat of arms|logo|diagram|diagrama|documento|document|scan|sello|stamp|"
    r"jura|asume|conferencia|reuni[oó]n|firma|inaugura\w*|visita|acto|entrevista|macri|larreta|jorge macri|"
    r"ministro|legislatura porte|recorrida|portrait|retrato|bandera|flag|1[89]\d\d)\b",
    re.I,
)
# Distancia máxima entre huellas (dHash de 64 bits) para considerar que dos fotos son la misma.
MISMA_FOTO = 6


def leer_env(path: Path) -> dict[str, str]:
    """Lee KEY=valor de .env (sin dependencias). Lo que ya está en el entorno tiene prioridad."""
    valores: dict[str, str] = {}
    if path.exists():
        for linea in path.read_text(encoding="utf-8").splitlines():
            linea = linea.strip()
            if not linea or linea.startswith("#") or "=" not in linea:
                continue
            k, v = linea.split("=", 1)
            valores[k.strip()] = v.strip().strip('"').strip("'")
    for k in CLAVES.values():
        if os.environ.get(k):
            valores[k] = os.environ[k]
    return valores


def slug(texto: str) -> str:
    t = unicodedata.normalize("NFKD", texto).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")


def pedir_json(url: str, headers: dict[str, str] | None = None) -> dict:
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json", **(headers or {})})
    with urllib.request.urlopen(req, timeout=30) as r:  # noqa: S310 (solo https a APIs fijas)
        return json.load(r)


def clave_url(url: str) -> str:
    """URL sin parámetros, para detectar la misma foto pedida en otro tamaño."""
    p = urllib.parse.urlsplit(url)
    return f"{p.netloc}{p.path}".lower()


def wikimedia_en_alta(url: str, ancho: int | None, lado: int = 2560) -> str:
    """Original de Commons muy grande → su miniatura de `lado` px (Commons solo sirve miniaturas en tamaños fijos: 1280, 1920, 2560, 3840...)."""
    m = re.match(r"https://upload\.wikimedia\.org/wikipedia/commons/([0-9a-f])/([0-9a-f]{2})/([^/?#]+)$", url or "")
    if not m or not ancho or ancho <= lado or m.group(3).lower().endswith((".tif", ".tiff", ".svg")):
        return url
    return f"https://upload.wikimedia.org/wikipedia/commons/thumb/{m.group(1)}/{m.group(2)}/{m.group(3)}/{lado}px-{m.group(3)}"


def flickr_id(texto: str) -> str | None:
    m = re.search(r"flickr\.com/photos/[^/]+/(\d+)", texto or "") or re.search(r"staticflickr\.com/\d+/(\d+)_", texto or "")
    return m.group(1) if m else None


def sin_html(texto: str | None) -> str:
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", texto or ""))).strip()


# --- Fuentes: cada una devuelve candidatos {fuente, url, ancho, alto, autor, autor_url, pagina, licencia,
#     licencia_url, requiere_credito, titulo, nivel}. `nivel` ordena dentro de la búsqueda (más alto, mejor).


def pexels(q: str, clave: str, cuantas: int) -> list[dict]:
    params = {"query": q, "orientation": "landscape", "size": "large", "per_page": str(min(max(cuantas * 6, 10), 80))}
    data = pedir_json("https://api.pexels.com/v1/search?" + urllib.parse.urlencode(params), {"Authorization": clave})
    return [{
        "fuente": "pexels",
        "url": f"https://images.pexels.com/photos/{p['id']}/pexels-photo-{p['id']}.jpeg?auto=compress&cs=tinysrgb&w=2560",
        "ancho": min(p.get("width") or 0, 2560) or None,
        "alto": None,
        "autor": p.get("photographer"),
        "autor_url": p.get("photographer_url"),
        "pagina": p.get("url"),
        "titulo": p.get("alt") or "",
        "licencia": "Licencia de Pexels (sin atribución)",
        "licencia_url": "https://www.pexels.com/license/",
        "requiere_credito": False,
        "nivel": 3,
    } for p in data.get("photos", []) if (p.get("width") or 0) >= ANCHO_EDITORIAL]


def unsplash(q: str, clave: str, cuantas: int) -> list[dict]:
    params = {"query": q, "orientation": "landscape", "order_by": "relevant", "content_filter": "high",
              "per_page": str(min(max(cuantas * 6, 10), 30))}
    data = pedir_json("https://api.unsplash.com/search/photos?" + urllib.parse.urlencode(params), {"Authorization": f"Client-ID {clave}"})
    out = []
    for r in data.get("results", []):
        if (r.get("width") or 0) < ANCHO_EDITORIAL:
            continue
        autor = r.get("user", {}).get("name")
        out.append({
            "fuente": "unsplash",
            "url": f"{r['urls']['raw']}&w=2560&fm=jpg&q=85",
            "ancho": 2560,
            "alto": None,
            "autor": autor,
            "autor_url": r.get("user", {}).get("links", {}).get("html"),
            "pagina": r.get("links", {}).get("html"),
            "titulo": r.get("alt_description") or r.get("description") or "",
            "licencia": "Licencia de Unsplash (sus reglas de API piden crédito)",
            "licencia_url": "https://unsplash.com/license",
            "requiere_credito": True,
            "credito": f"Foto: {autor} / Unsplash",
            "nivel": 3,
            # Unsplash pide avisar cada descarga a este endpoint (sus reglas de API).
            "_aviso": r.get("links", {}).get("download_location"),
        })
    return out


def _flickr(params: dict, clave: str, fuente: str, nivel: int) -> list[dict]:
    base = {"method": "flickr.photos.search", "api_key": clave, "license": ",".join(FLICKR_LICENCIAS),
            "extras": "url_k,url_o,o_dims,owner_name,license", "content_type": "1", "media": "photos",
            "sort": "interestingness-desc", "format": "json", "nojsoncallback": "1", "safe_search": "1"}
    data = pedir_json("https://api.flickr.com/services/rest/?" + urllib.parse.urlencode({**base, **params}))
    out = []
    for p in data.get("photos", {}).get("photo", []):
        tam = "k" if p.get("url_k") else "o" if p.get("url_o") else None
        if not tam or SIN_VALOR.search(p.get("title") or ""):
            continue
        nombre, lic_url, credito = FLICKR_LICENCIAS.get(str(p.get("license")), ("?", None, True))
        out.append({
            "fuente": fuente,
            "url": p[f"url_{tam}"],
            "ancho": int(p.get(f"width_{tam}") or 0),
            "alto": int(p.get(f"height_{tam}") or 0),
            "autor": p.get("ownername"),
            "autor_url": f"https://www.flickr.com/photos/{p.get('owner')}/",
            "pagina": f"https://www.flickr.com/photos/{p.get('owner')}/{p.get('id')}",
            "titulo": p.get("title") or "",
            "licencia": nombre,
            "licencia_url": lic_url,
            "requiere_credito": credito,
            "nivel": nivel,
        })
    return out


def flickr(q: str, clave: str, cuantas: int) -> list[dict]:
    n = str(min(max(cuantas * 8, 20), 100))
    # Primero la cuenta oficial de la Ciudad; después, todo Flickr dentro de Buenos Aires (woe_id 468739).
    return _flickr({"user_id": FLICKR_GCBA, "text": q, "per_page": n}, clave, "flickr-gcba", 3) + _flickr(
        {"text": q, "woe_id": "468739", "per_page": n}, clave, "flickr", 2)


def _commons(busqueda: str, cuantas: int, fuente: str, nivel: int) -> list[dict]:
    params = {
        "action": "query", "format": "json", "generator": "search", "gsrnamespace": "6",
        "gsrsearch": f"{busqueda} filetype:bitmap filew:>{ANCHO_EDITORIAL - 1}", "gsrlimit": str(min(max(cuantas * 8, 15), 50)),
        "prop": "imageinfo", "iiprop": "url|size|extmetadata",
    }
    data = pedir_json("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params))
    out = []
    for p in sorted(data.get("query", {}).get("pages", {}).values(), key=lambda x: x.get("index", 0)):
        info = (p.get("imageinfo") or [{}])[0]
        meta = info.get("extmetadata", {})
        lic = sin_html(meta.get("LicenseShortName", {}).get("value"))
        titulo = p.get("title", "")[5:]
        if not lic or re.search(r"\b(NC|ND)\b|fair use|copyrighted", lic, re.I) or SIN_VALOR.search(titulo):
            continue
        libre = bool(re.search(r"public domain|dominio público|cc0|pdm", lic, re.I))
        autor = sin_html(meta.get("Artist", {}).get("value"))[:120] or "Autor desconocido"
        out.append({
            "fuente": fuente,
            "url": info.get("url"),
            "ancho": info.get("width"),
            "alto": info.get("height"),
            "autor": autor,
            "autor_url": None,
            "pagina": info.get("descriptionurl"),
            "titulo": titulo,
            "licencia": lic,
            "licencia_url": sin_html(meta.get("LicenseUrl", {}).get("value")) or None,
            "requiere_credito": not libre,
            "credito": None if libre else f"Foto: {autor} / Wikimedia Commons, {lic}",
            "nivel": nivel,
        })
    return out


def commons(q: str, _clave: str | None, cuantas: int) -> list[dict]:
    # Primero lo que la comunidad de Commons premió por calidad técnica; después, el resto.
    premiadas = _commons(f'{q} incategory:"Quality_images"', cuantas, "commons-destacada", 2)
    premiadas += _commons(f'{q} incategory:"Valued_images"', cuantas, "commons-destacada", 2)
    premiadas += _commons(f'{q} incategory:"Featured_pictures_on_Wikimedia_Commons"', cuantas, "commons-destacada", 2)
    return premiadas + _commons(q, cuantas, "commons", 1)


def gcba(q: str, _clave: str | None, cuantas: int) -> list[dict]:
    """Flickr oficial del Gobierno de la Ciudad, sin clave: sus fotos copiadas en Commons (original grande)."""
    return _commons(f'insource:"{FLICKR_GCBA}" {q}', cuantas, "gcba-flickr", 2)


def openverse(q: str, _clave: str | None, cuantas: int) -> list[dict]:
    params = {"q": q, "license_type": "commercial,modification", "aspect_ratio": "wide", "size": "large",
              "page_size": str(min(max(cuantas * 6, 10), 20)), "mature": "false"}
    data = pedir_json("https://api.openverse.org/v1/images/?" + urllib.parse.urlencode(params))
    out = []
    for r in data.get("results", []):
        lic = (r.get("license") or "").lower()
        if lic in ("by-nc", "by-nd", "by-nc-sa", "by-nc-nd") or SIN_VALOR.search(r.get("title") or ""):
            continue
        nombre = "Dominio público (PDM)" if lic == "pdm" else f"CC {lic.upper()} {r.get('license_version') or ''}".strip()
        if lic == "cc0":
            nombre = f"CC0 {r.get('license_version') or '1.0'}"
        out.append({
            "fuente": "openverse",
            "origen": r.get("source"),
            "url": r.get("url"),
            "ancho": r.get("width"),
            "alto": r.get("height"),
            "autor": r.get("creator"),
            "autor_url": r.get("creator_url"),
            "pagina": r.get("foreign_landing_url"),
            "titulo": r.get("title") or "",
            "licencia": nombre,
            "licencia_url": r.get("license_url"),
            "requiere_credito": lic not in ("cc0", "pdm"),
            "nivel": 0,
        })
    return out


def pixabay(q: str, clave: str, cuantas: int) -> list[dict]:
    # La API de Pixabay entrega 1280 px como máximo (largeImageURL): no llega al mínimo de calidad. Queda solo para
    # el sitio (scripts/fotos-libres.mjs); acá se informa y no se usa.
    return []


# Orden de prioridad: las fuentes editoriales primero.
FUENTES = {"pexels": pexels, "unsplash": unsplash, "flickr": flickr, "gcba": gcba, "commons": commons,
           "openverse": openverse, "pixabay": pixabay}
SIN_CLAVE = ("gcba", "commons", "openverse")


def distancia(a: str, b: str) -> int:
    return bin(int(a, 16) ^ int(b, 16)).count("1")


def medir_calidad(ruta: Path) -> dict:
    """Nitidez, contraste y color de la foto bajada (ver el docstring del módulo)."""
    import numpy as np
    from PIL import Image
    from scipy import ndimage

    with Image.open(ruta) as im:
        rgb = im.convert("RGB")
    chica = rgb.resize((1200, max(1, round(rgb.height * 1200 / rgb.width))), Image.LANCZOS)
    gris = np.asarray(chica.convert("L"), dtype=np.float32) / 255.0
    grad = np.hypot(ndimage.sobel(gris, 0), ndimage.sobel(gris, 1))
    color = np.asarray(rgb.resize((300, 200)), dtype=np.float32) / 255.0
    return {
        "nitidez": round(float(np.percentile(grad, 99)), 3),
        "contraste": round(float(gris.std()), 3),
        "color": round(float((color.max(-1) - color.min(-1)).mean()), 3),
    }


def motivo_rechazo(r: dict, calidad: dict) -> str | None:
    if r["ancho"] < MIN_ANCHO:
        return f"chica ({r['ancho']} px de ancho; mínimo {MIN_ANCHO})"
    if r["ancho"] / r["alto"] > MAX_PROPORCION:
        return f"panorámica ({r['ancho']}×{r['alto']})"
    if calidad["nitidez"] < NITIDEZ_MIN:
        return f"borrosa (nitidez {calidad['nitidez']}; mínimo {NITIDEZ_MIN})"
    if calidad["contraste"] < CONTRASTE_MIN:
        return f"plana (contraste {calidad['contraste']})"
    if calidad["color"] < COLOR_MIN:
        return f"sin color (archivo en blanco y negro, color {calidad['color']})"
    return None


def nodo() -> str:
    for c in (os.environ.get("NODE"), "node", str(Path.home() / ".local" / "node" / "node.exe")):
        if c == "node":
            from shutil import which
            if which("node"):
                return "node"
        elif c and Path(c).exists():
            return c
    raise SystemExit("No encuentro Node (hace falta para la descarga segura).")


def descargar(url: str, salida: Path) -> dict:
    """Baja con el filtro de seguridad del proyecto (Node). Devuelve el JSON del ayudante."""
    r = subprocess.run(
        [nodo(), str(AYUDANTE), url, str(salida), "--min-ancho", str(MIN_ANCHO), "--horizontal"],
        capture_output=True, text=True, encoding="utf-8", errors="replace", cwd=RAIZ, timeout=180,
    )
    try:
        return json.loads(r.stdout.strip().splitlines()[-1])
    except (IndexError, json.JSONDecodeError):
        return {"ok": False, "error": (r.stderr or "sin respuesta").strip()[:200]}


def escribir_reporte(salida: Path, creditos: list[dict], descartes: list[dict], activas: list[str], faltan: list[str]) -> Path:
    filas = [
        f"| {c['archivo']} | {c['fuente']} | {c['ancho']}×{c['alto']} | {c['calidad']['nitidez']} | {c['licencia']} | "
        f"{'sí' if c['requiere_credito'] else 'no'} | {c['query']} |"
        for c in creditos if c.get("calidad")
    ]
    texto = [
        f"# Prueba de calidad del banco de fotos ({date.today().isoformat()})",
        "",
        f"- Fuentes activas: {', '.join(activas)}",
        f"- Claves que faltan en .env: {', '.join(faltan) if faltan else 'ninguna'}",
        f"- Reglas: ancho ≥ {MIN_ANCHO} px, nitidez ≥ {NITIDEZ_MIN}, contraste ≥ {CONTRASTE_MIN}, color ≥ {COLOR_MIN}, "
        "sin fichas enciclopédicas ni actos oficiales, sin licencias NC ni ND.",
        "",
        "| Archivo | Fuente | Medidas | Nitidez | Licencia | Crédito | Búsqueda |",
        "|---|---|---|---|---|---|---|",
        *filas,
        "",
        f"## Descartadas por el filtro ({len(descartes)})",
        "",
        *[f"- {d['fuente']} · {d['query']}: {d['motivo']}" for d in descartes],
        "",
    ]
    ruta = salida / "reporte.md"
    ruta.write_text("\n".join(texto), encoding="utf-8")
    return ruta


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Fotos de Buenos Aires con calidad de revista desde varios bancos.")
    ap.add_argument("queries", nargs="*", help="Búsquedas (por defecto, las fotográficas de QUERIES)")
    ap.add_argument("-n", "--por-termino", type=int, default=1, help="Fotos por búsqueda (default 1)")
    ap.add_argument("--maximo", type=int, default=0, help="Tope total de fotos nuevas (0 = sin tope)")
    ap.add_argument("--fuentes", help="Lista separada por comas para limitar fuentes (ej.: commons,gcba)")
    ap.add_argument("--salida", default=str(SALIDA), help="Carpeta de salida (default .cache/fotos-ba)")
    ap.add_argument("--env", default=str(RAIZ / ".env"), help="Archivo .env con las claves")
    ap.add_argument("--reporte", action="store_true", help="Escribir reporte.md en la carpeta de salida")
    args = ap.parse_args(argv)
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")

    queries = args.queries or QUERIES
    salida = Path(args.salida)
    if not salida.is_absolute():
        salida = RAIZ / salida
    salida.mkdir(parents=True, exist_ok=True)
    env = leer_env(Path(args.env))

    activas = [f for f in FUENTES if f in SIN_CLAVE or (f in CLAVES and env.get(CLAVES[f]) and f != "pixabay")]
    if args.fuentes:
        pedidas = [f.strip() for f in args.fuentes.split(",")]
        activas = [f for f in activas if f in pedidas]
    faltan = [var for f, var in CLAVES.items() if not env.get(var) and f != "pixabay"]
    print(f"Fuentes activas, en orden: {', '.join(activas)}")
    if faltan:
        print(f"Para el máximo de calidad, cargá en .env: {', '.join(faltan)} (ver .env.example)")

    creditos_path = salida / "credits.json"
    creditos: list[dict] = json.loads(creditos_path.read_text(encoding="utf-8")) if creditos_path.exists() else []
    vistas_url = {clave_url(c["url"]) for c in creditos if c.get("url")}
    vistas_pagina = {c["pagina"] for c in creditos if c.get("pagina")}
    vistas_flickr = {i for c in creditos if (i := flickr_id(c.get("pagina") or ""))}
    huellas = [c["dhash"] for c in creditos if c.get("dhash")]
    hashes = {c["sha256"] for c in creditos if c.get("sha256")}
    descartes: list[dict] = []

    nuevas = 0
    for q in queries:
        if args.maximo and nuevas >= args.maximo:
            break
        candidatos: list[dict] = []
        for fuente in activas:
            try:
                candidatos += FUENTES[fuente](q, env.get(CLAVES.get(fuente, "")), args.por_termino)
            except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, KeyError) as e:
                print(f"  {fuente} · {q}: no respondió ({e})")
        # Mejor nivel primero (fuente editorial, foto premiada); dentro del nivel, el orden del banco.
        candidatos.sort(key=lambda c: -c.get("nivel", 0))
        bajadas = 0
        for c in candidatos:
            if bajadas >= args.por_termino or (args.maximo and nuevas >= args.maximo):
                break
            if not c.get("url") or (c.get("ancho") and c["ancho"] < MIN_ANCHO) or (
                    c.get("ancho") and c.get("alto") and not 1 < c["ancho"] / c["alto"] <= MAX_PROPORCION):
                continue
            fid = flickr_id(c.get("pagina") or "") or flickr_id(c["url"])
            if clave_url(c["url"]) in vistas_url or c.get("pagina") in vistas_pagina or (fid and fid in vistas_flickr):
                continue
            prefijo = f"{c['fuente']}-{slug(q)}-"
            indice = 1 + sum(1 for x in creditos if x["archivo"].startswith(prefijo))
            archivo = f"{prefijo}{indice:02d}.jpg"
            time.sleep(1)  # sin apurar a los bancos
            r = descargar(wikimedia_en_alta(c["url"], c.get("ancho")), salida / archivo)
            vistas_url.add(clave_url(c["url"]))
            if not r.get("ok"):
                descartes.append({"fuente": c["fuente"], "query": q, "motivo": r.get("error")})
                print(f"  {c['fuente']} · {q}: salteada ({r.get('error')})")
                continue
            calidad = medir_calidad(salida / archivo)
            motivo = motivo_rechazo(r, calidad)
            if not motivo and (r["sha256"] in hashes or any(distancia(r["dhash"], h) <= MISMA_FOTO for h in huellas)):
                motivo = "repetida (ya la tenemos de otro banco)"
            if motivo:
                (salida / archivo).unlink(missing_ok=True)
                descartes.append({"fuente": c["fuente"], "query": q, "motivo": f"{motivo} · {c.get('titulo', '')[:60]}"})
                print(f"  {c['fuente']} · {q}: descartada, {motivo}")
                continue
            if c.get("_aviso") and c["fuente"] == "unsplash":
                try:
                    pedir_json(c["_aviso"], {"Authorization": f"Client-ID {env[CLAVES['unsplash']]}"})
                except urllib.error.URLError:
                    pass
            hashes.add(r["sha256"])
            huellas.append(r["dhash"])
            if c.get("pagina"):
                vistas_pagina.add(c["pagina"])
            if fid:
                vistas_flickr.add(fid)
            creditos.append({
                "archivo": archivo,
                "fuente": c["fuente"],
                **({"origen": c["origen"]} if c.get("origen") else {}),
                "query": q,
                "titulo": c.get("titulo"),
                "autor": c.get("autor"),
                "autor_url": c.get("autor_url"),
                "pagina": c.get("pagina"),
                "url": c["url"],
                "licencia": c.get("licencia"),
                "licencia_url": c.get("licencia_url"),
                "requiere_credito": c.get("requiere_credito", True),
                "credito": c.get("credito"),
                "ancho": r["ancho"],
                "alto": r["alto"],
                "calidad": calidad,
                "sha256": r["sha256"],
                "dhash": r["dhash"],
                "descargada": date.today().isoformat(),
                "revisada": False,
            })
            print(f"  {c['fuente']} · {q}: {archivo} ({r['ancho']}×{r['alto']}, nitidez {calidad['nitidez']}, {c.get('licencia')})")
            bajadas += 1
            nuevas += 1
            creditos_path.write_text(json.dumps(creditos, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    creditos_path.write_text(json.dumps(creditos, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    if args.reporte:
        print(f"Reporte: {escribir_reporte(salida, creditos, descartes, activas, faltan)}")
    print(f"Listo: {nuevas} fotos nuevas en {salida} ({len(creditos)} en total, créditos en credits.json)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
