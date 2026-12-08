// Reemplazo en el mismo horario (dueño, 07/12/2026): "Cuando algo está mal planificado, hay que reemplazarlo con otro
// contenido. Siempre hay que mantener la hora de publicación."
//
// Al arrancar cada turno, para cada pieza de HOY que todavía no salió, se simula la regla de 4 h a la hora de su turno
// (vigencia de threads.mjs). Si no llega, en su lugar entra una pieza del banco de reserva (content/social/reserva/):
// contenido atemporal (lugares y escapadas, sin "hoy", "mañana" ni eventos con fecha) que pasa validatePost para ese
// turno. Se escribe en la cola con la misma fecha y hora, la original queda en content/social/reemplazadas/ y el uso en
// content/social/reserva/usadas.json (una reserva no vuelve antes de 45 días). Después redes.yml dibuja las placas
// (render.mjs) y el video sale en el mismo turno.
//   node scripts/social/reemplazo.mjs hoy|AAAA-MM-DD [--prueba]   → imprime los stems reemplazados (uno por línea)
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { contextoTemporal } from './contexto-temporal.mjs';
import { baEpoch, leerAgenda, vigencia } from './threads.mjs';
import { SLOT_STEM, queueStems, validatePost } from './validate.mjs';

export const RESERVA = 'content/social/reserva';
export const USADAS = `${RESERVA}/usadas.json`;
export const REEMPLAZADAS = 'content/social/reemplazadas';
/** Una reserva no se repite antes de estos días (misma vara que los visuales). */
export const DIAS_SIN_REPETIR_RESERVA = 45;
/** Mínimo de reservas listas: por debajo, el guardián y la rutina de redes avisan para escribir más. */
export const MINIMO_RESERVAS = 4;

const leer = (f, def) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : def);
// Ya resuelta: salió o publish.mjs ya la dio por omitida (no la reintenta: reemplazarla gastaría una reserva en vano).
const yaResuelta = (stem) => existsSync(`content/social/publicado/${stem}.json`);

/** ¿La pieza no llega a la regla de 4 h a la hora de su turno? Devuelve el motivo o null. */
export function motivoReemplazo(post, agenda) {
  if (!post || post.borrado || !/^\d{2}:\d{2}$/.test(post.publishAt ?? '')) return null;
  const vig = vigencia(post, agenda, baEpoch(post.date, post.publishAt), post.date);
  return vig.ok ? null : vig.chequeos.filter((c) => !c.ok).map((c) => c.motivo).join(' · ');
}

/** Reservas disponibles (no usadas en 45 días), en orden: las menos usadas y más viejas primero. */
export function reservasDisponibles(reservas, usadas, dia) {
  const limite = new Date(Date.parse(`${dia}T12:00:00Z`) - DIAS_SIN_REPETIR_RESERVA * 864e5).toISOString().slice(0, 10);
  const ultima = (id) => usadas.filter((u) => u.id === id).map((u) => u.dia).sort().at(-1) ?? '';
  return reservas.filter((r) => ultima(r.id) < limite || !ultima(r.id)).sort((a, b) => ultima(a.id).localeCompare(ultima(b.id)) || a.id.localeCompare(b.id));
}

/** La pieza de reserva lista para un turno: misma fecha y hora; el resto viene de la reserva. */
export function piezaDeReserva(r, original, contexto = (o) => contextoTemporal({ fecha: o.date, hora: o.publishAt })) {
  const pieza = { ...r };
  delete pieza.id;
  delete pieza.reserva;
  return {
    ...pieza,
    date: original.date,
    publishAt: original.publishAt,
    contexto: contexto(original),
    reemplazo: { de: original.voz?.bloques?.[0] ?? original.instagram?.caption?.split('\n')[0] ?? '(sin texto)', reserva: r.id },
    experimento: pieza.experimento ?? { hipotesis: 'Una pieza atemporal de reserva sostiene el horario cuando la planificada no llega.', cambio: `Reserva ${r.id} en lugar de la pieza planificada.` },
  };
}

/** Elige la primera reserva que valida para ese turno (contexto calendario, voz, rotación, repetidos). */
export function elegirReserva(original, stem, { reservas, usadas, validar = validatePost, contexto }) {
  for (const r of reservasDisponibles(reservas, usadas, original.date)) {
    const pieza = piezaDeReserva(r, original, contexto);
    const e = validar(pieza, { stem });
    if (!e.length) return { reserva: r, pieza };
  }
  return null;
}

