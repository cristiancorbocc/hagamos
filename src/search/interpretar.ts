/**
 * Intérprete de preguntas del buscador (dueño, 21/12/2026: "que intente interpretar la pregunta del usuario a la
 * perfección"). Sin IA y sin red: lee la frase como la diría una persona ("qué hago un domingo con lluvia en Palermo",
 * "where to eat in San Telmo tonight") y la convierte en filtros que el sitio sabe aplicar: barrio, día, momento, tipo
 * de plan, gratis, con chicos y bajo techo. Lo que no es filtro ni palabra vacía queda como texto a buscar.
 *
 * Regla de verdad: solo se muestra como "Entendimos" lo que de verdad se aplica. Si algo no se puede filtrar con los
 * datos del sitio (con quién vas, presupuesto), se ignora en silencio en lugar de fingir que se tuvo en cuenta.
 */
import { addDays } from '../events/importer';

/** Sin acentos y en minúscula (la ñ también se aplana: "manana" y "mañana" son lo mismo). */
export const normalizar = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export type Cuando = 'hoy' | 'manana' | 'finde' | 'semana' | 'dia';
export type Momento = 'tarde' | 'noche';

export interface Tipo {
  clave: string;
  etiqueta: string;
  /** Tipos de lugar (PlaceKind) que cuentan. */
  lugares: readonly string[];
  /** Categorías de la agenda que cuentan. */
  agenda: readonly string[];
  /** Palabras que, si están en la ficha, también cuentan (tango puede ser una milonga o un show). */
  pistas?: readonly string[];
}

export interface Chip {
  clave: string;
  etiqueta: string;
  /** El pedazo de la frase original que lo disparó: tocar el chip lo saca de la búsqueda. */
  trozo: string;
}

export interface Interpretacion {
  /** Palabras que quedan para buscar en los textos (ya sin vacías ni filtros). */
  texto: string[];
  barrio?: string;
  cuando?: { clave: Cuando; desde: string; hasta: string; etiqueta: string };
  momento?: Momento;
  tipo?: Tipo;
  gratis: boolean;
  chicos: boolean;
  bajoTecho: boolean;
  idioma: 'es' | 'en';
  /** Lo que se entendió, en orden de lectura, para mostrarlo arriba de los resultados. */
  chips: Chip[];
  /** true si la frase tenía algo más que palabras sueltas (filtros o palabras vacías): es una pregunta. */
  esPregunta: boolean;
}

/* ------------------------------------------------------------------ tipos de plan */

const COMER = ['Restaurante', 'Parrilla', 'Bodegón', 'Pizzería'];
const BEBER = ['Café y bar', 'Bar notable', 'Coctelería', 'Cervecería', 'Terraza'];
const AIRE_LIBRE_LUGARES = ['Parque', 'Paseo', 'Mirador', 'Terraza', 'Feria y mercado'];
const AIRE_LIBRE_AGENDA = ['Paseo', 'Feria'];

