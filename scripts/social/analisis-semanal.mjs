// Análisis semanal de contenido (dueño, 28/12/2026: «todos los lunes un análisis sobre el contenido que hicimos la
// semana pasada y el contenido lifetime… para evaluar y armar diferentes tipos de pruebas a lo largo de la semana»).
// Una página, en criollo: semana de lunes a domingo contra la anterior y contra toda la historia, qué repetir, qué
// aflojar y las pruebas de la semana, que quedan abiertas en content/social/pruebas.json (el plan les reserva el turno).
// Cada red se compara contra SU mediana de siempre (1 = lo normal de esa red): así TikTok no tapa a YouTube.
//   node scripts/social/analisis-semanal.mjs [--hoy AAAA-MM-DD] [--abrir] [--salida archivo.md]
//     --abrir: además completa las pruebas de la semana (lo usa semanal.yml, que guarda en el repo)
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fechaBA } from '../../src/lib/fechaBA.ts';
import { ganchoDe, observacionesPorRed } from './analyze-learnings.mjs';
import { publicaciones } from './historial.mjs';
import { MAX_PRUEBAS, PRUEBAS, evaluarPrueba, medidasDe, problemasDePruebas, sumarDias } from './plan-dia.mjs';

export const CARPETA = 'content/social/semanal';
/** Con menos piezas que esto un grupo es una pista, no una conclusión. */
export const MIN_FIRME = 5;
/** Por debajo de esto (veces lo normal) la red no la mostró. */
export const CASI_CERO = 0.25;
const RED = { tiktok: 'TikTok', youtube: 'YouTube', instagram: 'Instagram' };
const MEDIBLES = ['tiktok', 'youtube'];

export const mediana = (xs) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b), m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const uno = (x) => (Math.round(x * 10) / 10).toFixed(1).replace('.', ',');
const dm = (f) => `${f.slice(8, 10)}/${f.slice(5, 7)}`;
const num = (x) => Math.round(x).toLocaleString('es-AR');

/** Lunes a domingo de la semana pasada (y la anterior) para el día `hoy`. */
export function semanas(hoy) {
  const dow = (new Date(`${hoy}T12:00:00Z`).getUTCDay() + 6) % 7; // lunes 0
  const lunes = sumarDias(hoy, -dow - 7);
  return { desde: lunes, hasta: sumarDias(lunes, 6), antesDesde: sumarDias(lunes, -7), antesHasta: sumarDias(lunes, -1) };
}

/** Suma a cada fila `veces`: sus vistas contra la mediana de siempre de su red. */
export function conVeces(filas) {
  const base = Object.fromEntries(Object.keys(RED).map((r) => [r, mediana(filas.filter((f) => f.red === r).map((f) => f.vistas))]));
  return { base, filas: filas.filter((f) => base[f.red] > 0).map((f) => ({ ...f, fecha: f.stem.slice(0, 10), veces: f.vistas / base[f.red] })) };
}

/** Grupos por una dimensión: piezas (no filas) y cuántas veces lo normal rinden (mediana), de mejor a peor. */
export function agruparVeces(filas, dim) {
  const m = new Map();
  for (const f of filas) if (f[dim]) m.set(f[dim], [...(m.get(f[dim]) ?? []), f]);
  return [...m.entries()]
    .map(([valor, xs]) => ({ valor, n: new Set(xs.map((x) => x.stem)).size, veces: mediana(xs.map((x) => x.veces)) }))
    .sort((a, b) => b.veces - a.veces);
}

/**
 * Pruebas posibles: un solo cambio cada una, sobre un molde que el robot sabe armar. Se abre la primera cuyo molde rinde
 * peor (ahí hay más para ganar) y que todavía no se probó. Para sumar ideas, agregá una línea.
 */