/** Minutos antes de un turno en que, si su pieza no existe (la rutina no la escribió), entra una reserva. */
export const AVISO_TURNO_VACIO_MIN = 30;

/**
 * Turnos de hoy sin pieza en la cola que ya vencieron o vencen en AVISO_TURNO_VACIO_MIN minutos (y no más de 6 h
 * atrás, lo que publish.mjs todavía recupera). `ahora` = HH:MM de Buenos Aires.
 */
export function turnosVacios(dia, existentes, ahora) {
  const min = (h) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5));
  return Object.entries(SLOT_STEM)
    .filter(([hora]) => min(hora) - min(ahora) <= AVISO_TURNO_VACIO_MIN && min(ahora) - min(hora) <= 360)
    .map(([hora, suf]) => ({ hora, stem: `${dia}${suf}` }))
    .filter(({ stem }) => !existentes.includes(stem));
}

export const leerReservas = (dir = RESERVA) =>
  existsSync(dir)
    ? readdirSync(dir)
        .filter((f) => f.endsWith('.json') && f !== 'usadas.json')
        .map((f) => ({ id: f.replace(/\.json$/, ''), ...JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) }))
    : [];

if (process.argv[1]?.endsWith('reemplazo.mjs')) {
  const arg = process.argv[2] ?? 'hoy';
  const dia = arg === 'hoy' ? new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10) : arg;
  const prueba = process.argv.includes('--prueba');
  const cola = 'content/social/cola';
  const agenda = leerAgenda();
  const reservas = leerReservas();
  const usadas = leer(USADAS, []);
  const hechos = [];
  // Turno sin pieza (la rutina no la escribió): entra una reserva igual, para no perder la hora.
  const ahoraBA = new Date(Date.now() - 3 * 3600e3).toISOString().slice(11, 16);
  const hoyBA = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
  if (dia === hoyBA) {
    for (const { hora, stem } of turnosVacios(dia, queueStems(readdirSync(cola), dia), ahoraBA)) {
      if (yaResuelta(stem)) continue;
      const vacio = { date: dia, publishAt: hora, voz: { bloques: ['(turno sin pieza: la rutina no la escribió)'] } };
      const elegido = elegirReserva(vacio, stem, { reservas, usadas });
      if (!elegido) {
        console.error(`::error::el turno de las ${hora} (${stem}) no tiene pieza y ninguna reserva valida: escribí más en ${RESERVA}/`);
        continue;
      }
      console.error(`${stem} (${hora}): turno sin pieza → reserva ${elegido.reserva.id}`);
      if (!prueba) {
        writeFileSync(`${cola}/${stem}.json`, `${JSON.stringify(elegido.pieza, null, 2)}\n`);
        usadas.push({ id: elegido.reserva.id, dia, stem });
        writeFileSync(USADAS, `${JSON.stringify(usadas, null, 2)}\n`);
      }
      hechos.push(stem);
    }
  }
  for (const stem of queueStems(readdirSync(cola), dia)) {
    const post = leer(`${cola}/${stem}.json`, null);
    if (!post || post.reemplazo || yaResuelta(stem)) continue;
    const motivo = motivoReemplazo(post, agenda);
    if (!motivo) continue;
    const elegido = elegirReserva(post, stem, { reservas, usadas });
    if (!elegido) {
      console.error(`::error::${stem} (${post.publishAt}) no llega a la regla de 4 h (${motivo}) y no hay reserva que valide: escribí más en ${RESERVA}/`);
      continue;
    }
    console.error(`${stem} (${post.publishAt}): ${motivo} → reserva ${elegido.reserva.id}`);
    if (!prueba) {
      mkdirSync(REEMPLAZADAS, { recursive: true });
      writeFileSync(`${REEMPLAZADAS}/${stem}.json`, `${JSON.stringify({ ...post, motivoReemplazo: motivo }, null, 2)}\n`);
      writeFileSync(`${cola}/${stem}.json`, `${JSON.stringify(elegido.pieza, null, 2)}\n`);
      usadas.push({ id: elegido.reserva.id, dia, stem });
      writeFileSync(USADAS, `${JSON.stringify(usadas, null, 2)}\n`);
    }
    hechos.push(stem);
  }
  const libres = reservasDisponibles(reservas, usadas, dia).length;
  if (libres < MINIMO_RESERVAS) console.error(`::warning::quedan ${libres} reservas disponibles (mínimo ${MINIMO_RESERVAS}): escribí más en ${RESERVA}/`);
  if (hechos.length) console.log(hechos.join('\n'));
}
