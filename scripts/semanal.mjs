// Resumen semanal para el dueño (pedido del 02/12/2026): visitas, meta del mes, redes, qué ganó y qué perdió, y
// comer y beber (dueño, 09/12/2026: totales, días del curador gastronómico y qué entró, se re-verificó o salió).
// Lo corre .github/workflows/semanal.yml los lunes: escribe content/semanal/<fecha>.md (queda en el repo) y
// tmp-semanal.html + tmp-semanal.eml (el email que manda el workflow a chehagamos@gmail.com; no se suben).
// Uso: node scripts/semanal.mjs [AAAA-MM-DD]   (por defecto, hoy en Buenos Aires)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { armarTablero, tableroMarkdown } from './lib/tablero.mjs';
import { anotarPendiente, aplicarEnMd, cerrarVencidas, cierresMarkdown, lineaLearnings, proponer } from './lib/ciclo.mjs';
import { fechaBA } from '../src/lib/fechaBA.ts';
import { evaluarRepo } from './experimentos.mjs';

const readJson = (f, fallback) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : fallback);
const readText = (f) => (existsSync(f) ? readFileSync(f, 'utf8') : '');
const n = (x) => (typeof x === 'number' ? x.toLocaleString('es-AR') : '–');
const pct = (x) => (typeof x === 'number' ? `${Math.round(x * 100)} %` : '–');

