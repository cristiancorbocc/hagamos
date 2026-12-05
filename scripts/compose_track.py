#!/usr/bin/env python3
"""Compositor local de música para las redes de Che, hagamos (skill social-music-composer).

Todo sale de síntesis propia con numpy/scipy: no hay muestras de terceros ni IA generativa, así que cada pista es
100 % nuestra y no pide crédito. Las reglas musicales salen de docs/investigacion-tendencias-musicales.md.

Uso:
  python scripts/compose_track.py --nombre gancho-tiktok-01 --plataforma tiktok --mood energetico
  python scripts/compose_track.py --nombre cama-youtube-01 --plataforma youtube --mood lofi-focus --duracion 90 --para-voz
  python scripts/compose_track.py --medir banco-musical/tiktok/gancho-tiktok-01.wav

Qué hace:
  1. Arma la pista en capas (percusión, bajo, acordes, melodía y textura) con un tempo, una escala y una progresión
     que dependen del mood; la duración se redondea a compases enteros para que el video corte en el tiempo 1 y la
     pista loopee sin costura (la cola de la reverb vuelve al principio).
  2. Master: saturación cálida, ranura 300 Hz-3 kHz si es --para-voz, loudness a -14 LUFS (-22 con --para-voz),
     limitador con pico real ≤ -1,5 dBTP.
  3. Exporta .wav (44,1 kHz, 16 bits) y .mp3 (192 kbps), mide la pista y la anota en banco-musical/catalogo.json.

Dependencias (locales y gratis): numpy, scipy, pyloudnorm (medición BS.1770) y lameenc (mp3).
  python -m pip install --user -r scripts/requirements-audio.txt
"""
from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import re
import sys
from pathlib import Path

import numpy as np
from scipy import signal
from scipy.io import wavfile
from scipy.ndimage import minimum_filter1d, uniform_filter1d

SR = 44100
RAIZ = Path(__file__).resolve().parent.parent
BANCO = RAIZ / 'banco-musical'
CATALOGO = BANCO / 'catalogo.json'
NOTAS = ['Do', 'Do#', 'Re', 'Mi♭', 'Mi', 'Fa', 'Fa#', 'Sol', 'La♭', 'La', 'Si♭', 'Si']
ESCALAS = {
    'mayor': [0, 2, 4, 5, 7, 9, 11],
    'menor': [0, 2, 3, 5, 7, 8, 10],
    'menor armónica': [0, 2, 3, 5, 7, 8, 11],
    'dórico': [0, 2, 3, 5, 7, 9, 10],
}

# --- Plataformas: cuánto dura la pista y cuán rápido entra el gancho (Fase 1, tabla 3) ---
PLATAFORMAS = {
    'tiktok': {'duracion': 16, 'gancho_inmediato': True, 'uso': 'TikTok: gancho rítmico desde el primer golpe, loop de 15-30 s'},
    'reels': {'duracion': 24, 'gancho_inmediato': True, 'uso': 'Instagram Reels: gancho antes de 1,5 s, loop de 15-30 s'},
    'youtube': {'duracion': 60, 'gancho_inmediato': False, 'uso': 'YouTube: Shorts o cama de fondo para video largo'},
    'facebook': {'duracion': 24, 'gancho_inmediato': False, 'uso': 'Facebook: Reels o video nativo, se entiende sin sonido'},
}

