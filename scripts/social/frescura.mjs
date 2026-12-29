// Frescura de las métricas POR RED (26/12/2026). El tablero fechaba todo con la bajada de Instagram: con Instagram en
// pausa desde el 24/12, el informe de datos dio por viejas también a TikTok, YouTube, Facebook y Threads, que estaban al
// día, y se eligieron piezas dos días sin mirarlas. Una red en pausa se informa como tal y nunca fecha a las demás.
// Uso: node scripts/social/frescura.mjs
import { existsSync, readFileSync } from 'node:fs';
import { leerManual } from './instagram-manual.mjs';
import { igPausado } from './reintento.mjs';

export const REDES = { instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube', facebook: 'Facebook', threads: 'Threads' };
/** Con más horas que esto sin bajada, la red está atrasada (el robot baja en cada turno, 6 por día). */
export const HORAS_VIEJO = 24;

/** Estado de cada red (puro). `datos`: { red: json de datos/<red>.json }. */
export function frescura(datos = {}, { ahora = new Date(), pausadoIg = false, manual = null } = {}) {
  return Object.entries(REDES).map(([red, nombre]) => {
    const d = datos[red] ?? {};
    const corte = d.fetchedAt ?? null;
    if (red === 'instagram' && pausadoIg) {
      const n = Object.keys(manual?.piezas ?? {}).length;
      if (manual?.apiAt) {
        const horas = Math.round((ahora.getTime() - Date.parse(manual.apiAt)) / 36e5);
        return { red, nombre, estado: manual.apiError || horas > 8 * HORAS_VIEJO ? 'atrasada' : 'al día', corte: manual.fetchedAt ?? null, nota: manual.apiError ? String(manual.apiError).slice(0, 120) : `${n} piezas de ${manual.cuenta}, solo lectura, los lunes; ${manual.sinPieza?.length ?? 0} sin reconocer` };
      }
      return { red, nombre, estado: 'en pausa', corte, nota: `cuenta nueva ${manual?.cuenta ?? '@chehagamos.ba'} a mano (${n} piezas medidas); la anterior quedó fija` };
    }
    if (!corte) return { red, nombre, estado: 'sin datos', corte, nota: d.error ? String(d.error).slice(0, 120) : '' };
    const horas = Math.round((ahora.getTime() - Date.parse(corte)) / 36e5);
    const estado = d.error || horas > HORAS_VIEJO ? 'atrasada' : 'al día';
    const sinNumeros = red === 'threads' ? 'solo comentarios, la red no baja vistas' : '';
    return { red, nombre, estado, corte, nota: [`hace ${horas} h`, d.error ? String(d.error).slice(0, 120) : '', sinNumeros].filter(Boolean).join('; ') };
  });
}

export function frescuraMarkdown(filas) {
  const corte = (c) => (c ? `${c.slice(0, 16).replace('T', ' ')}` : '–');
  return [
    '## Frescura por red',
    '',
    '| Red | Estado | Último corte | Nota |',
    '|---|---|---|---|',
    ...filas.map((f) => `| ${f.nombre} | ${f.estado} | ${corte(f.corte)} | ${f.nota || '–'} |`),
  ].join('\n');
}

export function leerFrescura(dir = 'content/social/datos', ahora = new Date()) {
  const leer = (f) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {});
  const datos = Object.fromEntries(Object.keys(REDES).map((r) => [r, leer(`${dir}/${r}.json`)]));
  return frescura(datos, { ahora, pausadoIg: igPausado(), manual: leerManual(dir) });
}

if (process.argv[1]?.endsWith('frescura.mjs')) console.log(frescuraMarkdown(leerFrescura()));
