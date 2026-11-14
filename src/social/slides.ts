// Dibuja las placas del carrusel (1080×1350, formato vertical de Instagram) en un <canvas>.
// Se dibuja en el navegador con las fuentes del sistema: no hace falta servidor ni diseñador.
import { displayTitle, formatDates } from '../events/agenda';
import { CATEGORY_INFO } from '../events/categories';
import type { AgendaEvent, Category } from '../events/importer';
import { WORDMARK_CHE, WORDMARK_HEIGHT, WORDMARK_REST } from '../brand/wordmark';
import { SITE_HOST } from './weekendPicks';

export const SLIDE_W = 1080;
export const SLIDE_H = 1350;

const BRAND = '#FF4A1C';
const INK = '#121212';
const PAPER = '#FFF7F2';
const SUN = '#FFC21A';
const FONT = "-apple-system, 'SF Pro Display', 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";

export type Slide =
  | { kind: 'cover'; label: string }
  | { kind: 'event'; event: AgendaEvent; index: number; total: number; today: string }
  | { kind: 'closing' };

export function buildSlides(picks: readonly AgendaEvent[], label: string, today: string): Slide[] {
  return [
    { kind: 'cover', label },
    ...picks.map((event, i) => ({ kind: 'event' as const, event, index: i + 1, total: picks.length, today })),
    { kind: 'closing' },
  ];
}

/** Corta el texto en líneas que entren en `maxWidth`; la última lleva “…” si sobra. */
export function wrapLines(measure: (s: string) => number, text: string, maxWidth: number, maxLines: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const tryLine = current ? `${current} ${word}` : word;
    if (measure(tryLine) <= maxWidth || !current) current = tryLine;
    else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  let last = kept[maxLines - 1]!;
  while (last.length > 1 && measure(`${last}…`) > maxWidth) last = last.slice(0, -1).trimEnd();
  kept[maxLines - 1] = `${last}…`;
  return kept;
}

/** Títulos (peso 800 o más) en la tipografía de marca; el resto, con la del sistema. */
const fontFor = (weight: number, size: number) => `${weight} ${size}px ${weight >= 800 ? `Archivo, ${FONT}` : FONT}`;

function text(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, weight: number, color: string) {
  ctx.font = fontFor(weight, size);
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

function block(
  ctx: CanvasRenderingContext2D,
  s: string,
  x: number,
  y: number,
  size: number,
  weight: number,
  color: string,
  maxWidth: number,
  maxLines: number,
  lineHeight = 1.08,
): number {
  ctx.font = fontFor(weight, size);
  const lines = wrapLines((t) => ctx.measureText(t).width, s, maxWidth, maxLines);
  lines.forEach((line, i) => text(ctx, line, x, y + i * size * lineHeight, size, weight, color));
  return y + lines.length * size * lineHeight;
}

function bubble(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, fill: string, dots: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = fill;
  ctx.fill(new Path2D('M16 3C8.8 3 3 8.2 3 14.6c0 3.6 1.8 6.8 4.7 8.9L6.5 29l6.1-3.3c1.1.3 2.2.4 3.4.4 7.2 0 13-5.2 13-11.5S23.2 3 16 3z'));
  ctx.fillStyle = dots;
  for (const cx of [10.5, 16, 21.5]) {
    ctx.beginPath();
    ctx.arc(cx, 14.8, 2.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function brandRow(ctx: CanvasRenderingContext2D, y: number, ink: string, fill: string) {
  bubble(ctx, 80, y - 52, 2.2, ink, fill);
  // La palabra del logo es el mismo dibujo fijo que usa el sitio.
  const scale = 52 / WORDMARK_HEIGHT;
  ctx.save();
  ctx.translate(166, y - 40);
  ctx.scale(scale, scale);
  ctx.fillStyle = ink;
  ctx.fill(new Path2D(WORDMARK_CHE));
  ctx.fill(new Path2D(WORDMARK_REST));
  ctx.restore();
}

export function drawSlide(ctx: CanvasRenderingContext2D, slide: Slide) {
  ctx.textBaseline = 'alphabetic';
  if (slide.kind === 'cover') {
    ctx.fillStyle = BRAND;
    ctx.fillRect(0, 0, SLIDE_W, SLIDE_H);
    ctx.fillStyle = '#FF6A42';
    ctx.beginPath();
    ctx.arc(960, 1250, 380, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = SUN;
    ctx.beginPath();
    ctx.arc(1010, 150, 150, 0, Math.PI * 2);
    ctx.fill();
    brandRow(ctx, 150, INK, BRAND);
    text(ctx, 'Che,', 80, 520, 150, 900, INK);
    text(ctx, '¿qué hacemos', 80, 680, 150, 900, INK);
    text(ctx, 'este finde?', 80, 840, 150, 900, INK);
    text(ctx, slide.label, 84, 960, 56, 700, INK);
    text(ctx, 'Deslizá →', 84, 1220, 48, 700, INK);
    return;
  }
  if (slide.kind === 'closing') {
    ctx.fillStyle = INK;
    ctx.fillRect(0, 0, SLIDE_W, SLIDE_H);
    brandRow(ctx, 150, PAPER, INK);
    block(ctx, 'Toda la agenda de la ciudad, en un solo lugar.', 80, 480, 96, 900, PAPER, 920, 4);
    text(ctx, SITE_HOST, 84, 1000, 64, 800, BRAND);
    text(ctx, 'Sin registrarte. Guardalo y mandáselo al grupo.', 84, 1090, 40, 600, PAPER);
    return;
  }
  const e = slide.event;
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, SLIDE_W, SLIDE_H);
  ctx.fillStyle = BRAND;
  ctx.fillRect(0, 0, SLIDE_W, 24);
  brandRow(ctx, 150, INK, PAPER);
  text(ctx, `${slide.index}/${slide.total}`, 900, 150, 44, 700, INK);

  // Categoría en una píldora.
  const category = (CATEGORY_INFO[e.category as Category] ?? CATEGORY_INFO.Otros).label.toUpperCase();
  ctx.font = fontFor(800, 36);
  const pillW = ctx.measureText(category).width + 56;
  ctx.fillStyle = BRAND;
  ctx.beginPath();
  ctx.roundRect(80, 300, pillW, 72, 36);
  ctx.fill();
  text(ctx, category, 108, 349, 36, 800, INK);
  if (e.free === true) {
    ctx.fillStyle = SUN;
    ctx.beginPath();
    ctx.roundRect(100 + pillW, 300, 170, 72, 36);
    ctx.fill();
    text(ctx, 'GRATIS', 128 + pillW, 349, 36, 800, INK);
  }

  let y = block(ctx, displayTitle(e.title), 80, 520, 104, 900, INK, 920, 4, 1.05);
  y += 40;
  y = block(ctx, formatDates(e, slide.today), 80, y + 30, 52, 800, INK, 920, 2, 1.2);
  if (e.venue || e.barrio) block(ctx, [e.venue, e.barrio].filter(Boolean).join(' · '), 80, y + 30, 44, 600, '#4A4A4A', 920, 2, 1.25);
  text(ctx, `Más info en ${SITE_HOST}`, 80, 1260, 40, 700, INK);
}
