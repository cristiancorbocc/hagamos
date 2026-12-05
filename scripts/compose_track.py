#!/usr/bin/env python3
"""Compositor local de música para las redes de Che, hagamos (skill social-music-composer).

Genera la música con MusicGen de Meta (facebook/musicgen-small) corriendo en esta máquina con transformers + torch:
sin servicios pagos ni APIs externas. La primera vez baja el modelo (~2,3 GB) a la caché de Hugging Face; después
funciona sin conexión. Después de generar, un master de estudio con pedalboard deja la pista lista para publicar.

LICENCIA: el código de MusicGen es MIT, pero los PESOS del modelo son CC BY-NC 4.0 (no comercial). El dueño aprobó el
05/12/2026 usar las pistas en las cuentas de la marca sabiendo eso. Una pista que pasa la medición queda "disponible";
la que no, "en revisión".

Uso:
  python scripts/compose_track.py --nombre neosoul-reels-88 --plataforma reels --mood neo-soul --duracion 12
  python scripts/compose_track.py --nombre cama-voz-01 --plataforma youtube --mood lofi-focus --duracion 15 --para-voz
  python scripts/compose_track.py --nombre x --plataforma tiktok --prompt "minimal deep house groove, 122 BPM, ..."
  python scripts/compose_track.py --medir banco-musical/reels/neosoul-reels-88.wav

Cadena: prompt en inglés (preset del mood o escrito a mano) → MusicGen (32 kHz) → 44,1 kHz estéreo → pasaaltos,
calidez (estante grave suave y agudos redondeados), compresión leve → -14 LUFS (-22 con --para-voz, con la zona de la
voz despejada) → limitador de pico real ≤ -1,5 dBTP → fundidos de 0,5 s → .wav y .mp3 → medición → catálogo.

Dependencias (locales y gratis): python -m pip install --user -r scripts/requirements-audio.txt
(torch solo para CPU: python -m pip install --user torch --index-url https://download.pytorch.org/whl/cpu)
"""
from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import math
import os
import re
import sys
import time
from pathlib import Path

import numpy as np
from scipy import signal
from scipy.io import wavfile
from scipy.ndimage import minimum_filter1d, uniform_filter1d

SR = 44100
RAIZ = Path(__file__).resolve().parent.parent
BANCO = RAIZ / 'banco-musical'
CATALOGO = BANCO / 'catalogo.json'
MODELOS = {'small': 'facebook/musicgen-small', 'stereo-small': 'facebook/musicgen-stereo-small'}
LICENCIA = ('Generada en local con MusicGen (Meta). Código MIT; pesos del modelo CC BY-NC 4.0 (no comercial). '
            'El dueño aprobó usar estas pistas en las cuentas de la marca el 05/12/2026, conociendo esa licencia')
NOTAS = ['Do', 'Do#', 'Re', 'Mi♭', 'Mi', 'Fa', 'Fa#', 'Sol', 'La♭', 'La', 'Si♭', 'Si']

PLATAFORMAS = {
    'tiktok': {'duracion': 12, 'gancho_inmediato': True, 'uso': 'TikTok: gancho rítmico desde el arranque'},
    'reels': {'duracion': 12, 'gancho_inmediato': True, 'uso': 'Instagram Reels: gancho antes de 1,5 s'},
    'youtube': {'duracion': 15, 'gancho_inmediato': False, 'uso': 'YouTube: Shorts o cama de fondo para video hablado'},
    'facebook': {'duracion': 15, 'gancho_inmediato': False, 'uso': 'Facebook: Reels o video nativo, se entiende sin sonido'},
}

