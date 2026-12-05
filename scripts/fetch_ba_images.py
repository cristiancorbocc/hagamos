#!/usr/bin/env python3
"""Baja fotos libres de Buenos Aires de varios bancos con API, sin repetir, con sus créditos.

Fuentes:
- Openverse: siempre activa, sin clave. Solo licencias que permiten uso comercial y cambios
  (license_type=commercial,modification).
- Las demás se activan solas si su clave está en .env (ver .env.example):
  - Pixabay: PIXABAY_API_KEY
  - Pexels: PEXELS_API_KEY
  - Flickr: FLICKR_API_KEY
  - Unsplash: UNSPLASH_ACCESS_KEY

Reglas del proyecto:
- Toda descarga pasa por el filtro de seguridad (scripts/lib/descarga-segura.mjs → media-safety.mjs). Hace cuatro cosas:
  - deja bajar solo de bancos permitidos;
  - mira el tipo real del archivo en sus bytes;
  - borra EXIF y GPS;
  - exige un mínimo de 1200 px de ancho y foto horizontal.
- No se usan licencias "sin derivadas" (ND): las fotos se recortan y llevan texto encima. Por eso Flickr pide
  license=4,5,9,10 y no la 6 (CC BY-ND).
- Las fotos CC BY y CC BY-SA piden crédito: van marcadas con requiere_credito en credits.json. Ninguna
  se publica sin mirarla antes a mano.
- Salida por defecto: .cache/fotos-ba/, que no va al repo ni al sitio. Las fotos del sitio son WebP de
  640×400 (zero-attribution-image-pipeline).

Uso:
    python scripts/fetch_ba_images.py                          # búsquedas por defecto, 2 fotos por término y fuente
    python scripts/fetch_ba_images.py "San Telmo" "Tango" -n 5
    python scripts/fetch_ba_images.py --salida public/images/buenos-aires
"""

from __future__ import annotations

import argparse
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
QUERIES = ["Buenos Aires", "Obelisco Buenos Aires", "Puerto Madero", "La Boca Caminito", "Recoleta Buenos Aires"]
MIN_ANCHO = 1200
# Más ancha que 2,2:1 es una panorámica: no entra en un video vertical ni en una tarjeta.
MAX_PROPORCION = 2.2
# Nombre genérico, sin datos de nadie.
UA = "che-hagamos-fotos/1.0 (+https://www.chehagamos.com)"
CLAVES = {
    "pixabay": "PIXABAY_API_KEY",
    "pexels": "PEXELS_API_KEY",
    "flickr": "FLICKR_API_KEY",
    "unsplash": "UNSPLASH_ACCESS_KEY",
}
FLICKR_LICENCIAS = {
    "4": ("CC BY 2.0", "https://creativecommons.org/licenses/by/2.0/", True),
    "5": ("CC BY-SA 2.0", "https://creativecommons.org/licenses/by-sa/2.0/", True),
    "9": ("CC0 1.0", "https://creativecommons.org/publicdomain/zero/1.0/", False),
    "10": ("Dominio público (PDM)", "https://creativecommons.org/publicdomain/mark/1.0/", False),
}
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


def wikimedia_en_alta(url: str, ancho: int | None, lado: int = 1920) -> str:
    """Original de Commons muy grande → su miniatura de `lado` px (Commons solo sirve miniaturas en tamaños fijos: 1280, 1920, 3840...)."""
    m = re.match(r"https://upload\.wikimedia\.org/wikipedia/commons/([0-9a-f])/([0-9a-f]{2})/([^/?#]+)$", url or "")
    if not m or not ancho or ancho <= lado or m.group(3).lower().endswith((".tif", ".tiff", ".svg")):
        return url
    return f"https://upload.wikimedia.org/wikipedia/commons/thumb/{m.group(1)}/{m.group(2)}/{m.group(3)}/{lado}px-{m.group(3)}"


def flickr_id(texto: str) -> str | None:
    m = re.search(r"flickr\.com/photos/[^/]+/(\d+)", texto or "") or re.search(r"staticflickr\.com/\d+/(\d+)_", texto or "")
    return m.group(1) if m else None


# --- Fuentes: cada una devuelve candidatos {fuente, url, ancho, alto, autor, autor_url, pagina, licencia, licencia_url, requiere_credito}


def openverse(q: str, _clave: str | None, cuantas: int) -> list[dict]:
    params = {
        "q": q,
        "license_type": "commercial,modification",
        "aspect_ratio": "wide",
        "size": "large",
        "page_size": str(min(max(cuantas * 6, 10), 20)),
        "mature": "false",
    }
    data = pedir_json("https://api.openverse.org/v1/images/?" + urllib.parse.urlencode(params))
    out = []
    for r in data.get("results", []):
        lic = (r.get("license") or "").lower()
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
            "licencia": nombre,
            "licencia_url": r.get("license_url"),
            "requiere_credito": lic not in ("cc0", "pdm"),
        })
    return out


