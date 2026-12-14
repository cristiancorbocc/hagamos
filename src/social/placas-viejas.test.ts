// Placas, portada y video con el texto vigente de la pieza (auditoría RED-31, 09/12/2026): ese día salieron placas y una
// portada dibujadas con el texto anterior, y un video armado con esas placas viejas y el sello en "ok".
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
// @ts-expect-error módulo .mjs sin tipos
import { placasZonasViejas, stemsCola } from '../../scripts/social/cobertura.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { huellaPortada, portadaVieja, portadasPendientes } from '../../scripts/social/feed-armonia.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { guardarPortada } from '../../scripts/social/portada.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { needsVideo, redibujadoDespues } from '../../scripts/social/video.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { MIN_BITRATE, VIDEO_QUALITY } from '../../scripts/social/calidad.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { ZONAS_VERSION } from '../../scripts/social/zonas-seguras.mjs';

const tmp = (n: string) => mkdtempSync(join(tmpdir(), `${n}-`));
const leerJson = (f: string) => JSON.parse(readFileSync(f, 'utf8'));
const pieza = (titulo: string, extra: Record<string, unknown> = {}) => ({
  date: '2026-12-10',
  publishAt: '15:30',
  estilo: 'noche',
  barrio: 'Chacarita',
  portada: { familia: 'C', variante: 'contraste-noche' },
  link: 'https://www.chehagamos.com/barrios/chacarita',
  instagram: { format: 'carousel', caption: 'x chehagamos.com' },
  slides: [{ kind: 'cover', title: titulo }],
  ...extra,
});

afterEach(() => {
  vi.useRealTimers();
});

describe('la cola que miran --sin-placas y --zonas-viejas', () => {
  it('lista las piezas por nombre (la expresión de --zonas-viejas había perdido las barras y no encontraba ninguna)', () => {
    const d = tmp('cola');
    for (const f of ['2026-12-09.json', '2026-12-09-2.json', 'README.md', 'notas.json']) writeFileSync(join(d, f), '{}');
    expect(stemsCola(d).sort()).toEqual(['2026-12-09', '2026-12-09-2']);
    expect(stemsCola(join(d, 'no-existe'))).toEqual([]);
  });
});

describe('placas sin huella del guion: se redibujan sin apuro (paso Adelantar)', () => {
  const conSello = (s: object) => {
    const root = tmp('placas');
    mkdirSync(join(root, 'redes/p/x'), { recursive: true });
    writeFileSync(join(root, 'redes/p/x/calidad.json'), JSON.stringify(s));
    return root;
  };
  it('sin guion o con otra versión de zonas cuentan como viejas; con las dos al día, no', () => {
    expect(placasZonasViejas('x', conSello({ zonas: ZONAS_VERSION, guion: 'abc' }))).toBe(false);
    expect(placasZonasViejas('x', conSello({ zonas: ZONAS_VERSION }))).toBe(true);
    expect(placasZonasViejas('x', conSello({ guion: 'abc' }))).toBe(true);
  });
});