# Prompts base por mood: producción actual, nunca retro. {bpm} se reemplaza por el tempo pedido.
MOODS = {
    'neo-soul': {
        'bpm': 88, 'genero': 'neo-soul / lo-fi urbano',
        'prompt': 'modern neo-soul lo-fi urban instrumental, {bpm} BPM, warm Rhodes electric piano playing jazzy ninth chords, '
                  'punchy dusty boom bap drums with a laid-back swing, deep round sub bass, soft vinyl texture, '
                  'subtle sidechain compression',
    },
    'lofi-focus': {
        'bpm': 82, 'genero': 'lo-fi hip hop',
        'prompt': 'modern lo-fi hip hop beat, {bpm} BPM, warm vinyl Rhodes chords, punchy dusty drums, deep sub bass, '
                  'soft tape saturation, sidechain compression, calm and focused',
    },
    'energetico': {
        'bpm': 122, 'genero': 'deep house minimalista',
        'prompt': 'minimal deep house groove, {bpm} BPM, punchy four-on-the-floor kick, crisp shuffled hi-hats, warm rolling '
                  'bassline, airy chord stabs with sidechain compression, modern club production',
    },
    'urbano': {
        'bpm': 100, 'genero': 'afrobeats suave',
        'prompt': 'smooth afrobeats instrumental, {bpm} BPM, laid-back log drum groove, warm clean guitar licks, shakers and '
                  'congas, deep sub bass, modern Afro-pop production',
    },
    'inspirador': {
        'bpm': 100, 'genero': 'pop instrumental luminoso',
        'prompt': 'uplifting modern pop instrumental, {bpm} BPM, bright acoustic guitar and soft grand piano, warm claps, '
                  'deep bass, feel-good summer vibe',
    },
    'tenso': {
        'bpm': 90, 'genero': 'ambient cinematográfico moderno',
        'prompt': 'modern cinematic ambient, {bpm} BPM, deep pulsing bass, tense evolving pads, subtle ticking percussion, '
                  'distant felt piano, building suspense, wide stereo',
    },
}
CIERRE_CALIDAD = 'studio mix, clean modern production, high fidelity, instrumental, trending social media background music'
CIERRE_VOZ = 'sparse arrangement with space for a voice-over, no lead melody, no vocals'
CIERRE_GANCHO = 'starts immediately with the full beat, strong groove from the first second'
# Estéticas prohibidas (SKILL.md): si el prompt las pide, el script se niega.
PROHIBIDAS = re.compile(r'8[- ]?bit|16[- ]?bit|chiptune|chip ?tune|retro game|video ?game|arcade|\bnes\b|game ?boy|'
                        r'cheap synth|\bmidi\b|square wave|bleep|ringtone', re.I)


# =====================================================================================================================
# Generación con MusicGen
# =====================================================================================================================
def dispositivo():
    import torch

    if torch.cuda.is_available():
        return 'cuda', torch.float16
    if getattr(torch.backends, 'mps', None) and torch.backends.mps.is_available():
        return 'mps', torch.float32
    # En CPU, float32: en CPUs sin AMX bfloat16 es más lento y ensucia el audio de EnCodec.
    torch.set_num_threads(os.cpu_count() or 4)
    return 'cpu', torch.float32


def generar(prompt: str, segundos: float, modelo: str, semilla: int, guidance: float, tomas: int = 1) -> tuple[list[np.ndarray], int]:
    """Devuelve ([audio [canales, muestras] por toma], frecuencia de muestreo del modelo). Las tomas van en lote."""
    os.environ.setdefault('HF_HUB_DISABLE_TELEMETRY', '1')
    os.environ.setdefault('HF_HUB_DISABLE_SYMLINKS_WARNING', '1')
    import torch
    from transformers import AutoProcessor, MusicgenForConditionalGeneration

    disp, dtype = dispositivo()
    nombre = MODELOS[modelo]
    print(f'· modelo {nombre} en {disp} ({str(dtype).replace("torch.", "")})', flush=True)
    t0 = time.time()
    proc = AutoProcessor.from_pretrained(nombre)
    red = MusicgenForConditionalGeneration.from_pretrained(nombre, torch_dtype=dtype).to(disp).eval()
    fps = red.config.audio_encoder.frame_rate
    sr = red.config.audio_encoder.sampling_rate
    print(f'· cargado en {time.time() - t0:.0f} s; generando {tomas} toma(s) de {segundos:g} s…', flush=True)
    torch.manual_seed(semilla)
    entrada = proc(text=[prompt] * tomas, padding=True, return_tensors='pt').to(disp)
    t0 = time.time()
    with torch.inference_mode():
        audio = red.generate(**entrada, do_sample=True, guidance_scale=guidance, max_new_tokens=int(segundos * fps) + 4)
    print(f'· generado en {time.time() - t0:.0f} s', flush=True)
    return [audio[i].float().cpu().numpy() for i in range(tomas)], sr


# =====================================================================================================================
# Master de estudio
# =====================================================================================================================
def lufs(x: np.ndarray) -> float:
    import pyloudnorm as pyln

    return float(pyln.Meter(SR).integrated_loudness(x.T))


def pico_real(x: np.ndarray) -> float:
    """Pico real (dBTP) con sobremuestreo x4, como pide BS.1770."""
    up = signal.resample_poly(x, 4, 1, axis=1)
    return 20 * np.log10(np.max(np.abs(up)) + 1e-12)