export const CATALOGO = [
  { id: 'sin-sufrir-pregunta', molde: 'sin-sufrir', hipotesis: 'Una pregunta con intriga frena más que «X sin sufrir».', cambio: 'El gancho de «sin sufrir» es una pregunta que nombra el lugar completo (no «X sin sufrir»). Todo lo demás igual.' },
  { id: 'numeros-pregunta', molde: 'ciudad-numeros', hipotesis: 'El dato más raro en forma de pregunta frena más que «X en números».', cambio: 'El gancho de «en números» pregunta por el dato más raro y nombra el lugar completo. Todo lo demás igual.' },
  { id: 'barrio-que-no-foto', molde: 'barrio-que-no', hipotesis: 'El engaño «¿Esto es…?» funciona más cuando la foto parece de otro país.', cambio: '«Barrio que no» compara siempre con un lugar de afuera del país («¿Esto es una catedral europea?»). Todo lo demás igual.' },
  { id: 'a-o-b-cotidiano', molde: 'a-o-b', hipotesis: 'Elegir entre dos lugares de comer da más ganas de opinar que entre dos museos.', cambio: '«A o B» enfrenta dos lugares para comer o tomar algo, con el nombre completo de los dos. Todo lo demás igual.' },
  { id: 'se-termina-fecha', molde: 'se-termina', hipotesis: 'Decir el día exacto en el gancho apura más que «se terminan».', cambio: 'El gancho de «se termina» dice el día («Hasta el domingo: 3 planes gratis»). Todo lo demás igual.' },
  { id: 'mito-cotidiano', molde: 'mito-o-verdad', hipotesis: 'Un mito que todos repiten engancha más que un dato de historia.', cambio: '«Mito o verdad» usa una creencia porteña que la gente repite hoy, con fuente oficial. Todo lo demás igual.' },
  { id: 'de-que-barrio-dificil', molde: 'de-que-barrio', hipotesis: 'Avisar que casi nadie acierta hace que se queden a ver la respuesta.', cambio: 'El gancho de «¿De qué barrio es?» desafía («La tercera es la difícil: ¿de qué barrio es?»). Todo lo demás igual.' },
  { id: 'escapada-hora', molde: 'escapada-sin-auto', hipotesis: 'El tiempo de viaje en el gancho rinde más que el nombre solo.', cambio: 'El gancho de «escapada sin auto» dice el nombre completo y cuánto se tarda en tren o micro, con la fuente. Todo lo demás igual.' },
];

/** Completa hasta MAX_PRUEBAS con ideas del catálogo que no se probaron (puro). Devuelve solo las nuevas. */
export function pruebasNuevas({ filas, pruebas = [], hoy, catalogo = CATALOGO, max = MAX_PRUEBAS }) {
  const abiertas = pruebas.filter((p) => p.estado === 'abierta');
  const rinde = new Map(agruparVeces(filas, 'molde').map((g) => [g.valor, g.veces]));
  const ideas = catalogo
    .filter((c) => !pruebas.some((p) => p.id === c.id) && !abiertas.some((p) => p.aplica.molde === c.molde))
    .sort((a, b) => (rinde.get(a.molde) ?? 1) - (rinde.get(b.molde) ?? 1));
  const nuevas = [];
  for (const c of ideas) {
    if (abiertas.length + nuevas.length >= max) break;
    // La red con más piezas medidas de ese molde; la meta es 30 % más que lo que ese molde hace siempre en esa red.
    const de = MEDIBLES.map((red) => ({ red, xs: filas.filter((f) => f.red === red && f.molde === c.molde).map((f) => f.vistas) })).sort((a, b) => b.xs.length - a.xs.length)[0];
    if (de.xs.length < 3) continue;
    const inicio = sumarDias(hoy, 3); // la rutina escribe con 48 h de anticipación
    nuevas.push({
      id: c.id, hipotesis: c.hipotesis, cambio: c.cambio, aplica: { molde: c.molde }, red: de.red, campo: 'vistas', horas: 48,
      umbral: Math.max(1, Math.round(mediana(de.xs) * 1.3)), piezas: 4, aciertos: 3, inicio, lectura: sumarDias(inicio, 13), estado: 'abierta', decision: null,
    });
  }
  return nuevas;
}

const flecha = (a, b) => (a == null || b == null ? '' : a > b * 1.05 ? ' ▲' : a < b * 0.95 ? ' ▼' : ' =');

