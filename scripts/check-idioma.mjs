// Control de idioma (dueño, 03/12/2026: "parte del sitio en español tiene contenido en inglés. No nos puede pasar").
// Recorre dist/ después del build. En cada página en español (todas menos las de <html lang="en">):
// 1. ningún título de una guía en inglés (no se listan guías en inglés en páginas en español);
// 2. ninguna línea de texto visible que sea inglés (muchas palabras inglesas y casi ninguna española).
// Las guías en inglés viven en /en y en /blog/<slug> con lang="en"; desde el español se enlazan solo con
// "Esta guía también está en inglés". Si algo falla, el check queda en rojo y no se publica.
import { readFileSync, readdirSync } from 'node:fs';
import { join, sep } from 'node:path';

const EN_WORDS = new Set(
  'the and with you your for this that from where what when which who things to do guide guides tickets near best day days night nights live music food family kids weekend today tomorrow rain rains free local first time itinerary neighborhood neighborhoods how why our is are was were be been will would can could should here there about into over under through between after before during while it its they them their we us my me he she his her of in on at by an a or not no yes more most less very just only also than then so but if'.split(
    ' ',
  ),
);
const ES_WORDS = new Set(
  'el la los las de del y con que en un una unos unas por para es son se su sus al lo como más muy hay qué cómo dónde cuándo este esta estos estas ese esa o no sí ya también entre sin sobre hasta desde todo toda todos todas guía foto fotos plan planes'.split(' '),
);

/** ¿Esta línea está en inglés? Al menos 4 palabras, más de la mitad inglesas y casi ninguna española. */
export function looksEnglish(line) {
  const words = line.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-zñ']+/g) ?? [];
  if (words.length < 4) return false;
  const en = words.filter((w) => EN_WORDS.has(w)).length;
  const es = words.filter((w) => ES_WORDS.has(w)).length;
  return en >= 3 && en / words.length >= 0.3 && es <= en / 4;
}

/** Cuántas palabras inglesas tiene: con menos de 3, looksEnglish nunca da positivo (y sacar nombres solo las baja). */
const inglesas = (line) => (line.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-zñ']+/g) ?? []).filter((w) => EN_WORDS.has(w)).length;

/** Texto visible de una página (sin scripts, estilos ni etiquetas). */
export const visibleLines = (html) =>
  (html.split(/<body[^>]*>/)[1] ?? '')
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<style[\s\S]*?<\/style>/g, '')
    .replace(/<[^>]+>/g, '\n')
    .replace(/&[a-z#0-9]+;/g, ' ')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

function englishGuideTitles() {
  const dir = 'src/blog/articulos';
  return readdirSync(dir)
    .map((f) => readFileSync(join(dir, f), 'utf8'))
    .filter((s) => /lang: 'en'/.test(s))
    .map((s) => s.match(/title: '((?:[^'\\]|\\.)+)'/)?.[1])
    .filter(Boolean);
}

/** Nombres propios de la agenda (bandas, obras, festivales): van como se llaman, aunque sean en inglés. */
function properNames() {
  // También los de la agenda importada (17/12/2026): el título es el nombre oficial del show en su fuente; traducirlo
  // sería inventar. El resto del texto de esas páginas (el nuestro) se sigue controlando igual.
  return ['content/curated-events.json', 'content/events.json'].flatMap((file) => {
    const events = JSON.parse(readFileSync(file, 'utf8'));
    const list = Array.isArray(events) ? events : (events.events ?? []);
    return list.map((e) => e.title).filter(Boolean);
  });
}

if (process.argv[1]?.endsWith('check-idioma.mjs')) {
  const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith('.html') ? [join(d, e.name)] : []));
  const titles = englishGuideTitles();
  const names = properNames().sort((a, b) => b.length - a.length);
  const problems = [];
  // Cada línea se mira una sola vez (27/12/2026: miles se repiten entre páginas y el control tardaba más de 7 minutos), y
  // los nombres propios se sacan solo de las que tienen palabras inglesas suficientes para dar positivo.
  const vistas = new Map();
  const enIngles = (line) => {
    if (!vistas.has(line)) vistas.set(line, !/^Música:/.test(line) && inglesas(line) >= 3 && looksEnglish(names.reduce((l, n) => l.split(n).join(' '), line)));
    return vistas.get(line);
  };
  let pages = 0;
  for (const f of walk('dist')) {
    const html = readFileSync(f, 'utf8');
    if (/<html[^>]*lang="en/.test(html)) continue;
    pages++;
    const page = f.split(sep).slice(1).join('/');
    for (const t of titles) if (html.includes(t.replace(/&/g, '&amp;')) || html.includes(t)) problems.push(`${page}: lista la guía en inglés "${t}"`);
    // Créditos de música ("Música: «tema», autor, licencia"): el nombre del tema va como se llama, aunque sea en inglés.
    for (const line of visibleLines(html)) if (enIngles(line)) problems.push(`${page}: texto en inglés: "${line.slice(0, 100)}"`);
  }
  if (problems.length) {
    console.error(`Idioma: ${problems.length} problema(s) en páginas en español:\n- ${[...new Set(problems)].slice(0, 40).join('\n- ')}`);
    process.exit(1);
  }
  console.log(`ok idioma: ${pages} páginas en español sin textos en inglés`);
}
