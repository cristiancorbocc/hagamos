// Respuesta directa y preguntas frecuentes de /lugares ("dónde comer en Buenos Aires") y de las listas por tipo
// ("pizzerías"): GEO, 11/12/2026. Todo sale de la guía (lugares y sellos con fuente abierta de gastronomia.ts) y se
// calcula en el build; nada inventado. Sin horarios ni precios.
import { PLACES, type Place } from './places';
import { RUBROS, enRubro, esGastronomia, selloInfo, sellosDe, type SelloId } from './gastronomia';
import { placesOfType, typeFaq, type TypePage } from './typePages';

export interface RespuestaLugares {
  text: string;
  faq: Array<{ q: string; a: string }>;
}

const join = (items: string[]) => (items.length <= 1 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`);
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Lugares con ese sello (y, si se pide, cuya distinción exacta contiene el texto: "50 Top Pizza", "estrella"). */
function conSello(list: readonly Place[], id: SelloId, detalle?: RegExp): Place[] {
  return list.filter((p) => sellosDe(p).some((s) => s.sello === id && (!detalle || detalle.test(s.detalle))));
}

const barriosDe = (list: readonly Place[]) => {
  const n = new Map<string, number>();
  for (const p of list) n.set(p.barrio, (n.get(p.barrio) ?? 0) + 1);
  return [...n.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'es'));
};

/** Sellos de una lista de lugares, en frase: "1 de la Guía Michelin 2026, 2 de 50 Top Pizza y 3 Bares Notables". */
function frasesDeSellos(list: readonly Place[]): string[] {
  const m = conSello(list, 'michelin').length;
  const t = conSello(list, 'ranking', /50 Top Pizza/).length;
  const i = conSello(list, 'iconico').length;
  const n = conSello(list, 'notable').length;
  return [
    m > 0 ? `${m} de la Guía Michelin 2026` : '',
    t > 0 ? `${t} de 50 Top Pizza 2026` : '',
    i > 0 ? `${plural(i, 'Restaurante Icónico', 'Restaurantes Icónicos')}` : '',
    n > 0 ? `${plural(n, 'Bar Notable', 'Bares Notables')}` : '',
  ].filter(Boolean);
}

/** /lugares: dónde comer y tomar algo, con los sellos que ya usa el sitio. */
export function lugaresRespuesta(places: readonly Place[] = PLACES): RespuestaLugares {
  const comer = places.filter(esGastronomia);
  const barrios = barriosDe(comer);
  const sellos = frasesDeSellos(comer);
  const text = `Para comer y tomar algo, la guía de Che, hagamos reúne ${comer.length} lugares verificados en ${barrios.length} barrios, entre parrillas, bodegones, pizzerías, cafés y bares. ${sellos.length > 0 ? `Con sello de lista abierta: ${join(sellos)}. ` : ''}Cada ficha lleva su fuente; sin horarios ni precios.`;

  const rubros = RUBROS.map((r) => ({ r, n: comer.filter((p) => enRubro(p, r.id)).length })).filter((x) => x.n > 0);
  const estrellas = conSello(comer, 'michelin', /estrella/i);
  const faq: RespuestaLugares['faq'] = [
    {
      q: '¿Dónde comer en Buenos Aires?',
      a: `En la guía hay ${join(rubros.map((x) => `${x.n} de ${x.r.label.toLowerCase()}`))}, con barrio y mapa. Los barrios con más lugares son ${join(barrios.slice(0, 3).map(([b, n]) => `${b} (${n})`))}. Las pizzerías, los bodegones, las parrillas y los bares notables tienen su propia lista más abajo.`,
    },
    {
      q: '¿Qué sellos tienen los lugares para comer?',
      a: `Solo sellos de listas abiertas y con fecha: ${join(frasesDeSellos(comer))} (de la Ciudad, los Restaurantes Icónicos y los Bares Notables). Cada ficha dice la distinción exacta y enlaza a su fuente (${join((['michelin', 'ranking', 'iconico', 'notable'] as const).filter((id) => conSello(comer, id).length > 0).map((id) => selloInfo(id).quien))}).`,
    },
    ...(estrellas.length > 0
      ? [{ q: '¿Qué restaurantes con estrella Michelin hay en Buenos Aires?', a: `En la guía: ${join(estrellas.map((p) => `${p.name} (${p.barrio})`))}, según la Guía Michelin Buenos Aires 2026.` }]
      : []),
    {
      q: '¿Cuánto sale y a qué hora abren?',
      a: 'No publicamos horarios ni precios porque cambian seguido. Antes de ir, confirmalo en el sitio oficial de cada lugar: lo enlazamos en su ficha.',
    },
    {
      q: '¿Cómo eligen los lugares?',
      a: 'Los elige Che, hagamos con fuente abierta y reciente, nunca de Google Maps. Los bares y restaurantes se vuelven a verificar seguido (la fecha está en cada ficha) y salen los que cierran.',
    },
  ];
  return { text, faq };
}

/** Respuesta directa de una lista por tipo (pizzerías, bodegones, bares notables…): cuántos hay, dónde y qué sellos. */
export function tipoRespuesta(t: TypePage): string {
  const list = placesOfType(t);
  const barrios = barriosDe(list);
  const sellos = frasesDeSellos(list);
  return `${t.question.replace(/^¿|\?$/g, '')}: la guía de Che, hagamos tiene ${list.length} ${t.short.toLowerCase()} en ${plural(barrios.length, 'barrio', 'barrios')}, sobre todo ${join(barrios.slice(0, 3).map(([b]) => b))}. ${sellos.length > 0 ? `Con sello abierto: ${join(sellos)}. ` : ''}Cada lugar tiene su ficha con fuente; sin horarios ni precios.`;
}

/** Pregunta extra de una lista por tipo: qué lugares de la lista tienen sello (solo si alguno lo tiene). */
export function tipoFaqSellos(t: TypePage): Array<{ q: string; a: string }> {
  const list = placesOfType(t);
  const con = list.filter((p) => sellosDe(p).length > 0);
  if (con.length === 0) return [];
  const detalle = (p: Place) => join(sellosDe(p).map((s) => s.detalle));
  const nombres = con.length <= 8 ? con.map((p) => `${p.name} (${detalle(p)})`) : con.slice(0, 8).map((p) => `${p.name} (${detalle(p)})`);
  return [
    {
      q: `¿Cuáles de estos lugares tienen sello?`,
      a: `${join(nombres)}${con.length > 8 ? `, entre otros ${con.length - 8}` : ''}. Los sellos salen de listas abiertas (Guía Michelin 2026, 50 Top Pizza, catálogo de Bares Notables y Restaurantes Icónicos de la Ciudad) y cada ficha enlaza a su fuente.`,
    },
  ];
}

/** Preguntas de una lista por tipo: las de siempre (typeFaq) con la de sellos a continuación de la segunda (3 a 5 en total). */
export function tipoFaq(t: TypePage): Array<{ q: string; a: string }> {
  const base = typeFaq(t);
  return [...base.slice(0, 2), ...tipoFaqSellos(t), ...base.slice(2)];
}
