// Revisión always-on (dueño, 04/12/2026: "la actualización a detalle de todos los planes existentes. No debe quedar
// nada afuera"). Junta TODO el contenido revisable — planes (los 47, borradores incluidos), lugares y guías del
// blog — y lo ordena por la fecha de su última revisión, del más viejo al más nuevo. Cada día la rutina "mejora
// diaria" toma el lote de arriba, lo revisa a fondo y le pone la fecha de hoy: así baja al final de la fila y en
// un ciclo se revisa todo, sin saltear nada.
// Uso: node scripts/revision-rotativa.mjs [--por-dia 10]   → content/producto/revision.md
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fechaBA } from '../src/lib/fechaBA.ts';

export const MISSION_FILES = ['content/missions_seed.json', 'src/content/missions_drafts_claude.json', 'src/content/missions_family_claude.json', 'src/content/missions_casa_claude.json'];

/** Qué mirar en cada tipo (lo mismo para todos los ítems: así ninguna revisión es superficial). */
export const CHECKLIST = {
  plan: 'pasos claros y posibles hoy en Buenos Aires; título y gancho con la búsqueda real; duración y horarios solo en el detalle; sin precios; `humanizer-editor`; `updatedAt` = hoy',
  lugar: 'abrir la fuente oficial: si cerró, se saca; `why`, `about` y `tip` vigentes; barrio y coordenadas; foto (si no hay, `fotos-libres`; si es CC BY, reemplazarla por una libre si existe); `verified` = hoy',
  guia: '`geo-aeo-architect` (H2 en pregunta + respuesta de 40 a 60 palabras); datos y links vigentes; links internos a lugares y agenda; sin precios sin `verified`; `updated` = hoy',
};

const day = (s) => (s ? String(s).slice(0, 10) : '');

/** Todos los ítems con su última revisión ('' = nunca: van primero). */
export function reviewItems({ missions = [], places = [], posts = [] }) {
  return [
    ...missions.map((m) => ({ type: 'plan', id: m.id, name: m.title, last: day(m.updatedAt), where: m.file, path: `/idea/${m.id}` })),
    ...places.map((p) => ({ type: 'lugar', id: p.id, name: p.name, last: day(p.verified), where: 'src/places/places.ts y src/places/details.ts', path: `/lugares/${p.id}` })),
    ...posts.map((p) => ({ type: 'guia', id: p.slug, name: p.title, last: day(p.updated ?? p.published), where: 'src/blog/articulos/', path: `/blog/${p.slug}` })),
  ];
}

/** La fila: más viejo primero; a igual fecha, planes, después lugares, después guías (y por id, estable). */
export function rotation(items) {
  const order = { plan: 0, lugar: 1, guia: 2 };
  return [...items].sort((a, b) => a.last.localeCompare(b.last) || order[a.type] - order[b.type] || a.id.localeCompare(b.id));
}

/** Lo que avisó la gente en las fichas (GA4, 14 días), lo último primero. La ruta viene de afuera: solo fichas del sitio. */
export function avisosDeLaGente(reportes = []) {
  return reportes
    .filter((r) => /^\/(agenda|lugares)\/[a-z0-9-]+$/.test(r.path) && /^(horario|costo|lugar|cerrado)$/.test(r.motivo))
    .sort((a, b) => b.fecha.localeCompare(a.fecha) || b.personas - a.personas);
}

export function revisionMarkdown(items, { perDay = 10, today = fechaBA(), reportes = [] } = {}) {
  const avisos = avisosDeLaGente(reportes);
  const queue = rotation(items);
  const batch = queue.slice(0, perDay);
  const count = (t) => items.filter((i) => i.type === t).length;
  const never = items.filter((i) => !i.last).length;
  const lines = [
    '# Revisión rotativa del contenido',
    '',
    `Lo arma \`scripts/revision-rotativa.mjs\` el ${today}. ${items.length} ítems: ${count('plan')} planes, ${count('lugar')} lugares y ${count('guia')} guías. Con ${perDay} por día, el ciclo completo es de ${Math.ceil(items.length / perDay)} días.${never ? ` ${never} nunca tuvieron fecha de revisión: van primero.` : ''}`,
    '',
    `Lo más viejo: ${queue[0]?.last || 'sin fecha'}. Cada ítem revisado lleva la fecha de hoy y baja al final de la fila.`,
    '',
    ...(avisos.length > 0
      ? [
          '## Avisos de la gente (revisar primero, no cuentan en el lote)',
          '',
          'Alguien tocó "¿Algún dato está mal?". Abrir la fuente y corregir; si ya se corrigió después de esa fecha, seguir. Un aviso no prueba un error: manda la fuente.',
          '',
          ...avisos.map((r) => `- ${r.fecha} · **${r.motivo}** · https://www.chehagamos.com${r.path} (${r.personas} ${r.personas === 1 ? 'persona' : 'personas'})`),
          '',
        ]
      : []),
    '## Lote de hoy',
    '',
    '| # | Tipo | Ítem | Última revisión | Dónde se edita |',
    '|---|---|---|---|---|',
    ...batch.map((i, n) => `| ${n + 1} | ${i.type} | [${i.name}](https://www.chehagamos.com${i.path}) (\`${i.id}\`) | ${i.last || 'nunca'} | ${i.where} |`),
    '',
    '## Qué se revisa en cada uno',
    '',
    ...Object.entries(CHECKLIST).map(([t, c]) => `- **${t}**: ${c}.`),
    '',
    'Nunca inventar datos: lo que no se puede verificar en la fuente se saca o se deja como estaba, con una línea en `content/learnings-log.md`. Los planes siguen como borrador (no se publican solos).',
    '',
    '## Lo que sigue (próximos 3 días)',
    '',
    ...queue.slice(perDay, perDay * 4).map((i) => `- ${i.type} · ${i.name} (${i.last || 'nunca'})`),
    '',
  ];
  return lines.join('\n');
}

if (process.argv[1]?.endsWith('revision-rotativa.mjs')) {
  const i = process.argv.indexOf('--por-dia');
  const perDay = i > 0 ? Number(process.argv[i + 1]) || 10 : 10;
  const missions = MISSION_FILES.filter((f) => existsSync(f)).flatMap((f) => JSON.parse(readFileSync(f, 'utf8')).map((m) => ({ ...m, file: f })));
  const { loadSite } = await import('./lib/ssr.mjs');
  const site = await loadSite();
  const items = reviewItems({ missions, places: site.PLACES, posts: site.POSTS });
  let reportes = [];
  try {
    reportes = JSON.parse(readFileSync('content/analytics/latest.json', 'utf8')).reportes ?? [];
  } catch {
    // Sin reporte de Analytics: sale el lote de siempre.
  }
  mkdirSync('content/producto', { recursive: true });
  writeFileSync('content/producto/revision.md', revisionMarkdown(items, { perDay, reportes }));
  console.log(`revisión: ${items.length} ítems; lote de hoy ${Math.min(perDay, items.length)} → content/producto/revision.md`);
}
