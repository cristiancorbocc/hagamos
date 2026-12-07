"""Voz en off con Chatterbox (dueño, 07/12/2026: "me gusta mucho más Chatterbox: más porteño, fluido, con expresiones").

Chatterbox (Resemble AI, licencia MIT, gratis y local) es lento en CPU (~25 veces lo que dura el audio), así que no
corre dentro del turno: lo usa el robot de voces (.github/workflows/voces.yml) apenas se escribe la cola, y el turno
toma la voz ya lista desde la caché. Si no está, el video sale con la voz de edge-tts (ningún turno sin voz).

Uso: python scripts/social/voz_chatterbox.py <pedido.json> <carpeta>
  pedido.json: [{"id": "<huella>", "texto": "...", "exaggeration": 0.6, "ref": null | "<wav de referencia>"}]
  Deja <carpeta>/<id>.wav (24 kHz mono) y <carpeta>/<id>.json {"dur", "t0", "t1"} (dónde empieza y termina la voz).
  Lo que ya existe no se rehace. Sale con código 0 aunque falle un segmento (ese queda sin archivo).
"""
import json
import os
import sys
import time

import torch
import torchaudio

# Los pesos vienen guardados para GPU: en CPU hay que mapearlos (sin esto, torch.load falla en el robot).
_cargar = torch.load
torch.load = lambda *a, **k: _cargar(*a, **{**k, "map_location": torch.device("cpu")})

from chatterbox.mtl_tts import ChatterboxMultilingualTTS  # noqa: E402

UMBRAL = 0.02  # amplitud que cuenta como voz (para t0 y t1)


def bordes(wav, sr):
    """Primer y último instante con voz (s), en ventanas de 10 ms."""
    x = wav.abs().squeeze(0)
    paso = max(1, int(sr * 0.01))
    n = x.shape[0] // paso
    if n == 0:
        return 0.0, 0.0
    env = x[: n * paso].reshape(n, paso).max(dim=1).values
    voz = (env > UMBRAL).nonzero().flatten()
    if voz.numel() == 0:
        return 0.0, 0.0
    return voz[0].item() * paso / sr, (voz[-1].item() + 1) * paso / sr


def main():
    pedido = json.load(open(sys.argv[1], encoding="utf-8"))
    out = sys.argv[2]
    os.makedirs(out, exist_ok=True)
    faltan = [p for p in pedido if not os.path.exists(os.path.join(out, f"{p['id']}.json"))]
    if not faltan:
        print("voz_chatterbox: nada que generar")
        return
    torch.set_num_threads(os.cpu_count() or 4)
    t = time.time()
    modelo = ChatterboxMultilingualTTS.from_pretrained(device=torch.device("cpu"))
    print(f"voz_chatterbox: modelo cargado en {time.time() - t:.0f} s; {len(faltan)} segmentos", flush=True)
    for p in faltan:
        t = time.time()
        try:
            extra = {"audio_prompt_path": p["ref"]} if p.get("ref") else {}
            ex = float(p.get("exaggeration", 0.6))
            wav = modelo.generate(p["texto"], language_id="es", exaggeration=ex, cfg_weight=0.4 if ex > 0.7 else 0.5, **extra)
            dur = wav.shape[-1] / modelo.sr
            t0, t1 = bordes(wav, modelo.sr)
            torchaudio.save(os.path.join(out, f"{p['id']}.wav"), wav, modelo.sr)
            with open(os.path.join(out, f"{p['id']}.json"), "w", encoding="utf-8") as f:
                json.dump({"dur": round(dur, 3), "t0": round(t0, 3), "t1": round(t1, 3), "texto": p["texto"]}, f, ensure_ascii=False)
            print(f"voz_chatterbox: {p['id']} {dur:.1f} s de audio en {time.time() - t:.0f} s", flush=True)
        except Exception as e:  # un segmento roto no frena al resto: ese video sale con edge-tts
            print(f"voz_chatterbox: {p['id']} falló: {e}", flush=True)


if __name__ == "__main__":
    main()
