import array, asyncio, json, math, os, re, shutil, subprocess, sys, wave, edge_tts

# Voseo bien dicho (dueño, 22/12/2026: «Es guardálo, el acento en la a, sin tilde, obvio»): sin tilde, Elena dice
# «guárdalo». La voz recibe la tilde y las palabras (subtítulos y marcas) vuelven sin ella, como se escriben.
VERBOS_A = "guard|cont|mir|prob|anot|dej|agend|compr|busc|sum|reserv|visit|coment|llev|mand|pas|us|escuch|esper"
VERBOS_I = "compart|escrib|segu|viv|ped"
TILDE = {"a": "á", "i": "í"}

# Como lo decimos en Buenos Aires (dueño, 27/12/2026: «hay que llevarlo al porteño»). Se escribe normal en el guion;
# la voz recibe la segunda forma y los subtítulos vuelven a la primera. Sumar acá cada nombre que Elena diga mal.
PORTENO = {"Juniors": "Yúniors"}

# Preguntas (dueño, 27/12/2026: «el acento al final de la pregunta… hay que dejar un espacio muy chiquitito para el
# suspenso»). Elena baja el tono al final, como si afirmara: acá se lo sube en la última palabra. El aire después de la
# pregunta es más largo que el de cualquier punto, y el de «No.», «Sí.» o «Mito.» más corto, así el video no se estira.
AIRE_PREGUNTA = 0.95
AIRE_RESPUESTA = 0.45
SUBE = 1.35       # «¿Esto es…?» termina un 35 % más agudo de lo que arranca su última palabra
SUBE_QUE = 1.2    # «¿Quién…?», «¿Por qué…?»: en el habla suben menos
TOPE = 1.9        # más que esto suena a dibujito
INTERROGATIVA = re.compile(r"\b(qué|quién|quiénes|cuál|cuáles|cómo|cuándo|dónde|adónde|cuánto|cuánta|cuántos|cuántas)\b", re.I)
HZ = 24000


def para_la_voz(texto):
    for verbos, v in ((VERBOS_A, "a"), (VERBOS_I, "i")):
        texto = re.sub(rf"\b({verbos}){v}(l[oa]s?)\b", lambda m: m[1] + TILDE[v] + m[2], texto, flags=re.I)
    for escrito, dicho in PORTENO.items():
        texto = re.sub(rf"\b{escrito}\b", dicho, texto)
    return texto


def como_se_escribe(palabra):
    for verbos, v in ((VERBOS_A, "a"), (VERBOS_I, "i")):
        palabra = re.sub(rf"\b({verbos}){TILDE[v]}(l[oa]s?)\b", lambda m: m[1] + v + m[2], palabra, flags=re.I)
    for escrito, dicho in PORTENO.items():
        palabra = re.sub(rf"\b{dicho}\b", escrito, palabra)
    return palabra


def frases(texto):
    """Frases del guion: [(texto, tipo)], con tipo «pregunta», «respuesta» (corta, justo después) o «»."""
    out = []
    for f in re.findall(r"[^.!?…]+[.!?…]*", texto):
        f = f.strip()
        if not re.search(r"\w", f):
            continue
        corta = len(re.findall(r"\w+", f)) <= 2 and out and out[-1][1] == "pregunta"
        out.append((f, "pregunta" if f.rstrip("!").endswith("?") else "respuesta" if corta else ""))
    return out


def ubicar(texto, words):
    """Para cada frase, el índice de su última palabra en los tiempos de la voz. None si no se puede seguir el texto."""
    limpio = lambda s: re.sub(r"[^\w]+", "", s).lower()
    fin, i = [], 0
    for f, tipo in frases(texto):
        falta = limpio(f)
        while falta:
            if i >= len(words):
                return None
            w = limpio(words[i]["w"])
            if not falta.startswith(w):
                return None
            falta = falta[len(w):]
            i += 1
        fin.append((i - 1, tipo, f))
    return fin if i == len(words) else None


def periodo(x, c, media=480):
    """Período de la voz (en muestras) alrededor de c, o 0 si ahí no hay voz sonora. Se busca a la mitad de resolución."""
    a, b = c - media, c + media
    if a < 0 or b + 300 >= len(x):
        return 0
    s = x[a:b + 300:2]
    n = media
    e = sum(v * v for v in s[:n])
    if e / n < 60 ** 2:
        return 0
    mejor, k = 0, 0
    for lag in range(34, 134):  # 90 a 350 Hz
        r = sum(map(lambda p, q: p * q, s[:n], s[lag:lag + n]))
        q = r / math.sqrt(e * sum(v * v for v in s[lag:lag + n]) + 1)
        if q > mejor + (0.02 if lag > k * 1.6 else 0):
            mejor, k = q, lag
    return 2 * k if mejor > 0.55 else 0


