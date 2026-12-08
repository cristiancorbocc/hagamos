// Robot diario del umbral de gastronomía (dueño, 08/12/2026): chequea 30 lugares de comer y beber por día contra
// Google Maps (≥ 4,0 estrellas y ≥ 100 puntuaciones) con la Places API (Text Search), empezando por los barrios con
// menos planes. Costo cero: 30 por día y tope duro de 950 por mes, debajo de las 1.000 gratis de Text Search
// Enterprise. Guarda solo pasa/no pasa, la fecha y el place_id (lo único que Google deja guardar).
//
// Entra: los lugares de comer y beber de src/places/places.ts + los candidatos nuevos de content/gastronomia/candidatos.json
// (los suma la mejora diaria). Sale: content/gastronomia/umbral.json, uso-api.json y relevamiento.md.
// Sin GOOGLE_PLACES_API_KEY no consulta nada: solo muestra el lote que tocaría (también con --dry-run).
// Uso: node scripts/gastronomia-umbral.mjs [--dry-run]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { KINDS_GASTRO, POR_DIA, TOPE_MES, UMBRAL, VIGENCIA_DIAS, cupoDeHoy, elegir, evaluar, normalizar } from './lib/umbral-gastro.mjs';

const DIR = 'content/gastronomia';
const F_CAND = `${DIR}/candidatos.json`;
const F_ESTADO = `${DIR}/umbral.json`;
const F_USO = `${DIR}/uso-api.json`;
const F_INFORME = `${DIR}/relevamiento.md`;
const API = 'https://places.googleapis.com/v1/places:searchText';
// Solo estos campos (Text Search Enterprise). Se leen en memoria; a disco va solo el resultado.
const FIELD_MASK = 'places.id,places.displayName,places.rating,places.userRatingCount,places.businessStatus';
// Rectángulo de la Ciudad de Buenos Aires.
const CABA = { rectangle: { low: { latitude: -34.71, longitude: -58.54 }, high: { latitude: -34.52, longitude: -58.33 } } };

const leer = (f, def) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : def);
const hoyBA = () => new Date(Date.now() - 3 * 3_600_000).toISOString().slice(0, 10);
const str = String.raw`'((?:[^'\\]|\\.)*)'`;
const desescapar = (s) => s.replace(/\\(.)/g, '$1');

/** Lugares del sitio (todos, para contar planes) y los de comer y beber (para chequear). */
function lugaresDelSitio() {
  const src = readFileSync('src/places/places.ts', 'utf8');
  const re = new RegExp(String.raw`\{ id: ${str}, name: ${str}, barrio: ${str}, zone: ${str}, kind: ${str}([^\n]*)`, 'g');
  return [...src.matchAll(re)].map((m) => ({
    id: m[1],
    nombre: desescapar(m[2]),
    barrio: desescapar(m[3]),
    kind: m[5],
    consulta: m[6].match(new RegExp(String.raw`mapQuery: ${str}`))?.[1],
    origen: 'sitio',
  }));
}

/** Planes por barrio = lugares + actividades de la agenda (como el ranking del 08/12). */
function planesPorBarrio(lugares) {
  const n = {};
  const sumar = (b) => { const k = normalizar(b); if (k) n[k] = (n[k] ?? 0) + 1; };
  lugares.forEach((l) => sumar(l.barrio));
  for (const f of ['content/curated-events.json', 'content/events.json']) {
    const j = leer(f, []);
    (Array.isArray(j) ? j : j.events ?? []).forEach((e) => sumar(e.barrio ?? ''));
  }
  return n;
}

async function consultar(key, c) {
  const res = await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': FIELD_MASK },
    body: JSON.stringify({
      textQuery: c.consulta ?? `${c.nombre}, ${c.barrio}, Ciudad de Buenos Aires`,
      languageCode: 'es',
      regionCode: 'AR',
      pageSize: 3,
      locationRestriction: CABA,
    }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`Places API respondió ${res.status}`);
  return (await res.json()).places ?? [];
}

