// Marca de Che, hagamos para los videos: los mismos tokens que la web (src/styles/app.css) y el brand book
// (skill hagamos-brand). Los controla src/social/marca-video.test.ts y scripts/social/marca-check.mjs.
// Naranja fileteado = acento único; el texto sobre naranja va en negro (5,6:1, el blanco no llega a AA); el amarillo
// sol es solo para badges secundarios; papel y tinta como en la web.
export const BRAND = '#FF4A1C';
export const INK = '#121212';
export const PAPER = '#F6F5F2';
export const SUN = '#FFC21A';
/** Acento para texto grande sobre papel (--accent de la web). */
export const ACCENT = '#C42B0E';
/** Movimiento de la web: 180 ms con cubic-bezier(0.2, 0.8, 0.2, 1) (--motion y --ease de app.css). */
export const MOTION_MS = 180;
export const EASE = [0.2, 0.8, 0.2, 1] as const;

export const FPS = 30;
export const W = 1080;
export const H = 1920;

/** Cuadro en que cae el golpe número `b` de un tema de `bpm` (los cortes van al compás). */
export const golpe = (b: number, bpm: number) => Math.round((b * 60 * FPS) / bpm);

/**
 * Paletas (dueño, 04/12/2026: "no quiero que salgan todos iguales"; "usá los colores de la marca solamente"): solo
 * naranja, tinta, papel y sol; cambia qué color manda.
 * acento = barra del nombre y etiqueta; remate = segunda barra del gancho; cierre = pantalla final.
 */
export const PALETAS = {
  // Dueño, 06/12/2026 (después de la v2): "match 100 % con la web". Todas las paletas usan el naranja como acento
  // principal y el amarillo solo en badges y chips; cambia qué color de fondo manda (naranja, tinta o papel).
  naranja: { acento: BRAND, tintaAcento: INK, remate: PAPER, tintaRemate: INK, cierre: BRAND, cierre1: INK, cierre2: PAPER, chip: PAPER, tintaChip: INK, pin: BRAND, globo: PAPER, puntos: INK, logo: INK, barrido: BRAND, velo: 'rgba(18,18,18,0.42)' },
  noche: { acento: BRAND, tintaAcento: INK, remate: SUN, tintaRemate: INK, cierre: INK, cierre1: PAPER, cierre2: BRAND, chip: INK, tintaChip: PAPER, pin: BRAND, globo: BRAND, puntos: INK, logo: PAPER, barrido: BRAND, velo: 'rgba(8,8,10,0.55)' },
  papel: { acento: INK, tintaAcento: PAPER, remate: BRAND, tintaRemate: INK, cierre: PAPER, cierre1: INK, cierre2: ACCENT, chip: INK, tintaChip: PAPER, pin: BRAND, globo: BRAND, puntos: INK, logo: INK, barrido: PAPER, velo: 'rgba(18,18,18,0.38)' },
  sol: { acento: BRAND, tintaAcento: INK, remate: SUN, tintaRemate: INK, cierre: BRAND, cierre1: INK, cierre2: PAPER, chip: SUN, tintaChip: INK, pin: BRAND, globo: INK, puntos: SUN, logo: INK, barrido: BRAND, velo: 'rgba(18,18,18,0.45)' },
} as const;

export type Paleta = (typeof PALETAS)[keyof typeof PALETAS];
/** subtitulos: 'abajo' es el estándar (dueño, 07/12/2026: encima de la franja de botones); 'arriba' solo si se pide. */
export type Look = { paleta: keyof typeof PALETAS; titulo: 'bloque' | 'contorno' | 'sticker'; transicion: 'flash' | 'barrido' | 'zoom'; subtitulos?: 'arriba' | 'abajo'; edicion?: 'clasica' | 'collage' | 'giro3d' | 'persianas' };
export const LOOK_BASE: Look = { paleta: 'naranja', titulo: 'bloque', transicion: 'flash' };

export type Foto = { id: string; foco: string; zoom?: number; subir?: boolean; girar?: boolean };
/**
 * Una parada. Sin fotos (bloqueadas 45 días o sin foto libre) sale la capa gráfica: tarjeta editorial + mini-mapa.
 * porque / evitar: el criterio editorial (por qué vale la pena, qué esquivar). hora: hora sugerida de la ruta.
 * lugar: id de src/places (render.mjs completa coords desde src/places/coords.ts para el mini-mapa).
 */
export type Parada = { antes: string; nombre: string; barrio: string; fotos: Foto[]; porque?: string; evitar?: string; hora?: string; lugar?: string; coords?: [number, number] };
export type Palabra = { w: string; t0: number; t1: number };
export type Gasto = 'gratis' | 'bajo' | 'medio' | 'alto';
/**
 * Plantillas:
 * - lista: gancho + 3 a 5 paradas + cierre.
 * - versus: dos lugares, uno contra otro, y la pregunta.
 * - foco: un lugar, cuatro fotos y tres datos.
 * - ruta: micro-itinerario de 3 paradas con hora y mini-mapa (06/12/2026); desde el 14/12 sin gasto estimado, solo GRATIS con fuente.
 */
