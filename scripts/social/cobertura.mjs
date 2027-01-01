// Cola con 24 h de anticipación (dueño, 07/12/2026: "Necesito que desarrolles el contenido con tiempo para que no haya
// problemas. Al menos tenemos que tener todo el contenido a publicar 24 hs antes").
//
// En cualquier momento, cada turno de las próximas 24 h tiene que tener su pieza en content/social/cola/ y pasar
// validatePost. Lo corre el robot en cada turno (redes.yml, aviso en Actions y content/social/cobertura.md) y la rutina
// de redes al empezar: lo que falta es lo primero que se escribe. Desde el 27/12/2026 también lista las piezas que el robot
// de moldes no va a poder armar (revisar-piezas.mjs). Si igual llega un turno sin pieza, reemplazo.mjs pone
// una reserva a la misma hora (red de seguridad, no el plan).
//
//   node scripts/social/cobertura.mjs [--horas 24] [--estricto]   → --estricto sale con error si falta algo
//   node scripts/social/cobertura.mjs --sin-placas                → piezas de hoy y mañana sin placas dibujadas (una por línea)
//
// PASO 0 arriba del reporte (22/12/2026): del 19 al 22/12 la rutina de redes de la nube no escribió el informe de datos
// porque su prompt no trae el PASO 0 de social-8x4.md y ese prompt solo lo edita el dueño. La rutina siempre corre este
// script y lee cobertura.md primero, así que si content/social/datos/informe.md no es de hoy el reporte arranca con eso.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { placasAlDia } from './calidad.mjs';
import { ZONAS_VERSION, yaPublicada } from './zonas-seguras.mjs';
import { mapaRealSvg } from './mapa-real.mjs';
import { leerFeriados } from './contexto-temporal.mjs';
import { MINIMO_RESERVAS, leerReservas, piezaDeReserva, reservaSirve, reservasQueSirven } from './reemplazo.mjs';
import { SLOT_STEM, slotsFor, validatePost } from './validate.mjs';
import { problemasDeArchivo } from './mp4-sano.mjs';
import { desdeHoy, revisarPiezas } from './revisar-piezas.mjs';

export const ANTICIPACION_HORAS = 24;
export const REPORTE = 'content/social/cobertura.md';
export const INFORME = 'content/social/datos/informe.md';

/** Fecha (aaaa-mm-dd) de la primera línea del informe de datos de redes, o null si no hay. */
export const fechaInforme = (primeraLinea) => (String(primeraLinea ?? '').match(/\d{4}-\d{2}-\d{2}/) ?? [null])[0];

