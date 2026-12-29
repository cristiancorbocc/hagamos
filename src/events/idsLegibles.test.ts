import { describe, expect, it } from 'vitest';
import { conIdsLegibles, direccionDeHoy, tituloEnRuta } from './idsLegibles';
import { ID_AGENDA, type AgendaEvent } from './importer';
import { AGENDA_CRUDA } from './agendaData';

const ev = (id: string, title: string) => ({ id, title }) as AgendaEvent;

describe('direcciones legibles para actividades nuevas (SA-06)', () => {
  it('la nueva lleva el título; la fuente queda adelante y el código al final', () => {
    expect(conIdsLegibles([ev('tba-16g6w8m', 'Concierto de Navidad en la Floralis')], [])[0]!.id).toBe('tba-concierto-de-navidad-en-la-floralis-16g6w8m');
    expect(conIdsLegibles([ev('bebop-club-abc123', 'Ñandú & Cía: ¡Jazz!')], [])[0]!.id).toBe('bebop-club-nandu-cia-jazz-abc123');
  });

  it('la que ya estaba guardada conserva su dirección, vieja o legible, aunque cambie el título', () => {
    expect(conIdsLegibles([ev('tba-16g6w8m', 'Otro título')], [{ id: 'tba-16g6w8m' }])[0]!.id).toBe('tba-16g6w8m');
    expect(conIdsLegibles([ev('tba-16g6w8m', 'Concierto en la Floralis')], [{ id: 'tba-concierto-de-navidad-16g6w8m' }])[0]!.id).toBe('tba-concierto-de-navidad-16g6w8m');
    // El mismo código en otra fuente es otra actividad.
    expect(conIdsLegibles([ev('ct-16g6w8m', 'Hamlet')], [{ id: 'tba-hamlet-16g6w8m' }])[0]!.id).toBe('ct-hamlet-16g6w8m');
  });

  it('la que faltó unos días y vuelve recupera la última dirección que tuvo (29/12/2026)', () => {
    const vuelve = [ev('tba-1thf661', 'La Boca 5.0')];
    expect(conIdsLegibles(vuelve, [], ['tba-1thf661'])[0]!.id).toBe('tba-1thf661');
    expect(conIdsLegibles(vuelve, [], ['tba-1thf661', 'tba-la-boca-1thf661'])[0]!.id).toBe('tba-la-boca-1thf661');
    // Lo guardado hoy le gana a lo retirado, y el mismo código en otra fuente es otra actividad.
    expect(conIdsLegibles(vuelve, [{ id: 'tba-la-boca-5-0-1thf661' }], ['tba-1thf661'])[0]!.id).toBe('tba-la-boca-5-0-1thf661');
    expect(conIdsLegibles(vuelve, [], ['ct-1thf661', null, 7])[0]!.id).toBe('tba-la-boca-5-0-1thf661');
  });

  it('una dirección vieja lleva a la ficha de hoy del mismo plan, no a otra', () => {
    const vivas = ['ct-la-boca-1thf661', 'tba-la-boca-5-0-1thf661', 'cur-jaf-cafe-berlin-2026', 'bebop-club-jazz-abc123'];
    expect(direccionDeHoy('tba-1thf661', vivas)).toBe('tba-la-boca-5-0-1thf661');
    expect(direccionDeHoy('bebop-club-abc123', vivas)).toBe('bebop-club-jazz-abc123');
    expect(direccionDeHoy('tba-zzzzzz', vivas)).toBeUndefined();
    expect(direccionDeHoy('tba-la-boca-5-0-1thf661', vivas)).toBeUndefined();
    expect(direccionDeHoy('cur-jaf-2026', vivas)).toBeUndefined();
    expect(direccionDeHoy('este-finde', vivas)).toBeUndefined();
  });

  it('título larguísimo: palabras enteras y siempre una dirección válida', () => {
    const largo = conIdsLegibles([ev('tba-16g6w8m', 'Palabra '.repeat(40))], [])[0]!.id;
    expect(largo).toMatch(/palabra-16g6w8m$/);
    expect(ID_AGENDA.test(largo)).toBe(true);
    expect(tituloEnRuta('¡¡!!')).toBe('');
    expect(conIdsLegibles([ev('tba-16g6w8m', '¡¡!!')], [])[0]!.id).toBe('tba-16g6w8m');
  });

  it('con la agenda real: sin guardados no se repite ninguna y con guardados no cambia ninguna', () => {
    const reales = AGENDA_CRUDA.raw as AgendaEvent[];
    const nuevas = conIdsLegibles(reales, []).map((e) => e.id);
    expect(new Set(nuevas).size).toBe(new Set(reales.map((e) => e.id)).size);
    for (const id of nuevas) expect(ID_AGENDA.test(id), id).toBe(true);
    expect(conIdsLegibles(reales, reales).map((e) => e.id)).toEqual(reales.map((e) => e.id));
  });
});
