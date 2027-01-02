// Reemplazo en el mismo horario (dueño, 07/12/2026): "Cuando algo está mal planificado, hay que reemplazarlo con otro
// contenido. Siempre hay que mantener la hora de publicación."
//
// Al arrancar cada turno, para cada pieza de HOY que todavía no salió, se mira la agenda a la hora de su turno
// (motivoReemplazo): un evento citado que ya no está en la agenda que muestra el sitio (el Quality Gate saca a diario lo
// terminado, con fuente caída o a más de 4 h; y de un plan repetido se ve una sola copia, dueño 09/12/2026), la regla de
// 4 h (vigencia de threads.mjs) o una actividad "solo web". Si no llega, en su lugar entra una pieza del banco de
// reserva (content/social/reserva/): contenido atemporal (lugares y escapadas, sin "hoy", "mañana" ni eventos con fecha)
// que pasa validatePost para ese turno. Se escribe en la cola con la misma fecha y hora, la original queda en
// content/social/reemplazadas/ y el uso en content/social/reserva/usadas.json (una reserva no vuelve antes de 45 días).
// Después redes.yml dibuja las placas (render.mjs) y el video sale en el mismo turno.
// Desde el 09/12/2026 (auditoría, CUR-01/ING-01/AUT-07/RED-17) el evento que desaparece de la agenda lo resuelve este
// paso y no src/social/cola.test.ts, que rompía el check de todo el repo.
//   node scripts/social/reemplazo.mjs hoy|AAAA-MM-DD [--prueba]   → imprime los stems reemplazados (uno por línea)
import { hayVideo, traerVideo } from './almacen-videos.mjs';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { contextoTemporal } from './contexto-temporal.mjs';
import { baEpoch, copiaQueSeVe, leerAgenda, vigencia } from './threads.mjs';
import { SLOT_STEM, esPiezaDelDueno, faltantesEnAgenda, queueStems, slotsFor, validatePost } from './validate.mjs';
import { soloWebProblems } from './vigencia7.mjs';
import { sinRepetirProblems } from './sin-repetir.mjs';
import { problemasDeAlcohol } from './sin-alcohol.mjs';
import { colaOrdenada } from './formatos-editoriales.mjs';
import { MOLDE_CIELO, motivoCielo, pronosticoGuardado } from './pronostico.mjs';
import { fechaBA, horaBA } from '../../src/lib/fechaBA.ts';

export const RESERVA = 'content/social/reserva';
export const USADAS = `${RESERVA}/usadas.json`;
export const REEMPLAZADAS = 'content/social/reemplazadas';
export const COLA = 'content/social/cola';
export const PUBLICADO = 'content/social/publicado';
/** Dónde viven los videos (de las reservas y de las piezas del día). */
export const VIDEOS = 'public/redes/v';
/** Los cortes por red que acompañan al video principal (dueño 19/12/2026). */
export const CORTES = ['tiktok', 'youtube'];
/** Una reserva no se repite antes de estos días (misma vara que los visuales). */
export const DIAS_SIN_REPETIR_RESERVA = 45;
/** Mínimo de reservas listas: por debajo, el guardián y la rutina de redes avisan para escribir más. */
export const MINIMO_RESERVAS = 4;

const leer = (f, def) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : def);
/** Fecha y hora de Buenos Aires (UTC−3 fijo): ['AAAA-MM-DD', 'HH:MM']. */
const ahoraEnBA = () => {
  return [fechaBA(), horaBA()];
};

/**
 * ¿La pieza no llega a su turno por la agenda? Devuelve el motivo o null:
 * - cita un evento que ya no está en la agenda que muestra el sitio (link /agenda/<id>, sources o threads.evento:
 *   faltantesEnAgenda), o un id sin ficha propia (copia oculta de un plan repetido o id viejo: leerAgenda);
 * - no llega a la regla de 4 h a la hora de su turno (terminado, empieza en menos de 4 h o es hoy sin hora);
 * - nombra una actividad "solo web" (redes: false, dueño 08/12/2026);
 * - repite un lugar del mes, un tema de la semana o pasa el tope de historias (dueño, 13/12/2026: "nada repetido en el
 *   mes"; sin-repetir.mjs). Con `stem` (el nombre en la cola); `cola` para tests.
 */
