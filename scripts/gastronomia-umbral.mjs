// Relevamiento diario del umbral de gastronomía (dueño, 08/12/2026): 30 lugares de comer y beber por día, empezando
// por los barrios con menos planes, sin API ni tarjeta. Lo corre la tarea programada "gastronomia-umbral" de la app de
// escritorio: Claude abre la ficha pública de cada lugar en el navegador, lee estrellas y opiniones, y las pasa acá;
// a disco va solo el nivel (pasa-exigente, pasa-amplio, no-pasa, cerrado, no-encontrado) y la fecha.
//
// Entra: los lugares de comer y beber de src/places/places.ts + content/gastronomia/candidatos.json.
// Sale: content/gastronomia/umbral.json y relevamiento.md.
//
//   node scripts/gastronomia-umbral.mjs --lote                       # JSON con el lote de hoy (máx. 30)
//   node scripts/gastronomia-umbral.mjs --anotar <id> <estrellas> <opiniones>
//   node scripts/gastronomia-umbral.mjs --anotar <id> cerrado|no-encontrado
//   node scripts/gastronomia-umbral.mjs --informe                    # rehace relevamiento.md
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { CORTES, KINDS_GASTRO, POR_DIA, VIGENCIA_DIAS, cupoDeHoy, elegir, nivel, normalizar, numero } from './lib/umbral-gastro.mjs';

const DIR = 'content/gastronomia';
const F_CAND = `${DIR}/candidatos.json`;
const F_ESTADO = `${DIR}/umbral.json`;
const F_INFORME = `${DIR}/relevamiento.md`;

const leer = (f, def) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : def);
const hoyBA = () => new Date(Date.now() - 3 * 3_600_000).toISOString().slice(0, 10);
const str = String.raw`'((?:[^'\\]|\\.)*)'`;
const desescapar = (s) => s.replace(/\\(.)/g, '$1');

/** Lugares del sitio (todos, para contar planes). */
function lugaresDelSitio() {
  const src = readFileSync('src/places/places.ts', 'utf8');
  const re = new RegExp(String.raw`\{ id: ${str}, name: ${str}, barrio: ${str}, zone: ${str}, kind: ${str}([^\n]*)`, 'g');
  return [...src.matchAll(re)].map((m) => ({
    id: m[1],
    nombre: desescapar(m[2]),
    barrio: desescapar(m[3]),
    kind: m[5],
    consulta: ((q) => (q ? desescapar(q) : undefined))(m[6].match(new RegExp(String.raw`mapQuery: ${str}`))?.[1]),
    origen: 'sitio',
  }));
}

/** Planes por barrio = lugares + actividades de la agenda. */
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

function cargar() {
  const lugares = lugaresDelSitio();
  const planes = planesPorBarrio(lugares);
  const nuevos = leer(F_CAND, []).map((c) => ({ ...c, origen: 'candidato' }));
  const ids = new Set();
  const candidatos = [...lugares.filter((l) => KINDS_GASTRO.includes(l.kind)), ...nuevos].filter((c) => !ids.has(c.id) && ids.add(c.id));
  return { candidatos, planes, estado: leer(F_ESTADO, {}) };
}

const busqueda = (c) =>
  `https://www.google.com/maps/search/${encodeURIComponent(c.consulta ?? `${c.nombre}, ${c.barrio}, Buenos Aires`)}`;

