// Fichas de la agenda con poca información (UX-15, 22/12/2026): qué salas conviene escribir en
// content/agenda/salas-fichas.json (primero las que tienen más actividades sin descripción) y qué quedó sin barrio.
// Uso: node scripts/salas-sin-ficha.mjs [cuántas]   (solo lee; lo corre el curador de la agenda)
import { readFileSync } from 'node:fs';

const clave = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const corto = (v) => v.split(/\s+[-—·/|]\s+|\s*[(,]/)[0];
const leer = (f) => JSON.parse(readFileSync(f, 'utf8'));
const hoy = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' }).format(new Date());
const eventos = [...leer('content/events.json'), ...leer('content/curated-events.json')].filter((e) => e.end >= hoy);
const escritas = new Set(leer('content/agenda/salas-fichas.json').map((s) => clave(s.nombre)));
// Las salas con ficha en Lugares (VENUE_FICHAS de src/photos/eventPhoto.ts) ya muestran su frase.
const conFicha = [...readFileSync('src/photos/eventPhoto.ts', 'utf8').matchAll(/^ {2}\[\/(.+)\/, '[a-z0-9-]+', \[/gm)].map((m) => new RegExp(m[1]));
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const cubierta = (v) => escritas.has(clave(v)) || escritas.has(clave(corto(v))) || conFicha.some((re) => re.test(norm(v)));

const flojas = eventos.filter((e) => !e.description);
const faltan = new Map();
for (const e of flojas) if (e.venue && !cubierta(e.venue)) faltan.set(e.venue, { n: (faltan.get(e.venue)?.n ?? 0) + 1, dir: e.address });
const lista = [...faltan].sort((a, b) => b[1].n - a[1].n);
const sinNada = lista.reduce((n, [, x]) => n + x.n, 0) + flojas.filter((e) => !e.venue).length;
console.log(`agenda: ${eventos.length} vigentes, ${flojas.length} sin descripción; ${flojas.length - sinNada} muestran cómo es la sala y ${sinNada} no`);
for (const [v, x] of lista.slice(0, Number(process.argv[2]) || 15)) console.log(`${String(x.n).padStart(3)}  ${v}${x.dir ? ` | ${x.dir}` : ''}`);
const sinBarrio = eventos.filter((e) => !e.barrio);
console.log(`sin barrio: ${sinBarrio.length}${sinBarrio.length ? ` (${[...new Set(sinBarrio.map((e) => e.venue || e.address))].slice(0, 12).join('; ')})` : ''}`);