# --- Moods: tempo, escala, progresión (grados de la escala), patrones de 16 pasos por compás e instrumentos ---
# Patrones: 'X' acento, 'x' normal, 'o' suave, '.' silencio.
MOODS = {
    'energetico': {
        'bpm': 124, 'raiz': 9, 'escala': 'menor', 'prog': [0, 5, 2, 6], 'septimas': False, 'swing': 0.0,
        'kick': 'X...x...X...x...', 'snare': '....X.......X...', 'snare_tipo': 'clap',
        'hat': 'o.o.o.o.o.o.o.o.', 'hat_abierto': '..x...x...x...x.', 'shaker': '',
        'bajo': '..x...x...x...x.', 'bajo_tipo': 'saw', 'acordes': 'pad', 'acordes_ritmo': 'X...............',
        'pump': 0.55, 'melodia': 'pluck', 'mel_ritmo': 'x..x..x.x..x..x.x.....x.x..x..x.', 'textura': 'riser',
        'curva': 'plana', 'genero': 'house / pop electrónico',
    },
    'lofi-focus': {
        'bpm': 84, 'raiz': 5, 'escala': 'mayor', 'prog': [0, 5, 1, 4], 'septimas': True, 'swing': 0.18,
        'kick': 'X......x.x......', 'snare': '....x.......x...', 'snare_tipo': 'snare_suave',
        'hat': 'o.o.o.o.o.o.o.o.', 'hat_abierto': '', 'shaker': '',
        'bajo': 'x......x..x.....', 'bajo_tipo': 'sub', 'acordes': 'ep', 'acordes_ritmo': 'x.....x.........',
        'pump': 0.0, 'melodia': 'ep', 'mel_ritmo': '....x.x...x.......x.....x.x.....', 'textura': 'vinilo',
        'curva': 'plana', 'genero': 'lo-fi hip hop',
    },
    'tenso': {
        'bpm': 96, 'raiz': 2, 'escala': 'menor armónica', 'prog': [0, 5, 0, 4], 'septimas': False, 'swing': 0.0,
        'kick': 'X.....x.x.......', 'snare': '........X.......', 'snare_tipo': 'snare',
        'hat': 'x.o.x.o.x.o.x.o.', 'hat_abierto': '', 'shaker': '',
        'bajo': 'x.x.x.x.x.x.x.x.', 'bajo_tipo': 'saw_oscuro', 'acordes': 'pad_oscuro', 'acordes_ritmo': 'X...............',
        'pump': 0.0, 'melodia': 'campana', 'mel_ritmo': 'x.......x.....x.........x.......', 'textura': 'riser',
        'curva': 'crece', 'genero': 'cinemático / suspenso',
    },
    'inspirador': {
        'bpm': 100, 'raiz': 7, 'escala': 'mayor', 'prog': [0, 4, 5, 3], 'septimas': False, 'swing': 0.0,
        'kick': 'X.....x.x.......', 'snare': '....X.......X...', 'snare_tipo': 'clap',
        'hat': '', 'hat_abierto': '', 'shaker': 'oxoxoxoxoxoxoxox',
        'bajo': 'x.....x.x...x...', 'bajo_tipo': 'saw', 'acordes': 'arpegio', 'acordes_ritmo': 'x.x.x.x.x.x.x.x.',
        'pump': 0.0, 'melodia': 'pluck', 'mel_ritmo': 'x...x.x.x.......x...x.x.x...x...', 'textura': '',
        'curva': 'plana', 'genero': 'pop acústico-electrónico',
    },
    'urbano': {
        'bpm': 96, 'raiz': 1, 'escala': 'menor', 'prog': [0, 6, 5, 6], 'septimas': False, 'swing': 0.0,
        'kick': 'X...x...X...x...', 'snare': '...x..x....x..x.', 'snare_tipo': 'snare',
        'hat': 'x.x.x.x.x.x.x.x.', 'hat_abierto': '', 'shaker': '',
        'bajo': 'x.....x...x.....', 'bajo_tipo': '808', 'acordes': 'pluck_acorde', 'acordes_ritmo': 'x..x..x...x..x..',
        'pump': 0.0, 'melodia': 'lead', 'mel_ritmo': 'x.x...x.x.x.....x.x...x.x...x...', 'textura': '',
        'curva': 'plana', 'genero': 'urbano latino (dembow)',
    },
}

# Volumen de cada capa antes del master (lineal).
# Balance de la mezcla: loudness de cada capa (LU) respecto del bombo, medido con BS.1770 sobre la capa sola.
# Así el equilibrio no depende de cuántas notas tiene cada patrón: se mezcla "de oído", con números.
BALANCE = {'kick': 0.0, 'bajo': -2.0, 'snare': -3.0, 'acordes': -4.0, 'melodia': -4.0, 'hat': -11.0, 'shaker': -12.0, 'textura': -12.0}
BALANCE_MOOD = {
    'lofi-focus': {'kick': -1.0, 'snare': -6.0, 'acordes': -1.0, 'melodia': -3.0, 'hat': -12.0, 'textura': -20.0},
    'urbano': {'bajo': 0.0, 'snare': -2.0, 'hat': -12.0},
    'tenso': {'acordes': -2.0, 'hat': -9.0, 'textura': -9.0},
    'inspirador': {'acordes': -3.0, 'shaker': -11.0},
}
# Debajo de una voz: bombo y bajo más atrás (no embarran) y los platillos se mantienen para que se sienta el pulso.
BALANCE_VOZ = {'kick': -5.0, 'bajo': -7.0, 'snare': -8.0, 'acordes': -1.0, 'hat': -8.0, 'textura': -17.0}
NIVELES = BALANCE  # capas que existen
ENVIO_REVERB = {'snare': 0.12, 'acordes': 0.25, 'melodia': 0.30, 'textura': 0.2, 'hat': 0.05, 'shaker': 0.08}


# =====================================================================================================================
# Utilidades de síntesis
# =====================================================================================================================
def hz(midi: float) -> float:
    return 440.0 * 2 ** ((midi - 69) / 12)


def t_de(n: int) -> np.ndarray:
    return np.arange(n) / SR


def adsr(n: int, a: float, d: float, s: float, r: float, dur_nota: float) -> np.ndarray:
    """Envolvente ADSR de n muestras; la nota se suelta en dur_nota segundos y después cae en r segundos."""
    t = t_de(n)
    env = np.empty(n)
    a = max(a, 0.002)
    att = t < a
    env[att] = t[att] / a
    dec = ~att
    env[dec] = s + (1 - s) * np.exp(-(t[dec] - a) / max(d, 1e-3))
    suelta = t >= dur_nota
    if np.any(suelta):
        nivel = env[np.argmax(suelta)] if np.any(suelta) else s
        env[suelta] = nivel * np.exp(-(t[suelta] - dur_nota) / max(r / 4, 1e-3))
    # Cierre de 3 ms al final: nunca un clic.
    cierre = min(n, int(0.003 * SR))
    env[-cierre:] *= np.linspace(1, 0, cierre)
    return env


def polyblep(t: np.ndarray, dt_: float) -> np.ndarray:
    out = np.zeros_like(t)
    m = t < dt_
    x = t[m] / dt_
    out[m] = x + x - x * x - 1
    m = t > 1 - dt_
    x = (t[m] - 1) / dt_
    out[m] = x * x + x + x + 1
    return out


