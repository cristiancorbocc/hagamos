// Maqueta del video: UNA sola distribución por escena (dueño, 11/12/2026: "los subtítulos se pisan con el texto del
// video y a veces el texto se pisa con el mapa; hay que ordenar los videos como un todo, no trabajar en silos").
// Antes cada capa (subtítulos, kicker, título, mapa, chips) se posicionaba con sus propias constantes y ninguna sabía
// dónde estaban las otras. Ahora todo lo que va a estar en pantalla en una escena pasa por acá y vuelve en cajas que
// NO se tocan, dentro de la zona segura universal (zonas.ts) y con la franja de los subtítulos reservada.
//
// Sin Remotion ni React: se prueba con vitest (src/social/maqueta.test.ts) y la usan los componentes y el chequeo
// de choques (remotion/scripts/choques.mjs, que además mide el DOM real de cada capa con data-capa).
//
// Orden de recorte cuando no entra todo (dueño: primero el mapa, después el "porque", después el título):
//   1) mapa más chico (hasta 160 px) 2) "porque" más corto (2 renglones, 1) o afuera 3) título más chico
//   4) sin mapa 5) sin kicker ni hora. Con voz, el kicker que repite lo que dice la voz ni se dibuja.
import { ajustar, type Palabra } from './marca';
import { SUBS, ZONA } from './zonas';

export const LIENZO = { w: 1080, h: 1920 } as const;
/** Aire mínimo entre dos capas. */
export const AIRE = 18;

/** Ancho de las letras de Archivo, en em, para estimar renglones (medido en el navegador; con margen a favor). */
const EM_800 = 0.64;
const EM_700 = 0.58;

// ───────────────────────── Subtítulos ─────────────────────────
export const SUBS_FUENTE = 56;
export const SUBS_PADDING_X = 30;
export const SUBS_PADDING_Y = 12;
export const SUBS_GAP = 18;
/** Cada palabra lleva además un espacio real al final (el hueco de 18 px es aparte): ~0,27 em. */
const SUBS_ESPACIO = Math.ceil(SUBS_FUENTE * 0.27);
/** Máximo de renglones de un subtítulo: la franja reservada alcanza justo para dos. */
export const SUBS_MAX_RENGLONES = 2;
/** Alto de un renglón de subtítulo (línea + el subrayado de la palabra activa). */
export const SUBS_RENGLON = Math.ceil(SUBS_FUENTE * 1.2) + 5;
/** Alto máximo de la caja de subtítulos: dos renglones y el relleno. Tiene que caber en SUBS.alto. */
export const SUBS_ALTO_MAX = SUBS_RENGLON * SUBS_MAX_RENGLONES + SUBS_PADDING_Y * 2;
const SUBS_ANCHO_UTIL = ZONA.ancho - SUBS_PADDING_X * 2;

/** Renglones que ocupa una frase de subtítulos (se corta por palabras, como el navegador). */
export function renglonesSubs(palabras: string[]): number {
  const ancho = (w: string) => w.length * SUBS_FUENTE * EM_800;
  let n = 1;
  let x = 0;
  for (const w of palabras) {
    const a = ancho(w);
    if (x > 0 && x + SUBS_GAP + SUBS_ESPACIO + a > SUBS_ANCHO_UTIL) {
      n++;
      x = a;
    } else x += (x > 0 ? SUBS_GAP + SUBS_ESPACIO : 0) + a;
  }
  return n;
}

/**
 * Parte en dos las frases que se pasarían de dos renglones (cada mitad se muestra en su momento, con los tiempos
 * de sus palabras). El corte va cerca del medio, de preferencia después de un signo y nunca después de una palabra débil.
 */
export function partirFrase(f: Palabra[]): Palabra[][] {
  if (f.length < 2 || renglonesSubs(f.map((p) => p.w)) <= SUBS_MAX_RENGLONES) return [f];
  const debil = /^[¿¡]?(el|la|los|las|un|una|de|del|al|a|en|y|e|o|u|que|se|para|con|por|sin|su|mi|tu|lo)$/i;
  let mejor = Math.ceil(f.length / 2);
  let puntaje = -Infinity;
  for (let k = 1; k < f.length; k++) {
    const p = -Math.abs(k - f.length / 2) + (/[.,;:?!…]$/.test(f[k - 1]!.w) ? 1.5 : 0) - (debil.test(f[k - 1]!.w) ? 2 : 0);
    if (p > puntaje) {
      puntaje = p;
      mejor = k;
    }
  }
  return [...partirFrase(f.slice(0, mejor)), ...partirFrase(f.slice(mejor))];
}