const BA_MS = 3 * 3600e3;
/** Fecha y hora de Buenos Aires de un instante. */
export const enBA = (ms) => {
  const s = new Date(ms - BA_MS).toISOString();
  return { fecha: s.slice(0, 10), hora: s.slice(11, 16) };
};
const instante = (fecha, hora) => Date.parse(`${fecha}T${hora}:00-03:00`);
const sumarDia = (fecha, n) => new Date(Date.parse(`${fecha}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

/** Turnos (fecha, hora, stem) que salen entre ahora y ahora + horas. */
export function turnosEnVentana(nowMs, horas = ANTICIPACION_HORAS) {
  const hasta = nowMs + horas * 3600e3;
  const hoy = enBA(nowMs).fecha;
  const out = [];
  for (let d = 0; d <= Math.ceil(horas / 24) + 1; d++) {
    const fecha = sumarDia(hoy, d);
    for (const hora of slotsFor(fecha)) {
      const t = instante(fecha, hora);
      if (t > nowMs && t <= hasta) out.push({ fecha, hora, stem: `${fecha}${SLOT_STEM[hora] ?? ''}` });
    }
  }
  return out.sort((a, b) => instante(a.fecha, a.hora) - instante(b.fecha, b.hora));
}

/** Turnos de la ventana sin pieza o con una pieza que no valida. `leer(stem)` → pieza o null. */
export function faltantes(nowMs, { horas = ANTICIPACION_HORAS, leer, validar = validatePost, placas = null } = {}) {
  return turnosEnVentana(nowMs, horas)
    .map((t) => {
      const p = leer(t.stem);
      if (!p || p.borrado) return { ...t, problema: 'sin pieza' };
      if (p.date !== t.fecha || p.publishAt !== t.hora) return { ...t, problema: `la pieza dice ${p.date} ${p.publishAt}` };
      const e = validar(p, { stem: t.stem });
      if (e.length) return { ...t, problema: `no valida: ${e.slice(0, 2).join(' · ')}${e.length > 2 ? ` (+${e.length - 2})` : ''}` };
      return placas && p.slides?.length && !placas(t.stem, p) ? { ...t, problema: 'placas faltantes o desactualizadas (falta render.mjs)' } : null;
    })
    .filter(Boolean);
}

/** Turnos de PASADO MAÑANA (hora de BA) que todavía no tienen pieza en la cola: lo que la rutina de redes tiene que
 * escribir hoy para cumplir las 48 h (dueño 07/12 y 18/12). La ventana de horas no los ve a la mañana (20/12: la
 * corrida de las 06:00 dijo "OK" y nadie escribió el martes). */
export function pasadoMananaSinPieza(nowMs, leer) {
  const fecha = sumarDia(enBA(nowMs).fecha, 2);
  return slotsFor(fecha)
    .map((hora) => ({ fecha, hora, stem: `${fecha}${SLOT_STEM[hora] ?? ''}` }))
    .filter((t) => { const p = leer(t.stem); return !p || p.borrado; });
}

/** ¿La pieza tiene sus placas dibujadas y al día con el guion? Si no, no hay carrusel ni video, y el turno no sale. */
export const tienePlacas = (stem, post) => placasAlDia(stem, post);

/**
 * Piezas de hoy y mañana (Buenos Aires) con placas en el guion sin dibujar o desactualizadas. El 08/12/2026 cinco piezas llegaron a la
 * cola sin placas: el video del turno de las 15:30 no se pudo armar y ese turno no salió en ninguna red. El robot
 * (redes.yml, "Dibujar placas que faltan") las dibuja antes de armar el video.
 */
export function sinPlacas(nowMs, { stems, leer, placas = tienePlacas } = {}) {
  const hoy = enBA(nowMs).fecha;
  const dias = new Set([hoy, sumarDia(hoy, 1)]);
  return stems
    .filter((s) => dias.has(s.slice(0, 10)))
    .filter((s) => {
      const p = leer(s);
      return p && !p.borrado && p.slides?.length && !placas(s, p);
    })
    .sort();
}

/**
 * Sello de placas con otra versión de zonas (o sin versión), sin publicar todavía. También sin huella del guion
 * (auditoría RED-31, 09/12/2026): los sellos de antes del 08/12 17:27 no la tienen y placasAlDia los da por buenos solo
 * contando placas; así salieron placas con el texto anterior. Se redibujan sin apuro (paso Adelantar), nunca en el turno.
 */
export const placasZonasViejas = (stem, root = 'public') => {
  try {
    const sello = JSON.parse(readFileSync(`${root}/redes/p/${stem}/calidad.json`, 'utf8'));
    // También las que salieron sin mapa real (OpenStreetMap no respondió) y ahora el mapa ya está bajado.
    return sello.zonas !== ZONAS_VERSION || !sello.guion || (sello.sinMapa ?? []).some((l) => mapaRealSvg(l, 50, { ink: '#000', accent: '#000', fondo: '#fff' }));
  } catch {
    return false;
  }
};

/**
 * Piezas de la cola (nombres sin .json). Una sola expresión para --sin-placas y --zonas-viejas: la de --zonas-viejas
 * había perdido las barras invertidas (/^d{4}-…/) y desde el 08/12 no encontraba ninguna pieza (auditoría, 09/12/2026).
 */
export const stemsCola = (dir = 'content/social/cola') =>
  existsSync(dir)
    ? readdirSync(dir)
        .filter((f) => /^\d{4}-\d{2}-\d{2}(-\d)?\.json$/.test(f))
        .map((f) => f.slice(0, -5))
    : [];

export function zonasViejas(nowMs, { stems, leer, vieja = placasZonasViejas, publicada = yaPublicada } = {}) {
  const hoy = enBA(nowMs).fecha;
  const dias = new Set([hoy, sumarDia(hoy, 1)]);
  return stems.filter((s) => dias.has(s.slice(0, 10)) && !publicada(s)).filter((s) => {
    const p = leer(s);
    return p && !p.borrado && p.slides?.length && vieja(s);
  }).sort();
}

/**
 * Feriados (dueño, 08/12/2026: "¿por qué no teníamos contenido hoy?"). El 08/12 la rutina no pudo escribir 5 turnos
 * (en feriado solo valen parques, paseos y miradores o lugares con "abreFeriado") y las 4 reservas eran museos, bares y
 * pizzerías: ninguna validaba y el turno de las 15:30 salió vacío. Ahora, para cada feriado de los próximos
 * DIAS_AVISO_FERIADO días, cuántas reservas validan a la tarde; menos de MIN_RESERVAS_FERIADO es aviso.
 */
export const DIAS_AVISO_FERIADO = 30;
export const MIN_RESERVAS_FERIADO = 2;
export function reservasFeriados(nowMs, { feriados = leerFeriados(), reservas = leerReservas().filter((r) => reservaSirve(r)), validar = validatePost, dias = DIAS_AVISO_FERIADO } = {}) {
  const hoy = enBA(nowMs).fecha;
  const hasta = sumarDia(hoy, dias);
  return Object.keys(feriados)
    .filter((f) => f >= hoy && f <= hasta)
    .sort()
    .map((fecha) => {
      const turno = { date: fecha, publishAt: '15:30', voz: { bloques: ['(prueba de reserva)'] } };
      const sirven = reservas.filter((r) => !validar(piezaDeReserva(r, turno), { stem: `${fecha}-6` }).length).map((r) => r.id);
      return { fecha, nombre: feriados[fecha].nombre, sirven };
    });
}

/** Qué pedirle a la rutina cuando hay menos de MINIMO_RESERVAS reservas que sirven. */
export const faltanReservas = (n) => `Escribí HOY ${Math.max(MINIMO_RESERVAS - n, 0)} reservas (molde, atemporales, al aire libre o con abreFeriado si viene un feriado)`;

/** Texto del PASO 0 cuando el informe de datos no es de hoy (undefined = no hay informe: también falta). */
export function pasoCero(nowMs, informe) {
  if (informe === undefined) return null;
  const hoy = enBA(nowMs).fecha;
  if (informe === hoy) return null;
  return `## PASO 0 pendiente: el informe de datos ${informe ? `es del ${informe}` : 'no existe'}, no de hoy (${hoy})\n\nAntes de tocar la cola, llamá a \`redes-datos\` (o hacelo vos con las instrucciones de \`.claude/agents/redes-datos.md\`) y esperá que \`${INFORME}\` empiece con la fecha de hoy. Las piezas se eligen con ese informe. Sin informe de hoy la corrida no termina (\`.claude/commands/social-8x4.md\`, PASO 0).`;
}

export function reporteMd(nowMs, falta, horas = ANTICIPACION_HORAS, feriadosRes = [], pasado = [], reservas = null, informe = undefined, moldes = []) {
  const { fecha, hora } = enBA(nowMs);
  const total = turnosEnVentana(nowMs, horas).length;
  const L = [`# Cobertura de la cola (${fecha} ${hora} de Buenos Aires)`, '', `> Lo escribe \`node scripts/social/cobertura.mjs\`. Regla del dueño (07/12/2026): todo turno de las próximas ${horas} h tiene su pieza lista y validada.`, ''];
  const paso0 = pasoCero(nowMs, informe);
  if (paso0) L.push(paso0, '');
  if (moldes.length) {
    L.push(`## Corregí HOY: el robot no puede armar bien ${moldes.length} ${moldes.length === 1 ? 'pieza' : 'piezas'}`, '', 'Corregí `remotion/moldes/auto/piezas/<pieza>.json`, comprobá con `node scripts/social/revisar-piezas.mjs <pieza>` y subilo:', '');
    for (const x of moldes) for (const m of x.frena) L.push(`- ${x.stem}: ${m}`);
    L.push('');
  }
  if (!falta.length) L.push(`OK: los ${total} turnos de las próximas ${horas} h tienen pieza y validan.`);
  else {
    L.push(`**Faltan ${falta.length} de ${total} turnos.** Escribilos primero, el que sale antes primero:`, '', '| Turno | Archivo | Problema |', '|---|---|---|');
    for (const f of falta) L.push(`| ${f.fecha} ${f.hora} | cola/${f.stem}.json | ${f.problema.replace(/\|/g, '/')} |`);
  }
  if (pasado.length) {
    L.push('', `## Para escribir HOY: pasado mañana (${pasado[0].fecha}) tiene ${pasado.length} turnos sin pieza`, '', 'Escribilos en esta corrida con `remotion/moldes/auto/BRIEF_AGENTE.md` (pieza + cola en el mismo commit):', '');
    for (const t of pasado) L.push(`- ${t.hora} → cola/${t.stem}.json`);
  }
  if (reservas) {
    L.push('', `## Reservas que sirven: ${reservas.length} de ${MINIMO_RESERVAS}`, '');
    L.push(reservas.length ? `Listas: ${reservas.map((r) => r.id).join(', ')}.` : 'No hay ninguna lista.');
    if (reservas.length < MINIMO_RESERVAS) L.push('', `**${faltanReservas(reservas.length)}**`);
  }
  if (feriadosRes.length) {
    L.push('', `## Reservas para feriados (próximos ${DIAS_AVISO_FERIADO} días; mínimo ${MIN_RESERVAS_FERIADO} que validen)`, '');
    for (const x of feriadosRes) L.push(`- ${x.fecha} (${x.nombre}): ${x.sirven.length} ${x.sirven.length < MIN_RESERVAS_FERIADO ? '**FALTAN**' : 'ok'}${x.sirven.length ? ` (${x.sirven.join(', ')})` : ''}`);
  }
  return `${L.join('\n')}\n`;
}

if (process.argv[1]?.endsWith('cobertura.mjs')) {
  const i = process.argv.indexOf('--horas');
  const horas = i > 0 ? Number(process.argv[i + 1]) : ANTICIPACION_HORAS;
  const now = Date.now();
  const leer = (stem) => (existsSync(`content/social/cola/${stem}.json`) ? JSON.parse(readFileSync(`content/social/cola/${stem}.json`, 'utf8')) : null);
  // Zonas seguras (08/12/2026): piezas de hoy y mañana sin publicar con placas del diseño anterior. Las redibuja el
  // paso "Adelantar" (después de publicar), nunca el turno: lo viejo sale igual en hora.
  if (process.argv.includes('--zonas-viejas')) {
    for (const s of zonasViejas(now, { stems: stemsCola(), leer })) console.log(s);
    process.exit(0);
  }
  if (process.argv.includes('--sin-placas')) {
    for (const s of sinPlacas(now, { stems: stemsCola(), leer })) console.log(s);
    process.exit(0);
  }
  const falta = faltantes(now, { horas, leer, placas: tienePlacas, validar: (p, o) => [...problemasDeArchivo(o.stem), ...validatePost(p, o)] });
  const fer = reservasFeriados(now);
  const pasado = pasadoMananaSinPieza(now, leer);
  const reservas = reservasQueSirven(now);
  const informe = existsSync(INFORME) ? fechaInforme(readFileSync(INFORME, 'utf8').split('\n')[0]) : null;
  // Piezas de hoy en adelante que el robot de moldes no va a poder armar (27/12/2026). Si el control falla, el reporte sale igual.
  let moldes = [];
  try { moldes = revisarPiezas(desdeHoy(now)).filter((x) => x.frena.length); } catch (e) { console.log(`::warning::No se pudieron revisar las piezas: ${e.message}`); }
  writeFileSync(REPORTE, reporteMd(now, falta, horas, fer, pasado, reservas, informe, moldes));
  for (const x of moldes) console.log(`::warning::el robot no puede armar bien ${x.stem}: ${x.frena.slice(0, 2).join(' · ')}${x.frena.length > 2 ? ` (+${x.frena.length - 2})` : ''}`);
  if (pasoCero(now, informe)) console.log(`::warning::PASO 0: el informe de datos de redes ${informe ? `es del ${informe}` : 'no existe'}; llamá a redes-datos antes de tocar la cola (${INFORME}).`);
  if (reservas.length < MINIMO_RESERVAS) console.log(`::warning::Reservas que sirven: ${reservas.length} de ${MINIMO_RESERVAS}. ${faltanReservas(reservas.length)}`);
  if (pasado.length) console.log(`::warning::pasado mañana (${pasado[0].fecha}) tiene ${pasado.length} turnos sin pieza: escribilos hoy (${pasado.map((t) => t.hora).join(', ')})`);
  for (const x of fer.filter((y) => y.sirven.length < MIN_RESERVAS_FERIADO)) console.log(`::warning::feriado ${x.fecha} (${x.nombre}): solo ${x.sirven.length} reservas validan; escribí reservas al aire libre o con "abreFeriado" en content/social/reserva/`);
  for (const f of falta) console.log(`::warning::cola a menos de ${horas} h sin pieza lista: ${f.fecha} ${f.hora} (${f.stem}) ${f.problema}`);
  console.log(falta.length ? `Faltan ${falta.length} turnos de las próximas ${horas} h (${REPORTE}).` : `Cola completa para las próximas ${horas} h.`);
  if ((falta.length || moldes.length) && process.argv.includes('--estricto')) process.exit(1);
}
