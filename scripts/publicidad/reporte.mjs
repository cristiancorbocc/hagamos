// Reporte PRIVADO de publicidad directa (dueño, 17/12/2026): por anunciante y por dispositivo, impresiones, visibles,
// no visibles, visibilidad, clics, CTR (total y visible), CPM, vCPM, CPC y, en video, cuartos y vistas completas.
//
// Nada de esto va al repo (es público): los contratos, las tarifas y los reportes viven en
// C:\Users\ACER\HAGAMOS_privado\publicidad\ (o en la carpeta de PUBLICIDAD_PRIVADO).
//   contratos.json = { "tarifas": { "dia_lun_mie", "dia_jue_dom", "multiplicador_video", "redes_publicacion" },
//                      "contratos": [ { "anuncio_id", "anunciante", "formato", "desde", "hasta", "redes"?, "descuento_pct"?, "monto"? } ] }
//
// Los eventos salen de GA4 (anuncio_impresion, anuncio_visible, anuncio_clic, anuncio_video; item_id = anuncio,
// tipo = cuarto del video) por dispositivo. Se pasan en un JSON con filas
//   [{ "evento", "anuncio", "dispositivo", "tipo"?, "cantidad" }]
// que arma Claude con el conector de Analytics (informe con dimensiones eventName, customEvent:item_id,
// deviceCategory, customEvent:tipo y métrica eventCount, filtrado por eventName que empieza con "anuncio_").
//
// Uso: node scripts/publicidad/reporte.mjs --desde 2027-01-01 --hasta 2027-01-31 --ga eventos.json
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { metricas, montoEnPeriodo } from './metricas.mjs';

const arg = (n) => {
  const i = process.argv.indexOf(`--${n}`);
  return i > -1 ? process.argv[i + 1] : undefined;
};
const desde = arg('desde');
const hasta = arg('hasta');
const gaArchivo = arg('ga');
const FECHA = /^\d{4}-\d{2}-\d{2}$/;
if (!FECHA.test(desde ?? '') || !FECHA.test(hasta ?? '') || !gaArchivo) {
  console.log('Uso: node scripts/publicidad/reporte.mjs --desde AAAA-MM-DD --hasta AAAA-MM-DD --ga eventos.json');
  process.exit(1);
}

const privado = process.env.PUBLICIDAD_PRIVADO || join(homedir(), 'HAGAMOS_privado', 'publicidad');
const rutaContratos = join(privado, 'contratos.json');
if (!existsSync(rutaContratos)) {
  console.log(`No encuentro ${rutaContratos}. Crealo con las tarifas y los contratos (ver el encabezado de este script).`);
  process.exit(1);
}
const { tarifas, contratos = [] } = JSON.parse(readFileSync(rutaContratos, 'utf8'));
const filas = JSON.parse(readFileSync(gaArchivo, 'utf8'));

const EVENTO = { anuncio_impresion: 'impresiones', anuncio_visible: 'visibles', anuncio_clic: 'clics' };
/** cuenta[anuncio][dispositivo] = { impresiones, visibles, clics, video: { inicio, 25, 50, 75, 100 } } */
const cuenta = {};
for (const f of filas) {
  const porDisp = (cuenta[f.anuncio] ??= {});
  for (const d of [f.dispositivo || 'otro', 'total']) {
    const c = (porDisp[d] ??= { impresiones: 0, visibles: 0, clics: 0, video: {} });
    const n = Number(f.cantidad) || 0;
    if (EVENTO[f.evento]) c[EVENTO[f.evento]] += n;
    else if (f.evento === 'anuncio_video' && f.tipo) c.video[f.tipo] = (c.video[f.tipo] ?? 0) + n;
  }
}

const fmt = (x, suf = '') => (x === null || x === undefined ? '—' : `${x.toLocaleString('es-AR')}${suf}`);
const lineas = [`# Publicidad · reporte del ${desde} al ${hasta}`, '', 'Montos en USD. Visibles = al menos la mitad del anuncio en pantalla 1 s (video 2 s).', ''];
let totalMonto = 0;
for (const c of contratos) {
  const monto = montoEnPeriodo(c, tarifas, desde, hasta);
  if (monto === 0 && !cuenta[c.anuncio_id]) continue;
  totalMonto += monto;
  lineas.push(`## ${c.anunciante} · ${c.anuncio_id} (${c.formato}, ${c.desde} a ${c.hasta})`, '', `Monto del período: USD ${fmt(monto)}`, '');
  lineas.push('| Dispositivo | Impresiones | Visibles | No visibles | Visibilidad | Clics | CTR | CTR visible | CPM | vCPM | CPC |', '|---|---|---|---|---|---|---|---|---|---|---|');
  const porDisp = cuenta[c.anuncio_id] ?? { total: {} };
  const total = porDisp.total?.impresiones ?? 0;
  const orden = Object.entries(porDisp).sort(([a], [b]) => (a === 'total') - (b === 'total') || a.localeCompare(b));
  for (const [d, datos] of orden) {
    // El monto se reparte por dispositivo según sus impresiones, así el CPM de cada uno es comparable.
    const parte = d === 'total' || total === 0 ? monto : (monto * datos.impresiones) / total;
    const m = metricas(datos, parte);
    lineas.push(`| ${d} | ${fmt(m.impresiones)} | ${fmt(m.visibles)} | ${fmt(m.noVisibles)} | ${fmt(m.visibilidadPct, ' %')} | ${fmt(m.clics)} | ${fmt(m.ctrPct, ' %')} | ${fmt(m.ctrVisiblePct, ' %')} | ${fmt(m.cpm)} | ${fmt(m.vcpm)} | ${fmt(m.cpc)} |`);
    if (d === 'total' && m.video) lineas.push('', `Video: ${m.video.inicio} arranques · 25 %: ${m.video.p25} · 50 %: ${m.video.p50} · 75 %: ${m.video.p75} · completos: ${m.video.completos} (${fmt(m.video.completoPct, ' %')}) · costo por vista completa: USD ${fmt(m.video.costoPorCompleto)}`);
  }
  lineas.push('');
}
lineas.push(`**Total facturado en el período:** USD ${fmt(Math.round(totalMonto * 100) / 100)}`, '', 'Quien bloquea anuncios o rechaza la medición no se cuenta: los números son un piso.');

const dir = join(privado, 'reportes');
mkdirSync(dir, { recursive: true });
const salida = join(dir, `reporte-${desde}_${hasta}.md`);
writeFileSync(salida, `${lineas.join('\n')}\n`);
console.log(`Reporte privado: ${salida}`);