def limitador(x: np.ndarray, techo_db: float) -> np.ndarray:
    """Limitador con anticipación de 5 ms: la ganancia baja antes del pico y vuelve suave."""
    techo = 10 ** (techo_db / 20)
    pico = np.max(np.abs(x), axis=0)
    necesaria = np.minimum(1.0, techo / np.maximum(pico, 1e-9))
    ventana = int(0.005 * SR)
    g = uniform_filter1d(minimum_filter1d(necesaria, size=2 * ventana + 1), size=ventana)
    g = uniform_filter1d(minimum_filter1d(g, size=int(0.03 * SR)), size=int(0.03 * SR))
    return x * g


def ranura_voz(x: np.ndarray, cuanto_db: float = -6.0) -> np.ndarray:
    """Despeja 300 Hz-3 kHz (la zona de la voz) restando parte de la banda con fase cero."""
    sos = signal.butter(2, [300, 3000], btype='bandpass', fs=SR, output='sos')
    return x - (1 - 10 ** (cuanto_db / 20)) * signal.sosfiltfilt(sos, x, axis=1)


def fundidos(x: np.ndarray, segundos: float = 0.5) -> np.ndarray:
    n = int(segundos * SR)
    curva = np.sin(np.linspace(0, np.pi / 2, n)) ** 2  # coseno elevado: sin clics ni escalones
    x = x.copy()
    x[:, :n] *= curva
    x[:, -n:] *= curva[::-1]
    return x


# Balance de referencia de una mezcla moderna (medido como en medir()): graves y medios-agudos respecto de los medios.
GRAVES_SOBRE_MEDIOS_DB = 8.5
AGUDOS_SOBRE_MEDIOS_DB = -6.0


def tono_adaptativo(x: np.ndarray) -> tuple[float, float]:
    """Cuánto corregir graves (<300 Hz) y agudos (>3 kHz) para acercar la toma a una mezcla de radio (±5 dB)."""
    f, p = signal.welch(x.mean(axis=0), fs=SR, nperseg=8192)
    banda = lambda lo, hi: 10 * np.log10(np.sum(p[(f >= lo) & (f < hi)]) + 1e-20)  # noqa: E731
    medios = banda(300, 3000)
    graves = float(np.clip(GRAVES_SOBRE_MEDIOS_DB - (banda(20, 300) - medios), -5, 2))
    agudos = float(np.clip(AGUDOS_SOBRE_MEDIOS_DB - (banda(3000, 16000) - medios), -3, 5))
    return round(graves, 1), round(agudos, 1)


def master(x: np.ndarray, sr_modelo: int, para_voz: bool) -> tuple[np.ndarray, float]:
    from pedalboard import Compressor, HighpassFilter, HighShelfFilter, LowpassFilter, LowShelfFilter, Pedalboard, PeakFilter

    g = math.gcd(SR, sr_modelo)
    x = signal.resample_poly(x, SR // g, sr_modelo // g, axis=1)  # 32 kHz → 44,1 kHz
    if x.shape[0] == 1:
        x = np.vstack([x, x])
    x = (x - x.mean(axis=1, keepdims=True)).astype(np.float32)
    graves_db, agudos_db = tono_adaptativo(x)
    cadena = Pedalboard([
        HighpassFilter(cutoff_frequency_hz=38),                           # fuera el sub que el celular no reproduce
        LowShelfFilter(cutoff_frequency_hz=150, gain_db=graves_db, q=0.7),
        PeakFilter(cutoff_frequency_hz=260, gain_db=1.0, q=0.8),          # calidez: cuerpo en los medios graves
        HighShelfFilter(cutoff_frequency_hz=4500, gain_db=agudos_db, q=0.7),  # presencia y aire
        LowpassFilter(cutoff_frequency_hz=15800),                         # siseo de cuantización de EnCodec
        Compressor(threshold_db=-20, ratio=2.0, attack_ms=15, release_ms=180),  # pegamento suave
    ])
    x = cadena(x, SR).astype(np.float64)
    if para_voz:
        x = signal.sosfiltfilt(signal.butter(2, 70, btype='highpass', fs=SR, output='sos'), x, axis=1)
        x = ranura_voz(x)
    objetivo, techo = (-22.0 if para_voz else -14.0), -1.5
    for _ in range(6):
        x = x * 10 ** ((objetivo - lufs(x)) / 20)
        x = limitador(x, techo - 0.3)
        tp = pico_real(x)
        if tp > techo:
            x = x * 10 ** ((techo - 0.05 - tp) / 20)
        if abs(lufs(x) - objetivo) < 0.3 and pico_real(x) <= techo:
            break
    return x, objetivo


# =====================================================================================================================
# Medición
# =====================================================================================================================
BANDAS = [('sub', 20, 60), ('graves', 60, 300), ('medios_voz', 300, 3000), ('agudos', 3000, 8000), ('aire', 8000, 20000)]
# Perfiles de tonalidad de Krumhansl-Kessler.
PERFIL_MAYOR = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88])
PERFIL_MENOR = np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])


