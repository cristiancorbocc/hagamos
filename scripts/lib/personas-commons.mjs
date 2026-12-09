// Control de personas reconocibles en fotos de Commons para los robots de fotos (dueño, 09/12/2026; CON-01).
// Mismo detector que el test (src/photos/personas.ts) sobre el nombre del archivo, el título y la descripción de
// Commons, y además, con Wikidata, si alguna categoría o el "representa a" (P180) de la foto es una persona o un grupo
// musical. Una foto con señales no se usa como referencia, salvo que esté en FOTOS_REVISADAS con el motivo.
// Solo consulta dos APIs fijas (Commons y Wikidata), sin nada que venga de afuera en la URL.
import { FOTOS_REVISADAS, senalesDePersona } from '../../src/photos/personas.ts';

const UA = { 'user-agent': 'CheHagamosBot/1.0 (https://www.chehagamos.com)' };
const COMMONS = 'https://commons.wikimedia.org/w/api.php';
const WIKIDATA = 'https://www.wikidata.org/w/api.php';
const HUMANO = 'Q5';
// Grupo musical, banda de rock, conjunto musical, dúo, grupo de chicas y de chicos, orquesta, compañía de danza y de teatro.
const GRUPOS = new Set(['Q215380', 'Q5741069', 'Q2088357', 'Q9212979', 'Q641066', 'Q216337', 'Q42998', 'Q2393314', 'Q742421']);
const CATEGORIA_WIKIMEDIA = 'Q4167836';
// Categorías de mantenimiento: dicen quién sacó o subió la foto, no a quién muestra.
const MANTENIMIENTO =
  /^(taken with|photographs by|photos by|pictures by|images by|files by|files from|uploaded|flickr|self-published|cc[- ]|pd[- ]|license|media |pages |template|quality|featured|valued|created with|supported by|wiki loves|files with|images with|unidentified|uncategorized|wikidata|photographs taken on|\d{4} in )/i;

const partes = (arr, n) => Array.from({ length: Math.ceil(arr.length / n) }, (_, i) => arr.slice(i * n, i * n + n));
const sinHtml = (s) => (s ?? '').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();

async function api(base, params, fetchImpl) {
  const url = `${base}?${new URLSearchParams({ format: 'json', formatversion: '2', ...params })}`;
  const res = await fetchImpl(url, { headers: UA, signal: AbortSignal.timeout(60000) });
  if (!res.ok) throw new Error(`${new URL(base).hostname} respondió ${res.status}`);
  return res.json();
}

/** Entidades de Wikidata (P31 y P301) de una lista de Q, en tandas de 50. */
async function entidades(ids, fetchImpl) {
  const out = new Map();
  for (const tanda of partes([...new Set(ids)], 50)) {
    const r = await api(WIKIDATA, { action: 'wbgetentities', ids: tanda.join('|'), props: 'claims|labels', languages: 'es|en' }, fetchImpl);
    for (const [id, e] of Object.entries(r.entities ?? {})) {
      const valores = (p) => (e.claims?.[p] ?? []).map((c) => c.mainsnak?.datavalue?.value?.id).filter(Boolean);
      out.set(id, { p31: valores('P31'), p301: valores('P301'), label: e.labels?.es?.value ?? e.labels?.en?.value ?? id });
    }
  }
  return out;
}

/** ¿Es una persona o un grupo? Las categorías de Wikimedia se siguen hasta su tema principal (P301). */
async function personasDe(ids, fetchImpl) {
  const es = new Map();
  const ents = await entidades(ids, fetchImpl);
  const temas = new Map();
  for (const [id, e] of ents) {
    if (e.p31.includes(CATEGORIA_WIKIMEDIA) && e.p301.length) temas.set(id, e.p301[0]);
  }
  const ents2 = temas.size ? await entidades([...temas.values()], fetchImpl) : new Map();
  for (const id of ids) {
    const e = temas.has(id) ? ents2.get(temas.get(id)) : ents.get(id);
    if (!e) continue;
    if (e.p31.includes(HUMANO)) es.set(id, `persona: ${e.label}`);
    else if (e.p31.some((c) => GRUPOS.has(c))) es.set(id, `grupo: ${e.label}`);
  }
  return es;
}