export type Plantilla = 'lista' | 'versus' | 'foco' | 'ruta';
/** Mapa real de OpenStreetMap (scripts/social/mapa-real.mjs): recuadro [sur, oeste, norte, este] y tramos [lat, lon]. */
export type MapaReal = { bbox: [number, number, number, number]; vias: { k: string; p: [number, number][] }[]; verdes: [number, number][][]; agua: [number, number][][]; costa: [number, number][][]; tren: [number, number][][] };

export type Guion = {
  /** Lo escribe el chequeo de choques (remotion/scripts/choques.mjs): por escena, desde qué receta de recorte de la maqueta se arma (0 = completa). */
  maqueta?: { niveles?: Record<string, number> };
  /** Mapa real de las paradas (lo completa remotion/scripts/render.mjs); sin él, el video va sin mapa. */
  mapa?: MapaReal | null;
  plantilla?: Plantilla;
  look?: Look;
  /** fotos: para el montaje del gancho cuando las paradas no tienen foto (escenas generales de la ciudad). */
  gancho: { etiqueta: string; lineas: string[]; remate: string[]; fotos?: Foto[] };
  paradas: Parada[];
  /** foco: tres datos cortos, uno por foto. */
  datos?: string[];
  /** versus: la pregunta de la pantalla dividida del final. */
  duelo?: { pregunta: string };
  cierre: { lineas: string[]; sitio: string };
  musica: { id: string; desde: number; bpm: number };
  /** Formato editorial (anti-plan, micro-itinerario, duelo, zoom, mapa-barrio, clima): sale como etiqueta de revista. */
  formato?: string;
  /** Nombre de revista de un formato nuevo del registro vivo (lo completa render.mjs). */
  formatoNombre?: string;
  /** Gasto total estimado de la ruta (sin montos). */
  gasto?: Gasto;
  /** Clima real del día (radar de Open-Meteo), para el formato reactivo. */
  clima?: { tipo: 'lluvia' | 'calor' | 'frio' | 'lindo'; temp: number };
  /**
   * Voz en off: archivo en remotion/public/, marcas por palabra (subtítulos activos) y, con la voz respirada, el tramo
   * de cada bloque (gancho, una parte por parada, cierre): cada escena arranca cuando termina la pausa anterior.
   */
  voz?: { archivo: string; palabras: Palabra[]; bloques?: Tramo[] };
  /** Volumen de la música (lineal): sola, en las pausas, bajo la voz, en el arranque (gancho) y con el cierre. Lo calcula render.mjs. */
  mezcla?: { sola: number; pausa: number; bajo: number; gancho?: number; cierre?: number };
};
export type Tramo = { desde: number; hasta: number };

/** Golpes de cada parte (lista): gancho 6, cada parada 6, cierre 6. */
export const GOLPES = { gancho: 6, parada: 6, cierre: 6, duelo: 4, dato: 4 };

/** Partes del video en golpes, en orden. */
export function partes(g: Guion): { parte: string; golpes: number }[] {
  const p = g.plantilla ?? 'lista';
  if (p === 'versus') return [{ parte: 'gancho', golpes: 6 }, { parte: 'a', golpes: 6 }, { parte: 'b', golpes: 6 }, { parte: 'duelo', golpes: GOLPES.duelo }, { parte: 'cierre', golpes: 6 }];
  if (p === 'foco') return [{ parte: 'gancho', golpes: 6 }, ...(g.datos ?? []).map((_, i) => ({ parte: `dato${i}`, golpes: GOLPES.dato })), { parte: 'cierre', golpes: 6 }];
  // lista y ruta: gancho, una parte por parada y cierre.
  return [{ parte: 'gancho', golpes: 6 }, ...g.paradas.map((_, i) => ({ parte: `parada${i}`, golpes: 6 })), { parte: 'cierre', golpes: 6 }];
}

/** Golpe en que empieza cada parte. */
export const inicios = (g: Guion) => {
  let b = 0;
  return partes(g).map((x) => ({ ...x, desde: (b += x.golpes) - x.golpes }));
};

/** Segundos que queda la placa final después de la última palabra del cierre. */
export const COLA_FINAL = 1.4;

/** ¿La voz trae un bloque por parte del video? Entonces los cortes los marca la voz, no el compás. */
export const vozManda = (g: Guion) => Boolean(g.voz?.bloques?.length && g.voz.bloques.length === partes(g).length);

/** Cada parte en cuadros: { parte, desde, largo }. Con voz respirada, cada parte empieza al terminar la pausa anterior. */
export function tramos(g: Guion): { parte: string; desde: number; largo: number }[] {
  const ps = partes(g);
  if (vozManda(g)) {
    const bs = g.voz!.bloques!;
    const ini = bs.map((b, i) => (i === 0 ? 0 : Math.round(b.desde * FPS)));
    const fin = Math.ceil(((bs[bs.length - 1]?.hasta ?? 0) + COLA_FINAL) * FPS);
    return ps.map((x, i) => ({ parte: x.parte, desde: ini[i] ?? 0, largo: (ini[i + 1] ?? fin) - (ini[i] ?? 0) }));
  }
  const bpm = g.musica.bpm;
  return inicios(g).map((x) => ({ parte: x.parte, desde: golpe(x.desde, bpm), largo: golpe(x.desde + x.golpes, bpm) - golpe(x.desde, bpm) }));
}

