import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { bloqueados, esHistoria, lugaresDePieza, lunesDe, sinRepetirProblems, sitio, temasDePieza } from '../../scripts/social/sin-repetir.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { motivoReemplazo } from '../../scripts/social/reemplazo.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { soloReels, validatePost } from '../../scripts/social/validate.mjs';

// Dueño, 13/12/2026: "nada repetido en el mes". Lugares de prueba (no dependen de la lista real del sitio).
const s = sitio([
  { id: 'rosedal', name: 'Rosedal', barrio: 'Palermo', kind: 'Parque' },
  { id: 'parque-saavedra', name: 'Parque Saavedra', barrio: 'Saavedra', kind: 'Parque' },
  { id: 'barrancas-belgrano', name: 'Barrancas de Belgrano', barrio: 'Belgrano', kind: 'Parque' },
  { id: 'parque-sarmiento', name: 'Parque Sarmiento', barrio: 'Saavedra', kind: 'Parque' },
  { id: 'guerrin', name: 'Güerrín', barrio: 'San Nicolás', kind: 'Pizzería' },
  { id: 'los-inmortales', name: 'Los Inmortales', barrio: 'San Nicolás', kind: 'Pizzería' },
  { id: 'gran-rex', name: 'Gran Rex', barrio: 'San Nicolás', kind: 'Teatro' },
  { id: 'cafe-rivas', name: 'Café Rivas', barrio: 'San Telmo', kind: 'Bar notable' },
  { id: 'el-tropezon', name: 'El Tropezón', barrio: 'Balvanera', kind: 'Restaurante' },
]);

type P = Record<string, unknown>;
const pieza = (date: string, publishAt: string, lugares: string[], extra: P = {}): P => ({
  date,
  publishAt,
  link: 'https://www.chehagamos.com/',
  slides: [{ kind: 'cover', title: 'Portada' }, ...lugares.map((l) => ({ kind: 'item', title: `10:00 · ${l}`, lugar: l })), { kind: 'closing', title: 'Cierre' }],
  ...extra,
});
const cola = (...xs: Array<[string, P]>) => xs.map(([stem, post]) => ({ stem, post }));