/** Banda de los subtítulos: arriba/abajo en px del lienzo. `conRecorrido`: la barra de paradas ocupa el borde de arriba. */
export function bandaSubs(pos: 'abajo' | 'arriba', conRecorrido = false) {
  if (pos === 'abajo') return { top: LIENZO.h - SUBS.abajo - SUBS.alto, bottom: LIENZO.h - SUBS.abajo, left: ZONA.izq, right: ZONA.x2 };
  const top = conRecorrido ? ZONA.arriba + 60 + AIRE * 2 : SUBS.arriba;
  return { top, bottom: top + SUBS.alto, left: ZONA.izq, right: ZONA.x2 };
}

// ───────────────────────── Texto: renglones y alturas ─────────────────────────
/** Renglones de un texto corrido (peso 700) de `tamaño` px en `ancho` px. */
export function renglonesTexto(texto: string, tamaño: number, ancho: number, em = EM_700): number {
  const palabras = texto.split(/\s+/).filter(Boolean);
  let n = 1;
  let x = 0;
  const esp = tamaño * 0.28;
  for (const w of palabras) {
    const a = w.length * tamaño * em;
    if (x > 0 && x + esp + a > ancho) {
      n++;
      x = a;
    } else x += (x > 0 ? esp : 0) + a;
  }
  return n;
}

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const palabrasClave = (s: string) => norm(s).split(/[^a-z0-9ñ]+/).filter((w) => w.length >= 4);
/** ¿Lo que dice el texto ya lo dice la voz? (la mitad o más de sus palabras clave suenan). Nada dos veces en pantalla. */
export function lodiceLaVoz(texto: string, voz: string): boolean {
  const k = palabrasClave(texto);
  if (!k.length) return false;
  const v = new Set(palabrasClave(voz));
  return k.filter((w) => v.has(w)).length / k.length >= 0.5;
}

// ───────────────────────── Escena de una parada ─────────────────────────
export type Caja = { top: number; left: number; width: number; height: number };

export type EntradaParada = {
  /** Hay voz: va la franja de subtítulos reservada y el kicker que repite la voz se oculta. */
  conVoz: boolean;
  /** Todo lo que dice la voz (para saber si el kicker se repite). */
  vozTexto?: string;
  subs?: 'abajo' | 'arriba';
  /** Alguna de las dos chips de arriba del título (hora y barrio). */
  chip?: boolean;
  chipHora?: boolean;
  antes?: string;
  nombre: string;
  porque?: string;
  evitar?: string;
  /** Cuánto agranda el look al título (bloque 1,08, contorno 1,14, sticker 1,3). */
  factorTitulo: number;
  /** Tamaño pedido del mapa (0 = sin mapa). */
  mapa?: number;
  /** La barra de paradas arriba (lista/ruta). */
  recorrido?: boolean;
  /** Alto de algo fijo arriba a la izquierda que la pila no puede pisar (el número grande de la tarjeta editorial). */
  alturaFija?: number;
  /** Piso de recorte que fuerza el chequeo de choques cuando el DOM real mostró una colisión. */
  nivel?: number;
};

export type Maqueta = {
  /** Región libre para el texto de la escena (sin la franja de subtítulos). */
  region: { top: number; bottom: number };
  subs: { top: number; bottom: number; left: number; right: number } | null;
  chips: { alto: number; margen: number } | null;
  kicker: { texto: string; tamaño: number; lineas: string[]; alto: number } | null;
  titulo: { tamaño: number; lineas: string[]; altoRenglon: number; alto: number };
  porque: { tamaño: number; renglones: number; alto: number } | null;
  evitar: { alto: number } | null;
  mapa: Caja | null;
  /** Dónde queda el borde de arriba de la pila de texto (para saber si respeta al mapa). */
  pilaTop: number;
  /** Padding-bottom de la pila que se apoya abajo (px desde el borde de abajo del lienzo). */
  pilaAbajo: number;
  /** Cuántos recortes hubo (0 = todo entra). */
  recorte: number;
  /** Qué se recortó, en palabras (para el log). */
  notas: string[];
  /** ¿Entra de verdad? Si es false, ya se usó el recorte más fuerte y igual no entra. */
  entra: boolean;
};

