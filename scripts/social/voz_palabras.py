"""Voz en off con marcas de tiempo por palabra (WordBoundary) para los subtítulos activos de Remotion.

Uso: python scripts/social/voz_palabras.py <voz> <ritmo> <salida_sin_extension> <texto> [tono] [volumen]
tono y volumen (opcionales, p. ej. +4Hz y +8%): la prosodia de esa frase (voz.mjs arma el SSML del guion y lo
sintetiza frase por frase porque el servicio gratis de edge-tts no acepta SSML propio).
Deja <salida>.mp3 y <salida>.palabras.json ([{"w": "palabra", "t0": s, "t1": s}, ...]).
edge-tts es gratis y sin cuenta (pip install edge-tts). Lo llama scripts/social/voz.mjs.
"""
from __future__ import annotations

import asyncio
import json
import sys

import edge_tts


async def main(voz: str, ritmo: str, base: str, texto: str, tono: str = "+0Hz", volumen: str = "+0%") -> None:
    com = edge_tts.Communicate(texto, voz, rate=ritmo, pitch=tono, volume=volumen, boundary="WordBoundary")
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
    if len(sys.argv) not in (5, 6, 7):
        sys.exit(__doc__)
    asyncio.run(main(*sys.argv[1:]))