def estimar_tonalidad(mono: np.ndarray) -> str:
    f, _, S = signal.stft(mono, fs=SR, nperseg=8192)
    P = np.abs(S) ** 2
    m = (f > 60) & (f < 2000)
    pc = np.round(69 + 12 * np.log2(f[m] / 440)).astype(int) % 12
    croma = np.bincount(pc, weights=P[m].sum(axis=1), minlength=12)
    _, k, modo = max((np.corrcoef(np.roll(perfil, k), croma)[0, 1], k, modo)
                     for k in range(12) for perfil, modo in ((PERFIL_MAYOR, 'mayor'), (PERFIL_MENOR, 'menor')))
    return f'{NOTAS[k]} {modo} (estimada)'


def estimar_bpm(mono: np.ndarray) -> float:
    """Tempo por autocorrelación de la envolvente de ataques (70-160 BPM)."""
    hop = 512
    _, _, S = signal.stft(mono, fs=SR, nperseg=2048, noverlap=2048 - hop)
    env = np.maximum(0, np.diff(np.log1p(np.abs(S)), axis=1)).sum(axis=0)
    env = env - env.mean()
    ac = np.correlate(env, env, 'full')[len(env) - 1:]
    fps = SR / hop
    lags = np.arange(int(fps * 60 / 160), int(fps * 60 / 70))
    return round(60 * fps / lags[np.argmax(ac[lags])], 1)


def medir(x: np.ndarray) -> dict:
    mono = x.mean(axis=0)
    f, p = signal.welch(mono, fs=SR, nperseg=8192)
    tot = np.sum(p[(f >= 20) & (f <= 20000)]) + 1e-20
    bandas = {k: round(100 * float(np.sum(p[(f >= lo) & (f < hi)]) / tot), 1) for k, lo, hi in BANDAS}
    rms = lambda s: 20 * np.log10(np.sqrt(np.mean(s ** 2)) + 1e-12)  # noqa: E731
    pico = 20 * np.log10(np.max(np.abs(x)) + 1e-12)
    cuerpo = x[:, int(0.5 * SR):]  # sin el fundido de entrada
    return {
        'lufs_integrado': round(lufs(x), 1),
        'pico_real_dbtp': round(pico_real(x), 2),
        'factor_cresta_db': round(pico - rms(x), 1),
        'gancho_db': round(rms(cuerpo[:, : int(1.5 * SR)]) - rms(cuerpo), 1),
        'bandas_pct': bandas,
        'muestras_recortadas': int(np.sum(np.abs(x) >= 0.999)),
        'bpm_estimado': estimar_bpm(mono),
        'tonalidad_estimada': estimar_tonalidad(mono),
        'segundos': round(x.shape[1] / SR, 2),
    }


def leer_wav(ruta: Path) -> np.ndarray:
    sr, d = wavfile.read(ruta)
    if sr != SR:
        raise SystemExit(f'{ruta}: {sr} Hz; el medidor espera {SR} Hz')
    d = d.astype(np.float64) / (32768.0 if d.dtype == np.int16 else 1.0)
    return d.T if d.ndim == 2 else np.stack([d, d])


def evaluar(m: dict, plataforma: str, para_voz: bool) -> list[str]:
    """Problemas técnicos que impiden dar la pista por buena (el oído del dueño decide el resto)."""
    objetivo = -22.0 if para_voz else -14.0
    malos = []
    if abs(m['lufs_integrado'] - objetivo) > 1.0:
        malos.append(f"loudness {m['lufs_integrado']} LUFS (objetivo {objetivo})")
    if m['pico_real_dbtp'] > -1.0:
        malos.append(f"pico real {m['pico_real_dbtp']} dBTP (máximo -1)")
    if m['muestras_recortadas']:
        malos.append(f"{m['muestras_recortadas']} muestras recortadas")
    if PLATAFORMAS[plataforma]['gancho_inmediato'] and m['gancho_db'] < -4:
        malos.append(f"gancho flojo: el arranque está {m['gancho_db']} dB debajo del promedio")
    b = m['bandas_pct']
    if para_voz and b['medios_voz'] > 30:
        malos.append(f"la zona de la voz tiene {b['medios_voz']} % de la energía (máximo 30 %)")
    if b['sub'] + b['graves'] > 88:
        malos.append('demasiados graves: va a sonar embarrado en el celular')
    if b['agudos'] + b['aire'] < 1.0:
        malos.append('le falta brillo: en el parlante del celular se va a escuchar apagada')
    return malos


