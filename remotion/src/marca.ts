// Marca de Che, hagamos para los videos (mismos colores que scripts/social/render.mjs).
export const BRAND = '#FF4A1C';
export const INK = '#121212';
export const PAPER = '#FFF7F2';
export const SUN = '#FFC21A';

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
  naranja: { acento: BRAND, tintaAcento: PAPER, remate: SUN, tintaRemate: INK, cierre: BRAND, cierre1: INK, cierre2: PAPER, chip: PAPER, tintaChip: INK, pin: BRAND, globo: PAPER, puntos: INK, logo: INK, barrido: BRAND, velo: 'rgba(18,18,18,0.42)' },
  noche: { acento: SUN, tintaAcento: INK, remate: PAPER, tintaRemate: INK, cierre: INK, cierre1: SUN, cierre2: PAPER, chip: INK, tintaChip: PAPER, pin: SUN, globo: SUN, puntos: INK, logo: PAPER, barrido: SUN, velo: 'rgba(8,8,20,0.55)' },
  papel: { acento: INK, tintaAcento: PAPER, remate: BRAND, tintaRemate: PAPER, cierre: PAPER, cierre1: BRAND, cierre2: INK, chip: INK, tintaChip: PAPER, pin: BRAND, globo: BRAND, puntos: PAPER, logo: INK, barrido: PAPER, velo: 'rgba(18,18,18,0.38)' },
  sol: { acento: SUN, tintaAcento: INK, remate: BRAND, tintaRemate: PAPER, cierre: SUN, cierre1: INK, cierre2: BRAND, chip: INK, tintaChip: SUN, pin: SUN, globo: INK, puntos: SUN, logo: INK, barrido: SUN, velo: 'rgba(18,18,18,0.45)' },
} as const;

export type Paleta = (typeof PALETAS)[keyof typeof PALETAS];
export type Look = { paleta: keyof typeof PALETAS; titulo: 'bloque' | 'contorno' | 'sticker'; transicion: 'flash' | 'barrido' | 'zoom' };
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
 * - ruta: micro-itinerario de 3 paradas con hora, mini-mapa y gasto estimado (06/12/2026).
 */
export type Plantilla = 'lista' | 'versus' | 'foco' | 'ruta';
export type Guion = {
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
  /** Volumen de la música (lineal): sola (sin voz), en las pausas entre bloques y bajo la voz. Lo calcula render.mjs. */
  mezcla?: { sola: number; pausa: number; bajo: number };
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

/**
 * Volumen de la música en el segundo t (lineal): sola antes y después de la voz, baja mientras habla (ducking suave,
 * entra en 0,15 s y suelta en 0,25 s) y sube en las pausas entre bloques para que el tema respire con la imagen.
 */
export function volumenMusica(g: Guion, t: number): number {
  const m = g.mezcla ?? { sola: 0.9, pausa: 0.55, bajo: 0.32 };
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
  punto(0, m.sola);
  bs.forEach((b, i) => {
    const antes = i === 0 ? m.sola : m.pausa;
    punto(Math.max(0, b.desde - 0.15), antes);
    punto(b.desde, m.bajo);
    punto(b.hasta, m.bajo);
    punto(b.hasta + 0.25, i === bs.length - 1 ? m.sola : m.pausa);
  });
  const x = (k: number) => xs[k] ?? 0;
  const y = (k: number) => ys[k] ?? m.sola;
  if (t <= x(0)) return y(0);
  for (let k = 1; k < xs.length; k++) if (t <= x(k)) return y(k - 1) + ((y(k) - y(k - 1)) * (t - x(k - 1))) / (x(k) - x(k - 1) || 1);
  return y(ys.length - 1);
}

/** Ancho medio de una letra de Archivo 900, en em (medido): para calcular cuánto ocupa un renglón. */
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
