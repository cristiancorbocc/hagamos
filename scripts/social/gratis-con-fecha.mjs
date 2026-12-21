// «Gratis este finde» o «esta semana» solo con eventos (auditoría RED-51, aprobada por el dueño el 21/12/2026): los tres
// reels que más rindieron mostraban eventos con día y lugar; después se copió el título con plazas y avenidas de siempre.
// Si el gancho promete el finde o la semana, cada día de la pieza lleva "evento": "<id>" de la agenda, gratis y ese día.
import { existsSync, readFileSync } from 'node:fs';

const PROMETE = /\b(este|del) finde\b|\bfin de semana\b|\besta semana\b/i;
const MAX_DIAS = 31; // más largo que eso ya no es «este finde»
const sumar = (d, n) => new Date(Date.parse(`${d}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

/** Problemas de una pieza «Gratis y bueno» (vacío = puede salir). @param {any} pieza @param {any[]} eventos */
export function problemasDeGratis(pieza, eventos) {
  if (pieza?.molde !== 'gratis-y-bueno' || !/^\d{4}-\d{2}-\d{2}/.test(pieza.stem ?? '')) return [];
  const voces = [pieza.segmentos?.[0]?.texto, pieza.cortes?.tiktok?.bloques?.[0], ...(pieza.cortes?.youtube?.segmentos ?? []).filter((s) => s.k === 'gancho').map((s) => s.texto)];
  if (!PROMETE.test([(pieza.gancho?.lineas ?? []).join(' '), ...voces].join(' · '))) return [];
  const sale = pieza.stem.slice(0, 10);
  const out = [];
  for (const d of pieza.dias ?? []) {
    const e = eventos.find((x) => x.id === d.evento);
    const fecha = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => sumar(sale, n)).find((f) => Number(f.slice(8)) === Number(d.num));
    const donde = `${d.dia} ${d.num} (${d.lugar})`;
    if (!e) out.push(`${donde}: falta "evento" con el id de la agenda`);
    else if (e.free !== true) out.push(`${donde}: ${e.id} no figura gratis en la agenda`);
    else if (!fecha || !(e.days?.length ? e.days.includes(fecha) : e.start <= fecha && fecha <= (e.end ?? e.start))) out.push(`${donde}: ${e.id} no es ese día`);
    else if (!e.days?.length && Date.parse(e.end ?? e.start) - Date.parse(e.start) > MAX_DIAS * 864e5) out.push(`${donde}: ${e.id} dura más de un mes, no es un plan de este finde`);
  }
  return out.length ? [...out, 'si son lugares de siempre, el gancho es «3 paseos gratis», sin «este finde» ni «esta semana»'] : [];
}

/** Eventos de la agenda curada y la importada. */
export function eventosDeAgenda() {
  return ['content/curated-events.json', 'content/events.json'].flatMap((f) => {
    const j = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : [];
    return Array.isArray(j) ? j : (j.events ?? []);
  });
}
