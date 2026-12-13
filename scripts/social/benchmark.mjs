// Estudio mensual de cuentas parecidas (skill hagamos-redes-alcance, sección 8; dueño 11/12/2026: pensar en ampliar el
// público, no en comunicar a los seguidores). Solo datos públicos: la rutina anota lo que ve SIN iniciar sesión ni
// seguir cuentas en content/social/referentes/cuentas.json y este script lo ordena junto a nuestros propios números.
//
//   node scripts/social/benchmark.mjs [AAAA-MM] [--si-toca]   → content/social/referentes/AAAA-MM.md
//   (--si-toca: solo escribe el primer lunes del mes, para la rutina diaria)
//
// No consulta redes ni APIs: no inventa cuentas ni números. Sin cuentas cargadas deja el informe con lo nuestro y el
// pedido de cargarlas. Las 3 prácticas para probar las escribe quien mira las piezas (no se copian contenidos).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fechaBA, sumarDiasBA } from '../../src/lib/fechaBA.ts';

export const CUENTAS = 'content/social/referentes/cuentas.json';
export const CARPETA = 'content/social/referentes';
export const REDES = ['instagram', 'tiktok', 'youtube', 'facebook', 'threads', 'pinterest'];
export const MIN_CUENTAS_POR_RED = 3;
export const MAX_CUENTAS_POR_RED = 5;

const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : null);

export function mediana(xs) {
  const v = xs.filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
  if (!v.length) return null;
  const m = v.length >> 1;
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
}

/** Primer lunes del mes AAAA-MM (fecha AAAA-MM-DD). */
export function primerLunes(mes) {
  const d = new Date(`${mes}-01T12:00:00Z`);
  return sumarDiasBA(`${mes}-01`, (8 - d.getUTCDay()) % 7);
}
export const tocaHoy = (hoy) => primerLunes(hoy.slice(0, 7)) === hoy;

