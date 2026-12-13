import asyncio, json, os, sys, edge_tts
TEXT = sys.argv[1]; OUT = sys.argv[2]
async def main():
    c = edge_tts.Communicate(TEXT, "es-AR-ElenaNeural", rate=os.environ.get("RATE", "+4%"), boundary="WordBoundary")
    words = []
    with open(OUT + ".mp3", "wb") as f:
        async for ch in c.stream():
            if ch["type"] == "audio": f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                words.append({"t": ch["offset"]/1e7, "d": ch["duration"]/1e7, "w": ch["text"]})
    json.dump(words, open(OUT + ".json", "w", encoding="utf-8"), ensure_ascii=False)
    print(len(words), words[-1])
asyncio.run(main())