# =====================================================================================================================
# Exportar y catalogar
# =====================================================================================================================
def guardar_wav(ruta: Path, x: np.ndarray, rng) -> np.ndarray:
    dither = (rng.uniform(-0.5, 0.5, x.shape) + rng.uniform(-0.5, 0.5, x.shape)) / 32768  # TPDF
    pcm = np.clip(np.round((x + dither) * 32767), -32768, 32767).astype(np.int16)
    wavfile.write(ruta, SR, pcm.T)
    return pcm


def guardar_mp3(ruta: Path, pcm: np.ndarray, kbps: int = 256) -> None:
    import lameenc

    enc = lameenc.Encoder()
    enc.set_bit_rate(kbps)
    enc.set_in_sample_rate(SR)
    enc.set_channels(2)
    enc.set_quality(2)
    ruta.write_bytes(enc.encode(pcm.T.copy(order='C').tobytes()) + enc.flush())


def slug(s: str) -> str:
    import unicodedata

    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')


def actualizar_catalogo(entrada: dict) -> None:
    datos = json.loads(CATALOGO.read_text('utf-8')) if CATALOGO.exists() else {'pistas': []}
    datos['pistas'] = [p for p in datos['pistas'] if p['id'] != entrada['id']] + [entrada]
    datos['pistas'].sort(key=lambda p: (p['plataforma'], p['id']))
    with open(CATALOGO, 'w', encoding='utf-8', newline='\n') as fh:
        fh.write(json.dumps(datos, ensure_ascii=False, indent=2) + '\n')


def armar_prompt(base: str, plataforma: str, para_voz: bool) -> str:
    partes = [base]
    if para_voz:
        partes.append(CIERRE_VOZ)
    elif PLATAFORMAS[plataforma]['gancho_inmediato']:
        partes.append(CIERRE_GANCHO)
    partes.append(CIERRE_CALIDAD)
    return ', '.join(partes)


