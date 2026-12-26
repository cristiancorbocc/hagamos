import { describe, expect, it } from 'vitest';
import { conCostos, costosAPedir, leerCosto, podarCostos } from './costoFuente';
import type { AgendaEvent } from './importer';

const dl = (v: string) => `<dl><div><dt class="a">Entradas</dt><dd class="b"><a href="#f">${v}</a></dd></div></dl><p>Si la función es gratis, podés habilitar reservas.</p>`;
const T = 'https://teatrina.com/obras/x';
const ld = (o: unknown) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`;
const ev = (o: Partial<AgendaEvent>): AgendaEvent => ({
  id: 'a', title: 'Obra', description: '', category: 'Teatro', venue: 'Sala', address: '', barrio: '', lat: null, lng: null, free: null,
  start: '2026-12-30', end: '2026-12-30', schedule: 'mié 30/12, 20:00 h.', sourceUrl: T, sourceName: 'Teatrina', sourceLicense: 'x', fetchedAt: '2026-12-26', ...o,
});

describe('costo de la fuente', () => {
  it('Teatrina: lee la casilla y no el aviso del pie', () => {
    expect(leerCosto(dl('Desde $35.000'), T)).toBe('entrada');
    expect(leerCosto(dl('Gratis'), T)).toBe('gratis');
    expect(leerCosto(dl('A la gorra'), T)).toBe('gorra');
    expect(leerCosto('<p>Si la función es gratis, podés habilitar reservas.</p>', T)).toBeNull();
    expect(leerCosto(dl('Desde $0'), T)).toBeNull();
  });

  it('Teatrina: un gratis con letra chica no es gratis', () => {
    expect(leerCosto(`${dl('Gratis')}<p>El ingreso gratuito es hasta la 1 y está sujeto a capacidad.</p>`, T)).toBeNull();
    expect(leerCosto(`${dl('Gratis')}<p>Apertura a las 23:59 y entrada gratuita hasta la 1:30.</p>`, T)).toBeNull();
    expect(leerCosto(`${dl('Gratis')}<p>Entrada gratuita con salida a la gorra</p>`, T)).toBe('gorra');
    expect(leerCosto(`${dl('Gratis')}<p>Las funciones siguen hasta el 27/2.</p>`, T)).toBe('gratis');
  });

  it('ofertas: con precio es paga; en 0 o con varios planes en la página no se sabe', () => {
    const e = (name: string, price: unknown) => ({ '@type': 'Event', name, startDate: '2026-12-30', offers: [{ '@type': 'Offer', price }] });
    expect(leerCosto(ld(e('A', 40000)), 'https://entradas.cckonex.org/event/a')).toBe('entrada');
    expect(leerCosto(ld(e('A', '0')), 'https://venti.live/evento/a')).toBeNull();
    expect(leerCosto(ld(e('A', 100)) + ld(e('B', 0)), 'https://x.com/a')).toBeNull();
  });

  it('por texto, solo en las páginas de un único plan', () => {
    expect(leerCosto('<p>Entradas desde $ 17.000</p>', 'https://ticketera.bebopclub.com.ar/evento/1')).toBe('entrada');
    expect(leerCosto('<p>Entrada libre y gratuita.</p>', 'https://www.bn.gov.ar/agenda-cultural/a')).toBe('gratis');
    expect(leerCosto('<p>Entrada libre y gratuita.</p>', 'https://otro.com/a')).toBeNull();
  });

  it('pide solo lo que falta, lo más próximo primero, y no repite antes de dos semanas', () => {
    const lista = [
      ev({ id: 'b', start: '2027-01-05', end: '2027-01-05', sourceUrl: 'https://a.com/2' }),
      ev({ id: 'a', sourceUrl: 'https://a.com/1' }),
      ev({ id: 'c', pago: true, sourceUrl: 'https://a.com/3' }),
      ev({ id: 'd', sourceUrl: 'https://www.hoy-milonga.com/x' }),
      ev({ id: 'e', sourceUrl: 'https://a.com/4' }),
    ];
    const costos = { 'https://a.com/4': { costo: null, leida: '2026-12-20' } };
    expect(costosAPedir(lista, costos, '2026-12-26', 9)).toEqual(['https://a.com/1', 'https://a.com/2']);
    expect(costosAPedir(lista, costos, '2027-01-03', 9)).toEqual(['https://a.com/2']);
  });

  it('completa sin pisar lo que ya se sabía y poda lo que no se usa', () => {
    const costos = { [T]: { costo: 'entrada' as const, leida: '2026-12-26' }, 'https://viejo.com/': { costo: null, leida: '2026-12-01' } };
    expect(conCostos([ev({})], costos)[0]!.pago).toBe(true);
    expect(conCostos([ev({ free: true })], costos)[0]!.pago).toBeUndefined();
    expect(Object.keys(podarCostos(costos, [ev({})]))).toEqual([T]);
  });
});