describe('nada repetido en el mes (sin-repetir.mjs)', () => {
  it('saca los lugares de las paradas del video y de las placas, por id o por nombre', () => {
    const p = { remotion: { paradas: [{ nombre: 'Parque Saavedra' }, { nombre: 'Rosedal', lugar: 'rosedal' }] }, slides: [{ kind: 'item', title: '13:00 · Güerrín' }, { kind: 'item', title: 'Dónde y cuándo' }] };
    expect([...lugaresDePieza(p, s)].sort()).toEqual(['guerrin', 'parque-saavedra', 'rosedal']);
    // En una historia los títulos son lugares aunque no estén en el sitio.
    expect([...lugaresDePieza({ formatoEditorial: 'historia', slides: [{ kind: 'item', title: 'El Tokio' }] }, s)]).toEqual(['nombre:el tokio']);
  });

  it('el tema sale del /lugares/tipo/ o del tipo que domina (más de la mitad, o el único lugar)', () => {
    expect([...temasDePieza(pieza('2026-12-14', '08:00', ['rosedal', 'parque-saavedra', 'guerrin']), s)]).toEqual(['parques']);
    expect([...temasDePieza(pieza('2026-12-14', '08:00', ['parque-sarmiento']), s)]).toEqual(['parques']);
    expect([...temasDePieza(pieza('2026-12-14', '08:00', ['cafe-rivas', 'guerrin', 'gran-rex', 'rosedal']), s)]).toEqual([]);
    expect([...temasDePieza(pieza('2026-12-14', '08:00', ['gran-rex'], { link: 'https://www.chehagamos.com/lugares/tipo/heladerias' }), s)].sort()).toEqual(['heladerias', 'teatros']);
  });

  it('un lugar no vuelve en 30 días en ninguna red (el caso de los parques de diciembre)', () => {
    const c = cola(['2026-12-13-3', pieza('2026-12-13', '08:00', ['barrancas-belgrano', 'parque-saavedra', 'rosedal'])]);
    const p = pieza('2026-12-20', '15:30', ['rosedal', 'gran-rex', 'cafe-rivas']);
    const e = sinRepetirProblems(p, '2026-12-20-6', c, s).join('\n');
    expect(e).toMatch(/"rosedal" ya salió en 2026-12-13-3/);
    // A los 30 días vuelve a valer.
    expect(sinRepetirProblems({ ...p, date: '2027-01-12' }, '2027-01-12-6', c, s)).toEqual([]);
  });

  it('un tema sale como mucho una vez por semana, aunque cambien las paradas', () => {
    const c = cola(['2026-12-13-3', pieza('2026-12-13', '08:00', ['barrancas-belgrano', 'parque-saavedra', 'rosedal'])]);
    const e = sinRepetirProblems(pieza('2026-12-14', '12:30', ['parque-sarmiento']), '2026-12-14', c, s);
    expect(e).toEqual([expect.stringMatching(/el tema "parques" ya salió en 2026-12-13-3/)]);
    expect(sinRepetirProblems(pieza('2026-12-20', '12:30', ['parque-sarmiento']), '2026-12-20', c, s)).toEqual([]);
  });

  it('solo mira hacia atrás: la pieza que sale antes no carga con la culpa de la que sale después', () => {
    const c = cola(['2026-12-14-3', pieza('2026-12-14', '08:00', ['guerrin', 'los-inmortales'])], ['2026-12-14-7', pieza('2026-12-14', '18:30', ['guerrin'])]);
    expect(sinRepetirProblems(c[0]!.post, '2026-12-14-3', c, s)).toEqual([]);
    expect(sinRepetirProblems(c[1]!.post, '2026-12-14-7', c, s).length).toBeGreaterThan(0);
  });

  it('historia o "ayer y hoy": hasta 2 por semana (lunes a domingo), nunca con un lugar repetido', () => {
    expect(lunesDe('2026-12-14')).toBe('2026-12-14');
    expect(lunesDe('2026-12-20')).toBe('2026-12-14');
    const h = (d: string, l: string) => pieza(d, '22:00', [l], { formatoEditorial: 'historia' });
    expect(esHistoria(h('2026-12-14', 'el-tropezon'))).toBe(true);
    const c = cola(['2026-12-11-4', h('2026-12-11', 'cafe-rivas')], ['2026-12-14-4', h('2026-12-14', 'el-tropezon')], ['2026-12-16-4', h('2026-12-16', 'gran-rex')]);
    expect(sinRepetirProblems(c[1]!.post, '2026-12-14-4', c, s)).toEqual([]);
    expect(sinRepetirProblems(h('2026-12-18', 'los-inmortales'), '2026-12-18-4', c, s).join()).toMatch(/hasta 2 por semana/);
    expect(sinRepetirProblems(h('2026-12-21', 'el-tropezon'), '2026-12-21-4', c, s).join()).toMatch(/"el-tropezon" ya salió/);
  });

  it('rige desde el 14/12/2026: lo anterior no se re-valida', () => {
    const c = cola(['2026-12-12-3', pieza('2026-12-12', '08:00', ['rosedal'])]);
    expect(sinRepetirProblems(pieza('2026-12-13', '08:00', ['rosedal']), '2026-12-13-3', c, s)).toEqual([]);
  });

  it('bloqueados() lista lo que no se puede usar ese día', () => {
    const c = cola(['2026-12-13-3', pieza('2026-12-13', '08:00', ['barrancas-belgrano', 'parque-saavedra', 'rosedal'])]);
    const b = bloqueados('2026-12-14', c, s);
    expect(b.lugares).toContain('rosedal');
    expect(b.temas).toContain('parques');
  });

  it('el paso del turno reemplaza en el mismo horario la pieza que repite', () => {
    const c = cola(['2026-12-13-3', pieza('2026-12-13', '08:00', ['barrancas-belgrano', 'parque-saavedra', 'rosedal'])]);
    const p = pieza('2026-12-14', '08:00', ['rosedal'], { link: 'https://www.chehagamos.com/lugares/rosedal' });
    expect(motivoReemplazo(p, [], { stem: '2026-12-14-3', cola: c })).toMatch(/rosedal/);
  });

  it('al molde del dueño no lo reemplaza por repetir: ya lo aprobó (17/12/2026, A o B de heladerías)', () => {
    const c = cola(['2026-12-13-3', pieza('2026-12-13', '08:00', ['barrancas-belgrano', 'parque-saavedra', 'rosedal'])]);
    const p = pieza('2026-12-14', '08:00', ['rosedal'], { link: 'https://www.chehagamos.com/lugares/rosedal', piezaDelDueno: { aprobada: '2026-12-13', que: 'molde' } });
    expect(motivoReemplazo(p, [], { stem: '2026-12-14-3', cola: c })).toBeNull();
  });
});

describe('Instagram solo reels desde el 14/12/2026 (dueño, 13/12)', () => {
  it('validate frena el carrusel y publish lo convierte en reel', () => {
    const p = { date: '2026-12-14', publishAt: '08:00', instagram: { format: 'carousel', caption: 'x chehagamos.com' } };
    expect(validatePost(p, { stem: '2026-12-14-3' }).join('\n')).toMatch(/solo reels/);
    expect(soloReels(p).instagram.format).toBe('reel');
    expect(p.instagram.format).toBe('carousel');
    const vieja = { ...p, date: '2026-12-12' };
    expect(soloReels(vieja)).toBe(vieja);
  });
});