/**
 * Señales de persona de cada archivo de Commons: nombre, título y descripción (detector del test), categorías y
 * "representa a" (P180) que en Wikidata son una persona o un grupo, y el aviso de derechos de imagen de Commons.
 * Devuelve Map(archivo → motivos); un archivo sin señales queda con lista vacía.
 */
export async function personasEnCommons(files, { fetchImpl = fetch } = {}) {
  const out = new Map(files.map((f) => [f, []]));
  const add = (f, m) => {
    const l = out.get(f);
    if (l && !l.includes(m)) l.push(m);
  };
  for (const f of files) for (const s of senalesDePersona(f)) add(f, `archivo: ${s}`);

  const mids = new Map(); // M123 → archivo
  const cats = new Map(); // categoría → archivos
  for (const tanda of partes(files, 50)) {
    const r = await api(COMMONS, { action: 'query', titles: tanda.map((f) => `File:${f}`).join('|'), prop: 'imageinfo', iiprop: 'extmetadata', iiextmetadatafilter: 'ImageDescription|ObjectName|Categories' }, fetchImpl);
    const norm = new Map((r.query?.normalized ?? []).map((n) => [n.to, n.from]));
    for (const p of r.query?.pages ?? []) {
      const file = (norm.get(p.title) ?? p.title).replace(/^File:/, '');
      if (!out.has(file)) continue;
      if (p.pageid) mids.set(`M${p.pageid}`, file);
      const md = p.imageinfo?.[0]?.extmetadata ?? {};
      for (const campo of ['ObjectName', 'ImageDescription']) {
        for (const s of senalesDePersona(sinHtml(md[campo]?.value).slice(0, 600))) add(file, `${campo === 'ObjectName' ? 'título' : 'descripción'}: ${s}`);
      }
      for (const c of (md.Categories?.value ?? '').split('|').map((x) => x.trim()).filter(Boolean)) {
        if (/personality rights/i.test(c)) add(file, 'Commons avisa derechos de imagen de personas');
        if (MANTENIMIENTO.test(c)) continue;
        if (!cats.has(c)) cats.set(c, []);
        cats.get(c).push(file);
      }
    }
  }

  // "Representa a" (P180) de la ficha estructurada de cada foto.
  const representa = new Map(); // Q → archivos
  for (const tanda of partes([...mids.keys()], 50)) {
    const r = await api(COMMONS, { action: 'wbgetentities', ids: tanda.join('|'), props: 'claims' }, fetchImpl);
    for (const [mid, e] of Object.entries(r.entities ?? {})) {
      for (const st of e.statements?.P180 ?? []) {
        const q = st.mainsnak?.datavalue?.value?.id;
        if (q) representa.set(q, [...(representa.get(q) ?? []), mids.get(mid)]);
      }
    }
  }
  // Categorías conectadas a Wikidata.
  const qDeCat = new Map(); // Q → categorías
  for (const tanda of partes([...cats.keys()], 50)) {
    const r = await api(COMMONS, { action: 'query', titles: tanda.map((c) => `Category:${c}`).join('|'), prop: 'pageprops', ppprop: 'wikibase_item' }, fetchImpl);
    const norm = new Map((r.query?.normalized ?? []).map((n) => [n.to, n.from]));
    for (const p of r.query?.pages ?? []) {
      const q = p.pageprops?.wikibase_item;
      if (!q) continue;
      const cat = (norm.get(p.title) ?? p.title).replace(/^Category:/, '');
      qDeCat.set(q, [...(qDeCat.get(q) ?? []), cat]);
    }
  }
  const quienes = await personasDe([...representa.keys(), ...qDeCat.keys()], fetchImpl);
  for (const [q, motivo] of quienes) {
    for (const f of representa.get(q) ?? []) add(f, `representa a ${motivo}`);
    for (const c of qDeCat.get(q) ?? []) for (const f of cats.get(c) ?? []) add(f, `categoría «${c}», ${motivo}`);
  }
  return out;
}

/** Las que no se pueden usar como referencia: con señales de persona y sin revisión a mano en FOTOS_REVISADAS. */
export async function personasSinRevisar(files, opts) {
  const todas = await personasEnCommons(files, opts);
  return new Map([...todas].filter(([f, m]) => m.length && !FOTOS_REVISADAS[f]));
}