def pixabay(q: str, clave: str, cuantas: int) -> list[dict]:
    params = {"key": clave, "q": q, "image_type": "photo", "orientation": "horizontal", "min_width": str(MIN_ANCHO),
              "per_page": str(min(max(cuantas * 5, 3), 50)), "safesearch": "true"}
    data = pedir_json("https://pixabay.com/api/?" + urllib.parse.urlencode(params))
    return [{
        "fuente": "pixabay",
        "url": h.get("largeImageURL"),
        "ancho": 1280 if h.get("imageWidth", 0) >= 1280 else h.get("imageWidth"),
        "alto": None,
        "autor": h.get("user"),
        "autor_url": f"https://pixabay.com/users/{h.get('user')}-{h.get('user_id')}/",
        "pagina": h.get("pageURL"),
        "licencia": "Licencia de Pixabay (sin atribución)",
        "licencia_url": "https://pixabay.com/service/license-summary/",
        "requiere_credito": False,
    } for h in data.get("hits", [])]


def pexels(q: str, clave: str, cuantas: int) -> list[dict]:
    params = {"query": q, "orientation": "landscape", "per_page": str(min(max(cuantas * 5, 5), 80))}
    data = pedir_json("https://api.pexels.com/v1/search?" + urllib.parse.urlencode(params), {"Authorization": clave})
    return [{
        "fuente": "pexels",
        "url": f"https://images.pexels.com/photos/{p['id']}/pexels-photo-{p['id']}.jpeg?auto=compress&cs=tinysrgb&w=2400",
        "ancho": p.get("width"),
        "alto": p.get("height"),
        "autor": p.get("photographer"),
        "autor_url": p.get("photographer_url"),
        "pagina": p.get("url"),
        "licencia": "Licencia de Pexels (sin atribución)",
        "licencia_url": "https://www.pexels.com/license/",
        "requiere_credito": False,
    } for p in data.get("photos", [])]


def flickr(q: str, clave: str, cuantas: int) -> list[dict]:
    params = {"method": "flickr.photos.search", "api_key": clave, "text": q, "license": ",".join(FLICKR_LICENCIAS),
              "extras": "url_k,url_h,owner_name,license", "content_type": "1", "media": "photos", "sort": "relevance",
              "per_page": str(min(max(cuantas * 6, 10), 100)), "format": "json", "nojsoncallback": "1", "safe_search": "1"}
    data = pedir_json("https://api.flickr.com/services/rest/?" + urllib.parse.urlencode(params))
    out = []
    for p in data.get("photos", {}).get("photo", []):
        tam = "k" if p.get("url_k") else "h" if p.get("url_h") else None
        if not tam:
            continue
        nombre, lic_url, credito = FLICKR_LICENCIAS.get(str(p.get("license")), ("?", None, True))
        out.append({
            "fuente": "flickr",
            "url": p[f"url_{tam}"],
            "ancho": int(p.get(f"width_{tam}") or 0),
            "alto": int(p.get(f"height_{tam}") or 0),
            "autor": p.get("ownername"),
            "autor_url": f"https://www.flickr.com/photos/{p.get('owner')}/",
            "pagina": f"https://www.flickr.com/photos/{p.get('owner')}/{p.get('id')}",
            "licencia": nombre,
            "licencia_url": lic_url,
            "requiere_credito": credito,
        })
    return out


def unsplash(q: str, clave: str, cuantas: int) -> list[dict]:
    params = {"query": q, "orientation": "landscape", "per_page": str(min(max(cuantas * 5, 5), 30)), "content_filter": "high"}
    data = pedir_json("https://api.unsplash.com/search/photos?" + urllib.parse.urlencode(params), {"Authorization": f"Client-ID {clave}"})
    return [{
        "fuente": "unsplash",
        "url": f"{r['urls']['raw']}&w=2400&fm=jpg&q=85",
        "ancho": r.get("width"),
        "alto": r.get("height"),
        "autor": r.get("user", {}).get("name"),
        "autor_url": r.get("user", {}).get("links", {}).get("html"),
        "pagina": r.get("links", {}).get("html"),
        "licencia": "Licencia de Unsplash (sin atribución obligatoria)",
        "licencia_url": "https://unsplash.com/license",
        "requiere_credito": False,
        # Unsplash pide avisar cada descarga a este endpoint (sus reglas de API).
        "_aviso": r.get("links", {}).get("download_location"),
    } for r in data.get("results", [])]


FUENTES = {"openverse": openverse, "unsplash": unsplash, "pixabay": pixabay, "pexels": pexels, "flickr": flickr}


def distancia(a: str, b: str) -> int:
    return bin(int(a, 16) ^ int(b, 16)).count("1")


