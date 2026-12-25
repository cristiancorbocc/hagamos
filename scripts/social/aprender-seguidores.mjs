// Aprendizaje por seguidores (dueño, 18/12/2026): «El ciclo tiene que ser autónomo y tiene que aprender de lo que
// posteamos. La finalidad es aumentar seguidores en todas las redes.»
// 1) Foto diaria de seguidores por red → content/social/datos/seguidores.json (con lo que ya bajan los robots).
// 2) Atribuye el aumento a las piezas (follows propios de Instagram o el delta del día repartido) y puntúa
//    molde × tema × turno con shrinkage (desde el 21/12/2026 por rendimiento de cada pieza, RED-49) → content/social/datos/moldes-pesos.json (lo lee quien elige el molde).
// 3) Por red (dueño 20/12/2026): content/social/datos/pesos-por-red.json, pesos molde × tema de CADA red con la mejor métrica que
//    tenga (seguidores; si no, vistas retenidas, vistas o interacciones; ver scripts/lib/pesos-por-red.mjs).
// Lo llama analyze-learnings.mjs (la rutina de redes ya lo corre antes de escribir las piezas); también anda solo:
//   node scripts/social/aprender-seguidores.mjs [--hoy AAAA-MM-DD] [--dry-run]
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fechaBA } from '../../src/lib/fechaBA.ts';
import { fotoSeguidores, registrarFoto, valorA } from '../lib/seguidores.mjs';
import { obsPorPieza, pesosPorRed } from '../lib/pesos-por-red.mjs';
import { indicePorDim, observar, pesosDeMoldes, resumenMd } from '../lib/pesos-seguidores.mjs';
import { MOLDES } from './pieza-molde.mjs';
import { cuentaManual, leerManual, separarCuentaAnterior } from './instagram-manual.mjs';
import { piezasPublicadas } from './por-pieza.mjs';

export const DATOS = 'content/social/datos';
export const HISTORIAL = `${DATOS}/seguidores.json`;
export const PESOS_MOLDES = `${DATOS}/moldes-pesos.json`;
export const PESOS_POR_RED = `${DATOS}/pesos-por-red.json`;
const leer = (f, d = null) => {
  try {
    return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : d;
  } catch {
    return d;
  }
};
const sumar = (d, n) => new Date(Date.parse(`${d}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

/** Piezas publicadas con su molde, tema y `follows` de Instagram (si la API lo dio). */
export function piezasConDatos({ ig = leer(`${DATOS}/instagram.json`) } = {}) {
  const followsIg = new Map((ig?.media ?? []).filter((m) => m.insights?.follows != null).map((m) => [String(m.id), Number(m.insights.follows)]));
  // Alcance por pieza (Meta sí lo da en reels): reparte el aumento del día en proporción a cuánta gente vio cada una.
  const alcanceIg = new Map((ig?.media ?? []).filter((m) => Number(m.insights?.reach) > 0).map((m) => [String(m.id), Number(m.insights.reach)]));
  return piezasPublicadas().map((p) => {
    const post = leer(`content/social/cola/${p.stem}.json`, {}) ?? {};
    const reg = leer(`content/social/publicado/${p.stem}.json`, {}) ?? {};
    const redes = Object.fromEntries(Object.entries(p.redes).map(([red, fecha]) => [red, { fecha, follows: red === 'instagram' ? (followsIg.get(String(reg.instagram?.id)) ?? null) : null, alcance: red === 'instagram' ? (alcanceIg.get(String(reg.instagram?.id)) ?? null) : null, corte: reg[red]?.corte ?? 'principal' }]));
    return { stem: p.stem, molde: post.molde, tema: post.barrio ?? post.tema ?? post.pillar, publishAt: post.publishAt, redes };
  });
}

/** Núcleo sin archivos (testeable): historial + piezas → pesos y resumen. */
export function aprender({ hist, piezas, hoy, moldes = MOLDES, filas = [] }) {
  // El seguidor nuevo del día D se ve en la foto de D respecto de la anterior.
  const gananciaDia = (red, fecha) => {
    const b = valorA(hist, red, fecha);
    const a = valorA(hist, red, sumar(fecha, -1));
    return b && a && b.fecha === fecha && a.fecha < fecha ? Math.max(0, b.valor - a.valor) : null;
  };
  const obsSeg = observar(piezas, gananciaDia);
  // RED-49 (21/12/2026): el molde se elige por lo que rindió cada pieza; el reparto de seguidores por día queda de respaldo.
  const rinde = obsPorPieza(filas, moldes);
  const obs = rinde.length ? rinde : obsSeg;
  const indMoldes = indicePorDim(obs.filter((o) => moldes.includes(o.molde)), 'molde');
  const temas = indicePorDim(obs, 'tema');
  const turnos = indicePorDim(obs, 'turno');
  const pesos = pesosDeMoldes(moldes, indMoldes);
  const metrica = rinde.length ? 'rendimiento por pieza' : 'seguidores';
  return { obs: obs.length, obsLista: obsSeg, salida: { generado: hoy, metrica, observaciones: obs.length, directas: obs.filter((o) => o.directo).length, moldes: pesos, temas, turnos }, md: resumenMd({ fecha: hoy, moldes: pesos, temas, turnos, nObs: obs.length, porPieza: rinde.length > 0 }) };
}

/** Escribe la foto del día, los pesos y devuelve el resumen en Markdown. */
/** @param {{ hoy?: string, dryRun?: boolean, filas?: any[] }} [o] filas: rendimiento por pieza y red (analyze-learnings.observacionesPorRed) */
export function aprenderSeguidores({ hoy = fechaBA(), dryRun = false, filas = [] } = {}) {
  const datos = Object.fromEntries(['instagram', 'facebook', 'youtube', 'threads', 'tiktok', 'pinterest'].map((r) => [r, leer(`${DATOS}/${r}.json`)]));
  const manual = leerManual(DATOS);
  if (manual) datos.instagram = cuentaManual(manual, hoy, fechaBA);
  const previo = leer(HISTORIAL, { fechas: {} });
  const hist = registrarFoto(manual ? separarCuentaAnterior(previo, manual.desde) : previo, hoy, fotoSeguidores(datos));
  const { salida, md, obsLista } = aprender({ hist, piezas: piezasConDatos({ ig: datos.instagram }), hoy, filas });
  const porRed = pesosPorRed({ obsSeguidores: obsLista, filas, moldes: MOLDES, hoy });
  if (!dryRun) {
    writeFileSync(HISTORIAL, `${JSON.stringify(hist, null, 1)}\n`);
    writeFileSync(PESOS_MOLDES, `${JSON.stringify(salida, null, 1)}\n`);
    writeFileSync(PESOS_POR_RED, `${JSON.stringify(porRed, null, 1)}\n`);
  }
  return { hist, salida, md, porRed };
}

if (process.argv[1]?.endsWith('aprender-seguidores.mjs')) {
  const i = process.argv.indexOf('--hoy');
  const { observacionesPorRed } = await import('./analyze-learnings.mjs');
  const { salida } = aprenderSeguidores({ hoy: i > 0 ? process.argv[i + 1] : fechaBA(), dryRun: process.argv.includes('--dry-run'), filas: observacionesPorRed({ hoy: new Date() }) });
  console.log(`${PESOS_MOLDES}: ${salida.observaciones} observaciones (${salida.directas} con follows propios)`);
}