const CHIP_ALTO = 78;
const CHIP_MARGEN = 36;
const KICKER_BASE = 64;
const KICKER_PAD = 16;
const KICKER_MARGEN = 10;
const PORQUE_BASE = 46;
const PORQUE_LH = 1.18;
const PORQUE_MARGEN = 18;
const EVITAR_ALTO = 62 + 22;
/** Margen de cada renglón del título (8) más lo que ocupa el relleno del look. */
const TITULO_MARGEN = 8;
const LH_TITULO = 1.08;

/** Ancho que ocupa el texto de la escena (de x=90 a la derecha de la zona). */
export const ANCHO_TEXTO = ZONA.x2 - 90;

/** Alto de un renglón del título según el look: el sticker lleva relleno y borde, el contorno es 12 % más grande. */
export const altoRenglonTitulo = (tamaño: number, factor: number) => {
  const sticker = factor >= 1.25;
  const contorno = factor > 1.1 && !sticker;
  return Math.ceil(tamaño * LH_TITULO * (contorno ? 1.12 : 1) + (sticker ? tamaño * 0.12 + 12 : 0)) + TITULO_MARGEN;
};

/** Recortes en el orden del dueño: mapa → "porque" → título → sin mapa → sin chips/kicker. */
type Receta = { mapa: number; porque: 3 | 2 | 1 | 0; titulo: number; kicker: boolean; chips: boolean; nota: string };
function recetas(mapaPedido: number): Receta[] {
  const r: Receta[] = [{ mapa: mapaPedido, porque: 3, titulo: 1, kicker: true, chips: true, nota: '' }];
  for (const m of [260, 220, 190, 160]) if (m < mapaPedido) r.push({ mapa: m, porque: 3, titulo: 1, kicker: true, chips: true, nota: `mapa de ${m}` });
  const m = Math.min(mapaPedido, 160);
  r.push({ mapa: m, porque: 2, titulo: 1, kicker: true, chips: true, nota: 'porqué en 2 renglones' });
  r.push({ mapa: m, porque: 1, titulo: 1, kicker: true, chips: true, nota: 'porqué en 1 renglón' });
  r.push({ mapa: m, porque: 0, titulo: 1, kicker: true, chips: true, nota: 'sin porqué' });
  r.push({ mapa: m, porque: 0, titulo: 0.85, kicker: true, chips: true, nota: 'título al 85 %' });
  r.push({ mapa: m, porque: 0, titulo: 0.7, kicker: true, chips: true, nota: 'título al 70 %' });
  r.push({ mapa: 0, porque: 0, titulo: 0.7, kicker: true, chips: true, nota: 'sin mapa' });
  r.push({ mapa: 0, porque: 0, titulo: 0.6, kicker: false, chips: true, nota: 'sin kicker' });
  r.push({ mapa: 0, porque: 0, titulo: 0.5, kicker: false, chips: false, nota: 'sin chips' });
  return r;
}

/** Región de la escena: arriba (zona o debajo de la barra de paradas / de los subtítulos de arriba) y abajo (sobre los subtítulos). */
export function regionEscena(conVoz: boolean, subs: 'abajo' | 'arriba', recorrido: boolean) {
  let top = recorrido ? ZONA.arriba + 60 + AIRE * 2 : ZONA.arriba;
  let bottom = LIENZO.h - SUBS.escena;
  if (conVoz && subs === 'abajo') bottom = LIENZO.h - SUBS.escenaConSubs;
  if (conVoz && subs === 'arriba') top = Math.max(top, bandaSubs('arriba', recorrido).bottom + SUBS.aire);
  return { top, bottom };
}

/**
 * Distribución de la escena de una parada: pila de texto apoyada abajo (chips, kicker, título, porque, evitar) y el
 * mapa arriba a la derecha. Elige la primera receta (de la más completa a la más recortada) donde la pila no
 * toca al mapa ni sube a la franja de los subtítulos. `nivel` fuerza empezar más abajo en la lista.
 */
