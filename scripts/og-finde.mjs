// Imagen para compartir de /agenda/este-finde (1200×630, #3 del motor de crecimiento, 04/12/2026): los planes
// gratis del finde, con la fecha, para que el grupo de WhatsApp los vea antes de tocar. La regenera prerender.mjs en
// cada build (varias por día), así nunca muestra un plan vencido. Sin fotos de terceros: placa de marca y texto en
// trazos (fuente Archivo embebida, no depende de las fuentes de la máquina).
import { Resvg } from '@resvg/resvg-js';
import { textPath, textWidth } from './lib/archivo.mjs';

const BG = '#1D1B1A';
const FG = '#FFF7F2';
const BRAND = '#FF4A1C';
const SUN = '#FFC21A';
const MAX_W = 1040;

/** Corta un texto con "…" para que entre en `max` px. */
export function fit(text, size, max = MAX_W) {
  if (textWidth(text, size) <= max) return text;
  let t = text;
  while (t.length > 1 && textWidth(`${t}…`, size) > max) t = t.slice(0, -1).trimEnd();
  return `${t}…`;
}

const path = (text, x, y, size, fill) => `<path fill="${fill}" d="${textPath(text, x, y, size, -0.01).d}"/>`;

/** SVG de la imagen. `data` = findeOg(): { label, picks: [{ title, venue }] }. */
export function ogFindeSvg({ label, picks }) {
  const rows = picks.length > 0 ? picks : [{ title: 'Toda la agenda del finde', venue: 'Teatro, música, ferias y paseos' }];
  return ogListaSvg({ top: picks.length > 0 ? 'Este finde, gratis' : 'Qué hacer este finde', label, picks: rows });
}

/**
 * La misma placa para otras páginas (06/12/2026): /hoy/<barrio>, /salida-armada y /votar. `data` = { top, label,
 * picks: [{ title, venue }] } (hasta 3 filas), de src/hoy/og.ts.
 */
export function ogListaSvg({ top, label, picks }) {
  const rows = picks.slice(0, 3);
  const items = rows
    .map((p, i) => {
      const y = 310 + i * 92;
      return [
        `<circle cx="96" cy="${y - 14}" r="9" fill="${SUN}"/>`,
        path(fit(p.title, 40, MAX_W - 40), 124, y, 40, FG),
        path(fit(p.venue, 26, MAX_W - 40), 124, y + 36, 26, '#BDB6B0'),
      ].join('');
    })
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${BG}"/>
  <rect width="1200" height="14" fill="${BRAND}"/>
  <circle cx="1150" cy="40" r="110" fill="${BRAND}"/>
  ${path(top, 80, 132, 76, FG)}
  ${path(fit(label.charAt(0).toUpperCase() + label.slice(1), 38), 80, 196, 38, SUN)}
  ${items}
  ${path('chehagamos.com', 80, 592, 30, BRAND)}
</svg>`;
}

export const ogListaPng = (data) => new Resvg(ogListaSvg(data), { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
export const ogFindePng = (data) => new Resvg(ogFindeSvg(data), { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
