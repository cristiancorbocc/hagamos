// Regla de oro (dueño, 02/01/2027): nada de alcohol en ninguna publicación, ni mostrado ni nombrado.
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error — script sin tipos.
import { frasesDeAlcohol, problemasDeAlcohol, problemasDeAlcoholEnPieza } from '../../scripts/social/sin-alcohol.mjs';
// @ts-expect-error — script sin tipos.
import { pinProblems } from '../../scripts/social/pinterest.mjs';
// @ts-expect-error — script sin tipos.
import { MUNDOS } from '../../scripts/social/plan-dia.mjs';
// @ts-expect-error — script sin tipos.
import { motivoReemplazo } from '../../scripts/social/reemplazo.mjs';

describe('regla de oro: nada de alcohol', () => {
  it.for(['una cava en el subsuelo', 'Vino y empanadas', 'una copa de vino', 'PREVIA', 'hacé la previa en casa', 'la mejor cerveza', 'unos tragos', 'coctelería', 'un vermú', 'brindemos', 'after office', 'speakeasy', 'un bar escondido', 'Sky Bar Pulitzer', 'tomá con medida', 'si tomás, no manejes', '#vinotinto', 'una ginebra', 'miles de botellas'])('frena «%s»', (t) => {
    expect(frasesDeAlcohol(t)).not.toEqual([]);
  });
  it.for(['El que vino a Buenos Aires', 'mi abuelo vino de España en barco', 'un bar notable con café', 'brinda un servicio gratuito', 'con inscripción previa', 'nació en Ginebra', 'un bodegón de Boedo', 'tiene buena pinta', 'la copa de los árboles', 'la Copa del Mundo', 'si tomás el subte, bajate en Once', 'una botella de agua', 'aguinaldo y original', 'el trono del rey'])('deja pasar «%s»', (t) => {
    expect(frasesDeAlcohol(t)).toEqual([]);
  });
  it('frena los lugares cuyo plan es tomar y las fotos de bebidas, salvo que queden fuera del cuadro', () => {
    expect(problemasDeAlcohol({ date: '2027-01-05', link: 'https://www.chehagamos.com/lugares/la-uat' }).join()).toContain('Coctelería');
    const con = (foto: object) => problemasDeAlcoholEnPieza({ fotos: { a: foto }, sinAlcohol: 'miradas en grande: solo platos' }, '2027-01-05');
    expect(con({ pexels: 8473117 }).join()).toContain('bebidas');
    expect(con({ pexels: 8473117, encuadre: 'solo se ve el plato' })).toEqual([]);
    expect(con({ file: 'Fachada.jpg' })).toEqual([]);
  });
  it('desde el 4/1 pide haber mirado las fotos', () => {
    expect(problemasDeAlcoholEnPieza({ fotos: { a: { file: 'Fachada.jpg' } } }, '2027-01-04').join()).toContain('sinAlcohol');
    expect(problemasDeAlcoholEnPieza({ fotos: { a: { file: 'Fachada.jpg' } } }, '2027-01-03')).toEqual([]);
    expect(problemasDeAlcoholEnPieza({ segmentos: [] }, '2027-01-04')).toEqual([]);
  });
  it('lo ya publicado antes de la regla no se toca', () => {
    expect(problemasDeAlcohol({ date: '2026-12-31', link: '', tiktok: { caption: 'vinos' } })).toEqual([]);
  });
  it('en su turno entra una reserva limpia y Pinterest tampoco lo publica', () => {
    const post = JSON.parse(readFileSync('content/social/reemplazadas/2027-01-03-8.json', 'utf8'));
    expect(motivoReemplazo(post, [], { stem: '2027-01-03-8' })).toContain('alcohol');
    expect(pinProblems({ title: 'Cervecerías de Palermo', description: 'x', alt: '', link: 'https://www.chehagamos.com/' }).join()).toContain('alcohol');
  });
  it('el plan del día y las reservas no lo piden', () => {
    expect(frasesDeAlcohol(Object.values(MUNDOS).join(' ').replace('sin alcohol', ''))).toEqual([]);
    for (const f of readdirSync('content/social/reserva').filter((x) => x.endsWith('.json') && x !== 'usadas.json')) {
      const r = JSON.parse(readFileSync(`content/social/reserva/${f}`, 'utf8'));
      expect([f, ...problemasDeAlcohol({ ...r, date: '2027-01-05' })]).toEqual([f]);
    }
  });
});
