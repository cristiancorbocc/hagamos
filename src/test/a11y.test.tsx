// @vitest-environment jsdom
// Auditoría automática de accesibilidad (axe-core) sobre cada pantalla y estado clave.
// No reemplaza la prueba con lector de pantalla real, pero atrapa regresiones (WCAG 2.x A/AA).
import { render, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import type { AgendaEvent } from '../events/importer';
import { AgendaPage } from '../pages/AgendaPage';
import { SalidaPage } from '../pages/SalidaPage';
import { RouterProvider } from '../router';
import { makeMission, memoryStore } from './fixtures';

const CATALOG = [
  makeMission({ id: 'casa-juego', title: 'Juego en casa', styles: ['play'] }),
  makeMission({ id: 'casa-arte', title: 'Arte en casa', styles: ['creative'] }),
  makeMission({ id: 'casa-calma', title: 'Calma en casa', styles: ['calm'] }),
];

async function violations(container: HTMLElement): Promise<string[]> {
  const result = await axe.run(container, {
    // jsdom no calcula estilos ni layout: el contraste se verifica aparte (contrast.test.ts).
    rules: { 'color-contrast': { enabled: false } },
  });
  return result.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`);
}

function renderAt(path: string) {
  window.history.replaceState({}, '', path);
  return render(<App catalog={CATALOG} includesDrafts={false} localStore={memoryStore()} sessionStore={memoryStore()} />);
}

describe('accesibilidad automática (axe)', () => {
  it.each(['/', '/ideas', '/idea/casa-juego', '/guardadas', '/como-funciona', '/agenda', '/no-existe', '/idea/no-existe'])(
    'sin violaciones en %s',
    async (path) => {
      const { container } = renderAt(path);
      expect(await violations(container)).toEqual([]);
    },
  );

  it('sin violaciones en resultados', async () => {
    const user = userEvent.setup();
    const { container, getByRole } = renderAt('/ideas');
    await user.click(getByRole('radio', { name: /En pareja/ }));
    await user.click(getByRole('button', { name: 'Dale, mostrame' }));
    expect(await violations(container)).toEqual([]);
  });

  it('sin violaciones en Armá tu salida abierta desde "¿Con quién salís?" (PRO-01)', async () => {
    const user = userEvent.setup();
    const { container, getByRole, findByRole } = renderAt('/');
    await user.click(within(getByRole('group', { name: '¿Con quién salís?' })).getByRole('link', { name: /Con amigos/ }));
    await findByRole('heading', { level: 1, name: 'Armá tu salida' });
    expect(await violations(container)).toEqual([]);
  });

  it('sin violaciones en la agenda con actividades y filtros', async () => {
    const event: AgendaEvent = {
      id: 'ct-x',
      title: 'Obra de prueba',
      description: 'Descripción.',
      category: 'Teatro',
      venue: 'Teatro Regio',
      address: '',
      barrio: '',
      lat: null,
      lng: null,
      free: true,
      start: '2026-11-14',
      end: '2026-11-14',
      schedule: 'Sábado 14, 20 h.',
      sourceUrl: 'https://complejoteatral.gob.ar/x',
      sourceName: 'Complejo Teatral de Buenos Aires',
      sourceLicense: 'CC BY 2.5 AR',
      fetchedAt: '2026-11-11',
      ticketUrl: 'https://www.ticketek.com.ar/x',
    };
    const { container } = render(
      <RouterProvider initialPath="/agenda">
        <AgendaPage events={[event, { ...event, id: 'ct-y', category: 'Música' }]} now={new Date('2026-11-11T15:00:00Z')} />
      </RouterProvider>,
    );
    expect(await violations(container)).toEqual([]);
  });
});

describe('control del auditor', () => {
  it('detecta una violación real (la prueba no pasa “en vacío”)', async () => {
    const { container } = render(
      <main>
        <h1>Prueba</h1>
        <button type="button" />
        {/* eslint-disable-next-line jsx-a11y/alt-text -- violación intencional para probar el auditor */}
        <img src="x.png" />
      </main>,
    );
    const found = await violations(container);
    expect(found.some((v) => v.startsWith('button-name'))).toBe(true);
    expect(found.some((v) => v.startsWith('image-alt'))).toBe(true);
  });
});

describe('accesibilidad: página de actividad', () => {
  it('sin violaciones', async () => {
    const { EventDetailPage } = await import('../pages/EventDetailPage');
    const event: AgendaEvent = {
      id: 'ct-x',
      title: 'OBRA DE PRUEBA',
      description: 'Descripción.',
      category: 'Teatro',
      venue: 'Teatro Regio',
      address: 'Av. Córdoba 6056',
      barrio: 'Chacarita',
      lat: null,
      lng: null,
      free: null,
      start: '2026-11-14',
      end: '2026-11-15',
      days: ['2026-11-14', '2026-11-15'],
      schedule: 'Sábado 14 y domingo 15, 20 h.',
      sourceUrl: 'https://complejoteatral.gob.ar/x',
      sourceName: 'Complejo Teatral de Buenos Aires',
      sourceLicense: 'CC BY 2.5 AR',
      fetchedAt: '2026-11-11',
      ticketUrl: 'https://www.ticketek.com.ar/x',
    };
    const { container } = render(
      <RouterProvider initialPath="/agenda/ct-x">
        <main>
          <EventDetailPage id="ct-x" events={[event]} now={new Date('2026-11-11T15:00:00Z')} />
        </main>
      </RouterProvider>,
    );
    expect(await violations(container)).toEqual([]);
  });
});

describe('accesibilidad: armá tu salida', () => {
  it('sin violaciones', async () => {
    const { container } = render(
      <RouterProvider initialPath="/arma-tu-salida">
        <SalidaPage now={new Date('2026-12-02T15:00:00Z')} />
      </RouterProvider>,
    );
    expect(await violations(container)).toEqual([]);
  });
});
