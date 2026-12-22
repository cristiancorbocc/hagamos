import asyncio, json, os, re, sys, edge_tts

# Voseo bien dicho (dueño, 22/12/2026: «Es guardálo, el acento en la a, sin tilde, obvio»): sin tilde, Elena dice
# «guárdalo». La voz recibe la tilde y las palabras (subtítulos y marcas) vuelven sin ella, como se escriben.
VERBOS_A = "guard|cont|mir|prob|anot|dej|agend|compr|busc|sum|reserv|visit|coment|llev|mand|pas|us|escuch|esper"
VERBOS_I = "compart|escrib|segu|viv|ped"
TILDE = {"a": "á", "i": "í"}


def para_la_voz(texto):
    for verbos, v in ((VERBOS_A, "a"), (VERBOS_I, "i")):
        texto = re.sub(rf"\b({verbos}){v}(l[oa]s?)\b", lambda m: m[1] + TILDE[v] + m[2], texto, flags=re.I)
    return texto


def como_se_escribe(palabra):
    for verbos, v in ((VERBOS_A, "a"), (VERBOS_I, "i")):
        palabra = re.sub(rf"\b({verbos}){TILDE[v]}(l[oa]s?)\b", lambda m: m[1] + v + m[2], palabra, flags=re.I)
    return palabra


async def main():
    texto, out = sys.argv[1], sys.argv[2]
    c = edge_tts.Communicate(para_la_voz(texto), "es-AR-ElenaNeural", rate=os.environ.get("RATE", "+4%"), boundary="WordBoundary")
    words = []
    with open(out + ".mp3", "wb") as f:
        async for ch in c.stream():
            if ch["type"] == "audio": f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                words.append({"t": ch["offset"]/1e7, "d": ch["duration"]/1e7, "w": como_se_escribe(ch["text"])})
    json.dump(words, open(out + ".json", "w", encoding="utf-8"), ensure_ascii=False)
    print(len(words), words[-1])


if __name__ == "__main__":
    asyncio.run(main())