def sierra(f: float, n: int, fase: float = 0.0) -> np.ndarray:
    """Diente de sierra con PolyBLEP (sin aliasing audible)."""
    dt_ = f / SR
    t = (fase + dt_ * np.arange(n)) % 1.0
    return 2 * t - 1 - polyblep(t, dt_)


def cuadrada(f: float, n: int) -> np.ndarray:
    return 0.5 * (sierra(f, n) - sierra(f, n, 0.5))


def filtro(x: np.ndarray, tipo: str, fc, orden: int = 2) -> np.ndarray:
    fc = np.clip(np.atleast_1d(fc), 20, SR / 2 * 0.95)
    sos = signal.butter(orden, fc if len(fc) > 1 else fc[0], btype=tipo, fs=SR, output='sos')
    return signal.sosfilt(sos, x)


def saturar(x: np.ndarray, drive: float) -> np.ndarray:
    """Saturación cálida (tanh), compensada para no cambiar el nivel de las señales chicas."""
    return np.tanh(drive * x) / np.tanh(drive)


# =====================================================================================================================
# Instrumentos (devuelven mono)
# =====================================================================================================================
class Instrumentos:
    def __init__(self, rng: np.random.Generator):
        self.rng = rng
        self.cache: dict = {}

    def ruido(self, n: int) -> np.ndarray:
        return self.rng.uniform(-1, 1, n)

    # --- percusión ---
    def kick(self, tipo: str) -> np.ndarray:
        if ('kick', tipo) in self.cache:
            return self.cache[('kick', tipo)]
        largo = {'808': 0.55, 'suave': 0.35}.get(tipo, 0.42)
        n = int(largo * SR)
        t = t_de(n)
        f0, f1 = (150, 46) if tipo != 'suave' else (120, 50)
        f = f1 + (f0 - f1) * np.exp(-t / 0.035)
        cuerpo = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (largo / 3.2))
        click = filtro(self.ruido(n), 'highpass', 3000) * np.exp(-t / 0.003) * (0.25 if tipo != 'suave' else 0.08)
        out = saturar(cuerpo + click, 1.6)
        out *= adsr(n, 0.001, 9, 1, 0.01, largo)
        self.cache[('kick', tipo)] = out
        return out

    def snare(self, tipo: str) -> np.ndarray:
        if ('snare', tipo) in self.cache:
            return self.cache[('snare', tipo)]
        n = int(0.32 * SR)
        t = t_de(n)
        if tipo == 'clap':
            out = np.zeros(n)
            for i, off in enumerate((0, 0.011, 0.022)):
                k = int(off * SR)
                burst = filtro(self.ruido(n - k), 'bandpass', [900, 6000]) * np.exp(-t[: n - k] / (0.012 if i < 2 else 0.11))
                out[k:] += burst
        else:
            suave = tipo == 'snare_suave'
            tono = np.sin(2 * np.pi * 185 * t) * np.exp(-t / 0.06)
            fc = [900, 5500] if suave else [1200, 9000]
            cuerpo = filtro(self.ruido(n), 'bandpass', fc) * np.exp(-t / (0.09 if suave else 0.13))
            out = 0.6 * tono + cuerpo
            if suave:
                out = filtro(out, 'lowpass', 4500)
        out = out / np.max(np.abs(out)) * adsr(n, 0.001, 9, 1, 0.01, 0.32)
        self.cache[('snare', tipo)] = out
        return out

    def hat(self, abierto: bool) -> np.ndarray:
        clave = ('hat', abierto)
        if clave in self.cache:
            return self.cache[clave]
        largo = 0.3 if abierto else 0.06
        n = int(largo * SR)
        t = t_de(n)
        # Ruido + cuadradas inarmónicas (color metálico) pasados por un pasaaltos.
        metal = sum(cuadrada(f, n) for f in (317, 461, 587, 739)) * 0.25
        out = filtro(0.6 * self.ruido(n) + 0.4 * metal, 'highpass', 5500, 4) * np.exp(-t / (0.09 if abierto else 0.016))
        out = out / np.max(np.abs(out)) * adsr(n, 0.001, 9, 1, 0.01, largo)
        self.cache[clave] = out
        return out

    def shaker(self) -> np.ndarray:
        if 'shaker' in self.cache:
            return self.cache['shaker']
        n = int(0.09 * SR)
        t = t_de(n)
        out = filtro(self.ruido(n), 'bandpass', [4000, 11000]) * (t / 0.012).clip(0, 1) * np.exp(-t / 0.03)
        out = out / np.max(np.abs(out))
        self.cache['shaker'] = out
        return out

    # --- bajo ---
    def bajo(self, f: float, dur: float, tipo: str) -> np.ndarray:
        n = int((dur + 0.12) * SR)
        t = t_de(n)
        if tipo == '808':
            n = int((dur + 0.3) * SR)
            f = f * 2 if f < 55 else f  # el 808 vive entre 55 y 110 Hz: más abajo, el celular no lo reproduce
            t = t_de(n)
            fi = f * (1 + 0.5 * np.exp(-t / 0.025))
            x = np.sin(2 * np.pi * np.cumsum(fi) / SR)
            x = saturar(x, 2.2) * adsr(n, 0.002, 0.6, 0.55, 0.25, dur)
            return x + 0.15 * filtro(x, 'highpass', 200)
        if tipo == 'sub':
            x = np.sin(2 * np.pi * f * t) + 0.18 * np.sin(2 * np.pi * 2 * f * t)
            return saturar(x, 1.3) * adsr(n, 0.008, 0.35, 0.7, 0.1, dur)
        fc = 520 if tipo == 'saw' else 320
        s = sierra(f, n) + 0.6 * np.sin(2 * np.pi * f * t)
        brillante, oscuro = filtro(s, 'lowpass', fc * 2.5), filtro(s, 'lowpass', fc)
        envf = np.exp(-t / 0.09)  # "envolvente de filtro": arranca brillante y se oscurece
        x = envf * brillante + (1 - envf) * oscuro
        return saturar(x, 1.8) * adsr(n, 0.004, 0.25, 0.75, 0.08, dur)

    # --- armonía y melodía ---
    def ep(self, f: float, dur: float, brillo: float = 1.0) -> np.ndarray:
        """Piano eléctrico por FM: ataque con campana que se apaga y cuerpo cálido."""
        n = int((dur + 0.5) * SR)
        t = t_de(n)
        indice = 1.4 * brillo * np.exp(-t / 0.35) + 0.15
        x = np.sin(2 * np.pi * f * t + indice * np.sin(2 * np.pi * f * t))
        x += 0.08 * brillo * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t / 0.08)
        x *= 1 + 0.12 * np.sin(2 * np.pi * 4.5 * t)  # trémolo suave
        return filtro(x, 'lowpass', 3500) * adsr(n, 0.004, 0.9, 0.45, 0.4, dur)

    def pad(self, f: float, dur: float, oscuro: bool, desafine: float) -> np.ndarray:
        n = int((dur + 0.6) * SR)
        x = sum(sierra(f * 2 ** (c / 1200), n, self.rng.random()) for c in (-desafine, 0, desafine)) / 3
        x = filtro(x, 'lowpass', 1700 if oscuro else 2600)
        return x * adsr(n, 0.06 if not oscuro else 0.35, 1.2, 0.8, 0.5, dur)

    def pluck(self, f: float, dur: float) -> np.ndarray:
        """Cuerda pulsada (Karplus-Strong): suena a guitarra o arpa sintética, nunca a pitido."""
        # Se calcula a 4x la frecuencia de muestreo: el retardo entero desafina menos de 5 cents hasta Re6.
        n = int((dur + 0.6) * SR)
        sr4 = 4 * SR
        p = max(2, int(round(sr4 / f - 0.5)))  # el filtro de lazo suma medio paso de retardo
        excitacion = np.zeros(4 * n)
        excitacion[:p] = filtro(self.ruido(p), 'lowpass', min(9000, f * 12))
        a = np.zeros(p + 2)
        a[0], a[p], a[p + 1] = 1.0, -0.4985, -0.4985
        x = signal.resample_poly(signal.lfilter([1.0], a, excitacion), 1, 4)[:n]
        x = x / (np.max(np.abs(x)) + 1e-9)
        return x * adsr(n, 0.002, 2.0, 0.9, 0.25, dur)

    def campana(self, f: float, dur: float) -> np.ndarray:
        n = int((dur + 1.0) * SR)
        t = t_de(n)
        x = np.sin(2 * np.pi * f * t + 2.0 * np.exp(-t / 0.6) * np.sin(2 * np.pi * 3.5 * f * t))
        return x * np.exp(-t / 0.9) * adsr(n, 0.003, 9, 1, 0.5, dur + 0.6)

    def lead(self, f: float, dur: float) -> np.ndarray:
        n = int((dur + 0.15) * SR)
        t = t_de(n)
        vibrato = 1 + 0.004 * np.sin(2 * np.pi * 5.5 * t) * (t > 0.15)
        fase = np.cumsum(f * vibrato) / SR
        x = 0.5 * (2 * (fase % 1) - 1) + 0.5 * np.sign(np.sin(2 * np.pi * fase))
        x = filtro(filtro(x, 'lowpass', 2200), 'highpass', 250)
        return saturar(x, 1.4) * adsr(n, 0.01, 0.3, 0.7, 0.08, dur)

    # --- texturas ---
    def vinilo(self, n: int) -> np.ndarray:
        siseo = filtro(self.ruido(n), 'bandpass', [1500, 7000]) * 0.08
        chasquidos = np.zeros(n)
        idx = self.rng.choice(n, size=max(1, n // 2500), replace=False)
        chasquidos[idx] = self.rng.uniform(0.2, 1.0, len(idx)) * self.rng.choice([-1, 1], len(idx))
        return siseo + filtro(chasquidos, 'bandpass', [800, 6000])

    def riser(self, dur: float) -> np.ndarray:
        n = int(dur * SR)
        t = t_de(n)
        ruido = self.ruido(n)
        grave, agudo = filtro(ruido, 'bandpass', [400, 1500]), filtro(ruido, 'bandpass', [3000, 10000])
        k = t / dur
        return ((1 - k) * grave + k * agudo) * k ** 2


# =====================================================================================================================
# Composición
# =====================================================================================================================
def acorde(raiz_pc: int, escala: list[int], grado: int, septima: bool) -> list[int]:
    """Notas (en semitonos sobre la tónica, sin octava) del acorde por terceras sobre el grado dado."""
    idx = [grado, grado + 2, grado + 4] + ([grado + 6] if septima else [])
    return [raiz_pc + escala[i % 7] + 12 * (i // 7) for i in idx]


def voicing(notas: list[int], previo: list[int] | None, centro: int = 62) -> list[int]:
    """Elige la inversión más cercana al acorde anterior (conducción de voces suave)."""
    candidatos = []
    for inv in range(len(notas)):
        v = sorted(n + (12 if i < inv else 0) for i, n in enumerate(notas))
        for oct_ in range(0, 8):
            w = [n + 12 * oct_ for n in v]
            if 52 <= w[0] and w[-1] <= 79:
                candidatos.append(w)
    ref = previo or [centro - 4, centro, centro + 3]
    return min(candidatos, key=lambda w: abs(np.mean(w) - np.mean(ref)) + 0.3 * abs(w[0] - ref[0]))


def paso_valor(c: str) -> float:
    return {'X': 1.0, 'x': 0.8, 'o': 0.5}.get(c, 0.0)


def componer_melodia(rng, cfg, prog_notas, escala_abs):
    """Motivo de 2 compases sobre notas del acorde en los tiempos fuertes; se repite con variación y resuelve."""
    ritmo = cfg['mel_ritmo']
    motivo = []
    previo = 76
    for paso, c in enumerate(ritmo):
        if c == '.':
            continue
        compas = paso // 16
        ac = prog_notas[compas % len(prog_notas)]
        fuerte = paso % 4 == 0
        if fuerte:
            opciones = [n + 12 * k for n in ac for k in range(-1, 3) if 69 <= n + 12 * k <= 86]
        else:
            opciones = [n for n in escala_abs if 69 <= n <= 86 and abs(n - previo) <= 4 and n != previo]
        if not opciones:
            opciones = [previo]
        pesos = np.array([1 / (1 + abs(o - previo)) for o in opciones])
        nota = int(rng.choice(opciones, p=pesos / pesos.sum()))
        motivo.append((paso, nota))
        previo = nota
    return motivo


def componer(nombre: str, plataforma: str, mood: str, bpm: float, duracion: float, para_voz: bool, semilla: int):
    cfg = MOODS[mood]
    plat = PLATAFORMAS[plataforma]
    rng = np.random.default_rng(semilla)
    ins = Instrumentos(rng)

    paso_s = 60 / bpm / 4
    compas_s = paso_s * 16
    compases = max(4, int(round(duracion / compas_s / 4)) * 4)
    largo = int(round(compases * compas_s * SR))
    cola = int(2.5 * SR)
    total = largo + cola

    escala = ESCALAS[cfg['escala']]
    raiz = cfg['raiz']
    prog = [acorde(raiz, escala, g, cfg['septimas']) for g in cfg['prog']]
    voces, previo = [], None
    for notas in prog:
        previo = voicing(notas, previo)
        voces.append(previo)
    escala_abs = [raiz + e + 12 * o for o in range(4, 8) for e in escala]

    capas = {k: np.zeros((2, total)) for k in NIVELES}

    def poner(capa: str, x: np.ndarray, t0: float, pan: float = 0.0, gan: float = 1.0):
        i = int(round(t0 * SR))
        if i >= total:
            return
        x = x[: total - i] * gan
        izq, der = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        capas[capa][0, i : i + len(x)] += x * izq * np.sqrt(2)
        capas[capa][1, i : i + len(x)] += x * der * np.sqrt(2)

    def tiempo(compas: int, paso: int) -> float:
        swing = cfg['swing'] * paso_s if paso % 2 == 1 else 0.0
        humano = rng.normal(0, 0.003) if paso % 4 else 0.0
        return compas * compas_s + paso * paso_s + swing + humano

    con_melodia = cfg['melodia'] and not para_voz
    motivo = componer_melodia(rng, cfg, voces, escala_abs) if con_melodia else []
    kick_tipo = 'suave' if mood == 'lofi-focus' or para_voz else 'normal'  # el 808 ya lo pone el bajo

    for b in range(compases):
        ac_idx = b % len(voces)
        notas = voces[ac_idx]
        # --- energía por compás ---
        if cfg['curva'] == 'crece' and not plat['gancho_inmediato']:
            fase = b / compases
            hay_kick, hay_snare, hay_mel = fase >= 0.25, fase >= 0.5, fase >= 0.5
        else:
            hay_kick = hay_snare = hay_mel = True
        if para_voz and not plat['gancho_inmediato'] and b == 0:
            hay_snare = False  # entrada suave de un compás debajo de la voz
        ultimo_de_8 = (b % 8 == 7) and compases >= 8
        corte = ultimo_de_8 and not para_voz  # corte para la transición: el último tiempo sin bombo

        for p, c in enumerate(cfg['kick']):
            if c != '.' and hay_kick and not (corte and p >= 12):
                poner('kick', ins.kick(kick_tipo), tiempo(b, p), gan=paso_valor(c))
        for p, c in enumerate(cfg['snare']):
            if c != '.' and hay_snare:
                poner('snare', ins.snare(cfg['snare_tipo']), tiempo(b, p), gan=paso_valor(c) * rng.uniform(0.9, 1.0))
        for p, c in enumerate(cfg['hat']):
            if c != '.':
                poner('hat', ins.hat(False), tiempo(b, p), pan=0.25, gan=paso_valor(c) * rng.uniform(0.75, 1.0))
        for p, c in enumerate(cfg['hat_abierto']):
            if c != '.' and hay_kick:
                poner('hat', ins.hat(True), tiempo(b, p), pan=-0.2, gan=0.7 * paso_valor(c))
        for p, c in enumerate(cfg['shaker']):
            if c != '.':
                poner('shaker', ins.shaker(), tiempo(b, p), pan=-0.3, gan=paso_valor(c) * rng.uniform(0.8, 1.0))
        if corte:
            # Redoble de cierre en el último tiempo: marca el corte de edición.
            for p in (12, 13, 14, 15):
                poner('snare', ins.snare(cfg['snare_tipo']), tiempo(b, p), gan=0.35 + 0.12 * (p - 12))

        # --- bajo: la fundamental del acorde, una o dos octavas abajo ---
        fund = notas[0] if mood != 'tenso' else prog[ac_idx][0] + 12
        while fund > 47:  # bajo entre Do2 y Si2 (65-123 Hz): se oye hasta en el parlante del celular
            fund -= 12
        while fund < 36:
            fund += 12
        golpes = [p for p, c in enumerate(cfg['bajo']) if c != '.']
        for i, p in enumerate(golpes):
            sig = golpes[i + 1] if i + 1 < len(golpes) else 16
            dur = (sig - p) * paso_s * (0.92 if cfg['bajo_tipo'] != 'saw' else 0.6)
            nota_b = fund + (12 if cfg['bajo_tipo'] == 'saw' and mood == 'energetico' else 0)
            poner('bajo', ins.bajo(hz(nota_b), dur, cfg['bajo_tipo']), tiempo(b, p), gan=paso_valor(cfg['bajo'][p]))

        # --- acordes ---
        tipo = cfg['acordes']
        golpes = [p for p, c in enumerate(cfg['acordes_ritmo']) if c != '.']
        for i, p in enumerate(golpes):
            sig = golpes[i + 1] if i + 1 < len(golpes) else 16
            dur = (sig - p) * paso_s
            t0 = tiempo(b, p)
            if tipo == 'arpegio':
                n_ = notas[i % len(notas)] + (12 if (i // len(notas)) % 2 else 0)
                poner('acordes', ins.pluck(hz(n_), dur * 1.5), t0, pan=0.35 * (-1) ** i, gan=0.8)
                if i == 0:  # colchón suave debajo del arpegio
                    for n_ in notas:
                        poner('acordes', ins.pad(hz(n_), compas_s, False, 6), t0, gan=0.35 / len(notas))
                continue
            for j, n_ in enumerate(notas):
                pan = (j / max(1, len(notas) - 1) - 0.5) * 0.6
                if tipo == 'ep':
                    x = ins.ep(hz(n_), dur * 0.95, brillo=0.7 if para_voz else 1.0)
                elif tipo in ('pad', 'pad_oscuro'):
                    x = ins.pad(hz(n_), dur, tipo == 'pad_oscuro', 9 if tipo == 'pad' else 5)
                else:  # pluck_acorde
                    x = ins.pluck(hz(n_), dur * 0.7)
                poner('acordes', x, t0 + j * (0.012 if tipo == 'ep' else 0.0), pan=pan, gan=1 / len(notas) ** 0.5)

        # --- melodía: motivo de 2 compases; en la 2.ª mitad de cada 4 compases, variación que resuelve ---
        if con_melodia and hay_mel:
            ciclo = b % 4
            for paso, nota in motivo:
                if paso // 16 != ciclo % 2:
                    continue
                p = paso % 16
                if ciclo == 3 and paso == motivo[-1][0]:
                    nota = min((n for n in escala_abs if n % 12 == raiz % 12 and 69 <= n <= 86), key=lambda n: abs(n - nota))
                dur = paso_s * (2.5 if cfg['melodia'] != 'campana' else 6)
                f = hz(nota)
                x = {'pluck': ins.pluck, 'ep': ins.ep, 'campana': ins.campana, 'lead': ins.lead}[cfg['melodia']](f, dur)
                poner('melodia', x, tiempo(b, p), pan=0.1, gan=rng.uniform(0.85, 1.0))

        # --- texturas ---
        if cfg['textura'] == 'riser' and ultimo_de_8 and not para_voz:
            poner('textura', ins.riser(compas_s), b * compas_s, gan=0.9)

    if cfg['textura'] == 'vinilo':
        capas['textura'] += ins.vinilo(total) * (0.5 if para_voz else 1.0)

    # --- bombeo (sidechain) en acordes para el house ---
    if cfg['pump'] > 0:
        t = t_de(total)
        fase_negra = (t % (compas_s / 4)) / (compas_s / 4)
        capas['acordes'] *= 1 - cfg['pump'] * np.exp(-fase_negra * (compas_s / 4) / 0.11)

    return capas, largo, cola, compases, voces, escala


def reverb_ir(rng, segundos: float = 1.6) -> np.ndarray:
    n = int(segundos * SR)
    t = t_de(n)
    ir = rng.standard_normal((2, n)) * np.exp(-t / (segundos / 6.9))
    ir = np.stack([filtro(c, 'lowpass', 6000) for c in ir])
    ir[:, : int(0.018 * SR)] = 0  # predelay
    return ir / np.sqrt(np.sum(ir ** 2, axis=1, keepdims=True))


def mezclar(capas, largo: int, cola: int, mood: str, para_voz: bool, rng) -> np.ndarray:
    total = largo + cola
    mezcla = np.zeros((2, total))
    envio = np.zeros(total)
    objetivo = {**BALANCE, **BALANCE_MOOD.get(mood, {}), **(BALANCE_VOZ if para_voz else {})}
    for k, x in capas.items():
        if not np.any(x):
            continue
        nivel = lufs(x)
        if not np.isfinite(nivel):
            continue
        g = 10 ** ((-20.0 + objetivo[k] - nivel) / 20)
        mezcla += x * g
        envio += x.mean(axis=0) * g * ENVIO_REVERB.get(k, 0)
    ir = reverb_ir(rng)
    envio = filtro(envio, 'highpass', 250)
    for c in range(2):
        mezcla[c] += signal.fftconvolve(envio, ir[c])[:total] * 0.6
    # Loop sin costura: la cola que pasa el final vuelve al principio.
    out = mezcla[:, :largo].copy()
    out[:, :cola] += mezcla[:, largo:]
    return out


def ranura_voz(x: np.ndarray, cuanto_db: float = -6.0) -> np.ndarray:
    """Despeja 300 Hz-3 kHz (la zona de la voz) restando parte de la banda con fase cero."""
    sos = signal.butter(2, [300, 3000], btype='bandpass', fs=SR, output='sos')
    banda = signal.sosfiltfilt(sos, x, axis=1)
    return x - (1 - 10 ** (cuanto_db / 20)) * banda


def pico_real(x: np.ndarray) -> float:
    """Pico real (dBTP) con sobremuestreo x4, como pide BS.1770."""
    up = signal.resample_poly(x, 4, 1, axis=1)
    return 20 * np.log10(np.max(np.abs(up)) + 1e-12)


def lufs(x: np.ndarray) -> float:
    import pyloudnorm as pyln

    return float(pyln.Meter(SR).integrated_loudness(x.T))


def limitador(x: np.ndarray, techo_db: float) -> np.ndarray:
    """Limitador con anticipación de 5 ms: la ganancia baja antes del pico y vuelve suave."""
    techo = 10 ** (techo_db / 20)
    pico = np.max(np.abs(x), axis=0)
    necesaria = np.minimum(1.0, techo / np.maximum(pico, 1e-9))
    ventana = int(0.005 * SR)
    g = minimum_filter1d(necesaria, size=2 * ventana + 1)
    g = uniform_filter1d(g, size=ventana)
    g = uniform_filter1d(minimum_filter1d(g, size=int(0.03 * SR)), size=int(0.03 * SR))  # liberación más lenta
    return x * g


def master(x: np.ndarray, para_voz: bool) -> tuple[np.ndarray, float]:
    sos = signal.butter(2, 30, btype='highpass', fs=SR, output='sos')
    x = signal.sosfiltfilt(sos, x, axis=1)
    x = x - x.mean(axis=1, keepdims=True)
    x = saturar(x / (np.max(np.abs(x)) + 1e-9) * 0.9, 1.25) * 0.9
    if para_voz:
        x = signal.sosfiltfilt(signal.butter(2, 70, btype='highpass', fs=SR, output='sos'), x, axis=1)  # el grave de la voz queda libre
        x = ranura_voz(x)
        x = signal.sosfiltfilt(signal.butter(2, 13000, btype='lowpass', fs=SR, output='sos'), x, axis=1)  # sin sibilancia que compita con las eses
    objetivo = -22.0 if para_voz else -14.0
    techo = -1.5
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


def medir(x: np.ndarray, bpm: float | None = None) -> dict:
    mono = x.mean(axis=0)
    f, p = signal.welch(mono, fs=SR, nperseg=8192)
    tot = np.sum(p[(f >= 20) & (f <= 20000)]) + 1e-20
    bandas = {k: round(100 * float(np.sum(p[(f >= lo) & (f < hi)]) / tot), 1) for k, lo, hi in BANDAS}
    rms = lambda s: 20 * np.log10(np.sqrt(np.mean(s ** 2)) + 1e-12)  # noqa: E731
    pico = 20 * np.log10(np.max(np.abs(x)) + 1e-12)
    return {
        'lufs_integrado': round(lufs(x), 1),
        'pico_real_dbtp': round(pico_real(x), 2),
        'pico_muestra_dbfs': round(pico, 2),
        'factor_cresta_db': round(pico - rms(x), 1),
        'gancho_db': round(rms(x[:, : int(1.5 * SR)]) - rms(x), 1),
        'bandas_pct': bandas,
        'muestras_recortadas': int(np.sum(np.abs(x) >= 0.999)),
        # Salto en la unión del loop comparado con los saltos normales de la pista (1 = como cualquier otro punto).
        'salto_loop': round(float(np.max(np.abs(x[:, 0] - x[:, -1])) / (np.percentile(np.abs(np.diff(x, axis=1)), 99.9) + 1e-12)), 2),
        'segundos': round(x.shape[1] / SR, 2),
    }


def leer_wav(ruta: Path) -> np.ndarray:
    sr, d = wavfile.read(ruta)
    if sr != SR:
        raise SystemExit(f'{ruta}: {sr} Hz; el medidor espera {SR} Hz')
    d = d.astype(np.float64) / (32768.0 if d.dtype == np.int16 else 1.0)
    return d.T if d.ndim == 2 else np.stack([d, d])


def evaluar(m: dict, plataforma: str, para_voz: bool) -> list[str]:
    """Problemas que impiden dar la pista por buena."""
    objetivo = -22.0 if para_voz else -14.0
    malos = []
    if abs(m['lufs_integrado'] - objetivo) > 1.0:
        malos.append(f"loudness {m['lufs_integrado']} LUFS (objetivo {objetivo})")
    if m['pico_real_dbtp'] > -1.0:
        malos.append(f"pico real {m['pico_real_dbtp']} dBTP (máximo -1)")
    if m['muestras_recortadas']:
        malos.append(f"{m['muestras_recortadas']} muestras recortadas")
    if PLATAFORMAS[plataforma]['gancho_inmediato'] and m['gancho_db'] < -4:
        malos.append(f"gancho flojo: el primer 1,5 s está {m['gancho_db']} dB debajo del promedio")
    if para_voz and m['bandas_pct']['medios_voz'] > 30:
        malos.append(f"la zona de la voz tiene {m['bandas_pct']['medios_voz']} % de la energía (máximo 30 %)")
    b = m['bandas_pct']
    if b['sub'] + b['graves'] > 85:
        malos.append('demasiados graves: va a sonar embarrado en el celular')
    if b['agudos'] + b['aire'] < (1.0 if para_voz else 2.5):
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


def guardar_mp3(ruta: Path, pcm: np.ndarray, kbps: int = 192) -> None:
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
    CATALOGO.write_text(json.dumps(datos, ensure_ascii=False, indent=2) + '\n', 'utf-8')


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description='Compone una pista propia para las redes (síntesis local, sin derechos de terceros).')
    ap.add_argument('--nombre')
    ap.add_argument('--plataforma', choices=list(PLATAFORMAS))
    ap.add_argument('--mood', choices=list(MOODS))
    ap.add_argument('--bpm', type=float, help='por defecto, el del mood')
    ap.add_argument('--duracion', type=float, help='segundos; se redondea a compases enteros (múltiplo de 4)')
    ap.add_argument('--para-voz', action='store_true', help='despeja 300 Hz-3 kHz, sin melodía, -22 LUFS')
    ap.add_argument('--uso', help='para qué tipo de video sirve (va al catálogo)')
    ap.add_argument('--semilla', type=int, help='por defecto sale del nombre: el mismo comando da la misma pista')
    ap.add_argument('--medir', type=Path, help='solo mide un .wav y sale')
    ap.add_argument('--no-catalogo', action='store_true')
    a = ap.parse_args(argv)
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
        sys.stderr.reconfigure(encoding='utf-8')

    if a.medir:
        print(json.dumps(medir(leer_wav(a.medir)), ensure_ascii=False, indent=2))
        return 0
    if not (a.nombre and a.plataforma and a.mood):
        ap.error('faltan --nombre, --plataforma y --mood (o usá --medir)')

    ident = slug(a.nombre)
    cfg = MOODS[a.mood]
    bpm = a.bpm or cfg['bpm']
    if not 60 <= bpm <= 180:
        ap.error('--bpm entre 60 y 180')
    duracion = a.duracion or PLATAFORMAS[a.plataforma]['duracion']
    semilla = a.semilla if a.semilla is not None else int(hashlib.sha256(ident.encode()).hexdigest()[:8], 16)

    capas, largo, cola, compases, voces, escala = componer(ident, a.plataforma, a.mood, bpm, duracion, a.para_voz, semilla)
    rng = np.random.default_rng(semilla + 1)
    x, objetivo = master(mezclar(capas, largo, cola, a.mood, a.para_voz, rng), a.para_voz)

    carpeta = BANCO / a.plataforma
    carpeta.mkdir(parents=True, exist_ok=True)
    wav, mp3 = carpeta / f'{ident}.wav', carpeta / f'{ident}.mp3'
    pcm = guardar_wav(wav, x, rng)
    guardar_mp3(mp3, pcm)

    m = medir(leer_wav(wav))
    problemas = evaluar(m, a.plataforma, a.para_voz)
    tonalidad = f"{NOTAS[cfg['raiz'] % 12]} {cfg['escala']}"
    print(f'{ident}: {compases} compases a {bpm:g} BPM, {tonalidad}, {m["segundos"]} s')
    print(json.dumps(m, ensure_ascii=False, indent=2))
    if problemas:
        print('✗ no pasa: ' + '; '.join(problemas), file=sys.stderr)
    else:
        print('✓ medición ok')

    if not a.no_catalogo:
        comando = f'python scripts/compose_track.py --nombre {ident} --plataforma {a.plataforma} --mood {a.mood} --bpm {bpm:g} --duracion {duracion:g}'
        comando += ' --para-voz' if a.para_voz else ''
        comando += f' --semilla {semilla}' if a.semilla is not None else ''
        actualizar_catalogo({
            'id': ident,
            'ruta': mp3.relative_to(RAIZ).as_posix(),
            'ruta_wav': wav.relative_to(RAIZ).as_posix(),
            'plataforma': a.plataforma,
            'bpm': bpm,
            'tonalidad': tonalidad,
            'duracion_s': m['segundos'],
            'compases': compases,
            'mood': a.mood,
            'genero': cfg['genero'],
            'para_voz': a.para_voz,
            'uso': a.uso or PLATAFORMAS[a.plataforma]['uso'],
            'estado': 'disponible' if not problemas else 'en revisión',
            'licencia': 'Propia: síntesis local de Che, hagamos, sin muestras ni derechos de terceros; no pide crédito',
            'creada': dt.date.today().isoformat(),
            'objetivo_lufs': objetivo,
            'medicion': m,
            'comando': comando,
        })
    return 1 if problemas else 0


if __name__ == '__main__':
    sys.exit(main())
