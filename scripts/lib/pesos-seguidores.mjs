// Aprendizaje por seguidores (dueño, 18/12/2026): la métrica que manda es cuántos seguidores nuevos trae cada pieza.
// Puro y determinístico (sin red ni archivos): lo llama scripts/social/aprender-seguidores.mjs.
//
// Atribución, por red y por día D: si la API da `follows` de la pieza (Instagram), se usa tal cual. Si no, el aumento
// del día (foto de D menos la anterior, nunca negativo) se reparte entre las piezas que salieron ese día en esa red: en
// proporción a su alcance si todas lo tienen (Instagram, sonda de Meta del 18/12), si no en partes iguales. Es una aproximación honesta: con pocas piezas y pocos días es ruido, por eso hay shrinkage.
export const K_SHRINKAGE = 3; // «piezas fantasma» con el promedio de la red: con n chico el índice se acerca a 1
export const MIN_PIEZAS = 4; // por debajo, el valor queda en «explorar» (no se explota ni se mata)
export const EXPLOTAR = 0.7;

/** Franja del turno según la hora de publicación "HH:MM". */
export function franjaDe(publishAt = '') {
  const h = Number(String(publishAt).slice(0, 2));
  if (!Number.isFinite(h) || publishAt === '') return 'sin hora';
  if (h < 12) return 'mañana';
  if (h < 18) return 'tarde';
  return 'noche';
}

/**
 * Observaciones: una por pieza y red, con sus seguidores atribuidos.
 * @param {{stem:string, molde?:string, tema?:string, publishAt?:string, redes:Record<string,{fecha:string, follows?:number|null, alcance?:number|null}>}[]} piezas
 * @param {(red:string, fecha:string)=>number|null} gananciaDia aumento de seguidores de la red ese día (null = sin dato)
 */
export function observar(piezas, gananciaDia) {
  const grupos = new Map();
  for (const p of piezas) for (const [red, r] of Object.entries(p.redes)) {
    const k = `${red}|${r.fecha}`;
    grupos.set(k, [...(grupos.get(k) ?? []), { p, red, r }]);
  }
  const obs = [];
  for (const [k, g] of grupos) {
    const [red, fecha] = k.split('|');
    const dia = gananciaDia(red, fecha);
    const sinPropio = g.filter((x) => x.r.follows == null);
    // Lo que no explican los `follows` propios de las piezas con dato se reparte entre las que no tienen.
    const explicado = g.reduce((s, x) => s + (x.r.follows ?? 0), 0);
    const libre = dia == null ? null : Math.max(0, dia - explicado);
    const totalAlcance = sinPropio.reduce((s, x) => s + (x.r.alcance ?? 0), 0);
    const porAlcance = sinPropio.length > 0 && sinPropio.every((x) => (x.r.alcance ?? 0) > 0);
    for (const x of g) {
      const parte = libre == null ? null : porAlcance ? (libre * (x.r.alcance ?? 0)) / totalAlcance : libre / Math.max(1, sinPropio.length);
      const ganancia = x.r.follows ?? parte;
      if (ganancia == null) continue; // sin dato: no cuenta ni como cero
      obs.push({ stem: x.p.stem, red, fecha, molde: x.p.molde ?? 'sin-molde', tema: x.p.tema ?? '(sin tema)', turno: franjaDe(x.p.publishAt), ganancia, directo: x.r.follows != null });
    }
  }
  return obs;
}

/** Promedio de ganancia por pieza de cada red (la vara para comparar: una red chica no pesa menos). */
export function promediosPorRed(obs) {
  const acc = {};
  for (const o of obs) (acc[o.red] ??= []).push(o.ganancia);
  return Object.fromEntries(Object.entries(acc).map(([r, v]) => [r, v.reduce((a, b) => a + b, 0) / v.length]));
}