function informe(candidatos, estado, planes, hoy, uso) {
  const porBarrio = {};
  for (const c of candidatos) {
    const b = (porBarrio[c.barrio] ??= { total: 0, chequeados: 0, pasan: 0 });
    b.total++;
    if (estado[c.id]) b.chequeados++;
    if (estado[c.id]?.estado === 'pasa') b.pasan++;
  }
  const lista = (e, soloCandidatos = false) => {
    const l = candidatos.filter((c) => estado[c.id]?.estado === e && (!soloCandidatos || c.origen !== 'sitio'))
      .map((c) => `- \`${c.id}\` ${c.nombre} (${c.barrio}, ${c.origen === 'sitio' ? 'en el sitio' : 'candidato'})`);
    return l.length ? l : ['- Ninguno.'];
  };
  const hechos = candidatos.filter((c) => estado[c.id]).length;
  return [
    '# Relevamiento de gastronomía (umbral de Google Maps)',
    '',
    `Generado por \`scripts/gastronomia-umbral.mjs\` el ${hoy}. Umbral: ≥ ${UMBRAL.estrellas} estrellas y ≥ ${UMBRAL.puntuaciones}`,
    `puntuaciones (dueño, 08/12/2026). Vigencia: ${VIGENCIA_DIAS} días. Consultas del mes: ${uso.consultas} de ${TOPE_MES} (tope duro).`,
    '',
    `Chequeados: **${hechos} de ${candidatos.length}**.`,
    '',
    '## Qué hace la mejora diaria con esto',
    '',
    '- **No pasa / cerrado y está en el sitio** → sale del sitio ese mismo día (regla del dueño).',
    '- **Pasa y es candidato** → se publica con ficha completa (fuente abierta, foto, coordenadas).',
    '- **No encontrado** → revisar el nombre o sumar `consulta` en candidatos.json; si no existe, sacarlo.',
    '',
    '## No pasan el umbral', '', ...lista('no-pasa'), '',
    '## Cerrados definitivamente', '', ...lista('cerrado'), '',
    '## No encontrados en Maps', '', ...lista('no-encontrado'), '',
    '## Pasan y esperan ficha', '', ...lista('pasa', true), '',
    '## Avance por barrio (del que tiene menos planes al que tiene más)',
    '',
    '| Barrio | Planes | Gastronomía a chequear | Chequeados | Pasan |',
    '|---|---|---|---|---|',
    ...Object.entries(porBarrio)
      .sort((a, b) => (planes[normalizar(a[0])] ?? 0) - (planes[normalizar(b[0])] ?? 0))
      .map(([b, v]) => `| ${b} | ${planes[normalizar(b)] ?? 0} | ${v.total} | ${v.chequeados} | ${v.pasan} |`),
    '',
  ].join('\n');
}

async function main() {
  const dry = process.argv.includes('--dry-run');
  const key = process.env.GOOGLE_PLACES_API_KEY?.trim();
  const hoy = hoyBA();
  const mes = hoy.slice(0, 7);

  const lugares = lugaresDelSitio();
  const planes = planesPorBarrio(lugares);
  const nuevos = leer(F_CAND, []).map((c) => ({ ...c, origen: 'candidato' }));
  const ids = new Set();
  const candidatos = [...lugares.filter((l) => KINDS_GASTRO.includes(l.kind)), ...nuevos].filter((c) => !ids.has(c.id) && ids.add(c.id));
  const estado = leer(F_ESTADO, {});
  const uso = leer(F_USO, { mes, consultas: 0 });
  if (uso.mes !== mes) Object.assign(uso, { mes, consultas: 0 });

  const lote = elegir(candidatos, estado, planes, hoy, cupoDeHoy(uso, mes));
  console.log(`Umbral de gastronomía ${hoy}: ${candidatos.length} a relevar, ${Object.keys(estado).length} chequeados, consultas del mes ${uso.consultas}/${TOPE_MES}, lote de hoy ${lote.length} (máx. ${POR_DIA}).`);
  if (dry || !key) {
    if (!key) console.log('Sin GOOGLE_PLACES_API_KEY: no se consulta nada. Lote que tocaría:');
    lote.forEach((c) => console.log(`  - ${c.barrio}: ${c.nombre}`));
    return;
  }

  for (const c of lote) {
    // Se cuenta antes de consultar: si la API cobra, ya está anotado aunque la respuesta falle.
    uso.consultas++;
    try {
      const r = evaluar(c.nombre, await consultar(key, c));
      estado[c.id] = { estado: r.estado, chequeado: hoy, ...(r.placeId ? { placeId: r.placeId } : {}) };
      console.log(`  ${r.estado.padEnd(14)} ${c.barrio}: ${c.nombre}`);
    } catch (e) {
      console.error(`  error con ${c.nombre}: ${e.message}. Corto la corrida.`);
      break;
    }
  }

  mkdirSync(DIR, { recursive: true });
  const ordenado = Object.fromEntries(Object.entries(estado).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(F_ESTADO, `${JSON.stringify(ordenado, null, 2)}\n`);
  writeFileSync(F_USO, `${JSON.stringify(uso, null, 2)}\n`);
  writeFileSync(F_INFORME, informe(candidatos, estado, planes, hoy, uso));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