def main(argv=None) -> int:
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
        sys.stderr.reconfigure(encoding='utf-8')
    ap = argparse.ArgumentParser(description='Genera una pista para redes con MusicGen en local y la masteriza.')
    ap.add_argument('--nombre')
    ap.add_argument('--plataforma', choices=list(PLATAFORMAS))
    ap.add_argument('--mood', choices=list(MOODS), help='preset de prompt; con --prompt solo aporta BPM y género')
    ap.add_argument('--prompt', help='descripción musical en inglés escrita a mano (reemplaza la del mood)')
    ap.add_argument('--bpm', type=float, help='tempo que se pide en el prompt (MusicGen lo sigue de forma aproximada)')
    ap.add_argument('--duracion', type=float, help='segundos (5 a 30; musicgen-small se entrenó con clips de 30 s)')
    ap.add_argument('--para-voz', action='store_true', help='arreglo despojado, zona 300 Hz-3 kHz despejada, -22 LUFS')
    ap.add_argument('--modelo', choices=list(MODELOS), default='small')
    ap.add_argument('--guidance', type=float, default=3.0, help='cuánto se pega al prompt (3 es el valor de Meta)')
    ap.add_argument('--semilla', type=int, help='por defecto sale del nombre: el mismo comando repite la toma')
    ap.add_argument('--tomas', type=int, default=3, help='tomas que se generan; queda la mejor medida (1 a 4)')
    ap.add_argument('--uso', help='para qué tipo de video sirve (va al catálogo)')
    ap.add_argument('--medir', type=Path, help='solo mide un .wav y sale')
    ap.add_argument('--no-catalogo', action='store_true')
    a = ap.parse_args(argv)

    if a.medir:
        print(json.dumps(medir(leer_wav(a.medir)), ensure_ascii=False, indent=2))
        return 0
    if not (a.nombre and a.plataforma and (a.mood or a.prompt)):
        ap.error('faltan --nombre, --plataforma y --mood o --prompt (o usá --medir)')

    ident = slug(a.nombre)
    bpm = a.bpm or (MOODS[a.mood]['bpm'] if a.mood else None)
    if a.prompt:
        base = a.prompt + (f', {bpm:g} BPM' if bpm and 'bpm' not in a.prompt.lower() else '')
    else:
        base = MOODS[a.mood]['prompt'].format(bpm=f'{bpm:g}')
    prompt = armar_prompt(base, a.plataforma, a.para_voz)
    prohibida = PROHIBIDAS.search(prompt)
    if prohibida:
        ap.error(f'el prompt pide una estética prohibida ("{prohibida.group(0)}"): nada retro, 8-bit ni chiptune')
    duracion = a.duracion or PLATAFORMAS[a.plataforma]['duracion']
    if not 5 <= duracion <= 30:
        ap.error('--duracion entre 5 y 30 segundos')
    semilla = a.semilla if a.semilla is not None else int(hashlib.sha256(ident.encode()).hexdigest()[:8], 16)
    print(f'prompt: {prompt}')

    crudos, sr_modelo = generar(prompt, duracion + 0.3, a.modelo, semilla, a.guidance, max(1, min(4, a.tomas)))
    mejor = None
    for i, crudo in enumerate(crudos):
        x, objetivo = master(crudo, sr_modelo, a.para_voz)
        x = fundidos(x[:, : int(duracion * SR)])
        mi = medir(x)
        malos = evaluar(mi, a.plataforma, a.para_voz)
        b = mi['bandas_pct']
        # Menos problemas primero; a igualdad, la de mejor balance (graves no excesivos, algo de brillo).
        puntaje = (len(malos), abs(b['sub'] + b['graves'] - 75) - 3 * min(b['agudos'] + b['aire'], 6))
        print(f'· toma {i + 1}: {mi["lufs_integrado"]} LUFS, graves {b["sub"] + b["graves"]:.0f} %, '
              f'brillo {b["agudos"] + b["aire"]:.1f} %' + (f' ({"; ".join(malos)})' if malos else ''), flush=True)
        if mejor is None or puntaje < mejor[0]:
            mejor = (puntaje, i, x)
    _, toma, x = mejor
    print(f'· queda la toma {toma + 1}', flush=True)

    carpeta = BANCO / a.plataforma
    carpeta.mkdir(parents=True, exist_ok=True)
    wav, mp3 = carpeta / f'{ident}.wav', carpeta / f'{ident}.mp3'
    pcm = guardar_wav(wav, x, np.random.default_rng(semilla))
    guardar_mp3(mp3, pcm)

    m = medir(leer_wav(wav))
    problemas = evaluar(m, a.plataforma, a.para_voz)
    print(json.dumps(m, ensure_ascii=False, indent=2))
    print(('✗ no pasa: ' + '; '.join(problemas)) if problemas else '✓ medición técnica ok (falta el oído del dueño)')

    if not a.no_catalogo:
        comando = f'python scripts/compose_track.py --nombre {ident} --plataforma {a.plataforma}'
        comando += f' --prompt "{a.prompt}"' if a.prompt else f' --mood {a.mood}'
        comando += f' --duracion {duracion:g}' + (' --para-voz' if a.para_voz else '') + f' --modelo {a.modelo}'
        comando += f' --tomas {a.tomas}' + (f' --semilla {semilla}' if a.semilla is not None else '')
        actualizar_catalogo({
            'id': ident,
            'ruta': mp3.relative_to(RAIZ).as_posix(),
            'ruta_wav': wav.relative_to(RAIZ).as_posix(),
            'plataforma': a.plataforma,
            'bpm': bpm,
            'tonalidad': m['tonalidad_estimada'],
            'duracion_s': m['segundos'],
            'mood': a.mood or 'a medida',
            'genero': MOODS[a.mood]['genero'] if a.mood else 'a medida',
            'para_voz': a.para_voz,
            'uso': a.uso or PLATAFORMAS[a.plataforma]['uso'],
            'estado': 'disponible' if not problemas else 'en revisión',
            'motor': f'MusicGen {MODELOS[a.modelo]} (local)',
            'prompt': prompt,
            'toma': toma + 1,
            'licencia': LICENCIA,
            'creada': dt.date.today().isoformat(),
            'objetivo_lufs': objetivo,
            'medicion': m,
            'comando': comando,
        })
    return 1 if problemas else 0


if __name__ == '__main__':
    sys.exit(main())
