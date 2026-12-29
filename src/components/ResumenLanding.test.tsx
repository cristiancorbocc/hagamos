// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { landingFromPath } from '../events/landings';
import type { AgendaEvent } from '../events/importer';
import { RouterProvider } from '../router';
import { ResumenLanding as Resumen } from './ResumenLanding';
import { queAbre } from '../events/queAbre31';
import { ANUNCIOS, type Anuncio } from '../monetizacion/anuncios';

const ResumenLanding = (props: React.ComponentProps<typeof Resumen>) => (
  <RouterProvider initialPath="/agenda">
    <Resumen {...props} />
  </RouterProvider>
);

const plan = (id: string, title: string, category: string): AgendaEvent =>
  ({ id, title, category, free: null, start: '2026-12-31', end: '2026-12-31', venue: 'Sala', source: 'x', url: 'https://x.test' }) as unknown as AgendaEvent;

describe('Patrocinio en Este finde (29/12/2026)', () => {
  const landing = landingFromPath('/agenda/este-finde', '2026-12-29')!;
  const vendidos = ANUNCIOS as Anuncio[];
  afterEach(() => {
    vendidos.length = 0;
  });

  it('va marcado, y si el lugar se vende se corre solo', () => {
    const libre = render(<ResumenLanding landing={landing} events={[]} today="2026-12-29" parte="patrocinio" />);
    expect(libre.container.textContent).toContain('Patrocinado');
    libre.unmount();
    vendidos.push({
      id: 'prueba', anunciante: 'Marca de prueba', formato: 'tarjeta', espacios: ['listado-tarjeta'], desde: '2000-01-01', hasta: '2099-12-31',
      titulo: 'Un título corto', url: 'https://example.com/promo', imagen: { src: '/publicidad/prueba.webp', ancho: 1200, alto: 900, alt: 'Foto de prueba' },
    });
    const vendido = render(<ResumenLanding landing={landing} events={[]} today="2026-12-29" parte="patrocinio" />);
    expect(vendido.container.textContent).toBe('');
  });
});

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

  it('Año Nuevo: qué abre y planes del 1/1, con su respuesta con fuente (M-2712)', () => {
    const landing = landingFromPath('/agenda/ano-nuevo', '2026-12-27')!;
    const delUno = [{ ...plan('u', 'Plan U', 'teatro'), start: '2027-01-01', end: '2027-01-01' }];
    const { container } = render(
      <RouterProvider initialPath="/agenda/ano-nuevo">
        <Resumen landing={landing} events={delUno} today="2026-12-27" parte="accesos" />
        <Resumen landing={landing} events={delUno} today="2026-12-27" parte="preguntas" />
      </RouterProvider>,
    );
    const links = [...container.querySelectorAll('.fecha-accesos a')];
    expect(links.map((a) => [a.textContent, a.getAttribute('href')])).toEqual([
      ['Qué abre el 1 de enero', '#que-abre-title'],
      ['Planes del 1 de enero', '#planes-del-dia'],
    ]);
    const abre = container.querySelector('#que-abre-title')!.parentElement!;
    expect(abre.textContent).toContain('De 8 a 22 h');
    expect(abre.querySelectorAll('a[href^="https://"]').length).toBe(queAbre('2027-01-01').length);
  });

  it('una fecha sin datos verificados no muestra accesos', () => {
    const landing = landingFromPath('/agenda/dia-de-reyes', '2026-12-26')!;
    const reyes = [{ ...plan('r', 'Plan R', 'teatro'), start: landing.when, end: landing.when }];
    const { container } = render(<ResumenLanding landing={landing} events={reyes} today="2026-12-26" parte="accesos" />);
    expect(queAbre(landing.when)).toEqual([]);
    expect(container.querySelector('.fecha-accesos')).toBeNull();
  });
});