/** Problemas de las cuentas cargadas (datos públicos, con fuente y fecha de observación, 3 a 5 por red). */
export function validarCuentas(cuentas) {
  const e = [];
  for (const c of cuentas) {
    const quien = `${c.red ?? '?'} ${c.cuenta ?? '?'}`;
    if (!REDES.includes(c.red)) e.push(`${quien}: red desconocida (${REDES.join(', ')})`);
    if (!c.cuenta) e.push(`${quien}: falta "cuenta"`);
    if (!/^https:\/\//.test(c.url ?? '')) e.push(`${quien}: falta "url" pública (https://)`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(c.observado ?? '')) e.push(`${quien}: falta "observado" (AAAA-MM-DD, el día que se vio)`);
    if (!(num(c.seguidores) > 0)) e.push(`${quien}: "seguidores" tiene que ser un número público mayor que 0`);
    for (const p of c.piezas ?? []) if (!/^https:\/\//.test(p.url ?? '') || !(num(p.vistas) >= 0)) e.push(`${quien}: cada pieza lleva "url" pública y "vistas"`);
  }
  for (const red of REDES) {
    const n = cuentas.filter((c) => c.red === red).length;
    if (n > MAX_CUENTAS_POR_RED) e.push(`${red}: ${n} cuentas, el máximo es ${MAX_CUENTAS_POR_RED}`);
  }
  return e;
}

/** Alcance relativo de una cuenta: vistas típicas (mediana) por seguidor. Más de 1 = llega más allá de su gente. */
export function alcanceRelativo(c) {
  const m = mediana((c.piezas ?? []).map((p) => num(p.vistas)));
  const s = num(c.seguidores);
  return m == null || !s ? null : Math.round((m / s) * 100) / 100;
}

/** Formatos que mejor rinden entre las piezas cargadas: mediana de alcance relativo por formato. */
export function porFormato(cuentas) {
  const g = {};
  for (const c of cuentas)
    for (const p of c.piezas ?? []) {
      const s = num(c.seguidores);
      if (!p.formato || !s || num(p.vistas) == null) continue;
      (g[p.formato] ??= []).push(p.vistas / s);
    }
  return Object.entries(g)
    .map(([formato, v]) => ({ formato, piezas: v.length, alcance: Math.round(mediana(v) * 100) / 100 }))
    .sort((a, b) => b.alcance - a.alcance);
}

/** Nuestro punto de partida por red, de lo que ya guarda content/social/datos/ (vistas típicas de las últimas piezas). */
export function propias(leer = (f) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null), dir = 'content/social/datos') {
  const out = [];
  const ig = leer(`${dir}/instagram.json`);
  if (ig) out.push({ red: 'instagram', seguidores: num(ig.account?.followers_count), vistas: (ig.media ?? []).map((m) => num(m.insights?.views)) });
  const tt = leer(`${dir}/tiktok.json`);
  if (tt) out.push({ red: 'tiktok', seguidores: num(tt.account?.follower_count), vistas: (tt.videos ?? []).map((v) => num(v.view_count)) });
  const yt = leer(`${dir}/youtube.json`);
  if (yt) out.push({ red: 'youtube', seguidores: num(yt.account?.subscriberCount), vistas: (yt.videos ?? []).map((v) => num(v.viewCount)) });
  return out.map((o) => {
    const v = o.vistas.filter((x) => x != null);
    const m = mediana(v);
    return { red: o.red, seguidores: o.seguidores, piezas: v.length, vistasTipicas: m, alcance: m != null && o.seguidores ? Math.round((m / o.seguidores) * 100) / 100 : null };
  });
}

export function informeMd(mes, { cuentas = [], nuestras = [], hoy = fechaBA(), previoExiste = false, vara = [], pendientes = [] } = {}) {
  const L = [`# Estudio de cuentas parecidas, ${mes}`, '', `> Lo arma \`node scripts/social/benchmark.mjs\` (${hoy}) con datos públicos de \`${CUENTAS}\` y nuestros números de \`content/social/datos/\`. Sin iniciar sesión, sin seguir cuentas, sin copiar contenido (skill hagamos-redes-alcance, sección 8).`, ''];
  L.push('## Dónde estamos', '', '| Red | Seguidores | Piezas | Vistas típicas | Vistas por seguidor |', '|---|---|---|---|---|');
  for (const n of nuestras) L.push(`| ${n.red} | ${n.seguidores ?? 's/d'} | ${n.piezas} | ${n.vistasTipicas ?? 's/d'} | ${n.alcance ?? 's/d'} |`);
  if (!nuestras.length) L.push('| (sin datos) | | | | |');
  const problemas = validarCuentas(cuentas);
  L.push('', '## Cuentas parecidas', '');
  if (!cuentas.length) L.push(`Todavía no hay cuentas cargadas. Pendiente de la rutina: ${MIN_CUENTAS_POR_RED} a ${MAX_CUENTAS_POR_RED} por red (guías de planes, agendas culturales, cuentas de ciudad; de Buenos Aires y de otras ciudades grandes) en \`${CUENTAS}\`, solo con lo que se ve público.`);
  else {
    L.push('| Red | Cuenta | Seguidores | Vistas típicas | Vistas por seguidor | Visto el |', '|---|---|---|---|---|---|');
    for (const c of [...cuentas].sort((a, b) => a.red.localeCompare(b.red) || (alcanceRelativo(b) ?? 0) - (alcanceRelativo(a) ?? 0)))
      L.push(`| ${c.red} | [${c.cuenta}](${c.url}) | ${c.seguidores} | ${mediana((c.piezas ?? []).map((p) => num(p.vistas))) ?? 's/d'} | ${alcanceRelativo(c) ?? 's/d'} | ${c.observado} |`);
    const f = porFormato(cuentas);
    if (f.length) {
      L.push('', '## Formatos que más alcance dan (vistas por seguidor, mediana)', '', '| Formato | Piezas | Vistas por seguidor |', '|---|---|---|');
      for (const x of f) L.push(`| ${x.formato} | ${x.piezas} | ${x.alcance} |`);
    }
    for (const red of REDES) {
      const n = cuentas.filter((c) => c.red === red).length;
      if (n && n < MIN_CUENTAS_POR_RED) L.push('', `- ${red}: ${n} cuenta${n === 1 ? '' : 's'}, faltan ${MIN_CUENTAS_POR_RED - n} para que el estudio valga.`);
    }
  }
  if (problemas.length) L.push('', '## Datos para corregir', '', ...problemas.map((p) => `- ${p}`));
  // Vara del dueño (13/12/2026): cuentas grandes con cara; no se copian, se miden contra nosotros una vez por mes.
  if (vara.length) {
    const nuestra = (red) => nuestras.find((x) => x.red === red);
    L.push('', '## Vara del dueño (cuentas grandes, no para copiar)', '', 'Influencers con cara: sirven de vara, no de modelo. Para mirar: qué tema y qué gancho les da más vistas que seguidores.', '', '| Red | Cuenta | Seguidores | Publicaciones | Vistas típicas | Veces nuestros seguidores | Visto el |', '|---|---|---|---|---|---|---|');
    for (const c of [...vara].sort((a, b) => (num(b.seguidores) ?? 0) - (num(a.seguidores) ?? 0))) {
      const s = num(nuestra(c.red)?.seguidores);
      L.push(`| ${c.red} | [${c.cuenta}](${c.url}) | ${c.seguidores_visto ?? c.seguidores ?? 's/d'} | ${c.publicaciones ?? 's/d'} | ${mediana((c.piezas ?? []).map((p) => num(p.vistas))) ?? 's/d'} | ${s && num(c.seguidores) ? Math.round(num(c.seguidores) / s) : 's/d'} | ${c.observado ?? 's/d'} |`);
    }
  }
  if (pendientes.length) L.push('', '## Cuentas pendientes', '', ...pendientes.map((p) => `- ${p.red} ${p.cuenta}: ${p.motivo}`));
  L.push('', '## 3 prácticas para probar', '', 'Se completan mirando 2 a 3 piezas por cuenta (`watch` si hace falta). Cada una entra como prueba (`TESTING` en `content/social/formatos_activos.json` o una P de `context/ciclo-semanal.md`) con métrica, umbral y cierre a 2 semanas. Nunca copiar contenido, fotos, música ni frases.', '', '1. (práctica, de qué cuentas sale, métrica y umbral)', '2. ', '3. ', '', '## Pruebas abiertas y resultado del mes anterior', '', previoExiste ? '- Ver el informe del mes anterior en esta carpeta y cerrar sus pruebas.' : '- Es el primer estudio: no hay mes anterior.');
  return `${L.join('\n')}\n`;
}

const mesAnterior = (mes) => {
  const d = new Date(`${mes}-01T12:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() - 1);
  return d.toISOString().slice(0, 7);
};

if (process.argv[1]?.endsWith('benchmark.mjs')) {
  const hoy = fechaBA();
  if (process.argv.includes('--si-toca') && !tocaHoy(hoy)) {
    console.log(`Hoy (${hoy}) no es el primer lunes del mes: no hace falta el estudio.`);
    process.exit(0);
  }
  const mes = process.argv.find((a) => /^\d{4}-\d{2}$/.test(a)) ?? hoy.slice(0, 7);
  const datos = existsSync(CUENTAS) ? JSON.parse(readFileSync(CUENTAS, 'utf8')) : {};
  const cuentas = datos.cuentas ?? [];
  mkdirSync(CARPETA, { recursive: true });
  const md = informeMd(mes, { cuentas, vara: datos.vara ?? [], pendientes: datos.pendientes ?? [], nuestras: propias(), hoy, previoExiste: existsSync(`${CARPETA}/${mesAnterior(mes)}.md`) });
  writeFileSync(`${CARPETA}/${mes}.md`, md);
  console.log(`Escribí ${CARPETA}/${mes}.md (${cuentas.length} cuentas cargadas).`);
}
