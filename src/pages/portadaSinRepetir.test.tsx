// @vitest-environment jsdom
// 31/12/2026: Boom Play salía en «Los 3 de hoy» y otra vez en «Últimos días», con la misma foto de La Rural.
import { render } from '@testing-library/react';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { memoryStore } from '../test/fixtures';

const PLANES = vi.hoisted(() =>
  (
    [
      ['plan-en-la-rural', 'La Rural', 'Infantil'],
      ['otro-plan', 'Usina del Arte', 'Música'],
    ] as const
  ).map(([id, venue, category]) => ({
    id,
    title: id,
    venue,
    category,
    description: 'Plan de prueba.',
    schedule: '',
    barrio: 'Palermo',
    sourceName: 'Fuente',
    sourceUrl: 'https://example.com',
    start: '2026-11-10',
    end: '2026-11-13',
    cierre: '2026-11-13',
  })),
);

vi.mock('../events/agenda', async (importOriginal) => ({ ...(await importOriginal<typeof import('../events/agenda')>()), AGENDA_EVENTS: PLANES }));
// HomeDestacados ya está cargado por la preparación de los tests: se le fijan los de hoy.
vi.mock('./HomeDestacados', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./HomeDestacados')>()),
  destacadosDeHoy: () => PLANES.map((event) => ({ tipo: 'esperado', event, etiqueta: 'De hoy', razon: 'Prueba.' })),
}));

beforeAll(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-11-10T15:00:00Z'));
});
afterAll(() => {
  vi.useRealTimers();
});

describe('portada', () => {
  it('lo que está en «Los 3 de hoy» no se repite más abajo', () => {
    window.history.replaceState({}, '', '/');
    const { container } = render(<App catalog={[]} includesDrafts={false} localStore={memoryStore()} sessionStore={memoryStore()} />);
    expect(container.querySelectorAll('.destacado')).toHaveLength(2);
    // Si el plan no se repite, su foto tampoco (la repetida en pantalla la mira `qa:flujos` sobre el sitio armado).
    const planes = [...container.querySelectorAll('.destacado-title, .home-city a.city-item')].map((a) => a.getAttribute('href'));
    expect(planes.filter((h, i) => planes.indexOf(h) !== i)).toEqual([]);
  });
});