/** El informe (puro): `filas` de observacionesPorRed, `ganchos` stem → texto, `escritas` stem → fecha de la cola. */
export function informe({ hoy, filas, ganchos = {}, escritas = [], pruebas = [], nuevas = [], sinTexto = null }) {
  const s = semanas(hoy);
  const { base, filas: todas } = conVeces(filas);
  const en = (a, b) => todas.filter((f) => f.fecha >= a && f.fecha <= b);
  const sem = en(s.desde, s.hasta), antes = en(s.antesDesde, s.antesHasta);
  const g = (f) => ganchos[f.stem] || f.stem;
  const tot = escritas.filter((x) => x >= s.desde && x.slice(0, 10) <= s.hasta).length;
  const L = [`# Contenido de la semana ${dm(s.desde)} al ${dm(s.hasta)}`, ''];

  const vs = mediana(sem.map((f) => f.veces)), va = mediana(antes.map((f) => f.veces));
  const buenos = agruparVeces(todas, 'molde').filter((x) => x.n >= MIN_FIRME && x.valor !== 'sin-molde');
  L.push('## En tres líneas', '');
  L.push(sem.length ? `- La semana rindió **${uno(vs)} veces lo normal**${va == null ? '' : ` (la anterior, ${uno(va)})`}. 1 es la pieza del medio de toda nuestra historia en esa red.` : '- La semana todavía no tiene piezas medidas.');
  if (sem.length) { const m = [...sem].sort((a, b) => b.veces - a.veces)[0]; L.push(`- La mejor: **«${g(m)}»**, ${num(m.vistas)} vistas en ${RED[m.red]} (${uno(m.veces)} veces lo normal).`); }
  if (buenos.length > 1) L.push(`- De siempre, el molde que más rinde es **${buenos[0].valor}** (${uno(buenos[0].veces)}) y el que menos, **${buenos.at(-1).valor}** (${uno(buenos.at(-1).veces)}).`);

  L.push('', '## Semana pasada, semana anterior y toda la historia', '', 'Vistas de la pieza del medio (mediana), con 24 horas o más de publicada.', '', '| Red | Semana pasada | Anterior | Toda la historia |', '|---|---|---|---|');
  for (const red of Object.keys(RED)) {
    const de = (xs) => xs.filter((f) => f.red === red).map((f) => f.vistas);
    const [a, b, c] = [de(sem), de(antes), de(todas)];
    const cel = (xs) => (xs.length ? `${num(mediana(xs))} (${xs.length} piezas)` : 'sin medir');
    L.push(`| ${RED[red]} | ${cel(a)}${flecha(mediana(a), mediana(b))} | ${cel(b)} | ${cel(c)} |`);
  }
  const huecos = Object.keys(RED).map((red) => [red, sem.filter((f) => f.red === red).length]).filter(([, n]) => tot && n < tot * 0.8);
  if (huecos.length) L.push('', `Ojo: de ${tot} piezas de la semana, ${huecos.map(([r, n]) => `en ${RED[r]} hay ${n} medidas`).join(' y ')}. Lo que falta no se publicó, no tiene captura o salió hace menos de 24 horas: no cuenta como malo.`);

  const top = (xs, t) => { L.push('', t, ''); for (const f of xs) L.push(`- «${g(f)}» · ${RED[f.red]} · ${num(f.vistas)} vistas · ${uno(f.veces)} veces lo normal · ${dm(f.fecha)} · ${f.molde}`); };
  // Casi cero no es una pieza floja: la red no la mostró (subida cortada, repetida o privada). Va aparte.
  const orden = sem.filter((f) => f.veces >= CASI_CERO).sort((a, b) => b.veces - a.veces);
  const apagadas = sem.filter((f) => f.veces < CASI_CERO);
  if (orden.length) { top(orden.slice(0, 5), '## Lo mejor de la semana'); top(orden.slice(5).slice(-5).reverse(), '## Lo que menos funcionó'); }
  if (apagadas.length) L.push('', `La red casi no mostró ${apagadas.length === 1 ? 'esta' : `estas ${apagadas.length}`} (no se juzga el contenido): ${apagadas.map((f) => `«${g(f)}» en ${RED[f.red]} (${num(f.vistas)} vistas)`).join(', ')}.`);
  top([...todas].sort((a, b) => b.veces - a.veces).slice(0, 5), '## Lo mejor de toda la historia');

  L.push('', '## Qué rinde: la semana contra toda la historia', '', `Veces lo normal (1 = lo normal de la red). Con menos de ${MIN_FIRME} piezas es una pista.`);
  for (const [dim, nombre] of [['molde', 'Molde'], ['gancho', 'Gancho'], ['turno', 'Momento'], ['mundo', 'Mundo (entretenimiento contra libre)']]) {
    const ds = new Map(agruparVeces(sem, dim).map((x) => [x.valor, x]));
    const siempre = agruparVeces(todas, dim).filter((x) => !['sin-molde', '(video aparte)'].includes(x.valor) && (x.n >= 3 || ds.has(x.valor)));
    if (!siempre.length) continue;
    L.push('', `| ${nombre} | Semana pasada | Toda la historia |`, '|---|---|---|');
    for (const x of siempre) { const w = ds.get(x.valor); L.push(`| ${x.valor} | ${w ? `${uno(w.veces)} (${w.n})` : '–'} | ${uno(x.veces)} (${x.n})${x.n < MIN_FIRME ? ' pista' : ''} |`); }
  }

  const flojos = buenos.filter((x) => x.veces <= 0.85);
  L.push('', '## Qué hacemos esta semana', '');
  for (const red of Object.keys(RED)) {
    const gs = agruparVeces(todas.filter((f) => f.red === red), 'molde').filter((x) => x.n >= 3 && x.valor !== 'sin-molde' && x.veces >= 1.15).slice(0, 3);
    if (gs.length) L.push(`- En **${RED[red]}** lo que más rinde: ${gs.map((x) => `${x.valor} (${uno(x.veces)}, ${x.n} piezas)`).join(', ')}.`);
  }
  L.push(`- **Aflojar en todas:** ${flojos.length ? flojos.slice(-3).map((x) => x.valor).join(', ') : 'ninguno rinde claramente peor'}.`, '', '### Pruebas abiertas', '');
  const abiertas = [...pruebas.filter((p) => p.estado === 'abierta'), ...nuevas];
  for (const p of abiertas) L.push(`- **${p.hipotesis}** Cambio: ${p.cambio} Gana si ${p.aciertos} de ${p.piezas} piezas pasan ${num(p.umbral)} de ${p.campo} en ${RED[p.red]}. Del ${dm(p.inicio)} al ${dm(p.lectura)}. Medidas: ${p.resultado?.medidas ?? 0}.`);
  if (!abiertas.length) L.push('- Ninguna.');
  const cerradas = pruebas.filter((p) => p.estado !== 'abierta' && p.cerrada >= s.desde);
  if (cerradas.length) { L.push('', '### Pruebas que se cerraron', ''); for (const p of cerradas) L.push(`- ${p.hipotesis} **${{ gano: 'Ganó', perdio: 'Perdió', sin_datos: 'Sin datos' }[p.estado]}.** ${p.decision}`); }

  if (sinTexto?.n) L.push('', `**TikTok sin texto:** ${sinTexto.n} de ${sinTexto.de} videos de la semana salieron sin descripción. Sin texto, TikTok no los encuentra en las búsquedas.`);
  L.push('', '## Cómo leerlo', '', `- Mediana de siempre: ${Object.keys(RED).filter((r) => base[r] > 0).map((r) => `${RED[r]} ${num(base[r])}`).join(', ')} vistas.`, '- Lo más viejo tuvo más tiempo para juntar vistas, así que la historia corre con un poco de ventaja.', '- Facebook no entra (solo da interacciones) y Threads tampoco (no da vistas).');
  return `${L.join('\n')}\n`;
}

