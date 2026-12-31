"""Graba un bloque frase por frase, cada una con su ritmo, tono y pausa, y las une. Uso: python voz_frases.py h1 h2
La interpretación va en frases.json: {bloque: [[texto, ritmo %, tono Hz, pausa después s], ...]}. El guion es la suma de los textos."""
import asyncio, json, os, subprocess, sys, wave
sys.path.insert(0, '../video-comercial')
import voz, edge_tts
FF = voz.ffmpeg()
async def una(k, i, t, r, p):
    b = f'public/doc/_{k}{i}'; W = []
    c = edge_tts.Communicate(voz.para_la_voz(t), 'es-AR-ElenaNeural', rate=f'{r:+d}%', pitch=f'{p:+d}Hz', boundary='WordBoundary')
    with open(b + '.mp3', 'wb') as f:
        async for ch in c.stream():
            if ch['type'] == 'audio': f.write(ch['data'])
            elif ch['type'] == 'WordBoundary': W.append({'t': ch['offset'] / 1e7, 'd': ch['duration'] / 1e7, 'w': voz.como_se_escribe(ch['text'])})
    subprocess.run([FF, '-v', 'error', '-y', '-i', b + '.mp3', '-ac', '1', '-ar', '24000', '-c:a', 'pcm_s16le', b + '.wav'], check=True)
    with wave.open(b + '.wav', 'rb') as f: x = f.readframes(f.getnframes())
    os.remove(b + '.mp3'); os.remove(b + '.wav'); return x, W
async def bloque(k, F):
    R = await asyncio.gather(*[una(k, i, t, r, p) for i, (t, r, p, _) in enumerate(F)])
    sale, W, H = b'', [], 24000
    for (x, w), (*_, pausa) in zip(R, F):
        a = max(0, int((w[0]['t'] - 0.08) * H)); z = int((w[-1]['t'] + w[-1]['d'] + 0.14) * H)
        off = len(sale) / 2 / H - a / H
        W += [{**q, 't': round(q['t'] + off, 4)} for q in w]
        sale += x[a * 2:z * 2] + b'\0\0' * int(max(0, pausa - 0.22) * H)
    o = f'public/doc/w-{k}'
    with wave.open(o + '.wav', 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(H); f.writeframes(sale)
    subprocess.run([FF, '-v', 'error', '-y', '-i', o + '.wav', '-c:a', 'libmp3lame', '-b:a', '96k', o + '.mp3'], check=True); os.remove(o + '.wav')
    print(k, voz.interpretar(o + '.mp3', ' '.join(f[0] for f in F), W), round(W[-1]['t'] + W[-1]['d'], 1))
    json.dump(W, open(o + '.json', 'w'), ensure_ascii=False)
F = json.load(open('frases.json'))
async def main(): await asyncio.gather(*[bloque(k, F[k]) for k in sys.argv[1:]])
asyncio.run(main())
