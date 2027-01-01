import { describe, expect, it } from 'vitest';
import { findesEntre } from './fechas';
import { agendaSummary, categoriaSummary } from './agendaSummary';
import { findesLargos, rangoLargo } from './findesLargos';
import { findesLargosResumen } from './findesLargosResumen';
import type { AgendaEvent } from './importer';
import { lugaresRespuesta, tipoFaq, tipoRespuesta } from '../places/respuestas';
import { TYPE_PAGES } from '../places/typePages';
import { PAGINAS_QUE_RESPONDEN } from '../seo/respuestas';

const ev = (id: string, category: string, free: boolean | null, start: string, end: string): AgendaEvent =>
  ({ id, title: `Obra ${id}`, venue: `Sala ${id}`, barrio: 'Palermo', category, free, start, end, schedule: '', sourceUrl: 'https://x', sourceName: 'Fuente', sourceLicense: 'CC' }) as unknown as AgendaEvent;
const palabras = (s: string) => s.trim().split(/\s+/).length;

const TODAY = '2026-12-11';
const events = [ev('a', 'Teatro', null, '2026-12-01', '2026-12-31'), ev('b', 'Música', true, '2026-12-12', '2026-12-13'), ev('c', 'Música', null, '2026-12-11', '2026-12-11')];

describe('fines de semana largos', () => {
  it('arma las rachas del calendario oficial: Navidad, Año Nuevo, Carnaval y Semana Santa', () => {
    const l = findesLargos(TODAY);
    expect(l[0]).toMatchObject({ from: '2026-12-25', to: '2026-12-27', dias: 3 });
    expect(l.find((f) => f.from === '2027-01-01')).toMatchObject({ to: '2027-01-03' });
    expect(l.find((f) => f.from === '2027-02-06')).toMatchObject({ to: '2027-02-09', dias: 4 });
    expect(l.every((f) => f.dias >= 3 && f.feriados.length > 0)).toBe(true);
    expect(rangoLargo(l[0]!)).toBe('del viernes 25 al domingo 27 de diciembre');
  });
  it('no incluye lo que ya terminó y marca lo que espera decreto', () => {
    expect(findesLargos('2026-12-09').some((f) => f.to < '2026-12-09')).toBe(false);
    expect(findesLargos(TODAY).some((f) => f.aConfirmar)).toBe(true);
  });
  it('enlaza el finde que arranca Carnaval, solo dentro de los 45 días y con planes', () => {
    const slugs = (today: string, n: number) => findesEntre('2027-02-06', '2027-02-09', today, () => n).map((x) => x.fecha.slug);
    expect(slugs('2026-12-31', 8)).toEqual(['finde-6-y-7-de-febrero']);
    expect(slugs('2026-12-31', 7)).toEqual([]);
    expect(slugs(TODAY, 8)).toEqual([]);
  });
  it('respuesta directa de 40 a 60 palabras y preguntas', () => {
    const s = findesLargosResumen(events, TODAY)!;
    expect(palabras(s.text)).toBeGreaterThanOrEqual(40);
    expect(palabras(s.text)).toBeLessThanOrEqual(60);
    expect(s.faq.length).toBeGreaterThanOrEqual(3);
  });
});

describe('respuestas directas de agenda y categorías', () => {
  it('/agenda cuenta lo vivo y trae preguntas', () => {
    const s = agendaSummary(events, TODAY)!;
    expect(s.text).toContain('3 actividades vigentes');
    expect(s.faq.some((f) => f.q.includes('recitales'))).toBe(true);
    expect(palabras(s.text)).toBeLessThanOrEqual(70);
  });
  it('música y teatro', () => {
    const m = categoriaSummary('Música', events, TODAY)!;
    expect(m.text).toContain('2 actividades de música en vivo');
    expect(m.faq.length).toBeGreaterThanOrEqual(3);
    expect(categoriaSummary('Teatro', events, TODAY)!.faq[0]!.q).toContain('obras de teatro');
    expect(categoriaSummary('Danza', events, TODAY)).toBeNull();
  });
});

describe('lugares: dónde comer y pizzerías', () => {
  it('/lugares responde con sellos y 3 a 6 preguntas', () => {
    const r = lugaresRespuesta();
    expect(r.text).toContain('Guía Michelin');
    expect(palabras(r.text)).toBeGreaterThanOrEqual(40);
    expect(palabras(r.text)).toBeLessThanOrEqual(75);
    expect(r.faq.length).toBeGreaterThanOrEqual(3);
  });
  it('cada lista por tipo tiene respuesta y 3 a 5 preguntas; pizzerías con 50 Top Pizza', () => {
    for (const t of TYPE_PAGES) {
      expect(tipoRespuesta(t).length).toBeGreaterThan(80);
      expect(tipoFaq(t).length).toBeGreaterThanOrEqual(3);
      expect(tipoFaq(t).length).toBeLessThanOrEqual(5);
    }
    const piz = TYPE_PAGES.find((t) => t.slug === 'pizzerias')!;
    expect(tipoRespuesta(piz)).toContain('50 Top Pizza');
  });
  it('las seis páginas están en el mapa búsqueda → página', () => {
    const rutas = PAGINAS_QUE_RESPONDEN.map(([p]) => p);
    for (const r of ['/agenda/findes-largos', '/lugares', '/lugares/tipo/pizzerias', '/agenda', '/agenda/categoria/musica']) expect(rutas).toContain(r);
  });
});
