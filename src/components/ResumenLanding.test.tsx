// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { landingFromPath } from '../events/landings';
import type { AgendaEvent } from '../events/importer';
import { RouterProvider } from '../router';
import { ResumenLanding as Resumen } from './ResumenLanding';

const ResumenLanding = (props: React.ComponentProps<typeof Resumen>) => (
  <RouterProvider initialPath="/agenda">
    <Resumen {...props} />
  </RouterProvider>
);

const plan = (id: string, title: string, category: string): AgendaEvent =>
  ({ id, title, category, free: null, start: '2026-12-31', end: '2026-12-31', venue: 'Sala', source: 'x', url: 'https://x.test' }) as unknown as AgendaEvent;

describe('Mandar al grupo en las fechas especiales', () => {
  const evs = [plan('a', 'Plan A', 'teatro'), plan('b', 'Plan B', 'musica'), plan('c', 'Plan C', 'cine'), plan('d', 'Plan D', 'teatro')];

  it('/agenda/fin-de-ano trae el botón con el mensaje del 31, la UTM y el evento share', () => {
    const landing = landingFromPath('/agenda/fin-de-ano', '2026-12-11')!;
    render(<ResumenLanding landing={landing} events={evs} today="2026-12-11" parte="compartir" />);
    const a = screen.getByRole('link', { name: /Mandar al grupo/ });
    const texto = decodeURIComponent(a.getAttribute('href')!.split('text=')[1] ?? '');
    expect(texto).toContain('¿nos vemos el 31?');
    expect(texto).toContain('utm_campaign=fin-de-ano');
    expect((texto.match(/•/g) ?? []).length).toBe(3);
    expect(a.getAttribute('data-ev')).toBe('share');
    expect(a.getAttribute('data-ev-type')).toBe('fecha');
    expect(a.getAttribute('rel')).toContain('noopener');
    // La clase que usa el CSS para esconder el otro WhatsApp (Mandar por WhatsApp) de la misma fila.
    expect(a.closest('p')?.className).toContain('share-grupo');
  });

  it('sin planes ese día no hay botón', () => {
    const landing = landingFromPath('/agenda/fin-de-ano', '2026-12-11')!;
    const { container } = render(<ResumenLanding landing={landing} events={[]} today="2026-12-11" parte="compartir" />);
    expect(container.textContent).toBe('');
  });

  it('una fecha que ya pasó no invita', () => {
    const landing = landingFromPath('/agenda/feriado-8-de-diciembre', '2026-12-11')!;
    expect(landing.pasada).toBeTruthy();
    const { container } = render(<ResumenLanding landing={landing} events={evs} today="2026-12-11" parte="compartir" />);
    expect(container.textContent).toBe('');
  });

  it('el finde de enero invita con los planes de sábado y domingo', () => {
    const landing = landingFromPath('/agenda/finde-2-y-3-de-enero', '2026-12-11')!;
    const dos = [{ ...plan('a', 'Plan A', 'teatro'), start: '2027-01-02', end: '2027-01-02' }, { ...plan('b', 'Plan B', 'musica'), start: '2027-01-03', end: '2027-01-03' }, plan('c', 'Plan C', 'cine')] as AgendaEvent[];
    render(<ResumenLanding landing={landing} events={dos} today="2026-12-11" parte="compartir" />);
    const texto = decodeURIComponent(screen.getByRole('link', { name: /Mandar al grupo/ }).getAttribute('href')!.split('text=')[1] ?? '');
    expect(texto).toContain('el finde del 2 y 3 de enero');
    expect(texto).toContain('Plan A');
    expect(texto).toContain('Plan B');
    expect(texto).not.toContain('Plan C');
    expect(texto).toContain('utm_campaign=finde-2-y-3-de-enero');
  });
});

describe('Accesos a las respuestas del 31 (M-2612)', () => {
  const evs = [plan('a', 'Plan A', 'teatro')];

  it('cada acceso apunta a una respuesta que existe en la misma página', () => {
    const landing = landingFromPath('/agenda/fin-de-ano', '2026-12-26')!;
    const { container } = render(
      <RouterProvider initialPath="/agenda/fin-de-ano">
        <Resumen landing={landing} events={evs} today="2026-12-26" parte="accesos" />
        <Resumen landing={landing} events={evs} today="2026-12-26" parte="preguntas" />
      </RouterProvider>,
    );
    const links = [...container.querySelectorAll('.fecha-accesos a')];
    expect(links.map((a) => a.textContent)).toEqual(['Qué abre y qué cierra', 'Fuegos artificiales', 'Cómo volver']);
    for (const a of links) expect(container.querySelector(a.getAttribute('href')!)).toBeTruthy();
  });

  it('una fecha sin respuestas verificadas no muestra accesos', () => {
    const landing = landingFromPath('/agenda/ano-nuevo', '2026-12-26')!;
    const { container } = render(<ResumenLanding landing={landing} events={evs} today="2026-12-26" parte="accesos" />);
    expect(container.querySelector('.fecha-accesos')).toBeNull();
  });
});