export function motivoReemplazo(post, agenda, { stem, cola, pronostico = pronosticoGuardado() } = {}) {
  if (!post || post.borrado || !/^\d{2}:\d{2}$/.test(post.publishAt ?? '')) return null;
  const motivos = faltantesEnAgenda(post, agenda).map((id) => {
    const visible = copiaQueSeVe(id, agenda);
    return visible ? `"${id}" no tiene ficha propia (el sitio lo redirige a "${visible}")` : `"${id}" ya no está en la agenda`;
  });
  if (/^https:\/\//.test(post.link ?? '')) {
    const vig = vigencia(post, agenda, baEpoch(post.date, post.publishAt), post.date);
    motivos.push(...vig.chequeos.filter((c) => !c.ok && !c.faltante).map((c) => c.motivo));
  }
  motivos.push(...soloWebProblems(post, { agenda }));
  motivos.push(...problemasDeAlcohol(post, stem)); // regla de oro (dueño, 02/01/2027): con alcohol no sale; entra una reserva
  const cielo = motivoCielo(post, pronostico); // «Plan según el cielo»: si el tiempo cambió, no sale (28/12/2026)
  if (cielo) motivos.push(cielo);
  // La pieza del dueño (molde aprobado) ya pasó su revisión de lugares y temas: validatePost no le aplica sin-repetir y
  // acá tampoco (17/12/2026: el molde A o B de heladerías daba «no llega» en cada turno por el tema del 11/12 y, con una
  // reserva válida, lo habría pisado). La agenda y la regla de 4 h sí le valen.
  if (stem && !esPiezaDelDueno(post)) motivos.push(...sinRepetirProblems(post, stem, cola));
  return motivos.length ? motivos.join(' · ') : null;
}

/** El stem del video de una reserva: `reserva-<slug>` (el mismo que su pieza en remotion/moldes/auto/piezas/). */
export const stemDeReserva = (id) => `reserva-${id}`;

/**
 * ¿La reserva es un molde? (dueño 20/12/2026: las reservas sirven si son moldes con su video). Lleva "molde" y
 * "piezaDelDueno" como cualquier pieza molde; una de formato viejo (sin molde) no sirve: validatePost no la frena y
 * después rompía en la cola. «Plan según el cielo» nunca es reserva: su pronóstico es de un día. @param {any} r
 */
export const esReservaMolde = (r) => typeof r?.molde === 'string' && r.molde !== '' && r.molde !== MOLDE_CIELO && esPiezaDelDueno(r);

/** ¿Tiene su video armado en public/redes/v/reserva-<slug>.mp4? Una reserva sin video no sirve. */
export const reservaTieneVideo = (r, { videos = VIDEOS, existe = hayVideo } = {}) => existe(`${videos}/${stemDeReserva(r.id)}.mp4`);

/** Reserva que sirve: molde (no formato viejo) + con video. Lo demás (validatePost del turno, 45 días) lo ve elegirReserva. */
export const reservaSirve = (r, o = {}) => esReservaMolde(r) && reservaTieneVideo(r, o);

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
export function elegirReserva(original, stem, { reservas, usadas, validar = validatePost, contexto, sirve = () => true }) {
  for (const r of reservasDisponibles(reservas, usadas, original.date).filter((x) => sirve(x))) {
    const pieza = piezaDeReserva(r, original, contexto);
    const e = validar(pieza, { stem });
    if (!e.length) return { reserva: r, pieza };
  }
  return null;
}

/**
 * Copia el video de la reserva (y su sello de calidad y los cortes por red si existen) al stem de la pieza del día:
 * publish.mjs busca public/redes/v/<stem>.mp4. Devuelve los archivos copiados.
 */
export function copiarVideoDeReserva(id, stem, { videos = VIDEOS } = {}) {
  const origen = stemDeReserva(id);
  const copiados = [];
  for (const ext of ['mp4', 'calidad.json', ...CORTES.map((c) => `${c}.mp4`)]) {
    const de = `${videos}/${origen}.${ext}`;
    // Una reserva guardada en el Release se baja recién cuando se usa (almacen-videos.mjs).
    if (ext.endsWith('mp4')) traerVideo(de);
    if (!existsSync(de)) continue;
    mkdirSync(videos, { recursive: true });
    copyFileSync(de, `${videos}/${stem}.${ext}`);
    copiados.push(`${stem}.${ext}`);
  }
  return copiados;
}