/** Largo del video: con voz respirada, hasta la placa final; si no, los golpes y que la voz entre entera. */
export const duracion = (g: Guion) => {
  if (vozManda(g)) {
    const u = tramos(g).at(-1);
    return u ? u.desde + u.largo : 0;
  }
  const base = golpe(partes(g).reduce((s, x) => s + x.golpes, 0), g.musica.bpm) + 15;
  const voz = g.voz?.palabras.length ? Math.ceil(((g.voz.palabras.at(-1)?.t1 ?? 0) + 1) * FPS) : 0;
  return Math.max(base, voz);
};

/** Segundos del arranque con la música arriba (dueño, 06/12/2026: "los primeros 2,5 s con golpe rítmico claro"). */
export const INTRO_MUSICA = 2.5;

/**
 * Volumen de la música en el segundo t (lineal), en composé con la voz (dueño, 06/12/2026):
 * - arranque (0 a 2,5 s, sobre el gancho): la música arriba, con el golpe del tema;
 * - mientras habla: ducking suave (entra en 0,15 s y suelta en 0,25 s) a "bajo" (unos 15 dB debajo de la voz);
 * - en las pausas de 550 ms entre paradas: sube a "pausa" para que el tema respire con el corte de imagen;
 * - con el cierre ("Para innovar en tus planes, chehagamos punto com."): sube a "cierre" y remata con la placa final;
 * - después de la voz: "sola".
 */
export function volumenMusica(g: Guion, t: number): number {
  const m0 = g.mezcla ?? { sola: 0.9, pausa: 0.55, bajo: 0.32 };
  const m = { gancho: m0.pausa, cierre: m0.bajo, ...m0 };
  const bs = g.voz?.bloques?.length ? g.voz.bloques : g.voz?.palabras.length ? [{ desde: g.voz.palabras[0]?.t0 ?? 0, hasta: g.voz.palabras.at(-1)?.t1 ?? 0 }] : [];
  if (!bs.length) return m.sola;
  const xs: number[] = [];
  const ys: number[] = [];
  const punto = (x: number, y: number) => {
    const ult = xs.at(-1);
    if (ult !== undefined && x <= ult) x = ult + 0.001;
    xs.push(x);
    ys.push(y);
  };
  const ultimo = bs.length - 1;
  bs.forEach((b, i) => {
    // Con un solo bloque (voz vieja, de corrido) no hay cierre aparte: todo es "bajo" después del arranque.
    const nivel = i === ultimo && i > 0 ? m.cierre : m.bajo;
    if (i === 0) {
      punto(0, m.gancho);
      const fin = Math.min(INTRO_MUSICA, b.hasta);
      punto(fin, m.gancho);
      if (fin < b.hasta) punto(fin + 0.25, nivel);
    } else {
      punto(Math.max(0, b.desde - 0.15), m.pausa);
      punto(b.desde, nivel);
    }
    punto(b.hasta, nivel);
    punto(b.hasta + 0.25, i === ultimo ? m.sola : m.pausa);
  });
  const x = (k: number) => xs[k] ?? 0;
  const y = (k: number) => ys[k] ?? m.sola;
  if (t <= x(0)) return y(0);
  for (let k = 1; k < xs.length; k++) if (t <= x(k)) return y(k - 1) + ((y(k) - y(k - 1)) * (t - x(k - 1))) / (x(k) - x(k - 1) || 1);
  return y(ys.length - 1);
}

/** Ancho medio de una letra de Archivo 800-900, en em (medido con 900: con 800 sobra un poco): para calcular cuánto ocupa un renglón. */
const EM = 0.62;
/**
 * Título que nunca corta palabras ni se sale del cuadro: en un renglón si entra grande; si no, en dos renglones
 * partidos por palabras (nunca adentro de una palabra). factor: cuánto agranda el look (contorno, sticker).
 */
export function ajustar(texto: string, max: number, ancho = 900, factor = 1): { tamaño: number; lineas: string[] } {
  const mide = (t: string) => Math.floor(ancho / (Math.max(1, t.length) * EM * factor));
  const uno = Math.min(max, mide(texto));
  const palabras = texto.split(/\s+/).filter(Boolean);
  if (uno >= Math.min(max, 120) || palabras.length < 2) return { tamaño: uno, lineas: [texto] };
  let mejor = { tamaño: uno, lineas: [texto] };
  for (let k = 1; k < palabras.length; k++) {
    const l = [palabras.slice(0, k).join(' '), palabras.slice(k).join(' ')];
    const t = Math.min(max, ...l.map(mide));
    if (t > mejor.tamaño) mejor = { tamaño: t, lineas: l };
  }
  return mejor;
}
