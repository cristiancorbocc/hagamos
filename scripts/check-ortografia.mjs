// Control de ortografía (dueño, 04/12/2026: "Best-in-Class. Es lo mejor de lo mejor").
// Recorre el texto visible de dist/ (después del build):
// - páginas en español, con el diccionario de español más nuestras palabras (.cspell/palabras.txt: voseo, comidas,
//   barrios, préstamos del inglés);
// - páginas en inglés (/en y guías en inglés), solo su contenido en inglés (el marco del sitio está en español y se
//   marca lang="es-AR"), con el diccionario de inglés más .cspell/words-en.txt (empanadas, milonga, porteño...).
// Qué frena y qué no:
// - palabra en minúscula que no está en ningún diccionario → error: es casi siempre una errata ("catidad");
// - palabra con mayúscula (nombres de artistas, obras, fotógrafos) → solo aviso: la agenda suma nombres nuevos
//   cada semana y no tienen que frenar la publicación.
// Cómo se arregla un error:
// - si es una errata nuestra, se corrige el texto;
// - si viene de la agenda importada (content/events.json), se suma a ERRATAS en src/events/importer.ts;
// - si la palabra está bien escrita, se suma a .cspell/palabras.txt (español) o .cspell/words-en.txt (inglés).
// Lo marcado translate="no" no se revisa: son nombres (los autores de /creditos-fotos son usuarios de Commons como
// «muzyk» o «jeffreyw», y cada foto nueva de los robots suma otros; 09/12/2026).
// cspell se busca hacia arriba (en un worktree de .claude/worktrees está en la carpeta principal). Si no está o no
// corre, el control frena: antes daba "ok" sin revisar nada (09/12/2026).
// Uso: npm run build && npm run ortografia
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { visibleLines } from './check-idioma.mjs';

/** cspell del node_modules más cercano, subiendo desde la carpeta actual. */
function cspellBin() {
  for (let d = process.cwd(); ; d = dirname(d)) {
    const p = join(d, 'node_modules', 'cspell', 'bin.mjs');
    if (existsSync(p)) return p;
    if (dirname(d) === d) return null;
  }
}
const CSPELL = cspellBin();
if (!CSPELL) {
  console.error('✗ ortografía: no encuentro cspell (node_modules/cspell). Corré npm ci.');
  process.exit(1);
}

/** Nombres que no se revisan: elementos marcados translate="no" (autores de las fotos). */
const NOMBRES = /<(a|span)\b[^>]*\btranslate="no"[^>]*>[\s\S]*?<\/\1>/g;

const walk = (d) =>
  readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith('.html') ? [join(d, e.name)] : []));

/** Contenido en inglés de una página en inglés: sin el marco del sitio ni las partes marcadas en español. */
const englishOnly = (html) =>
  html
    .replace(/<header class="site-header"[\s\S]*?<\/header>/, '')
    .replace(/<footer[\s\S]*?<\/footer>/g, '')
    .replace(/<a class="skip-link"[\s\S]*?<\/a>/, '')
    .replace(/<noscript[\s\S]*?<\/noscript>/g, '')
    .replace(/<(p|a|span|li|strong|em|small)\b[^>]*\slang="es[^"]*"[^>]*>[\s\S]*?<\/\1>/g, '');

/** Por idioma: línea → página donde aparece (para decir dónde está cada error). */
const where = { es: new Map(), en: new Map() };
const pages = { es: 0, en: 0 };
for (const f of walk('dist')) {
  const html = readFileSync(f, 'utf8');
  const lang = /<html[^>]*lang="en/.test(html) ? 'en' : 'es';
  pages[lang]++;
  const page = '/' + f.split(/[\\/]/).slice(1).join('/').replace(/(index)?\.html$/, '');
  for (const raw of visibleLines((lang === 'en' ? englishOnly(html) : html).replace(NOMBRES, ''))) {
    // Los hashtags de redes (#barriochino, #nunez) van pegados y sin tildes a propósito: no son errores.
    const line = raw.replace(/#[\p{L}\p{N}_]+/gu, '').trim();
    if (line && !where[lang].has(line)) where[lang].set(line, page);
  }
}

/** Palabras que cspell no conoce. El texto va por stdin: cspell ignora los archivos de fuera del proyecto. */
function unknownWords(lang) {
  const config = lang === 'en' ? 'cspell.en.json' : 'cspell.json';
  const run = spawnSync(process.execPath, [CSPELL, '--no-progress', '--no-summary', '--words-only', '--unique', '-c', config, 'stdin'], {
    input: [...where[lang].keys()].join('\n'),
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
  // cspell sale con 1 cuando encuentra palabras y las lista; un 1 sin ninguna palabra es que no corrió.
  if ((run.status !== 0 && run.status !== 1) || (run.status === 1 && !run.stdout.trim())) {
    console.error(run.stderr || 'cspell no pudo correr');
    process.exit(1);
  }
  const words = new Set(run.stdout.split(/\r?\n/).map((w) => w.trim()).filter(Boolean));
  return [...words].map((w) => ({ w, lang }));
}

const unknown = [...unknownWords('es'), ...unknownWords('en')];
const isName = ({ w }) => w[0] !== w[0].toLowerCase();
const errors = unknown.filter((u) => !isName(u));
const names = unknown.filter(isName).map((u) => u.w);
const context = ({ w, lang }) => {
  const re = new RegExp(`(^|[^\\p{L}])${w}([^\\p{L}]|$)`, 'u');
  const line = [...where[lang].keys()].find((l) => re.test(l)) ?? '';
  return `${where[lang].get(line) ?? '?'}: "${line.slice(0, 110)}"`;
};

if (names.length) console.log(`aviso ortografía: ${names.length} nombre(s) propio(s) fuera del diccionario (no frena). Primeros: ${names.slice(0, 15).join(', ')}`);
if (errors.length) {
  console.error(`✗ ortografía: ${errors.length} palabra(s) fuera del diccionario:`);
  for (const u of errors.slice(0, 60)) console.error(`- ${u.w} (${u.lang}) → ${context(u)}`);
  console.error('Si es una errata, corregila (agenda importada: ERRATAS en src/events/importer.ts). Si está bien escrita, sumala a .cspell/palabras.txt (español) o .cspell/words-en.txt (inglés).');
  process.exit(1);
}
console.log(`ok ortografía: ${pages.es} páginas en español y ${pages.en} en inglés (${where.es.size + where.en.size} líneas)`);