/**
 * Reservas que sirven hoy (para la cobertura): molde con video y sin usar en 45 días. `nowMs` = instante.
 * Para tests: dirs { reserva, usadas, videos }.
 */
export function reservasQueSirven(nowMs = Date.now(), { dirs = {} } = {}) {
  const d = { reserva: RESERVA, usadas: USADAS, videos: VIDEOS, ...dirs };
  const dia = new Date(nowMs - 3 * 3600e3).toISOString().slice(0, 10);
  const todas = leerReservas(d.reserva).filter((r) => reservaSirve(r, { videos: d.videos }));
  return reservasDisponibles(todas, leer(d.usadas, []), dia);
}

/** Minutos antes de un turno en que, si su pieza no existe (la rutina no la escribió), entra una reserva. */
export const AVISO_TURNO_VACIO_MIN = 30;

/**
 * Turnos de hoy sin pieza en la cola que ya vencieron o vencen en AVISO_TURNO_VACIO_MIN minutos (y no más de 6 h
 * atrás, lo que publish.mjs todavía recupera). `ahora` = HH:MM de Buenos Aires. Solo los turnos de la cadencia de ese
 * día (`slotsFor`): desde el 10/12/2026 no hay 10:30 ni 17:30, y recorrer los 8 le ponía una reserva a un turno que ya
 * no existe (a las 10:30 del 10/12 no halló ninguna y quedó en rojo; a las 17:30 iba a salir una pieza de más).
 */
export function turnosVacios(dia, existentes, ahora) {
  const min = (h) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5));
  return slotsFor(dia)
    .filter((hora) => hora in SLOT_STEM && min(hora) - min(ahora) <= AVISO_TURNO_VACIO_MIN && min(ahora) - min(hora) <= 360)
    .map((hora) => ({ hora, stem: `${dia}${SLOT_STEM[hora]}` }))
    .filter(({ stem }) => !existentes.includes(stem));
}

/**
 * ¿Un molde de hoy llega a su turno sin video? Desde AVISO_TURNO_VACIO_MIN minutos antes entra una reserva, así la hora se
 * cumple (29/12/2026: el control de audio puede dejar afuera un video roto). Hasta 6 h después, como un turno vacío.
 * @param {any} post @param {string} stem @param {string} ahora HH:MM de Buenos Aires
 */
export function motivoSinVideo(post, stem, ahora, { videos = VIDEOS, existe = hayVideo } = {}) {
  if (!post?.molde || !esPiezaDelDueno(post) || !/^\d{2}:\d{2}$/.test(post.publishAt ?? '')) return null;
  const min = (/** @type {string} */ h) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5));
  const falta = min(post.publishAt) - min(ahora);
  if (falta > AVISO_TURNO_VACIO_MIN || falta < -360) return null;
  return existe(`${videos}/${stem}.mp4`) ? null : 'su video no está armado o no pasó el control de audio';
}

export const leerReservas = (dir = RESERVA) =>
  existsSync(dir)
    ? readdirSync(dir)
        .filter((f) => f.endsWith('.json') && f !== 'usadas.json')
        .map((f) => ({ id: f.replace(/\.json$/, ''), ...JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) }))
    : [];

/**
 * El paso del turno para el día `dia` (lo corre redes.yml con "hoy"): primero los turnos sin pieza y después las piezas
 * que no llegan (motivoReemplazo). Escribe la reserva en la cola con la misma fecha y hora, guarda la original en
 * reemplazadas/ (con el motivo) y anota el uso en usadas.json; con `prueba`, solo informa (sin repetir reserva). Avisa
 * por `log` (stderr en el robot) y devuelve los stems cambiados y cuántas reservas quedan libres.
 * Para tests: dirs { cola, publicado, reemplazadas, reserva, usadas }, agenda, hoy y ahora (Buenos Aires), validar.
 */
