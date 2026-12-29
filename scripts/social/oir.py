"""Escribe lo que se oye en un video y mide su sonido (dueño, 29/12/2026: «Agrega el control del audio al robot»).

Uso: python scripts/social/oir.py video.mp4 salida.json
No juzga nada: la comparación con el guion la hace control-audio.mjs. Entonación y gusto los decide una persona.
"""
import json
import sys

import av
import numpy as np
from faster_whisper import WhisperModel

# Versión fija del modelo: uno nuevo no entra solo.
MODELO = "Systran/faster-whisper-small"
REVISION = "536b0662742c02347bc0e980a01041f333bce120"
HZ = 16000


def sonido(archivo):
    with av.open(archivo) as c:
        if not c.streams.audio:
            return np.zeros(0, np.float32)
        r = av.AudioResampler(format="s16", layout="mono", rate=HZ)
        partes = [y.to_ndarray().ravel() for f in c.decode(audio=0) for y in r.resample(f)]
    return np.concatenate(partes).astype(np.float32) / 32768 if partes else np.zeros(0, np.float32)


def medir(x):
    """Duración, volumen medio y pico en dB, muestras saturadas y el tramo mudo más largo (sin contar el último segundo y medio)."""
    if not len(x):
        return {"segundos": 0, "volumen": -120, "pico": -120, "saturadas": 0, "mudo": 0}
    db = lambda v: round(float(20 * np.log10(max(float(v), 1e-6))), 1)
    n = HZ // 10
    cuadros = x[: len(x) // n * n].reshape(-1, n)
    bajo = 20 * np.log10(np.sqrt((cuadros ** 2).mean(axis=1)) + 1e-6) < -50
    mudo = racha = 0
    for b in bajo[:-15]:
        racha = racha + 1 if b else 0
        mudo = max(mudo, racha)
    return {"segundos": round(len(x) / HZ, 1), "volumen": db(np.sqrt((x ** 2).mean())), "pico": db(np.abs(x).max()),
            "saturadas": int((np.abs(x) > 0.999).sum()), "mudo": round(mudo / 10, 1)}


def main():
    video, salida = sys.argv[1:3]
    x = sonido(video)
    texto = ""
    if len(x):
        m = WhisperModel(MODELO, revision=REVISION, device="cpu", compute_type="int8")
        texto = " ".join(s.text.strip() for s in m.transcribe(x, language="es", beam_size=5)[0])
    with open(salida, "w", encoding="utf-8") as f:
        json.dump({"oye": texto, **medir(x)}, f, ensure_ascii=False)


if __name__ == "__main__":
    main()