export function maquetaParada(e: EntradaParada): Maqueta {
  const subs = e.subs ?? 'abajo';
  const region = regionEscena(e.conVoz, subs, Boolean(e.recorrido));
  const banda = e.conVoz ? bandaSubs(subs, Boolean(e.recorrido)) : null;
  const repite = e.conVoz && e.antes ? lodiceLaVoz(e.antes, e.vozTexto ?? '') : false;
  const todas = recetas(e.mapa ?? 0);
  const desde = Math.min(e.nivel ?? 0, todas.length - 1);
  const recetasUsables = todas.slice(desde);
  let ultima: Maqueta | null = null;
  for (const [i, r] of recetasUsables.entries()) {
    const kicker = e.antes && r.kicker && !repite ? e.antes : null;
    const k = kicker ? ajustar(kicker, KICKER_BASE, ANCHO_TEXTO - 36, 0.95) : null;
    const kickerH = k ? k.lineas.length * Math.ceil(k.tamaño * 1.15) + KICKER_PAD + KICKER_MARGEN : 0;
    const t = ajustar(e.nombre, Math.floor(160 * r.titulo), ANCHO_TEXTO, e.factorTitulo);
    const renglonT = altoRenglonTitulo(t.tamaño, e.factorTitulo);
    const tituloH = t.lineas.length * renglonT;
    const porqueRenglones = e.porque && r.porque ? Math.min(r.porque, renglonesTexto(e.porque, PORQUE_BASE, ANCHO_TEXTO)) : 0;
    const porqueH = porqueRenglones ? Math.ceil(porqueRenglones * PORQUE_BASE * PORQUE_LH) + PORQUE_MARGEN : 0;
    const evitarH = e.evitar && !e.conVoz ? EVITAR_ALTO : 0;
    const chips = e.chip && r.chips ? { alto: e.chipHora ? CHIP_ALTO : CHIP_ALTO, margen: CHIP_MARGEN } : null;
    const alto = (chips ? chips.alto + chips.margen : 0) + kickerH + tituloH + porqueH + evitarH;
    const pilaTop = region.bottom - alto;
    const mapa: Caja | null = r.mapa
      ? { top: region.top, left: ZONA.x2 - r.mapa, width: r.mapa, height: r.mapa }
      : null;
    const limite = Math.max(mapa ? mapa.top + mapa.height + AIRE : region.top, e.alturaFija ? region.top + e.alturaFija + AIRE : 0);
    const notas = recetasUsables
      .slice(0, i + 1)
      .map((x) => x.nota)
      .filter(Boolean);
    const m: Maqueta = {
      region,
      subs: banda,
      chips,
      kicker: k && kicker ? { texto: kicker, tamaño: k.tamaño, lineas: k.lineas, alto: kickerH } : null,
      titulo: { tamaño: t.tamaño, lineas: t.lineas, altoRenglon: renglonT, alto: tituloH },
      porque: porqueRenglones ? { tamaño: PORQUE_BASE, renglones: porqueRenglones, alto: porqueH } : null,
      evitar: evitarH ? { alto: evitarH } : null,
      mapa,
      pilaTop,
      pilaAbajo: LIENZO.h - region.bottom,
      recorte: desde + i,
      notas: [...(repite ? ['kicker oculto: lo dice la voz'] : []), ...notas],
      entra: pilaTop >= limite,
    };
    ultima = m;
    if (m.entra) return m;
  }
  return ultima!;
}

// ───────────────────────── Escena de un dato (foco) ─────────────────────────
export type EntradaDato = { conVoz: boolean; subs?: 'abajo' | 'arriba'; texto: string; mapa?: number; alturaFija?: number; nivel?: number };
export type MaquetaDato = { region: { top: number; bottom: number }; subs: Maqueta['subs']; chip: Caja; numero: { tamaño: number; alto: number }; texto: { tamaño: number; renglones: number; alto: number }; mapa: Caja | null; pilaTop: number; pilaAbajo: number; entra: boolean };

/** Número grande + dato abajo, el chip del lugar arriba y (si es tarjeta) el mapa; el texto del dato baja de tamaño antes de pisar algo. */
export function maquetaDato(e: EntradaDato): MaquetaDato {
  const subs = e.subs ?? 'abajo';
  const region = regionEscena(e.conVoz, subs, false);
  const banda = e.conVoz ? bandaSubs(subs) : null;
  const chip: Caja = { top: region.top, left: 90, width: 520, height: CHIP_ALTO };
  const arriba = chip.top + chip.height + AIRE;
  const t0 = e.texto.length > 34 ? 72 : 84;
  const mp0 = e.mapa ?? 0;
  const combos: { tam: number; mp: number }[] = [{ tam: t0, mp: mp0 }];
  if (mp0) for (const m of [260, 220, 190, 160]) if (m < mp0) combos.push({ tam: t0, mp: m });
  for (const tam of [64, 56, 48]) combos.push({ tam, mp: Math.min(mp0, 160) });
  if (mp0) for (const tam of [56, 48]) combos.push({ tam, mp: 0 });
  let res: MaquetaDato | null = null;
  for (const c of combos.slice(Math.min(e.nivel ?? 0, combos.length - 1))) {
    const renglones = Math.min(5, renglonesTexto(e.texto, c.tam, ANCHO_TEXTO, EM_800));
    const textoH = Math.ceil(renglones * c.tam * 1.05);
    const numeroAlto = Math.ceil(200 * LH_TITULO) + 24;
    const pilaTop = region.bottom - (numeroAlto + textoH);
    const mapa: Caja | null = c.mp ? { top: arriba, left: ZONA.x2 - c.mp, width: c.mp, height: c.mp } : null;
    const limite = Math.max(mapa ? mapa.top + mapa.height + AIRE : arriba, e.alturaFija ? arriba + e.alturaFija + AIRE : 0);
    res = { region, subs: banda, chip, numero: { tamaño: 200, alto: numeroAlto }, texto: { tamaño: c.tam, renglones, alto: textoH }, mapa, pilaTop, pilaAbajo: LIENZO.h - region.bottom, entra: pilaTop >= limite };
    if (res.entra) return res;
  }
  return res!;
}