export function reemplazarDia(dia, { prueba = false, dirs = {}, agenda = leerAgenda(), hoy, ahora, validar = validatePost, contexto, sirve, log = (m) => console.error(m) } = {}) {
  const d = { cola: COLA, publicado: PUBLICADO, reemplazadas: REEMPLAZADAS, reserva: RESERVA, usadas: USADAS, videos: VIDEOS, ...dirs };
  sirve ??= (r) => reservaSirve(r, { videos: d.videos });
  const [hoyBA, ahoraBA] = ahoraEnBA();
  const reservas = leerReservas(d.reserva);
  const usadas = leer(d.usadas, []);
  // Ya resuelta: salió o publish.mjs ya la dio por omitida (no la reintenta: reemplazarla gastaría una reserva en vano).
  const yaResuelta = (stem) => existsSync(`${d.publicado}/${stem}.json`);
  const anotar = (reserva, stem) => {
    usadas.push({ id: reserva.id, dia, stem });
    if (!prueba) writeFileSync(d.usadas, `${JSON.stringify(usadas, null, 2)}\n`);
  };
  const hechos = [];
  // Turno sin pieza (la rutina no la escribió): entra una reserva igual, para no perder la hora.
  if (dia === (hoy ?? hoyBA)) {
    for (const { hora, stem } of turnosVacios(dia, queueStems(readdirSync(d.cola), dia), ahora ?? ahoraBA)) {
      if (yaResuelta(stem)) continue;
      const vacio = { date: dia, publishAt: hora, voz: { bloques: ['(turno sin pieza: la rutina no la escribió)'] } };
      const elegido = elegirReserva(vacio, stem, { reservas, usadas, validar, contexto, sirve });
      if (!elegido) {
        log(`::error::el turno de las ${hora} (${stem}) no tiene pieza y ninguna reserva valida: escribí más en ${d.reserva}/`);
        continue;
      }
      log(`${stem} (${hora}): turno sin pieza → reserva ${elegido.reserva.id}`);
      if (!prueba) {
        writeFileSync(`${d.cola}/${stem}.json`, `${JSON.stringify(elegido.pieza, null, 2)}\n`);
        copiarVideoDeReserva(elegido.reserva.id, stem, { videos: d.videos });
      }
      anotar(elegido.reserva, stem);
      hechos.push(stem);
    }
  }
  for (const stem of queueStems(readdirSync(d.cola), dia)) {
    const post = leer(`${d.cola}/${stem}.json`, null);
    if (!post || post.reemplazo || yaResuelta(stem)) continue;
    const motivo = motivoReemplazo(post, agenda, { stem, cola: colaOrdenada(d.cola) })
      ?? (dia === (hoy ?? hoyBA) ? motivoSinVideo(post, stem, ahora ?? ahoraBA, { videos: d.videos }) : null);
    if (!motivo) continue;
    const elegido = elegirReserva(post, stem, { reservas, usadas, validar, contexto, sirve });
    if (!elegido) {
      log(`::error::${stem} (${post.publishAt}) no llega (${motivo}) y no hay reserva que valide: escribí más en ${d.reserva}/`);
      continue;
    }
    log(`${stem} (${post.publishAt}): ${motivo} → reserva ${elegido.reserva.id}`);
    if (!prueba) {
      mkdirSync(d.reemplazadas, { recursive: true });
      writeFileSync(`${d.reemplazadas}/${stem}.json`, `${JSON.stringify({ ...post, motivoReemplazo: motivo }, null, 2)}\n`);
      writeFileSync(`${d.cola}/${stem}.json`, `${JSON.stringify(elegido.pieza, null, 2)}\n`);
      copiarVideoDeReserva(elegido.reserva.id, stem, { videos: d.videos });
    }
    anotar(elegido.reserva, stem);
    hechos.push(stem);
  }
  const libres = reservasDisponibles(reservas.filter((r) => sirve(r)), usadas, dia).length;
  if (libres < MINIMO_RESERVAS) log(`::warning::quedan ${libres} reservas disponibles (mínimo ${MINIMO_RESERVAS}): escribí más en ${d.reserva}/`);
  return { hechos, libres };
}

if (process.argv[1]?.endsWith('reemplazo.mjs')) {
  const arg = process.argv[2] ?? 'hoy';
  const dia = arg === 'hoy' ? ahoraEnBA()[0] : arg;
  const { hechos } = reemplazarDia(dia, { prueba: process.argv.includes('--prueba') });
  if (hechos.length) console.log(hechos.join('\n'));
}
