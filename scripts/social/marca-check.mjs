// Check de cumplimiento del brand book en los videos (dueño, 06/12/2026, después de la v2: "match 100 % entre la web y
// los videos, en tono y en estética"). Compara los tokens de Remotion (remotion/src/marca.ts) con los de la web
// (src/styles/app.css) y revisa el guion de una pieza contra el manual de voz (.agents/brand-profile.md).
//   node scripts/social/marca-check.mjs [archivo.json | AAAA-MM-DD[-N]]   → checklist ✓/✗ (sale con 1 si algo falla)
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { CIERRE_VOZ, hablado, vozRespiradaProblems } from './voz.mjs';
import { cierrePorId, cierreProblems, leerRegistroVoz, perfilPorId } from './voz-evolutiva.mjs';
import { ganchoProblems, textoProblems } from './voz-editorial.mjs';
import { factualProblems, vozVsPlacaProblems } from './guion-verificado.mjs';
import { postalesProblems } from './anti-turista.mjs';

const hex = (t) => String(t ?? '').toUpperCase();

/** Tokens de la web: { brand, ink, paper, sun, accent, motion, display } desde app.css (modo claro). */
export function tokensWeb(css = readFileSync('src/styles/app.css', 'utf8')) {
  const v = (k) => css.match(new RegExp(`--${k}:\\s*([^;]+);`))?.[1].trim();
  return { brand: hex(v('brand')), ink: hex(v('ink')), paper: hex(v('paper')), sun: hex(v('sun')), accent: hex(v('accent')), motion: Number.parseInt(v('motion'), 10), display: (v('font-display') ?? '').split(',')[0].replace(/'/g, '').trim(), pesoTitulo: css.match(/archivo-latin-(\d{3})\.woff2/)?.[1] ?? null };
}

/** Tokens del video desde remotion/src (sin importar TypeScript): colores, movimiento, fuente y pesos usados. */
export function tokensVideo(dir = 'remotion/src') {
  const marca = readFileSync(`${dir}/marca.ts`, 'utf8');
  const c = (k) => hex(marca.match(new RegExp(`export const ${k} = '(#[0-9A-Fa-f]{6})'`))?.[1]);
  const tsx = readdirSync(dir).filter((f) => f.endsWith('.tsx')).map((f) => readFileSync(`${dir}/${f}`, 'utf8')).join('\n');
  const pesos = [...new Set([...tsx.matchAll(/fontWeight: (\d{3})/g)].map((m) => m[1]))].sort();
  const root = existsSync(`${dir}/Root.tsx`) ? readFileSync(`${dir}/Root.tsx`, 'utf8') : '';
  const paletas = {};
  const bloque = marca.slice(marca.indexOf('export const PALETAS'), marca.indexOf('} as const;', marca.indexOf('export const PALETAS')));
  for (const m of bloque.matchAll(/^\s{2}(\w+): \{([^}]*)\}/gm)) paletas[m[1]] = Object.fromEntries([...m[2].matchAll(/(\w+): (\w+|'[^']*')/g)].map((x) => [x[1], x[2]]));
  return { brand: c('BRAND'), ink: c('INK'), paper: c('PAPER'), sun: c('SUN'), accent: c('ACCENT'), motion: Number(marca.match(/MOTION_MS = (\d+)/)?.[1]), fuente: tsx.match(/FUENTE = '([^,']+)/)?.[1] ?? null, cargadas: [...root.matchAll(/'(\d{3})'/g)].map((m) => m[1]), pesos, paletas };
}

/** Checklist de la estética: [{ ok, item, detalle }]. */
export function checkEstetica(web = tokensWeb(), video = tokensVideo()) {
  const r = [];
  const add = (ok, item, detalle) => r.push({ ok: Boolean(ok), item, detalle });
  for (const k of ['brand', 'ink', 'paper', 'sun', 'accent']) add(web[k] === video[k], `Color ${k}`, `web ${web[k]} · video ${video[k]}`);
  add(video.fuente === web.display, 'Tipografía', `web ${web.display} · video ${video.fuente}`);
  add(web.pesoTitulo && video.pesos.every((p) => Number(p) <= Number(web.pesoTitulo)) && video.cargadas.includes(web.pesoTitulo), 'Peso de títulos', `web Archivo ${web.pesoTitulo} · video ${video.pesos.join('/')} (cargadas ${video.cargadas.join('/')})`);
  add(web.motion === video.motion, 'Ritmo de aparición', `web ${web.motion} ms · video ${video.motion} ms`);
  // Naranja = acento único: ninguna paleta usa el amarillo como acento principal; sobre naranja, texto negro (AA).
  const pares = [['acento', 'tintaAcento'], ['remate', 'tintaRemate'], ['chip', 'tintaChip'], ['cierre', 'cierre1']];
  const malos = [];
  for (const [n, p] of Object.entries(video.paletas)) {
    if (p.acento === 'SUN') malos.push(`${n}: amarillo como acento`);
    for (const [f, t] of pares) if (p[f] === 'BRAND' && p[t] === 'PAPER') malos.push(`${n}: ${t} claro sobre naranja`);
  }
  add(!malos.length, 'Naranja como acento único y texto negro sobre naranja', malos.join('; ') || `${Object.keys(video.paletas).length} paletas en regla`);
  return r;
}

/** Checklist del tono y el guion de una pieza. */
export function checkGuion(post) {
  const r = [];
  const add = (ok, item, detalle) => r.push({ ok: Boolean(ok), item, detalle });
  const bloques = post.voz?.bloques ?? [];
  const voz = bloques.map(hablado).join(' ');
  const g = ganchoProblems(bloques[0]);
  add(!g.length, 'Gancho con ganas de salir (sin folleto)', g.join('; ') || hablado(bloques[0]));
  const neutro = voz.match(/(?<![\p{L}])(?:t[uú]|puedes|tienes|quieres|ustedes|vosotros|os)(?![\p{L}])/iu);
  const voseo = /(?<![\p{L}])\p{L}+(?:[aeií]s|[aeá]|[aeií])(?![\p{L}])/u.test(voz) && /(?:á|é|í)(?=[\s,.?!]|$)|\b(?:vos|te|tu)\b/iu.test(voz);
  add(!neutro && voseo, 'Voseo porteño, cero español neutro', neutro ? `dice "${neutro[0]}"` : 'voseo');
  const folleto = bloques.flatMap((b) => textoProblems(b, { pantalla: true, voz: true }));
  add(!folleto.length, 'Cero folleto, agencia de turismo o locutor de TV', folleto.join('; ') || 'sin lista negra ni mayúsculas');
  add(!/(?<![\p{L}])app(?![\p{L}])/iu.test(voz + JSON.stringify(post.remotion ?? {})), 'Nunca "app"', 'sitio web');
  const resp = vozRespiradaProblems(post);
  add(!resp.length, 'Oraciones cortas y ritmo respirado', resp.join('; ') || `${bloques.length} bloques`);
  const placa = vozVsPlacaProblems(post);
  add(!placa.length, 'La voz no lee la placa', placa.join('; ') || 'placa = dato duro, voz = porqué');
  const verdad = factualProblems(post);
  add(!verdad.length, 'Todo verificado en la ficha del sitio', verdad.join('; ') || 'cada atributo está en la ficha con fuente');
  const post2 = postalesProblems(post);
  add(!post2.length, 'Para porteños (sin postales)', post2.join('; ') || 'lugares de barrio');
  add(!/\$|\bpesos\b/i.test(voz + JSON.stringify(post.remotion ?? {})), 'Sin precios', 'a lo sumo GRATIS');
  // Cierre rotativo (06/12/2026): el que pide la pieza, del registro vivo; sin pedido, el aprobado.
  const reg = leerRegistroVoz();
  const cierre = post?.voz?.cierre ? cierrePorId(post.voz.cierre, reg) : { id: 'innovar', texto: CIERRE_VOZ, lineas: ['Para innovar', 'en tus planes'] };
  const pc = cierreProblems(cierre);
  add(!pc.length, 'Cierre a la web (rotativo)', pc.length ? pc.join('; ') : `${cierre.id}: ${hablado(cierre.texto)}`);
  if (post?.voz?.perfil) add(true, 'Perfil de voz', `${perfilPorId(post.voz.perfil, reg).id}: ${perfilPorId(post.voz.perfil, reg).descripcion ?? ''}`);
  return r;
}

if (process.argv[1]?.endsWith('marca-check.mjs')) {
  const a = process.argv[2];
  const f = !a ? null : a.endsWith('.json') ? a : `content/social/cola/${a}.json`;
  const filas = [...checkEstetica(), ...(f ? checkGuion(JSON.parse(readFileSync(f, 'utf8'))) : [])];
  for (const x of filas) console.log(`${x.ok ? '✓' : '✗'} ${x.item}: ${x.detalle}`);
  process.exit(filas.every((x) => x.ok) ? 0 : 1);
}
