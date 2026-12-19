import { describe, expect, it } from 'vitest';
import { dosOraciones } from '../components/ResumenAlPasar';
import { LISTA_WHATSAPP_MAX, listaWhatsappText } from './compartir';
import type { ResolvedStop } from './resolve';

const SITE = 'https://www.chehagamos.com';

const parada = (o: Partial<ResolvedStop> & Pick<ResolvedStop, 'stop' | 'title' | 'path'>): ResolvedStop => ({
  kind: 'Teatro',
  clave: 'Teatro',
  where: 'San Telmo',
  when: null,
  free: false,
  photo: null,
  coords: null,
  mapsHref: '',
  ...o,
});

describe('Mi lista por WhatsApp (dueño, 15/12/2026)', () => {
  const lista = [
    parada({ stop: { k: 'lugar', id: 'bar-sur' }, title: 'Bar Sur', path: '/lugares/bar-sur' }),
    parada({ stop: { k: 'evento', id: 'b' }, title: 'Recital del sábado', path: '/agenda/b', day: '2026-12-19', dates: 'sáb 19 dic', free: true, where: 'Flores' }),
    parada({ stop: { k: 'evento', id: 'a' }, title: 'Obra del viernes', path: '/agenda/a', day: '2026-12-18', dates: 'vie 18 dic' }),
    parada({ stop: { k: 'evento', id: 'c' }, title: 'Muestra', path: '/agenda/c', day: null, dates: 'Hasta el dom 20 dic' }),
    parada({ stop: { k: 'escapada', id: 'tigre' }, title: 'Tigre', path: '/escapadas/tigre', where: 'Tigre' }),
  ];
  const texto = listaWhatsappText(lista, SITE);

  it('agrupa por día con la fecha a la vista, en orden, y después lo de varios días y lo de cuando quieran', () => {
    const titulos = texto.split('\n').filter((l) => l.startsWith('*'));
    expect(titulos).toEqual(['*Viernes 18 de diciembre*', '*Sábado 19 de diciembre*', '*Varios días*', '*Cuando quieran*']);
  });

  it('cada plan lleva el link limpio a su ficha, numerado en el orden en que se lee', () => {
    expect(texto).toContain('1. Obra del viernes · San Telmo\nhttps://www.chehagamos.com/agenda/a');
    expect(texto).toContain('2. Recital del sábado · Flores · GRATIS\nhttps://www.chehagamos.com/agenda/b');
    expect(texto).toContain('3. Muestra · San Telmo · Hasta el dom 20 dic\nhttps://www.chehagamos.com/agenda/c');
    expect(texto).toContain('4. Bar Sur · San Telmo\nhttps://www.chehagamos.com/lugares/bar-sur');
    expect(texto).toContain('5. Tigre · Tigre\nhttps://www.chehagamos.com/escapadas/tigre');
    expect(texto).not.toMatch(/utm_/);
  });

  it('sin precios ni horarios: manda a confirmar en la fuente', () => {
    expect(texto).not.toMatch(/\$|\d{1,2}\s?h\b/);
    expect(texto).toMatch(/confirmalos en la fuente/);
  });

  it(`hasta ${LISTA_WHATSAPP_MAX} planes`, () => {
    const muchos = Array.from({ length: LISTA_WHATSAPP_MAX + 3 }, (_, i) => parada({ stop: { k: 'lugar', id: `l${i}` }, title: `Lugar ${i}`, path: `/lugares/l${i}` }));
    expect(listaWhatsappText(muchos, SITE).match(/https:\/\//g)).toHaveLength(LISTA_WHATSAPP_MAX);
  });
});

describe('resumen al pasar el mouse: dos oraciones como mucho', () => {
  it('corta en la segunda oración', () => {
    expect(dosOraciones('Uno. Dos! Tres. Cuatro.')).toBe('Uno. Dos!');
  });
  it('nunca pasa del máximo y corta en una palabra', () => {
    const r = dosOraciones(`${'palabra '.repeat(60)}fin.`, 120)!;
    expect(r.length).toBeLessThanOrEqual(121);
    expect(r.endsWith('…')).toBe(true);
  });
  it('vacío → nada', () => {
    expect(dosOraciones('   ')).toBeNull();
    expect(dosOraciones(undefined)).toBeNull();
  });
});
