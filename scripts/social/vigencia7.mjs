// Vigencia de 7 días (dueño, 08/12/2026): "el video sigue en circulación y capaz alguien lo ve el viernes, cuando el
// fin de semana ya cerró. Que haga sentido con el contexto por lo menos 7 días". TikTok junta la mayor parte de sus
// vistas en semanas y un Short de YouTube tiene vida media de ~10 días: cada pieza tiene que servirle a quien la vea
// una semana después.
//
// Desde VIGENCIA7_DESDE validate.mjs frena:
// 1. Palabras que caducan: "hoy", "esta noche", "mañana" (el día), "este finde", "este sábado", "finde largo",
//    "últimos días"… (se permite "qué hacer hoy" / "agenda de hoy": la web se actualiza sola).
//    En su lugar, el momento genérico: "un sábado a la tarde", "para el finde", "los domingos", "si llueve".
// 2. Fechas explícitas (5/12, 13 de diciembre) anteriores a la fecha de la pieza + 7 días ("hasta el 31/12" sí).
// 3. Eventos de la agenda que no tienen función 7 días después de publicada la pieza (un recital del sábado no;
//    una feria de todos los domingos o una muestra hasta fin de mes, sí). Lo puntual vive en la web.
import { textosDe } from './contexto-temporal.mjs';
import { rigeDesde } from './sello-humano.mjs';
import { eventosDelPost, proximoDia } from './threads.mjs';

export const VIGENCIA_DIAS = 7;
/** Fecha y hora del primer turno con la regla (dueño, 08/12: "desde la próxima publicación"). */
export const VIGENCIA7_DESDE = '2026-12-08T15:30';

const DIAS = 'lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo';
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
/** Frases que siguen valiendo siempre: la web muestra la agenda del día en que entrás. */
const PERMITIDAS = /(?:qu[eé] hacer|agenda de|planes de|planes para) hoy/giu;
/** [expresión, por qué caduca]. */
export const CADUCAN = [
  // "hoy" del día (no el "hoy" de "y hoy es un bar notable", que no caduca): al empezar la frase o con para/de/si/desde,
  // o seguido de un día, "a la", "es el", "hay", "arranca".
  [new RegExp(String.raw`(?:^|[\n:·¿¡!?.]\s*|(?<!\p{L})(?:para|de|si|desde|hasta|solo)\s+)hoy(?!\p{L})|(?<!\p{L})hoy\s+(?:${DIAS}|a la|es el|es la|hay|arranca|empieza|abre|cierra|toca)(?!\p{L})`, 'imu'), '"hoy"'],
  [/(?<!\p{L})esta (?:noche|tarde|semana)(?!\p{L})/iu, '"esta noche/tarde/semana"'],
  [/(?<!\p{L})esta mañana(?!\p{L})/iu, '"esta mañana"'],
  [/(?<!(?:^|[^\p{L}])(?:la|esta|de|por|a|pasado|las|una)\s)(?<!\p{L})mañana(?!\p{L})/iu, '"mañana" (el día siguiente)'],
  [new RegExp(`(?<!\\p{L})este (?:finde|fin de semana|mes|${DIAS})(?!\\p{L})`, 'iu'), '"este finde / este sábado"'],
  [/(?<!\p{L})(?:finde|fin de semana) (?:largo|xl|extra ?largo)(?!\p{L})/iu, '"finde largo"'],
  // "puente" en minúscula (el fin de semana largo); "Puente Alsina" o "Puente Transbordador" son lugares.
  [/(?<!\p{L})puente(?!\p{L})(?!\s+\p{Lu})/u, '"puente"'],
  [/(?<!\p{L})(?:[uú]ltimos? d[ií]as?|[uú]ltima semana|arranca hoy|empieza hoy|ahora mismo|en este momento)(?!\p{L})/iu, '"últimos días / ahora mismo"'],
];

