// ¿Hace falta otra corrida de «Moldes automáticos»? (27/12/2026). El robot mira qué pasar a la cola al empezar, antes de
// armar, y lo que sube con el token de Actions no dispara otra corrida: lo recién armado quedaba en salida/ hasta que
// alguien subiera otra cosa o lo corriera a mano (22, 24 y 25/12). El último paso de moldes-auto.yml pregunta acá.
//   FALTAN='["2026-12-29-3.tiktok"]' node scripts/social/moldes-seguir.mjs   → escribe seguir=si|no en GITHUB_OUTPUT
// No puede quedar dando vueltas: solo sigue si un video que faltaba al empezar ya está armado, y ese video deja de faltar.
import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

/** Lo que faltaba al empezar, ya se armó, tiene su pieza en la cola y todavía no pasó. @param {string[]} faltan @param {string[]} arbol rutas de main */
export function paraPasar(faltan, arbol) {
  const rutas = new Set(arbol);
  const hay = (/** @type {string} */ f) => rutas.has(f) || rutas.has(`${f}.nube.json`);
  return faltan.filter((v) => {
    const stem = v.split('.')[0] ?? '';
    const pieza = stem.startsWith('reserva-') ? `content/social/reserva/${stem.slice(8)}.json` : `content/social/cola/${stem}.json`;
    // Un corte se pasa con su video principal: sin el principal armado no hay nada para pasar todavía.
    return hay(`remotion/moldes/auto/salida/${v}.mp4`) && hay(`remotion/moldes/auto/salida/${stem}.mp4`) && rutas.has(pieza) && !hay(`public/redes/v/${v}.mp4`);
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const faltan = JSON.parse(process.env.FALTAN || '[]');
  const arbol = execFileSync('git', ['ls-tree', '-r', '--name-only', 'HEAD', '--', 'remotion/moldes/auto/salida', 'public/redes/v', 'content/social/cola', 'content/social/reserva'], { encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n');
  const listos = paraPasar(faltan, arbol);
  console.log(listos.length ? `Recién armados, para pasar a la cola: ${listos.join(' ')}` : 'Nada nuevo para pasar a la cola.');
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `seguir=${listos.length ? 'si' : 'no'}\n`);
}