/** Orden: lo más específico primero ("parrilla" antes que "comer"). */
export const TIPOS: ReadonlyArray<Tipo & { re: RegExp }> = [
  { clave: 'parrilla', etiqueta: 'Parrilla', re: /\b(parrillas?|asados?|steaks?|steakhouses?)\b/, lugares: ['Parrilla'], agenda: [] },
  { clave: 'pizza', etiqueta: 'Pizza', re: /\b(pizzas?|pizzerias?)\b/, lugares: ['Pizzería'], agenda: [] },
  { clave: 'helado', etiqueta: 'Helado', re: /\b(helados?|heladerias?|ice cream)\b/, lugares: ['Heladería'], agenda: [] },
  { clave: 'bodegon', etiqueta: 'Bodegón', re: /\bbodegon(es)?\b/, lugares: ['Bodegón'], agenda: [] },
  { clave: 'cerveza', etiqueta: 'Cerveza', re: /\b(cervezas?|cervecerias?|birras?|birrerias?|beers?|breweries|brewery)\b/, lugares: ['Cervecería'], agenda: [] },
  { clave: 'cocteles', etiqueta: 'Tragos', re: /\b(cocteles|cocktails?|cocteleria|tragos?|drinks?)\b/, lugares: ['Coctelería', 'Bar notable', 'Terraza'], agenda: [] },
  { clave: 'cafe', etiqueta: 'Café', re: /\b(cafes?|cafeterias?|merendar|merienda|coffee|brunch|desayunar|desayuno)\b/, lugares: ['Café y bar', 'Café de especialidad', 'Bar notable'], agenda: [] },
  { clave: 'stand-up', etiqueta: 'Stand-up', re: /\b(stand ?-?up|comedia|humor|comedy)\b/, lugares: ['Stand-up'], agenda: [], pistas: ['stand-up', 'stand up', 'humor', 'comedia'] },
  { clave: 'tango', etiqueta: 'Tango', re: /\b(tangos?|milongas?)\b/, lugares: ['Milonga'], agenda: [], pistas: ['tango', 'milonga'] },
  { clave: 'teatro', etiqueta: 'Teatro', re: /\b(teatros?|obras? de teatro|theaters?|theatres?|musical(es)?)\b/, lugares: ['Teatro'], agenda: ['Teatro'] },
  { clave: 'musica', etiqueta: 'Música en vivo', re: /\b(recital(es)?|conciertos?|musica en vivo|en vivo|shows? de musica|bandas?|live music|concerts?|jazz|rock)\b/, lugares: ['Música en vivo', 'Peña'], agenda: ['Música'] },
  { clave: 'bailar', etiqueta: 'Para bailar', re: /\b(bailar|boliches?|discotecas?|fiestas?|parties|party|clubbing|dancing|dance)\b/, lugares: ['Boliche', 'Milonga', 'Peña'], agenda: ['Fiesta', 'Danza'] },
  { clave: 'museo', etiqueta: 'Museos y muestras', re: /\b(museos?|museums?|muestras?|exposiciones|exposicion|exhibitions?|arte|art|galerias?)\b/, lugares: ['Museo', 'Cultura'], agenda: ['Exposición'] },
  { clave: 'cine', etiqueta: 'Cine', re: /\b(cines?|peliculas?|movies?|cinema)\b/, lugares: [], agenda: ['Cine'] },
  { clave: 'feria', etiqueta: 'Ferias y mercados', re: /\b(ferias?|mercados?|markets?|fairs?)\b/, lugares: ['Feria y mercado'], agenda: ['Feria'] },
  { clave: 'vista', etiqueta: 'Vistas', re: /\b(mirador(es)?|vistas?|views?|terrazas?|rooftops?)\b/, lugares: ['Mirador', 'Terraza'], agenda: [] },
  { clave: 'aire-libre', etiqueta: 'Al aire libre', re: /\b(al aire libre|aire libre|outdoors?|parques?|plazas?|parks?|picnic|verde)\b/, lugares: AIRE_LIBRE_LUGARES, agenda: AIRE_LIBRE_AGENDA },
  { clave: 'paseo', etiqueta: 'Para pasear', re: /\b(pasear|paseos?|caminar|caminata|recorrer|walks?|walking)\b/, lugares: ['Paseo', 'Parque'], agenda: ['Paseo'] },
  { clave: 'bar', etiqueta: 'Bares', re: /\b(bares|bar|tomar algo|tomar una|after ?office|pubs?)\b/, lugares: BEBER, agenda: [] },
  { clave: 'comer', etiqueta: 'Para comer', re: /\b(comer|cenar|almorzar|cena|almuerzo|restaurantes?|restaurants?|restos?|morfar|eat|eating|food|dinner|lunch|gastronomia|comida)\b/, lugares: COMER, agenda: ['Gastronomía'] },
  { clave: 'deporte', etiqueta: 'Deporte y aventura', re: /\b(deportes?|aventura|futbol|sports?|kayak|bici|bicicleta)\b/, lugares: ['Deporte y aventura'], agenda: ['Deporte'] },
  { clave: 'clases', etiqueta: 'Clases', re: /\b(clases?|taller(es)?|cursos?|classes|workshops?)\b/, lugares: ['Clases'], agenda: [] },
];