if (process.argv[1]?.endsWith('analisis-semanal.mjs')) {
  const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
  const hoy = arg('--hoy') ?? fechaBA();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(hoy)) { console.error('Uso: analisis-semanal.mjs [--hoy AAAA-MM-DD] [--abrir] [--salida archivo.md]'); process.exit(2); }
  const ahora = arg('--hoy') ? new Date(`${hoy}T23:00:00-03:00`) : new Date();
  const filas = observacionesPorRed({ hoy: ahora }).filter((f) => f.red in RED);
  const ganchos = {}, escritas = [];
  for (const f of readdirSync('content/social/cola').filter((x) => /^\d{4}-\d{2}-\d{2}(-[2-9])?\.json$/.test(x))) {
    const p = JSON.parse(readFileSync(`content/social/cola/${f}`, 'utf8'));
    if (p.borrado) continue;
    escritas.push(f.slice(0, -5));
    ganchos[f.slice(0, -5)] = String(ganchoDe(p) ?? '').replace(/\s+/g, ' ').trim();
  }
  const reg = existsSync(PRUEBAS) ? JSON.parse(readFileSync(PRUEBAS, 'utf8')) : { pruebas: [] };
  const pruebas = reg.pruebas.map((p) => evaluarPrueba(p, medidasDe(p, filas), hoy));
  const nuevas = pruebasNuevas({ filas: conVeces(filas).filas, pruebas, hoy });
  if (process.argv.includes('--abrir') && !problemasDePruebas([...pruebas, ...nuevas]).length) {
    writeFileSync(PRUEBAS, `${JSON.stringify({ ...reg, pruebas: [...pruebas, ...nuevas] }, null, 2)}\n`);
  }
  const s = semanas(hoy);
  const tt = publicaciones('tiktok', 'content/social/datos').filter((v) => { const f = fechaBA(new Date(v.create_time * 1000)); return f >= s.desde && f <= s.hasta; });
  const sinTexto = { n: tt.filter((v) => !String(v.title ?? '').trim()).length, de: tt.length };
  const salida = arg('--salida') ?? `${CARPETA}/${hoy}.md`;
  if (salida.startsWith(CARPETA)) mkdirSync(CARPETA, { recursive: true });
  writeFileSync(salida, informe({ hoy, filas, ganchos, escritas, pruebas, nuevas, sinTexto }));
  if (arg('--salida')) writeFileSync(`${salida}.titulo`, `Análisis de contenido · semana ${dm(s.desde)} al ${dm(s.hasta)}`);
  console.log(`${salida} · ${filas.length} mediciones · ${nuevas.length} pruebas nuevas`);
}