/** Índice con shrinkage por valor de una dimensión: 1 = promedio de la red, >1 mejor. Mezcla las redes ponderando por n. */
export function indicePorDim(obs, dim, { k = K_SHRINKAGE } = {}) {
  const prom = promediosPorRed(obs);
  const out = {};
  for (const o of obs) {
    const base = prom[o.red];
    const rel = base > 0 ? o.ganancia / base : 1; // red sin ningún seguidor nuevo: todo vale igual
    const v = (out[o[dim]] ??= { n: 0, suma: 0, seguidores: 0 });
    v.n += 1;
    v.suma += rel;
    v.seguidores += o.ganancia;
  }
  return Object.fromEntries(Object.entries(out).map(([c, v]) => [c, { n: v.n, seguidores: Math.round(v.seguidores * 10) / 10, indice: Math.round(((v.suma + k) / (v.n + k)) * 100) / 100 }]));
}

/**
 * Pesos de los moldes: ~70 % se reparte entre los que ganan con datos suficientes (proporcional a su índice) y ~30 % es
 * piso de exploración parejo entre todos, así ningún molde muere con pocos datos. Suma 1.
 * @param {string[]} moldes todos los moldes aprobados
 * @param {Record<string,{n:number, indice:number}>} indices
 */
export function pesosDeMoldes(moldes, indices, { minPiezas = MIN_PIEZAS, explotar = EXPLOTAR } = {}) {
  const con = moldes.filter((m) => (indices[m]?.n ?? 0) >= minPiezas && indices[m].indice > 1);
  const exp = con.length ? explotar : 0; // sin ganadores claros, todo es exploración
  const sumaIdx = con.reduce((s, m) => s + indices[m].indice, 0);
  return Object.fromEntries(moldes.map((m) => {
    const ganador = con.includes(m) ? (exp * indices[m].indice) / sumaIdx : 0;
    const peso = ganador + (1 - exp) / moldes.length;
    const n = indices[m]?.n ?? 0;
    const estado = con.includes(m) ? 'explotar' : n < minPiezas ? 'explorar (pocos datos)' : 'explorar (rinde menos)';
    return [m, { peso: Math.round(peso * 1000) / 1000, n, indice: indices[m]?.indice ?? null, estado }];
  }));
}

/** Resumen humano corto (en español) de lo aprendido. */
export function resumenMd({ fecha, moldes, temas, turnos, nObs, sinDatos, porPieza = false }) {
  const top = (o, min = 2) => Object.entries(o).filter(([, v]) => v.n >= min).sort((a, b) => b[1].indice - a[1].indice);
  const fila = ([c, v]) => `${c} (índice ${v.indice}, n=${v.n})`;
  const L = [porPieza ? `## Qué moldes rinden más (${fecha})` : `## Seguidores: qué piezas los traen (${fecha})`, ''];
  if (sinDatos || !nObs) return [...L, '- Todavía sin historial de seguidores suficiente: se reparte parejo entre moldes y se sigue midiendo.', ''].join('\n');
  L.push(`- ${nObs} ${porPieza ? 'piezas con 24 h o más, por alcance, envíos, guardados y vistas' : 'observaciones pieza × red'}. Índice 1 = promedio de la red; con pocos datos se acerca a 1 (shrinkage).`);
  const m = Object.entries(moldes).sort((a, b) => b[1].peso - a[1].peso);
  L.push(`- Moldes (peso para elegir el próximo): ${m.map(([c, v]) => `${c} ${Math.round(v.peso * 100)} %${v.estado === 'explotar' ? ' ↑' : ''}`).join(' · ')}.`);
  const t = top(temas).slice(0, 3);
  if (t.length) L.push(`- Temas que más rinden: ${t.map(fila).join(' · ')}.`);
  const u = top(turnos).slice(0, 3);
  if (u.length) L.push(`- Turnos que más rinden: ${u.map(fila).join(' · ')}.`);
  L.push('- Regla: ~70 % a los que ganan, ~30 % a explorar; sin repetir molde 14 días y máximo 2 por formato por día (no se relajan).', '');
  return L.join('\n');
}