/** Lugares que tienen sentido de noche (sin horario garantizado: igual se pide confirmar en la fuente). */
export const LUGARES_DE_NOCHE = [...COMER, ...BEBER, 'Boliche', 'Milonga', 'Peña', 'Música en vivo', 'Stand-up', 'Teatro'];

/* ------------------------------------------------------------------ cuándo */

const DIAS: ReadonlyArray<{ re: RegExp; dia: number; etiqueta: string }> = [
  { re: /\b(el |este |esta |el proximo |this )?(domingo|sunday)\b/, dia: 0, etiqueta: 'Domingo' },
  { re: /\b(el |este |esta |el proximo |this )?(lunes|monday)\b/, dia: 1, etiqueta: 'Lunes' },
  { re: /\b(el |este |esta |el proximo |this )?(martes|tuesday)\b/, dia: 2, etiqueta: 'Martes' },
  { re: /\b(el |este |esta |el proximo |this )?(miercoles|wednesday)\b/, dia: 3, etiqueta: 'Miércoles' },
  { re: /\b(el |este |esta |el proximo |this )?(jueves|thursday)\b/, dia: 4, etiqueta: 'Jueves' },
  { re: /\b(el |este |esta |el proximo |this )?(viernes|friday)\b/, dia: 5, etiqueta: 'Viernes' },
  { re: /\b(el |este |esta |el proximo |this )?(sabado|saturday)\b/, dia: 6, etiqueta: 'Sábado' },
];

const diaDeSemana = (iso: string) => new Date(`${iso}T12:00:00Z`).getUTCDay();

function finde(today: string): [string, string] {
  const d = diaDeSemana(today);
  if (d === 0) return [today, today];
  const sabado = addDays(today, (6 - d + 7) % 7);
  return [sabado, addDays(sabado, 1)];
}

/* ------------------------------------------------------------------ palabras vacías */

const VACIAS = new Set(
  [
    // español
    'que', 'q', 'hago', 'hacer', 'hacemos', 'hay', 'puedo', 'podemos', 'se', 'puede', 'donde', 'adonde', 'cual', 'cuales', 'como', 'cuando',
    'quiero', 'queremos', 'quisiera', 'quisieramos', 'busco', 'buscamos', 'necesito', 'recomendame', 'recomendas', 'recomendacion', 'recomendaciones', 'recomienda', 'sugerime',
    'ir', 'vamos', 'salir', 'salida', 'algo', 'alguna', 'algun', 'algunos', 'algunas', 'cosas', 'cosa', 'lugar', 'lugares', 'plan', 'planes',
    'opciones', 'ideas', 'idea', 'actividades', 'actividad', 'para', 'por', 'en', 'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas',
    'de', 'del', 'al', 'a', 'y', 'o', 'e', 'con', 'mi', 'mis', 'me', 'nos', 'te', 'lo', 'le', 'les', 'es', 'son', 'esta', 'este', 'estoy',
    'estamos', 'muy', 'mas', 'bien', 'bueno', 'buena', 'buenos', 'lindo', 'linda', 'lindos', 'lindas', 'copado', 'copada', 'piola', 'mejor',
    'mejores', 'top', 'cerca', 'zona', 'barrio', 'ciudad', 'aires', 'caba', 'ba', 'bsas', 'argentina', 'hoy', 'che', 'hola', 'gracias',
    'tengo', 'tenemos', 'tomar', 'beber', 'tiempo', 'libre', 'dia', 'dias', 'novia', 'novio', 'pareja', 'amigos', 'amigas', 'amiga', 'amigo', 'familia',
    'solo', 'sola', 'turista', 'turistas', 'visita', 'visitar', 'conocer', 'ver', 'barato', 'barata', 'economico', 'economica', 'sin',
    // inglés
    'what', 'whats', 'where', 'to', 'do', 'things', 'thing', 'in', 'the', 'a', 'an', 'and', 'or', 'with', 'for', 'of', 'on', 'at', 'is',
    'are', 'can', 'i', 'we', 'my', 'our', 'best', 'good', 'nice', 'cool', 'some', 'places', 'place', 'buenos', 'near', 'around', 'visit',
    'see', 'go', 'going', 'should', 'recommend', 'recommendations', 'ideas', 'activities', 'tourist', 'tourists', 'friends', 'partner',
    'girlfriend', 'boyfriend', 'family', 'cheap', 'city',
  ].map(normalizar),
);