const sumarDias = (fecha, n) => new Date(Date.parse(`${fecha}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

/** Fechas explícitas del texto (5/12, 13 de diciembre) como AAAA-MM-DD, con el año más cercano a la pieza. */
export function fechasDelTexto(texto, fecha) {
  const anio = Number(fecha.slice(0, 4));
  const mesPieza = Number(fecha.slice(5, 7));
  const out = [];
  const armar = (d, m) => {
    if (d < 1 || d > 31 || m < 1 || m > 12) return;
    const y = m < mesPieza - 6 ? anio + 1 : m > mesPieza + 6 ? anio - 1 : anio;
    out.push(`${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
  };
  for (const x of texto.matchAll(/(?<![\d/])(\d{1,2})\/(\d{1,2})(?![\d/])/g)) armar(Number(x[1]), Number(x[2]));
  for (const x of texto.matchAll(new RegExp(`(?<!\\d)(\\d{1,2}) de (${MESES.join('|')})`, 'giu'))) armar(Number(x[1]), MESES.indexOf(x[2].toLowerCase()) + 1);
  return out;
}

/**
 * Actividades "solo web" (dueño, 08/12/2026: "No lo publiques en redes sociales. Sólo agregalo a la web"): las que
 * tienen `redes: false` en la agenda (p. ej. propuestas que llegan por mail) no salen en ninguna red, ni como fuente
 * de la pieza ni nombradas en sus textos. Rige siempre, sin fecha de inicio.
 */
export function soloWebProblems(post, { agenda = [] } = {}) {
  const e = [];
  const soloWeb = agenda.filter((ev) => ev && ev.redes === false);
  if (!soloWeb.length) return e;
  const ids = new Set((post.sources ?? []).map((x) => String(x).split('#')[1]).filter(Boolean));
  if (/^https:\/\//.test(post.link ?? '')) for (const ev of eventosDelPost(post, soloWeb)) if (!ev.faltante) ids.add(ev.id);
  const texto = textosDe(post).toLowerCase();
  for (const ev of soloWeb) {
    const clave = (ev.title ?? '').split(':')[0].trim().toLowerCase();
    if (ids.has(ev.id) || (clave.length >= 8 && texto.includes(clave)))
      e.push(`solo web: "${ev.title}" está marcada redes: false (dueño, 08/12/2026); va en la web, no en redes`);
  }
  return e;
}

/** Problemas de vigencia de una pieza (vacío = le sirve a quien la vea hasta 7 días después). */
export function vigencia7Problems(post, { agenda = [] } = {}) {
  if (!rigeDesde(post, VIGENCIA7_DESDE)) return [];
  const e = [];
  const texto = textosDe(post).replace(PERMITIDAS, '');
  for (const [re, que] of CADUCAN) {
    const m = texto.match(re);
    if (m) e.push(`vigencia 7 días: dice ${que} ("…${texto.slice(Math.max(0, m.index - 20), m.index + m[0].length + 20).replace(/\s+/g, ' ')}…"): quien lo vea en una semana no lo entiende; usá el momento genérico ("un sábado a la tarde", "para el finde", "si llueve")`);
  }
  const limite = sumarDias(post.date, VIGENCIA_DIAS);
  for (const f of new Set(fechasDelTexto(texto, post.date))) if (f < limite) e.push(`vigencia 7 días: nombra la fecha ${f.slice(8)}/${f.slice(5, 7)}, que vence antes de ${limite.slice(8)}/${limite.slice(5, 7)}`);
  if (/^https:\/\//.test(post.link ?? '')) {
    for (const ev of eventosDelPost(post, agenda)) {
      if (ev.faltante) continue;
      if (!proximoDia(ev, limite)) e.push(`vigencia 7 días: "${ev.title}" no tiene funciones después del ${limite.slice(8)}/${limite.slice(5, 7)}; en redes van planes que sigan vigentes una semana (lo puntual vive en la web)`);
    }
  }
  return e;
}