function informe({ candidatos, estado, planes }, hoy) {
  const porBarrio = {};
  for (const c of candidatos) {
    const b = (porBarrio[c.barrio] ??= { total: 0, chequeados: 0, exigente: 0, amplio: 0 });
    b.total++;
    const e = estado[c.id]?.estado;
    if (e) b.chequeados++;
    if (e === 'pasa-exigente') { b.exigente++; b.amplio++; }
    if (e === 'pasa-amplio') b.amplio++;
  }
  const lista = (e, filtro = () => true) => {
    const l = candidatos.filter((c) => estado[c.id]?.estado === e && filtro(c))
      .map((c) => `- \`${c.id}\` ${c.nombre} (${c.barrio}, ${c.origen === 'sitio' ? 'en el sitio' : 'candidato'})`);
    return l.length ? l : ['- Ninguno.'];
  };
  const hechos = candidatos.filter((c) => estado[c.id]).length;
  const { exigente: x, amplio: a } = CORTES;
  return [
    '# Relevamiento de gastronomía (Google Maps)',
    '',
    `Generado por \`scripts/gastronomia-umbral.mjs\` el ${hoy}. Se anota solo el nivel, nunca la nota ni las opiniones.`,
    `Cortes: exigente ≥ ${x.estrellas}★ y ≥ ${x.opiniones} opiniones (+10 años); amplio ≥ ${a.estrellas}★ y ≥ ${a.opiniones} (+2 años).`,
    `**El dueño todavía no confirmó cuál rige** (08/12): hasta entonces no se saca ni se publica nada por este informe.`,
    `Vigencia: ${VIGENCIA_DIAS} días. Ritmo: ${POR_DIA} por día.`,
    '',
    `Chequeados: **${hechos} de ${candidatos.length}**.`,
    '',
    '## No pasan ni el corte amplio', '', ...lista('no-pasa'), '',
    '## Pasan solo el amplio', '', ...lista('pasa-amplio'), '',
    '## Cerrados definitivamente', '', ...lista('cerrado'), '',
    '## No encontrados en Maps (revisar nombre o `consulta`)', '', ...lista('no-encontrado'), '',
    '## Candidatos que pasan el exigente (esperan ficha)', '', ...lista('pasa-exigente', (c) => c.origen !== 'sitio'), '',
    '## Avance por barrio (del que tiene menos planes al que tiene más)',
    '',
    '| Barrio | Planes | A chequear | Chequeados | Pasan exigente | Pasan amplio |',
    '|---|---|---|---|---|---|',
    ...Object.entries(porBarrio)
      .sort((p, q) => (planes[normalizar(p[0])] ?? 0) - (planes[normalizar(q[0])] ?? 0))
      .map(([b, v]) => `| ${b} | ${planes[normalizar(b)] ?? 0} | ${v.total} | ${v.chequeados} | ${v.exigente} | ${v.amplio} |`),
    '',
  ].join('\n');
}

function guardar(datos, hoy) {
  mkdirSync(DIR, { recursive: true });
  const ordenado = Object.fromEntries(Object.entries(datos.estado).sort(([p], [q]) => p.localeCompare(q)));
  writeFileSync(F_ESTADO, `${JSON.stringify(ordenado, null, 2)}\n`);
  writeFileSync(F_INFORME, informe(datos, hoy));
}

function main() {
  const [cmd, id, a, b] = process.argv.slice(2);
  const hoy = hoyBA();
  const datos = cargar();

  if (cmd === '--lote') {
    const lote = elegir(datos.candidatos, datos.estado, datos.planes, hoy, cupoDeHoy(datos.estado, hoy));
    console.log(JSON.stringify(lote.map((c) => ({ id: c.id, nombre: c.nombre, barrio: c.barrio, busqueda: busqueda(c) })), null, 1));
    return;
  }
  if (cmd === '--anotar') {
    const c = datos.candidatos.find((x) => x.id === id);
    if (!c) throw new Error(`No existe el id ${id}`);
    let estado;
    if (a === 'cerrado' || a === 'no-encontrado') estado = a;
    else {
      const [e, o] = [numero(a), numero(b)];
      if (!(e >= 1 && e <= 5) || !(o >= 0)) throw new Error(`Valores inválidos: ${a} ${b}`);
      estado = nivel(e, o);
    }
    datos.estado[id] = { estado, chequeado: hoy };
    guardar(datos, hoy);
    console.log(`${estado.padEnd(14)} ${c.barrio}: ${c.nombre}`);
    return;
  }
  if (cmd === '--informe') {
    guardar(datos, hoy);
    console.log(`Informe al día: ${F_INFORME}`);
    return;
  }
  console.error('Uso: --lote | --anotar <id> <estrellas> <opiniones> | --anotar <id> cerrado|no-encontrado | --informe');
  process.exit(2);
}

try {
  main();
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
