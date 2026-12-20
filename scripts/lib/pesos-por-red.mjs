// Aprendizaje POR RED (dueño, 20/12/2026: «el aprendizaje del rendimiento para iterar tiene que ser por red… aprender e
// iterar para mejorar la visualización, aumentar seguidores, tráfico a la página»). Puro y determinístico, sin red ni archivos.
//
// Métrica de cada red, la mejor que exista (se dice en el JSON, campo "metrica"):
//   1. "seguidores": si la red tiene aumento de seguidores atribuible a piezas (pesos-seguidores.mjs → observar).
//   2. "vistas retenidas": vistas × % de retención, si TODAS las piezas medidas de la red traen retención.
//   3. "vistas": vistas de cada pieza (Instagram views o alcance, TikTok view_count, YouTube viewCount).
//   4. "interacciones": reacciones + comentarios + compartidos (Facebook, que no da vistas por API).
//   5. "sin datos": reparto parejo entre moldes (exploración) hasta que haya piezas medidas.
// Cada red se compara contra SU propio promedio (indicePorDim ya normaliza por red: una red chica no pesa menos) y con
// shrinkage; los pesos de molde son ~70 % a los que ganan y ~30 % a explorar (pesosDeMoldes). Lo que cambia por red es
// el corte (gancho, largo, cierre); el molde y el tema del día los sigue fijando el principal.
import { indicePorDim, pesosDeMoldes } from './pesos-seguidores.mjs';

export const REDES_APRENDIZAJE = ['instagram', 'facebook', 'tiktok', 'youtube', 'threads'];

/**
 * Convierte filas de rendimiento (analyze-learnings.observacionesPorRed) en observaciones { red, ganancia, … } con la
 * mejor métrica disponible de la red.
 * @param {{ red: string, stem: string, molde?: string, tema?: string, turno?: string, vistas?: number, retencion?: number|null, unidad?: string }[]} filas
 */
export function valorPorRed(filas = []) {
  const out = {};
  for (const red of REDES_APRENDIZAJE) {
    const xs = filas.filter((f) => f.red === red && Number.isFinite(Number(f.vistas)));
    if (!xs.length) continue;
    const unidad = xs[0].unidad === 'interacciones' ? 'interacciones' : 'vistas';
    const conRet = unidad === 'vistas' && xs.every((x) => x.retencion != null);
    out[red] = {
      metrica: conRet ? 'vistas retenidas' : unidad,
      obs: xs.map((x) => ({ stem: x.stem, red, molde: x.molde ?? 'sin-molde', tema: x.tema ?? '(sin tema)', turno: x.turno ?? 'sin hora', ganancia: conRet ? Number(x.vistas) * Number(x.retencion) : Number(x.vistas), corte: x.corte })),
    };
  }
  return out;
}

/**
 * Pesos molde × tema de cada red.
 * @param {{ obsSeguidores?: any[], filas?: any[], moldes: string[], hoy: string }} p
 * @returns {{ generado: string, nota: string, redes: Record<string, { metrica: string, observaciones: number, moldes: Record<string, any>, temas: Record<string, any>, turnos: Record<string, any>, moldeTema: Record<string, any> }> }}
 */
export function pesosPorRed({ obsSeguidores = [], filas = [], moldes, hoy }) {
  const vistas = valorPorRed(filas);
  const redes = {};
  for (const red of REDES_APRENDIZAJE) {
    const seg = obsSeguidores.filter((o) => o.red === red);
    const usaSeg = seg.length > 0 && seg.reduce((s, o) => s + o.ganancia, 0) > 0;
    const fuente = usaSeg ? { metrica: 'seguidores', obs: seg } : (vistas[red] ?? { metrica: 'sin datos', obs: [] });
    const obs = fuente.obs.map((o) => ({ ...o, moldeTema: `${o.molde} × ${o.tema}` }));
    const indMoldes = indicePorDim(obs.filter((o) => moldes.includes(o.molde)), 'molde');
    redes[red] = {
      metrica: fuente.metrica,
      observaciones: obs.length,
      moldes: pesosDeMoldes(moldes, indMoldes),
      temas: indicePorDim(obs, 'tema'),
      turnos: indicePorDim(obs, 'turno'),
      moldeTema: indicePorDim(obs, 'moldeTema'),
    };
  }
  return { generado: hoy, nota: 'Pesos por red (dueño 20/12/2026). Métrica por red en "metrica"; índice 1 = promedio de ESA red; sin datos = reparto parejo. El molde y el tema del día los fija el principal: el corte de cada red adapta gancho, largo y cierre con estos pesos.', redes };
}

/** Los mejores y los peores de un diccionario de índices (con al menos `min` piezas). */
export function topPorIndice(dic = {}, { min = 2, n = 3 } = {}) {
  const xs = Object.entries(dic).filter(([, v]) => v.n >= min).sort((a, b) => b[1].indice - a[1].indice);
  return { mejores: xs.filter(([, v]) => v.indice > 1).slice(0, n), peores: [...xs].reverse().filter(([, v]) => v.indice < 1).slice(0, n) };
}