def subir_final(x, a, b, cuanto):
    """Lleva el final de x[a:b] a `cuanto` veces el tono del principio, sin cambiar la duración (TD-PSOLA). False si no hacía falta."""
    paso = 240
    ps = [(c, periodo(x, c)) for c in range(a, b, paso)]
    son = [(c, p) for c, p in ps if p]
    if len(son) < 6:
        return False
    # Ya termina arriba: Elena lo dijo bien.
    med = lambda v: sorted(v)[len(v) // 2]
    sube = med([p for _, p in son[:4]]) / med([p for _, p in son[-4:]])
    if sube > cuanto * 0.95:
        return False
    factor = min(TOPE, cuanto / sube)
    a, b = son[0][0], son[-1][0]

    def per(c):
        return min(son, key=lambda q: abs(q[0] - c))[1]
    # Marcas de análisis: un pico por período.
    p = per(a)
    m = max(range(a, a + p), key=lambda i: x[i])
    marcas = [m]
    while marcas[-1] + p < b:
        p = per(marcas[-1])
        c = marcas[-1] + p
        marcas.append(max(range(c - p // 5, c + p // 5 + 1), key=lambda i: x[i]))
    if len(marcas) < 6:
        return False
    ini, fin = marcas[0], marcas[-1]
    y, peso = [0.0] * (fin - ini + 1200), [0.0] * (fin - ini + 1200)
    t, j = float(ini), 0
    while t <= fin:
        while j + 1 < len(marcas) and abs(marcas[j + 1] - t) <= abs(marcas[j] - t):
            j += 1
        p = per(marcas[j])
        u = (t - ini) / (fin - ini)
        f = factor ** (u ** 1.3)
        gan = 1 + 0.5 * u  # el final de Elena se apaga: que la subida se oiga
        for d in range(-p, p + 1):
            o = int(t) - ini + d + 600
            if 0 <= o < len(y):
                h = 0.5 + 0.5 * math.cos(math.pi * d / p)
                y[o] += x[marcas[j] + d] * h * gan
                peso[o] += h
        t += p / f
    cruce = 120
    for i in range(ini, fin):
        o = i - ini + 600
        v = y[o] / max(1.0, peso[o])
        k = min(1.0, (i - ini) / cruce, (fin - i) / cruce)
        x[i] = max(-32000, min(32000, int(v * k + x[i] * (1 - k))))
    return True


def ffmpeg():
    aca = os.path.dirname(os.path.abspath(__file__))
    for c in (os.environ.get("FFMPEG"), shutil.which("ffmpeg"),
              os.path.join(aca, "../../node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe"),
              "C:/HAGAMOS_Paquete_Claude_v1.4/remotion/node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe"):
        if c and os.path.exists(c):
            return os.path.abspath(c)
    return None


def interpretar(mp3, texto, words):
    """Preguntas que suben y aire de suspenso. Corrige el mp3 y los tiempos en su lugar; si algo no cierra, no toca nada."""
    fin = ubicar(texto, words)
    if not fin or not any(t == "pregunta" for _, t, _ in fin):
        return []
    ff = ffmpeg()
    if not ff:
        print("voz: sin ffmpeg, las preguntas quedan como las dice Elena", file=sys.stderr)
        return []
    mp3 = os.path.abspath(mp3)
    wav, nuevo = mp3 + ".wav", mp3 + ".nuevo.mp3"
    subprocess.run([ff, "-v", "error", "-y", "-i", mp3, "-ac", "1", "-ar", str(HZ), "-c:a", "pcm_s16le", wav], check=True)
    with wave.open(wav, "rb") as f:
        x = array.array("h", f.readframes(f.getnframes()))
    hecho, corte, sale, corrido, nuevos = [], 0, array.array("h"), 0.0, [dict(w) for w in words]
    for n, (i, tipo, f) in enumerate(fin):
        w = words[i]
        if tipo == "pregunta":
            a, b = int(max(w["t"], w["t"] + w["d"] - 0.6) * HZ), int((w["t"] + w["d"] + 0.12) * HZ)
            sube = subir_final(x, a, min(b, len(x) - 1500), SUBE_QUE if INTERROGATIVA.search(f) else SUBE)
            hecho.append({"frase": f, "corregida": sube})
        if not tipo or i + 1 >= len(words):
            continue
        # El silencio entre las dos frases: se estira o se acorta por el medio, nunca sobre la voz.
        t0, t1 = w["t"] + w["d"], words[i + 1]["t"]
        dif = (AIRE_PREGUNTA if tipo == "pregunta" else AIRE_RESPUESTA) - (t1 - t0)
        if t1 - t0 < 0.3:
            continue
        medio = int((t0 + (t1 - t0) * 0.6) * HZ)
        if dif >= 0:
            sale.extend(x[corte:medio])
            sale.extend([0] * int(dif * HZ))
            corte = medio
        else:
            dif = max(dif, -(t1 - t0) * 0.45)
            sale.extend(x[corte:medio - int(-dif * HZ)])
            corte = medio
        corrido += dif
        for k in range(i + 1, len(words)):
            nuevos[k]["t"] = words[k]["t"] + corrido
    sale.extend(x[corte:])
    with wave.open(wav, "wb") as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(HZ)
        f.writeframes(sale.tobytes())
    subprocess.run([ff, "-v", "error", "-y", "-i", wav, "-c:a", "libmp3lame", "-b:a", "96k", nuevo], check=True)
    os.replace(nuevo, mp3)
    os.remove(wav)
    words[:] = [{**w, "t": round(w["t"], 4)} for w in nuevos]
    return hecho


async def main():
    texto, out = sys.argv[1], sys.argv[2]
    c = edge_tts.Communicate(para_la_voz(texto), "es-AR-ElenaNeural", rate=os.environ.get("RATE", "+4%"), boundary="WordBoundary")
    words = []
    with open(out + ".mp3", "wb") as f:
        async for ch in c.stream():
            if ch["type"] == "audio": f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                words.append({"t": ch["offset"]/1e7, "d": ch["duration"]/1e7, "w": como_se_escribe(ch["text"])})
    try:
        hecho = interpretar(out + ".mp3", texto, words)
    except (OSError, subprocess.CalledProcessError, wave.Error) as e:
        hecho = []  # un retoque que falla nunca frena un video: queda la voz original
        print("voz: no se pudieron retocar las preguntas:", e, file=sys.stderr)
    for p in hecho:
        print("pregunta:", p["frase"], "→ sube" if p["corregida"] else "→ ya subía")
    json.dump(words, open(out + ".json", "w", encoding="utf-8"), ensure_ascii=False)
    print(len(words), words[-1])


if __name__ == "__main__":
    asyncio.run(main())