/** Las secciones de aprendizajes.md de los últimos 7 días (títulos con fecha AAAA-MM-DD o DD/MM/AAAA). */
export function recentLearnings(md, today) {
  const from = new Date(Date.parse(today) - 7 * 864e5).toISOString().slice(0, 10);
  const iso = (h) => {
    const a = h.match(/(\d{4})-(\d{2})-(\d{2})/);
    if (a) return a[0];
    const b = h.match(/(\d{2})\/(\d{2})\/(\d{4})/);
    return b ? `${b[3]}-${b[2]}-${b[1]}` : null;
  };
  return md
    .split(/\n(?=## )/)
    .filter((s) => s.startsWith('## '))
    .filter((s) => {
      const d = iso(s.split('\n')[0]);
      return d ? d >= from && d <= today : s.startsWith('## Cómo iteramos');
    })
    .join('\n\n')
    .trim();
}

/** Lo que hizo cada agente en la semana (sus bitácoras) y lo que necesita al dueño (líneas con 👤). */
export function teamMarkdown(team) {
  const owner = team.flatMap((t) =>
    t.text
      .split('\n')
      .filter((l) => l.includes('👤'))
      .map((l) => `- ${t.title}: ${l.replace(/^[-\s]*/, '').replace(/👤\s*(Para el dueño:)?\s*/, '')}`),
  );
  const parts = team.filter((t) => t.text.trim()).map((t) => `### ${t.title}\n${t.text.replace(/^## /gm, '#### ').trim()}`);
  return { owner, body: parts.join('\n\n') };
}

/**
 * Comer y beber en el resumen del lunes (dueño, 09/12/2026: «Sí, sumalo»). Sale de lo que deja el curador
 * gastronómico: la cobertura del día (totales por rubro y por sello), su bitácora de la semana y los candidatos.
 * Devuelve lo que va en la sección y lo que necesita al dueño (líneas con 👤).
 */
export function gastronomiaMarkdown({ cobertura = '', bitacora = '', candidatos = null, today }) {
  const semana = recentLearnings(bitacora, today);
  const entradas = semana.split(/\n(?=## )/).filter((e) => e.startsWith('## '));
  const fecha = (e) => e.match(/^## (\d{4})-(\d{2})-(\d{2})/);
  // Los 7 días anteriores a hoy: el lunes a la mañana el curador todavía no corrió (lo hace a las 15:00).
  const desde = new Date(Date.parse(today) - 7 * 864e5).toISOString().slice(0, 10);
  const dias = new Set(
    entradas
      .filter((e) => /curador gastronómico/i.test(e.split('\n')[0]))
      .map((e) => fecha(e)?.slice(1, 4).join('-'))
      .filter((d) => d && d >= desde && d < today),
  );
  const sumados = entradas.reduce((s, e) => s + Number(e.match(/\*\*Sumados \((\d+)/)?.[1] ?? 0), 0);
  // Cada viñeta en un renglón (en la bitácora las largas siguen en renglones con sangría).
  const vinetas = (e) =>
    e.split('\n').reduce((acc, l) => {
      if (l.startsWith('- ')) acc.push(l);
      else if (/^\s+\S/.test(l) && acc.length) acc[acc.length - 1] += ` ${l.trim()}`;
      return acc;
    }, []);
  const movimientos = entradas.flatMap((e) => {
    const f = fecha(e);
    return vinetas(e)
      .filter((v) => /^- \*\*(Sumados|Re-?verificados|Sali(ó|eron)|Sacados)/i.test(v))
      .map((v) => `- ${f ? `${f[3]}/${f[2]}` : '—'} · ${v.slice(2)}`);
  });
  const total = cobertura.match(/\*\*(\d+) lugares de comer y beber\*\*/)?.[1];
  const alDia = cobertura.match(/^# .*\((\d{4})-(\d{2})-(\d{2})\)/m);
  const cabeza = cobertura.split(/\n## /)[0];
  const tablas = cabeza.includes('\n|') ? cabeza.slice(cabeza.indexOf('\n|') + 1).trim() : '';
  const cola = candidatos?.candidatos ?? [];
  const body = [
    total
      ? `- En la guía: **${total} lugares de comer y beber**${alDia ? ` (al ${alDia[3]}/${alDia[2]})` : ''}.`
      : '- Sin cobertura del día (`node scripts/gastronomia-cobertura.mjs`).',
    dias.size
      ? `- Esta semana el curador corrió **${dias.size} de 7** días y entraron **${sumados}** lugares.`
      : '- Esta semana el curador gastronómico no dejó entradas en su bitácora: revisá el parte del orquestador.',
    ...(cola.length ? [`- Candidatos en la cola: ${cola.length} (${cola.filter((c) => c.sello).length} con sello).`] : []),
    ...(tablas ? ['', tablas] : []),
    ...(movimientos.length ? ['', '### Qué entró, qué se re-verificó y qué salió', ...movimientos] : []),
  ].join('\n');
  return { owner: teamMarkdown([{ title: 'Curador gastronómico', text: semana }]).owner, body };
}

/**
 * Ciclo semanal de aprendizaje (context/ciclo-semanal.md): pruebas abiertas y vencidas sin resultado.
 * Línea: `- P<n> · … · cierre: AAAA-MM-DD · resultado: …` (vacío o "pendiente" = sin resultado).
 */
export function cicloMarkdown(md, today) {
  const pruebas = md
    .split('\n')
    .map((l) => l.match(/^- (P\d+) · (.*?)· cierre: (\d{4}-\d{2}-\d{2}) · resultado: (.*)$/))
    .filter(Boolean)
    .map((m) => ({ id: m[1], texto: m[2].replace(/[\s·]+$/, '').slice(0, 160), cierre: m[3], resultado: m[4].trim() }))
    .filter((p) => !p.resultado || /^(pendiente|sin resultado)/i.test(p.resultado));
  const sinNumero = pruebas.filter((p) => !/n[úu]mero: N[1-5]\b/.test(md.split('\n').find((l) => l.startsWith(`- ${p.id} ·`)) ?? ''));
  const vencidas = pruebas.filter((p) => p.cierre <= today);
  const abiertas = pruebas.filter((p) => p.cierre > today);
  const fecha = (d) => `${d.slice(8)}/${d.slice(5, 7)}`;
  const body = [
    ...vencidas.map((p) => `- VENCIDA ${p.id} (cierre ${fecha(p.cierre)}) sin resultado: ${p.texto}`),
    ...abiertas.map((p) => `- Abierta ${p.id} (cierre ${fecha(p.cierre)}): ${p.texto}`),
    ...sinNumero.map((p) => `- ${p.id} no está atada a un número del tablero (agregá "número: N1" a "N5")`),
  ];
  return {
    vencidas,
    sinNumero,
    body: body.length ? body.join('\n') : '- Sin pruebas abiertas: sumá 1 o 2 en context/ciclo-semanal.md.',
  };
}

export function weeklyMarkdown({ today, analytics, board, learnings, team = [], guardian = null, gastronomia = null, ciclo = null, tablero = null, cierres = '', experimentos = null }) {
  const t = teamMarkdown(team);
  if (ciclo?.vencidas.length) t.owner.push(...ciclo.vencidas.map((p) => `Ciclo de aprendizaje: la prueba ${p.id} venció el ${p.cierre} sin resultado (context/ciclo-semanal.md)`));
  if (gastronomia) t.owner.push(...gastronomia.owner);
  const g = analytics.goal;
  const l7 = analytics.last7 ?? {};
  const top = (analytics.pages ?? []).slice(0, 5);
  const channels = (analytics.channels ?? []).slice(0, 6);
  return [
    `# Che, hagamos — resumen semanal (${today})`,
    '',
    ...(tablero ? ['## Tablero de crecimiento (los 5 números)', tableroMarkdown(tablero, { titulo: false }).trim(), ''] : []),
    ...(t.owner.length ? ['## 👤 Necesita tu mano', ...t.owner, ''] : []),
    '## Visitas al sitio (últimos 7 días)',
    `- Visitas: **${n(l7.sessions)}** · personas: ${n(l7.activeUsers)} · páginas vistas: ${n(l7.screenPageViews)} · interacción: ${pct(l7.engagementRate)}`,
    g?.target != null
      ? `- Meta de ${g.month}: **${n(g.sessions)} de ${n(g.target)}** (${g.pct} %). Faltan ${n(g.neededPerDay)} por día; ritmo actual ${n(g.pace7)} por día. Proyección: ${n(g.projection)} (${g.onTrack ? 'en camino' : 'por debajo de la meta'}).`
      : g
        ? `- Meta de ${g.month}: sin calcular (falta el dato del mes anterior en GA4); van ${n(g.sessions)} visitas, ritmo ${n(g.pace7)} por día.`
        : '- Meta del mes: todavía sin datos de ritmo.',
    '',
    '### Por dónde llegan',
    ...(channels.length ? channels.map((c) => `- ${c.sessionDefaultChannelGroup}: ${n(c.sessions)}`) : ['- Sin datos.']),
    '',
    '### Páginas más vistas',
    ...(top.length ? top.map((p) => `- ${p.pagePath}: ${n(p.screenPageViews)} vistas`) : ['- Sin datos.']),
    '',
    '## Redes',
    board.replace(/^# Tablero de redes\n\n/, '').trim() || 'Sin publicaciones todavía.',
    '',
    '## Qué ganó, qué perdió y qué cambiamos',
    learnings.replace(/^## /gm, '### ') || 'Sin aprendizajes anotados esta semana.',
    '',
    ...(cierres ? ['## Ciclo de aprendizaje: cierres y propuestas (automático)', cierres, ''] : []),
    ...(ciclo ? ['## Ciclo de aprendizaje (pruebas de la semana)', ciclo.body, ''] : []),
    ...(experimentos ? ['## Experimentos para leer', `- ${experimentos}`, ''] : []),
    ...(gastronomia ? ['## Comer y beber', gastronomia.body, ''] : []),
    '## El equipo de agentes',
    guardian ? `- Salud del sitio: ${guardian.pages} páginas revisadas el ${guardian.generatedAt.slice(0, 10)}; ${guardian.pageProblems.length} con problemas, ${guardian.brokenLinks.length} links rotos, ${guardian.brokenImages.length} imágenes rotas.` : '- Salud del sitio: sin reporte del guardián todavía.',
    '',
    t.body || 'Sin novedades de los agentes esta semana.',
    '',
    '—',
    'Lo arma solo el sitio cada lunes con los datos de Google Analytics, Instagram y TikTok. Detalle en el repo: content/semanal/.',
    '',
  ].join('\n');
}

/** Markdown simple → HTML para el email (títulos, listas, tablas, negritas). */
export function mdToHtml(md) {
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const inline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`(.+?)`/g, '<code>$1</code>');
  const out = [];
  let list = false;
  let table = false;
  for (const line of md.split('\n')) {
    if (list && !line.startsWith('- ')) {
      out.push('</ul>');
      list = false;
    }
    if (table && !line.startsWith('|')) {
      out.push('</table>');
      table = false;
    }
    if (line.startsWith('# ')) out.push(`<h1 style="font-size:22px;color:#FF4A1C">${inline(line.slice(2))}</h1>`);
    else if (line.startsWith('## ')) out.push(`<h2 style="font-size:18px;margin-top:24px">${inline(line.slice(3))}</h2>`);
    else if (line.startsWith('### ')) out.push(`<h3 style="font-size:15px">${inline(line.slice(4))}</h3>`);
    else if (line.startsWith('- ')) {
      if (!list) {
        out.push('<ul>');
        list = true;
      }
      out.push(`<li>${inline(line.slice(2))}</li>`);
    } else if (line.startsWith('|')) {
      if (/^\|[-| ]+\|$/.test(line)) continue;
      const cells = line.slice(1, -1).split('|').map((c) => c.trim());
      if (!table) {
        out.push('<table cellpadding="6" style="border-collapse:collapse;font-size:12px">');
        out.push(`<tr>${cells.map((c) => `<th style="border:1px solid #ddd;background:#FFF7F2;text-align:left">${inline(c)}</th>`).join('')}</tr>`);
        table = true;
      } else out.push(`<tr>${cells.map((c) => `<td style="border:1px solid #ddd">${inline(c)}</td>`).join('')}</tr>`);
    } else if (line.trim()) out.push(`<p>${inline(line)}</p>`);
  }
  if (list) out.push('</ul>');
  if (table) out.push('</table>');
  return `<!doctype html><html lang="es-AR"><body style="font-family:system-ui,sans-serif;color:#121212;max-width:720px">${out.join('\n')}</body></html>`;
}

/** Email MIME (HTML, UTF-8) para mandar con curl por SMTP. */
export function eml({ from, to, subject, html }) {
  const b64 = (s) => Buffer.from(s, 'utf8').toString('base64');
  return [
    `From: Che, hagamos <${from}>`,
    `To: ${to}`,
    `Subject: =?UTF-8?B?${b64(subject)}?=`,
    'MIME-Version: 1.0',
    'Content-Type: text/html; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    b64(html).replace(/.{76}/g, '$&\r\n'),
    '',
  ].join('\r\n');
}

if (process.argv[1]?.endsWith('semanal.mjs')) {
  const args = process.argv.slice(2);
  const simular = args.includes('--simular');
  const iHoy = args.indexOf('--hoy');
  const today = (iHoy >= 0 ? args[iHoy + 1] : args.find((a) => /^\d{4}-\d{2}-\d{2}$/.test(a))) ?? fechaBA();
  // Loop de aprendizaje de redes (06/12/2026): LEARNINGS.md nuevo cada lunes; sus reglas van al resumen.
  const { escribirLearnings, SALIDA } = await import('./social/analyze-learnings.mjs');
  if (!simular) escribirLearnings({ hoy: new Date(`${today}T12:00:00-03:00`) });
  const reglasRedes = readText(SALIDA).split('## Reglas para el próximo guion')[1]?.split('\n## ')[0]?.trim() ?? '';
  const analytics = readJson('content/analytics/latest.json', {});
  const tablero = armarTablero({ analytics, anterior: readJson('content/analytics/tablero.json', null), today });
  // Ciclo de aprendizaje: cierra solo las pruebas vencidas (context/ciclo-semanal.json) y propone las que faltan.
  const cicloJson = readJson('context/ciclo-semanal.json', { pruebas: [] });
  const { config: cicloNuevo, cierres } = cerrarVencidas({ config: cicloJson, analytics, tablero, hoy: today });
  const propuestas = proponer(tablero, cicloNuevo);
  let cicloMd = readText('context/ciclo-semanal.md');
  for (const c of cierres) cicloMd = aplicarEnMd(cicloMd, c);
  const md = weeklyMarkdown({
    cierres: cierresMarkdown(cierres, propuestas),
    today,
    analytics,
    tablero,
    board: readText('content/social/tablero.md'),
    learnings: recentLearnings(readText('content/social/aprendizajes.md'), today),
    guardian: readJson('content/guardian/latest.json', null),
    ciclo: cicloMarkdown(cicloMd, today),
    experimentos: evaluarRepo({ hoy: today }).linea,
    gastronomia: gastronomiaMarkdown({
      cobertura: readText('content/gastronomia/cobertura.md'),
      bitacora: readText('content/gastronomia/bitacora.md'),
      candidatos: readJson('content/gastronomia/candidatos.json', null),
      today,
    }),
    team: [
      { title: 'Curador de la agenda', text: recentLearnings(readText('content/agenda/bitacora.md'), today) },
      { title: 'Analista de SEO y GEO', text: recentLearnings(readText('content/seo/prioridades.md'), today) },
      { title: 'Guardián del sitio', text: recentLearnings(readText('content/guardian/bitacora.md'), today) },
      { title: 'Redes: qué funciona (LEARNINGS.md)', text: reglasRedes },
    ],
  });
  if (simular) {
    console.log(md.split('## Ciclo de aprendizaje: cierres')[1]?.split('\n## ')[0] ?? 'sin cierres');
    process.exit(0);
  }
  if (cierres.length) {
    writeFileSync('context/ciclo-semanal.json', `${JSON.stringify(cicloNuevo, null, 2)}\n`);
    writeFileSync('context/ciclo-semanal.md', cicloMd);
    const log = readText('content/learnings-log.md').replace(/\s*$/, '\n');
    writeFileSync('content/learnings-log.md', `${log}${cierres.map((c) => lineaLearnings(c, today)).join('\n')}\n`);
    for (const c of cierres.filter((x) => x.regla && existsSync(x.regla.archivo))) {
      writeFileSync(c.regla.archivo, anotarPendiente(readText(c.regla.archivo), c, today));
    }
  }
  mkdirSync('content/semanal', { recursive: true });
  writeFileSync('content/analytics/tablero.json', `${JSON.stringify(tablero, null, 2)}\n`);
  writeFileSync('context/tablero.md', tableroMarkdown(tablero));
  writeFileSync(`content/semanal/${today}.md`, md);
  const html = mdToHtml(md);
  writeFileSync('tmp-semanal.html', html);
  const to = process.env.REPORT_TO ?? 'chehagamos@gmail.com';
  writeFileSync('tmp-semanal.eml', eml({ from: process.env.REPORT_FROM ?? to, to, subject: `Che, hagamos — resumen semanal (${today})`, html }));
  console.log(`content/semanal/${today}.md`);
}
