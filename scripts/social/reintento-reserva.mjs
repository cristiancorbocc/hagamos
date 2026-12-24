// Reintento con reserva (paso previo del turno en redes.yml). La lógica y el criterio están en reintento.mjs.
//   node scripts/social/reintento-reserva.mjs preparar [--prueba]   → imprime el stem de la reserva (si armó una)
//   node scripts/social/reintento-reserva.mjs listar                → qué hay pendiente (y qué haría)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { leerAgenda } from './threads.mjs';
import { validatePost } from './validate.mjs';
import { RESERVA, USADAS, VIDEOS, copiarVideoDeReserva, elegirReserva, leerReservas, reservaSirve } from './reemplazo.mjs';
import { COLA, PUBLICADO, REINTENTO, STEMS_LIBRES, anotarReintento, pendientes, planDelReintento, redesListas, sinPausadas } from './reintento.mjs';
import { fechaBA, horaBA } from '../../src/lib/fechaBA.ts';

const leer = (f, def) => {
  try {
    return JSON.parse(readFileSync(f, 'utf8'));
  } catch {
    return def;
  }
};
const escribir = (f, v) => {
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, `${JSON.stringify(v, null, 2)}\n`);
};

/**
 * Reemplaza la pieza pendiente por una reserva válida en este turno: la escribe en la cola con un archivo libre, deja
 * su registro marcado "omitido" en todas las redes menos la que faltaba y cierra la red de la original.
 * @param {any} plan acción 'reserva' de planDelReintento
 * @param {{ now: { date: string, time: string }, dirs?: Record<string, string>, prueba?: boolean, validar?: Function, sirve?: Function, contexto?: Function, log?: Function, reservas?: any[], usadas?: any[] }} o
 * @returns {string | null} el stem nuevo, o null si no se pudo (la pieza sigue pendiente)
 */
export function prepararReserva(plan, { now, dirs = {}, prueba = false, validar = validatePost, contexto, sirve, log = (/** @type {string} */ m) => console.error(m), reservas, usadas }) {
  const d = { cola: COLA, publicado: PUBLICADO, reserva: RESERVA, usadas: USADAS, estado: REINTENTO, videos: VIDEOS, ...dirs };
  sirve ??= (/** @type {any} */ r) => reservaSirve(r, { videos: d.videos });
  const libre = STEMS_LIBRES.map((s) => `${now.date}${s}`).find((s) => !existsSync(`${d.cola}/${s}.json`) && !existsSync(`${d.publicado}/${s}.json`));
  if (!libre) {
    log(`::warning::reintento de ${plan.stem} (${plan.red}): ya no vale (${plan.problemas.slice(0, 2).join(' · ')}) y no hay un archivo libre en la cola de hoy para una reserva; sigue pendiente`);
    return null;
  }
  const lista = reservas ?? leerReservas(d.reserva);
  const hechas = usadas ?? leer(d.usadas, []);
  const hueco = { date: now.date, publishAt: plan.turno.slice(11), voz: { bloques: [`(reintento de ${plan.stem} en ${plan.red})`] } };
  const elegido = elegirReserva(hueco, libre, { reservas: lista, usadas: hechas, validar, contexto, sirve });
  if (!elegido) {
    log(`::error::reintento de ${plan.stem} (${plan.red}): ya no vale (${plan.problemas.slice(0, 2).join(' · ')}) y ninguna reserva valida: escribí más en ${d.reserva}/`);
    return null;
  }
  const at = new Date().toISOString();
  log(`${plan.stem} (${plan.red}): ya no vale (${plan.problemas.slice(0, 2).join(' · ')}) → reserva ${elegido.reserva.id} en ${libre}`);
  if (prueba) return libre;
  escribir(`${d.cola}/${libre}.json`, elegido.pieza);
  copiarVideoDeReserva(elegido.reserva.id, libre, { videos: d.videos });
  const registro = Object.fromEntries(['instagram', 'facebook', 'tiktok', 'youtube', 'threads', 'x'].filter((r) => r !== plan.red).map((r) => [r, { omitido: `reintento de ${plan.stem}: esta reserva sale solo en ${plan.red}`, at }]));
  escribir(`${d.publicado}/${libre}.json`, registro);
  const original = leer(`${d.publicado}/${plan.stem}.json`, {});
  escribir(`${d.publicado}/${plan.stem}.json`, { ...original, [plan.red]: { omitido: `ya no valía (${plan.problemas[0] ?? 'vencida'}): salió la reserva ${elegido.reserva.id} (${libre})`, at } });
  hechas.push({ id: elegido.reserva.id, dia: now.date, stem: libre });
  escribir(d.usadas, hechas);
  anotarReintento({ turno: plan.turno, stem: plan.stem, red: plan.red, salio: true, modo: 'reserva', hoy: now.date }, d.estado);
  return libre;
}

if (process.argv[1]?.endsWith('reintento-reserva.mjs')) {
  const [cmd = 'listar'] = process.argv.slice(2);
  const now = { date: fechaBA(), time: horaBA() };
  if (cmd === 'listar') {
    const redes = sinPausadas(redesListas(process.env));
    const todos = pendientes({ now, redes });
    console.log(todos.length ? todos.map((p) => `${p.stem} ${p.red} (intentos ${p.intentos})`).join('\n') : 'Nada pendiente de reintento.');
    const plan = planDelReintento({ now, agenda: leerAgenda(), redes });
    console.log(`Turno ${plan.turno ?? '-'}: ${plan.accion}${plan.stem ? ` ${plan.stem} ${plan.red}` : ''}${plan.problemas?.length ? ` (${plan.problemas.slice(0, 2).join(' · ')})` : ''}`);
  } else if (cmd === 'preparar') {
    try {
      const plan = planDelReintento({ now, agenda: leerAgenda(), redes: sinPausadas(redesListas(process.env)) });
      if (plan.accion === 'reserva') {
        const nuevo = prepararReserva(plan, { now, prueba: process.argv.includes('--prueba') });
        if (nuevo) console.log(nuevo);
      } else console.error(`Reintento: ${plan.accion}${plan.stem ? ` ${plan.stem} ${plan.red}` : ''} (${plan.motivo ?? 'lo publica publish.mjs'})`);
    } catch (e) {
      // Nunca frena el turno: la pieza sigue pendiente y se reintenta en el que viene.
      console.error(`::warning::Reintento sin preparar: ${String(/** @type {any} */ (e).message).slice(0, 200)}`);
    }
  }
}
