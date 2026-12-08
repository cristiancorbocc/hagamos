import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo .mjs sin tipos
import { rigeDesde, selloHumanoProblems } from '../../scripts/social/sello-humano.mjs';

type Pieza = { date: string; publishAt: string; voz?: { bloques: string[] }; instagram?: { caption: string } };
const pieza = (hora: string, bloques: string[], extra: Partial<Pieza> = {}): Pieza => ({ date: '2026-12-10', publishAt: hora, voz: { bloques }, ...extra });
const cola = (...ps: Pieza[]) => ps.map((post, i) => ({ stem: `x-${i}`, post }));

describe('sello humano (dueño, 08/12: que no se note la IA ni la plantilla)', () => {
  it('rige desde el turno de las 15:30 del 08/12', () => {
    expect(rigeDesde({ date: '2026-12-08', publishAt: '12:30' })).toBe(false);
    expect(rigeDesde({ date: '2026-12-08', publishAt: '15:30' })).toBe(true);
  });

  it('una muletilla abre un solo gancho por día', () => {
    const c = cola(pieza('08:00', ['¿Otra vez el mismo bar? Dos para elegir.', 'Fin.']));
    const e = selloHumanoProblems(pieza('12:30', ['¿Otra vez domingo de museo? Tres casas.', 'Chau.']), 'nueva', c).join(' ');
    expect(e).toMatch(/repite "otra vez"/);
    expect(e).toMatch(/arranca igual/);
  });

  it('ganchos distintos pasan', () => {
    const c = cola(pieza('08:00', ['¿Otra vez el mismo bar? Dos para elegir.', 'Fin.']));
    expect(selloHumanoProblems(pieza('12:30', ['El Colón tiene un museo escondido en el subsuelo.', 'Y se visita.']), 'nueva', c)).toEqual([]);
  });

  it('más de 4 ganchos con pregunta en el día, no; "¡¿…?!" uno solo por día', () => {
    const c = cola(pieza('08:00', ['¿Café o medialunas?', 'a']), pieza('10:30', ['¿Dónde se come la mejor fugazzeta?', 'b']), pieza('12:30', ['¿Palermo sin gente?', 'c']), pieza('15:30', ['¿Teatro un martes?', 'd']), pieza('17:30', ['¡¿Feriado largo?! Tres planes.', 'e']));
    expect(selloHumanoProblems(pieza('18:30', ['¿Un parque con lago?', 'f']), 'nueva', c).join(' ')).toMatch(/ganchos con pregunta/);
    expect(selloHumanoProblems(pieza('18:30', ['¡¿Jueves de jazz?! Tres bares.', 'f']), 'nueva', c).join(' ')).toMatch(/¡¿/);
    expect(selloHumanoProblems(pieza('18:30', ['¡Gardel descansa en Chacarita! Cuatro paradas.', 'f']), 'nueva', c)).toEqual([]);
  });

  it('el mismo cierre dos veces el mismo día, no', () => {
    const c = cola(pieza('08:00', ['Primero.', '¿Cuál elegís? Comentá A o B.']));
    expect(selloHumanoProblems(pieza('15:30', ['Segundo distinto.', '¿Cuál elegís? Comentá A o B.']), 'nueva', c).join(' ')).toMatch(/mismo cierre/);
  });

  it('marcas de texto generado', () => {
    const e = selloHumanoProblems(pieza('15:30', ['¡Feriado en el centro! Tres planes.', 'Fin.'], { instagram: { caption: 'Chacarita no es solo el cementerio — es mucho más.' } }), 'nueva', []).join(' ');
    expect(e).toMatch(/no es solo/);
    expect(e).toMatch(/raya larga/);
  });
});
