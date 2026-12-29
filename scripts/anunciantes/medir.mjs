// Números de cada anunciante, directo de Analytics (dueño, 29/12/2026: el reporte tiene que estar chequeado siempre).
//   node scripts/anunciantes/medir.mjs   → content/analytics/anunciantes/<id>.json
// Lo corre «Analytics diario» (04:30). De ahí salen todos los números del one-pager: nadie los copia a mano. Pide lo
// mismo de tres maneras (por ubicación, por día y todo junto) para que el control (src/monetizacion/controlReporte.ts)
// pueda comparar. Solo números agregados de vistas y clics: nada del anunciante que no se vea ya en el sitio.
// Credenciales: GA_PROPERTY_ID y GA_SA_KEY. Sin ellas avisa y sale sin error.
import { mkdirSync, writeFileSync } from 'node:fs';
import { accessToken, gaReport } from '../lib/ga.mjs';
import { SOLO_PERSONAS } from '../lib/ga-limpio.mjs';
import { fechaBA } from '../../src/lib/fechaBA.ts';
import { ANUNCIANTES } from '../../src/monetizacion/anunciantes.ts';
import { inicioMedicion, problemasDeMedicion } from '../../src/monetizacion/controlReporte.ts';
import { sumarDias } from '../../src/monetizacion/reporteAnunciante.ts';

export const CARPETA_MEDICION = 'content/analytics/anunciantes';

const igual = (fieldName, value) => ({ filter: { fieldName, stringFilter: { matchType: 'EXACT', value } } });
const conLimpio = (...extra) => ({ andGroup: { expressions: [...SOLO_PERSONAS.andGroup.expressions, ...extra] } });
/** Vista = `anuncio_visible` de su marca (≥ 50 % en pantalla 1 s). */
export const filtroVistas = (a) => conLimpio(igual('eventName', 'anuncio_visible'), igual('customEvent:item_id', a.marca));
export const filtroClics = (a) => conLimpio(igual('eventName', a.clic.evento), ...(a.clic.contentType ? [igual('customEvent:content_type', a.clic.contentType)] : []));

/**
 * @param {Record<string, any>} a anunciante
 * @param {(body: Record<string, any>) => Promise<Record<string, any>[]>} ga una consulta a GA4
 * @param {string} hoy AAAA-MM-DD (Buenos Aires)
 */
export async function medir(a, ga, hoy) {
  const desde = inicioMedicion(a);
  const hasta = sumarDias(hoy, -1);
  const pedir = (dimensionFilter, dims) => ga({ dateRanges: [{ startDate: desde, endDate: hasta }], metrics: [{ name: 'eventCount' }], dimensionFilter, ...(dims.length ? { dimensions: dims.map((name) => ({ name })) } : {}), limit: 100000 });
  const porLugar = ['date', 'customEvent:label'];
  const [v, c, vDia, cDia, vTotal, cTotal] = await Promise.all([
    pedir(filtroVistas(a), porLugar), pedir(filtroClics(a), porLugar),
    pedir(filtroVistas(a), ['date']), pedir(filtroClics(a), ['date']),
    pedir(filtroVistas(a), []), pedir(filtroClics(a), []),
  ]);
  const fecha = (s) => `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
  // Un clic sin ubicación es de la primera (así se contó siempre: la tarjeta original no la mandaba).
  const lugar = (label, esClic) => (esClic && (!label || label === '(not set)') ? (a.ubicaciones?.[0]?.id ?? '') : (label ?? ''));
  const juntar = (vistas, clics, clave) => {
    const out = new Map();
    for (const [filas, que] of [[vistas, 'vistas'], [clics, 'clics']])
      for (const r of filas) {
        const base = clave(r, que === 'clics');
        const id = Object.values(base).join('|');
        const x = out.get(id) ?? { ...base, vistas: 0, clics: 0 };
        x[que] += r.eventCount;
        out.set(id, x);
      }
    return [...out.entries()].sort(([p], [q]) => p.localeCompare(q)).map(([, x]) => x);
  };
  return {
    anunciante: a.id, generado: hoy, desde, hasta,
    filas: juntar(v, c, (r, esClic) => ({ fecha: fecha(r.date), ubicacion: lugar(r['customEvent:label'], esClic) })),
    porDia: juntar(vDia, cDia, (r) => ({ fecha: fecha(r.date) })),
    total: { vistas: vTotal[0]?.eventCount ?? 0, clics: cTotal[0]?.eventCount ?? 0 },
  };
}

if (process.argv[1]?.endsWith('medir.mjs')) {
  const property = process.env.GA_PROPERTY_ID?.trim();
  const key = process.env.GA_SA_KEY?.trim();
  if (!property || !key) {
    console.log('::notice::Faltan GA_PROPERTY_ID o GA_SA_KEY: no se midieron los anunciantes.');
    process.exit(0);
  }
  const token = await accessToken(key);
  const hoy = fechaBA();
  mkdirSync(CARPETA_MEDICION, { recursive: true });
  for (const a of ANUNCIANTES) {
    const m = await medir(a, (body) => gaReport(token, property, body), hoy);
    writeFileSync(`${CARPETA_MEDICION}/${a.id}.json`, `${JSON.stringify(m, null, 2)}\n`);
    const p = problemasDeMedicion(m, a, m.desde, m.hasta);
    console.log(`${a.marca}: ${m.total.vistas} vistas y ${m.total.clics} clics del ${m.desde} al ${m.hasta}.`);
    for (const x of p) console.log(`::warning::${a.marca}: ${x}`);
  }
}