/** ¿Es una palabra que no dice qué se busca (“qué”, “para”, “lugar”)? `w` va normalizada. */
export const esPalabraVacia = (w: string) => VACIAS.has(w);

/** Palabras que delatan inglés (para medir de dónde vienen las preguntas). */
const INGLES = /\b(what|where|things to do|tonight|today|tomorrow|weekend|free|eat|with kids|rain|rainy|museum|park|bar|bars|best|near)\b/;

/* ------------------------------------------------------------------ barrios */

/** Apodos comunes que apuntan a un barrio que existe en los datos (solo se usan si ese barrio está). */
const APODOS: Record<string, string> = {
  boca: 'La Boca',
  'palermo soho': 'Palermo',
  'palermo hollywood': 'Palermo',
  'palermo chico': 'Palermo',
  abasto: 'Balvanera',
  'plaza serrano': 'Palermo',
  'san telmo': 'San Telmo',
  'puerto madero': 'Puerto Madero',
};

const escapar = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Lee la frase. `barrios` son los nombres tal como están en los datos del sitio; `today` es AAAA-MM-DD en Buenos Aires.
 */
export function interpretar(original: string, barrios: readonly string[], today: string): Interpretacion {
  let resto = ` ${normalizar(original).replace(/[¿?¡!.,;:()"']/g, ' ').replace(/\s+/g, ' ').trim()} `;
  const chips: Chip[] = [];
  const out: Interpretacion = { texto: [], gratis: false, chicos: false, bajoTecho: false, idioma: INGLES.test(resto) ? 'en' : 'es', chips, esPregunta: false };

  /** Saca el primer match de `re` y devuelve el pedazo original (con acentos) para el chip. */
  const sacar = (re: RegExp): string | null => {
    const m = re.exec(resto);
    if (!m) return null;
    resto = `${resto.slice(0, m.index)} ${resto.slice(m.index + m[0].length)} `;
    return trozoOriginal(original, m[0].trim());
  };

  // 1. Barrio: el nombre más largo primero ("Villa Crespo" antes que "Villa").
  const candidatos = new Map<string, string>();
  for (const b of barrios) if (b.trim()) candidatos.set(normalizar(b.trim()), b.trim());
  const existentes = new Set(candidatos.values());
  for (const [apodo, barrio] of Object.entries(APODOS)) if (existentes.has(barrio)) candidatos.set(apodo, barrio);
  for (const clave of [...candidatos.keys()].sort((a, b) => b.length - a.length)) {
    const t = sacar(new RegExp(`\\b${escapar(clave)}\\b`));
    if (t) {
      out.barrio = candidatos.get(clave);
      chips.push({ clave: 'barrio', etiqueta: out.barrio!, trozo: t });
      break;
    }
  }

  // 2. Cuándo. "Tonight" es hoy y noche a la vez.
  let t = sacar(/\b(tonight|esta noche)\b/);
  if (t) {
    out.cuando = { clave: 'hoy', desde: today, hasta: today, etiqueta: 'Hoy' };
    out.momento = 'noche';
    chips.push({ clave: 'cuando', etiqueta: 'Hoy a la noche', trozo: t });
  }
  if (!out.cuando && (t = sacar(/\b(hoy|today|ahora|right now)\b/))) {
    out.cuando = { clave: 'hoy', desde: today, hasta: today, etiqueta: 'Hoy' };
    chips.push({ clave: 'cuando', etiqueta: 'Hoy', trozo: t });
  }
  // "mañana" es el día siguiente, salvo "a la mañana" / "por la mañana" (la franja del día, que se ignora).
  sacar(/\b(a|por|de) la manana\b|\bin the morning\b/);
  if (!out.cuando && (t = sacar(/\b(pasado manana)\b/))) {
    const d = addDays(today, 2);
    out.cuando = { clave: 'dia', desde: d, hasta: d, etiqueta: 'Pasado mañana' };
    chips.push({ clave: 'cuando', etiqueta: 'Pasado mañana', trozo: t });
  }
  if (!out.cuando && (t = sacar(/\b(manana|tomorrow)\b/))) {
    const d = addDays(today, 1);
    out.cuando = { clave: 'manana', desde: d, hasta: d, etiqueta: 'Mañana' };
    chips.push({ clave: 'cuando', etiqueta: 'Mañana', trozo: t });
  }
  if (!out.cuando && (t = sacar(/\b(este |el |this )?(fin de semana|finde|weekend)\b/))) {
    const [desde, hasta] = finde(today);
    out.cuando = { clave: 'finde', desde, hasta, etiqueta: 'Este finde' };
    chips.push({ clave: 'cuando', etiqueta: 'Este finde', trozo: t });
  }
  if (!out.cuando && (t = sacar(/\b(esta semana|this week)\b/))) {
    out.cuando = { clave: 'semana', desde: today, hasta: addDays(today, 6), etiqueta: 'Esta semana' };
    chips.push({ clave: 'cuando', etiqueta: 'Esta semana', trozo: t });
  }
  if (!out.cuando) {
    for (const d of DIAS) {
      if ((t = sacar(d.re))) {
        const fecha = addDays(today, (d.dia - diaDeSemana(today) + 7) % 7);
        out.cuando = { clave: 'dia', desde: fecha, hasta: fecha, etiqueta: d.etiqueta };
        chips.push({ clave: 'cuando', etiqueta: d.etiqueta, trozo: t });
        break;
      }
    }
  }

  // 3. Momento del día.
  if (!out.momento && (t = sacar(/\b(a la |de |por la |at )?(noche|night|nocturno|nocturna)\b/))) {
    out.momento = 'noche';
    chips.push({ clave: 'momento', etiqueta: 'A la noche', trozo: t });
  }
  if (!out.momento && (t = sacar(/\b(a la |por la |esta |in the |this )tarde\b|\b(afternoon)\b/))) {
    out.momento = 'tarde';
    chips.push({ clave: 'momento', etiqueta: 'A la tarde', trozo: t });
  }

  // 4. Gratis, con chicos, con lluvia.
  if ((t = sacar(/\b(gratis|gratuitos?|gratuitas?|sin pagar|free|sin gastar)\b/))) {
    out.gratis = true;
    chips.push({ clave: 'gratis', etiqueta: 'Gratis', trozo: t });
  }
  if ((t = sacar(/\b(con |para |with )?(los |las |mis |my |the )?(chicos|chicas|ninos|ninas|nenes|nenas|hijos|hijas|kids|children|familia con chicos|bebes)\b|\ben familia\b/))) {
    out.chicos = true;
    chips.push({ clave: 'chicos', etiqueta: 'Con chicos', trozo: t });
  }
  if ((t = sacar(/\b(si |con |cuando |when it |if it )?(llueve|lluvia|lloviendo|rain|rains|raining|rainy|bajo techo|indoor|indoors|techado|adentro)\b/))) {
    out.bajoTecho = true;
    chips.push({ clave: 'techo', etiqueta: 'Bajo techo', trozo: t });
  }

  // 5. Tipo de plan (uno solo: el más específico que aparezca).
  for (const tipo of TIPOS) {
    if ((t = sacar(tipo.re))) {
      out.tipo = { clave: tipo.clave, etiqueta: tipo.etiqueta, lugares: tipo.lugares, agenda: tipo.agenda, pistas: tipo.pistas };
      chips.push({ clave: 'tipo', etiqueta: tipo.etiqueta, trozo: t });
      break;
    }
  }
  // Bajo techo + al aire libre se contradicen: gana el pedido explícito de techo.
  if (out.bajoTecho && out.tipo?.clave === 'aire-libre') {
    out.tipo = undefined;
    const i = chips.findIndex((c) => c.clave === 'tipo');
    if (i >= 0) chips.splice(i, 1);
  }

  // 6. Lo que queda: palabras útiles (sin vacías, sin sueltas de una letra).
  const palabras = resto.split(/\s+/).filter(Boolean);
  out.texto = palabras.filter((w) => w.length > 1 && !VACIAS.has(w));
  out.esPregunta = chips.length > 0 || out.texto.length < palabras.length;
  // Orden de lectura en pantalla: qué, dónde, cuándo, momento, condiciones.
  const orden = ['tipo', 'barrio', 'cuando', 'momento', 'gratis', 'chicos', 'techo'];
  chips.sort((a, b) => orden.indexOf(a.clave) - orden.indexOf(b.clave));
  return out;
}