// ───────────────────────── Versus: apertura y duelo ─────────────────────────
export type MaquetaVersus = {
  /** Y de la raya que parte la pantalla (A arriba, B abajo): sube cuando hay subtítulos abajo para que el título de B no los pise. */
  corte: number;
  vs: Caja;
  /** Región para el nombre de A (abajo de su mitad) y de B (debajo del VS). */
  nombreA: { top: number; bottom: number };
  nombreB: { top: number; bottom: number };
  /** Etiqueta barrio · momento (con voz). */
  etiqueta: { top: number; bottom: number };
  /** Pregunta del duelo, centrada en el corte. */
  pregunta: Caja;
  /** Filas del duelo (círculo A/B + nombre). */
  filaA: { top: number; alto: number };
  filaB: { top: number; alto: number };
  subs: Maqueta['subs'];
};

export const VS_DIAMETRO = 220;
const NOMBRE_B_MAX = 100;

/** Todo lo vertical de las dos pantallas partidas, calculado una vez contra la franja de subtítulos. */
export function maquetaVersus(conVoz: boolean, subs: 'abajo' | 'arriba' = 'abajo'): MaquetaVersus {
  const banda = conVoz ? bandaSubs(subs) : null;
  const subsAbajo = Boolean(banda && subs === 'abajo');
  const tope = banda && subs === 'arriba' ? banda.bottom + SUBS.aire : ZONA.arriba;
  // B necesita su título entre el VS y la franja de subtítulos: el corte sube lo justo.
  const nombreBAlto = Math.ceil(NOMBRE_B_MAX * LH_TITULO) + 16;
  const maxCorte = subsAbajo ? banda!.top - SUBS.aire - nombreBAlto - AIRE - VS_DIAMETRO / 2 : 960;
  const corte = Math.min(960, Math.floor(maxCorte));
  const vs: Caja = { top: corte - VS_DIAMETRO / 2, left: LIENZO.w / 2 - VS_DIAMETRO / 2, width: VS_DIAMETRO, height: VS_DIAMETRO };
  const etiqueta = { top: tope, bottom: tope + 120 };
  const nombreA = { top: etiqueta.bottom + AIRE, bottom: vs.top - AIRE };
  const nombreB = { top: vs.top + vs.height + AIRE, bottom: subsAbajo ? banda!.top - SUBS.aire : LIENZO.h - SUBS.escena };
  const preguntaH = 150;
  const pregunta: Caja = { top: corte - preguntaH / 2, left: ZONA.izq, width: ZONA.ancho, height: preguntaH };
  const circB = 140;
  const filaA = { top: pregunta.top - AIRE - 170, alto: 170 };
  const filaB = { top: pregunta.top + pregunta.height + AIRE, alto: circB };
  return { corte, vs, nombreA, nombreB, etiqueta, pregunta, filaA, filaB, subs: banda };
}

// ───────────────────────── Cierre ─────────────────────────
/** Frase del cierre arriba y logo abajo; el logo se apoya en la misma línea que el texto de las demás escenas. */
export function maquetaCierre() {
  const logoAlto = 96;
  const logoBottom = LIENZO.h - SUBS.escena;
  const logoTop = logoBottom - logoAlto;
  return { logo: { top: logoTop, bottom: logoBottom, alto: logoAlto }, frase: { top: ZONA.arriba, bottom: logoTop - AIRE * 2 } };
}

/** Con voz y subtítulos abajo, en el cierre los subtítulos no se dibujan (la placa ya dice el sitio). */
export const SUBS_EN_CIERRE = false;