def descargar(url: str, salida: Path) -> dict:
    """Baja con el filtro de seguridad del proyecto (Node). Devuelve el JSON del ayudante."""
    r = subprocess.run(
        ["node", str(AYUDANTE), url, str(salida), "--min-ancho", str(MIN_ANCHO), "--horizontal"],
        capture_output=True, text=True, encoding="utf-8", errors="replace", cwd=RAIZ, timeout=180,
    )
    try:
        return json.loads(r.stdout.strip().splitlines()[-1])
    except (IndexError, json.JSONDecodeError):
        return {"ok": False, "error": (r.stderr or "sin respuesta").strip()[:200]}


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Fotos libres de Buenos Aires desde varios bancos con API.")
    ap.add_argument("queries", nargs="*", help="Términos de búsqueda (por defecto, los 5 de Buenos Aires)")
    ap.add_argument("-n", "--por-termino", type=int, default=2, help="Fotos por término y por fuente (default 2)")
    ap.add_argument("--salida", default=str(SALIDA), help="Carpeta de salida (default .cache/fotos-ba)")
    ap.add_argument("--env", default=str(RAIZ / ".env"), help="Archivo .env con las claves")
    args = ap.parse_args(argv)
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")

    queries = args.queries or QUERIES
    salida = Path(args.salida)
    if not salida.is_absolute():
        salida = RAIZ / salida
    salida.mkdir(parents=True, exist_ok=True)
    env = leer_env(Path(args.env))

    activas = ["openverse"] + [f for f, var in CLAVES.items() if env.get(var)]
    faltan = [var for f, var in CLAVES.items() if not env.get(var)]
    print(f"Fuentes activas: {', '.join(activas)}")
    if faltan:
        print(f"Para sumar más bancos, agregá en .env: {', '.join(faltan)} (ver .env.example)")

    creditos_path = salida / "credits.json"
    creditos: list[dict] = json.loads(creditos_path.read_text(encoding="utf-8")) if creditos_path.exists() else []
    vistas_url = {clave_url(c["url"]) for c in creditos if c.get("url")}
    vistas_pagina = {c["pagina"] for c in creditos if c.get("pagina")}
    vistas_flickr = {i for c in creditos if (i := flickr_id(c.get("pagina") or ""))}
    huellas = [c["dhash"] for c in creditos if c.get("dhash")]
    hashes = {c["sha256"] for c in creditos if c.get("sha256")}

    nuevas = 0
    for q in queries:
        for fuente in activas:
            try:
                candidatos = FUENTES[fuente](q, env.get(CLAVES.get(fuente, "")), args.por_termino)
            except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, KeyError) as e:
                print(f"  {fuente} · {q}: no respondió ({e})")
                continue
            prefijo = f"{fuente}-{slug(q)}-"
            indice = 1 + sum(1 for c in creditos if c["archivo"].startswith(prefijo))
            bajadas = 0
            for c in candidatos:
                if bajadas >= args.por_termino:
                    break
                if not c.get("url") or (c.get("ancho") and c["ancho"] < MIN_ANCHO) or (c.get("ancho") and c.get("alto") and not 1 < c["ancho"] / c["alto"] <= MAX_PROPORCION):
                    continue
                fid = flickr_id(c.get("pagina") or "") or flickr_id(c["url"])
                if clave_url(c["url"]) in vistas_url or c.get("pagina") in vistas_pagina or (fid and fid in vistas_flickr):
                    continue
                archivo = f"{prefijo}{indice:02d}.jpg"
                time.sleep(1)  # sin apurar a los bancos
                r = descargar(wikimedia_en_alta(c["url"], c.get("ancho")), salida / archivo)
                vistas_url.add(clave_url(c["url"]))
                if not r.get("ok"):
                    print(f"  {fuente} · {q}: salteada ({r.get('error')})")
                    continue
                if r["ancho"] / r["alto"] > MAX_PROPORCION:
                    (salida / archivo).unlink(missing_ok=True)
                    print(f"  {fuente} · {q}: salteada (panorámica {r['ancho']}×{r['alto']})")
                    continue
                if r["sha256"] in hashes or any(distancia(r["dhash"], h) <= MISMA_FOTO for h in huellas):
                    (salida / archivo).unlink(missing_ok=True)
                    print(f"  {fuente} · {q}: salteada (ya la tenemos de otro banco)")
                    continue
                if c.get("_aviso") and fuente == "unsplash":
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
                    "fuente": fuente,
                    **({"origen": c["origen"]} if c.get("origen") else {}),
                    "query": q,
                    "autor": c.get("autor"),
                    "autor_url": c.get("autor_url"),
                    "pagina": c.get("pagina"),
                    "url": c["url"],
                    "licencia": c.get("licencia"),
                    "licencia_url": c.get("licencia_url"),
                    "requiere_credito": c.get("requiere_credito", True),
                    "ancho": r["ancho"],
                    "alto": r["alto"],
                    "sha256": r["sha256"],
                    "dhash": r["dhash"],
                    "descargada": date.today().isoformat(),
                    "revisada": False,
                })
                print(f"  {fuente} · {q}: {archivo} ({r['ancho']}×{r['alto']}, {c.get('licencia')})")
                indice += 1
                bajadas += 1
                nuevas += 1
                creditos_path.write_text(json.dumps(creditos, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    creditos_path.write_text(json.dumps(creditos, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Listo: {nuevas} fotos nuevas en {salida} ({len(creditos)} en total, créditos en credits.json)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