/** Busca en la frase original (con acentos) el pedazo que normalizado da `normalizado`. */
function trozoOriginal(original: string, normalizado: string): string {
  const palabras = original.split(/\s+/);
  const n = normalizado.split(' ').length;
  for (let i = 0; i + n <= palabras.length; i++) {
    const cand = palabras.slice(i, i + n).join(' ');
    if (normalizar(cand).replace(/[¿?¡!.,;:()"']/g, '') === normalizado) return cand.replace(/[¿?¡!.,;:()"']/g, '');
  }
  return normalizado;
}

/** Saca un pedazo de la frase (al tocar un chip): respeta el resto tal como lo escribió la persona. */
export function quitarTrozo(q: string, trozo: string): string {
  // Se va también la palabrita que lo une (“en Palermo”, “el domingo”, “in San Telmo”), para que no quede colgando.
  const re = new RegExp(`(^|\\s)(?:(?:en|el|la|los|las|de|del|para|por|con|un|una|in|on|at|this|este|esta)\\s+)?${escapar(trozo)}(?=\\s|[¿?¡!.,;:]|$)`, 'i');
  return q.replace(re, ' ').replace(/\s+/g, ' ').trim();
}

/* ------------------------------------------------------------------ texto libre */

/** "museos" encuentra "Museo", "bares" encuentra "bar": raíz simple de plural. */
export const raiz = (w: string) => (w.length > 4 && w.endsWith('es') ? w.slice(0, -2) : w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w);

/** Cuántas de las palabras aparecen en el texto (por raíz). */
export function aciertos(palabras: readonly string[], texto: string): number {
  if (!palabras.length) return 0;
  const hay = normalizar(texto);
  return palabras.reduce((n, w) => n + (hay.includes(raiz(w)) ? 1 : 0), 0);
}

/* ------------------------------------------------------------------ medición */

/**
 * El texto buscado, limpio para Analytics (dueño, 21/12/2026: "sí, guardalo"). Minúsculas, sin acentos, ≤40 letras.
 * Si parece un dato personal (mail, teléfono, documento, dirección web) no se manda: queda "(oculto)".
 */
export function terminoParaMedir(q: string): string {
  const t = normalizar(q).replace(/\s+/g, ' ').trim();
  if (!t) return '';
  if (/@|https?:|www\.|\.com\b/.test(t)) return '(oculto)';
  if ((t.match(/\d/g) ?? []).length >= 5) return '(oculto)';
  return t.replace(/[^a-z0-9ñ ¿?¡!-]/g, '').slice(0, 40).trim();
}
