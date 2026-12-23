import { describe, expect, it } from 'vitest';
import { conIdsLegibles, tituloEnRuta } from './idsLegibles';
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
