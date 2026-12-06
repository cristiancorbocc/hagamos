"""Voz en off con marcas de tiempo por palabra (WordBoundary) para los subtítulos activos de Remotion.

Uso: python scripts/social/voz_palabras.py <voz> <ritmo> <salida_sin_extension> <texto>
Deja <salida>.mp3 y <salida>.palabras.json ([{"w": "palabra", "t0": s, "t1": s}, ...]).
edge-tts es gratis y sin cuenta (pip install edge-tts). Lo llama scripts/social/voz.mjs.
"""
from __future__ import annotations

import asyncio
import json
import sys

import edge_tts


async def main(voz: str, ritmo: str, base: str, texto: str) -> None:
    com = edge_tts.Communicate(texto, voz, rate=ritmo, boundary="WordBoundary")
    palabras = []
    with open(f"{base}.mp3", "wb") as mp3:
        async for chunk in com.stream():
            if chunk["type"] == "audio":
                mp3.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                t0 = chunk["offset"] / 1e7  # unidades de 100 ns
                dur = chunk["duration"] / 1e7
                # Si edge-tts devuelve dos palabras en una marca ("casi nadie"), se separan repartiendo el tiempo por
                # letras: los subtítulos nunca muestran palabras pegadas.
                partes = chunk["text"].split()
                total = sum(len(x) for x in partes) or 1
                desde = t0
                for x in partes:
                    hasta = desde + dur * len(x) / total
                    palabras.append({"w": x, "t0": round(desde, 3), "t1": round(hasta, 3)})
                    desde = hasta
    with open(f"{base}.palabras.json", "w", encoding="utf-8") as f:
        json.dump(palabras, f, ensure_ascii=False)


if __name__ == "__main__":
    if len(sys.argv) != 5:
        sys.exit(__doc__)
    asyncio.run(main(*sys.argv[1:]))