describe('portada con huella', () => {
  it('es vieja si la pieza cambió lo que muestra la portada; sin huella (dibujada antes del 09/12) se da por buena', () => {
    const root = tmp('portada');
    const antes = pieza('Cinco barras para el after de hoy');
    const ahora = pieza('Para salir del laburo: cinco barras');
    expect(portadaVieja(ahora, 'x', root)).toBe(false);
    mkdirSync(join(root, 'redes/p/x'), { recursive: true });
    writeFileSync(join(root, 'redes/p/x/portada.json'), JSON.stringify({ huella: huellaPortada(antes, root) }));
    expect(portadaVieja(antes, 'x', root)).toBe(false);
    expect(portadaVieja(ahora, 'x', root)).toBe(true);
    // Lo que la portada no muestra (el texto de Instagram) no la vuelve vieja.
    expect(portadaVieja({ ...antes, instagram: { format: 'carousel', caption: 'otro texto chehagamos.com' } }, 'x', root)).toBe(false);
  });

  it('guardarPortada anota huella, hash y cuándo cambió el dibujo; el mismo dibujo no cuenta como cambio', () => {
    const root = tmp('guardar');
    const p = pieza('Chacarita en cinco paradas');
    const f = join(root, 'redes/p/x/portada.json');
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-09T10:00:00Z'));
    guardarPortada('x', Buffer.from('uno'), p, root);
    expect(leerJson(f)).toMatchObject({ huella: huellaPortada(p, root), cambio: '2026-12-09T10:00:00.000Z' });
    vi.setSystemTime(new Date('2026-12-09T11:00:00Z'));
    guardarPortada('x', Buffer.from('uno'), p, root);
    expect(leerJson(f).cambio).toBe('2026-12-09T10:00:00.000Z');
    vi.setSystemTime(new Date('2026-12-09T12:00:00Z'));
    guardarPortada('x', Buffer.from('dos'), p, root);
    expect(leerJson(f).cambio).toBe('2026-12-09T12:00:00.000Z');
    expect(readFileSync(join(root, 'redes/p/x/portada.jpg'), 'utf8')).toBe('dos');
  });

  it('una portada de antes (sin huella) redibujada igual no cuenta como cambio; distinta, sí', () => {
    const root = tmp('legado');
    mkdirSync(join(root, 'redes/p/x'), { recursive: true });
    writeFileSync(join(root, 'redes/p/x/portada.jpg'), 'igual');
    guardarPortada('x', Buffer.from('igual'), pieza('Chacarita'), root);
    expect(leerJson(join(root, 'redes/p/x/portada.json')).cambio).toBeNull();
    const otra = tmp('legado2');
    mkdirSync(join(otra, 'redes/p/x'), { recursive: true });
    writeFileSync(join(otra, 'redes/p/x/portada.jpg'), 'vieja');
    guardarPortada('x', Buffer.from('nueva'), pieza('Chacarita'), otra);
    expect(leerJson(join(otra, 'redes/p/x/portada.json')).cambio).toBeTruthy();
  });

  it('el robot la pide de nuevo con motivo "portada vieja" (y no toca lo ya publicado)', () => {
    const base = tmp('pendientes');
    const dir = join(base, 'cola');
    const publicados = join(base, 'publicado');
    const root = join(base, 'public');
    mkdirSync(dir);
    mkdirSync(publicados);
    const antes = pieza('Cinco barras para el after de hoy');
    const ahora = pieza('Para salir del laburo: cinco barras');
    writeFileSync(join(dir, '2026-12-10.json'), JSON.stringify(ahora));
    mkdirSync(join(root, 'redes/p/2026-12-10'), { recursive: true });
    writeFileSync(join(root, 'redes/p/2026-12-10/portada.jpg'), 'x');
    writeFileSync(join(root, 'redes/p/2026-12-10/portada.json'), JSON.stringify({ huella: huellaPortada(antes, root) }));
    const cola = [{ stem: '2026-12-10', post: ahora }];
    expect(portadasPendientes('2026-12-10', { root, dir, publicados, secuencia: [], cola, podada: () => false })).toMatchObject([{ stem: '2026-12-10', motivo: 'portada vieja', rehacerPlacas: false }]);
    writeFileSync(join(publicados, '2026-12-10.json'), '{}');
    expect(portadasPendientes('2026-12-10', { root, dir, publicados, secuencia: [], cola, podada: () => false })).toEqual([]);
  });
});

describe('video armado antes de redibujar placas o portada', () => {
  const VIDEO = '2026-12-09T12:00:00.000Z';
  const ANTES = '2026-12-09T11:00:00.000Z';
  const DESPUES = '2026-12-09T13:00:00.000Z';
  const reel = { instagram: { format: 'reel' }, slides: [{ kind: 'cover', title: 'Chacarita' }] };
  const raiz = ({ placas, portada }: { placas?: string; portada?: string }) => {
    const root = tmp('video');
    mkdirSync(join(root, 'redes/p/d'), { recursive: true });
    mkdirSync(join(root, 'redes/v'), { recursive: true });
    if (placas) writeFileSync(join(root, 'redes/p/d/calidad.json'), JSON.stringify({ guion: 'g', at: placas }));
    if (portada) writeFileSync(join(root, 'redes/p/d/portada.json'), JSON.stringify({ huella: 'h', hash: 'x', cambio: portada }));
    return root;
  };

  it('placas dibujadas después del video: se rearma (salvo en Remotion, que no usa las placas)', () => {
    expect(redibujadoDespues(reel, 'd', { at: VIDEO }, raiz({ placas: DESPUES }))).toBe(true);
    expect(redibujadoDespues(reel, 'd', { at: VIDEO }, raiz({ placas: ANTES }))).toBe(false);
    expect(redibujadoDespues({ ...reel, remotion: { plantilla: 'lista' } }, 'd', { at: VIDEO }, raiz({ placas: DESPUES }))).toBe(false);
  });

  it('portada que cambió después del video: se rearma, también en Remotion (es su primer cuadro)', () => {
    expect(redibujadoDespues({ ...reel, remotion: { plantilla: 'lista' } }, 'd', { at: VIDEO }, raiz({ portada: DESPUES }))).toBe(true);
    expect(redibujadoDespues(reel, 'd', { at: VIDEO }, raiz({ portada: ANTES }))).toBe(false);
    expect(redibujadoDespues(reel, 'd', {}, raiz({ portada: DESPUES }))).toBe(false);
  });

  it('needsVideo lo pide solo sin apuro (paso Adelantar), nunca en el turno', () => {
    const root = raiz({ placas: DESPUES });
    writeFileSync(join(root, 'redes/v/d.mp4'), '');
    writeFileSync(join(root, 'redes/v/d.calidad.json'), JSON.stringify({ version: VIDEO_QUALITY, zonas: ZONAS_VERSION, width: 1080, height: 1920, bitrate: MIN_BITRATE * 2, at: VIDEO }));
    expect(needsVideo(reel, root, 'd')).toBe(true);
    expect(needsVideo(reel, root, 'd', { mejoras: false })).toBe(false);
  });
});
