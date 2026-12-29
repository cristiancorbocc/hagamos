// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Opinar } from './Opinar';
import { anotarOpinion, promedioDe, rutaOpinada, yaOpino } from './opinion';
// @ts-expect-error módulo .mjs sin tipos
import { opinionesPorFicha } from '../../scripts/lib/opiniones.mjs';

describe('puntaje (dueño, 27/12/2026: puntuación y comentario opcional)', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('el promedio se muestra recién con 5 opiniones', () => {
    expect(promedioDe('place', 'x', { '/lugares/x': [0, 0, 0, 0, 4] })).toBeNull();
    expect(promedioDe('place', 'x', { '/lugares/x': [1, 0, 0, 0, 4] })).toEqual({ promedio: '4,2', total: 5 });
    expect(promedioDe('event', 'x', { '/lugares/x': [1, 0, 0, 0, 4] })).toBeNull();
    expect(rutaOpinada('juego', 'famoso-por-barrio')).toBe('/juegos/famoso-por-barrio');
  });

  it('se puntúa con un toque; el comentario es opcional y se manda aparte', async () => {
    const pedidos: FormData[] = [];
    vi.stubGlobal('fetch', vi.fn(async (_u: string, o: RequestInit) => (pedidos.push(o.body as FormData), new Response('{}'))));
    render(<Opinar tipo="place" id="caminito" nombre="Caminito" />);
    await userEvent.click(screen.getByRole('button', { name: /4 ?Muy bueno/ }));
    expect(screen.getByText(/Le pusiste 4 de 5/)).toBeTruthy();
    expect(yaOpino('place', 'caminito')).toBe(true);
    const mandar = screen.getByRole('button', { name: 'Mandar comentario' });
    expect((mandar as HTMLButtonElement).disabled).toBe(true);
    await userEvent.type(screen.getByRole('textbox'), 'Me encantó');
    await userEvent.click(mandar);
    expect(await screen.findByText(/Recibimos tu comentario/)).toBeTruthy();
    expect(pedidos.at(-1)!.get('comentario')).toBe('Me encantó');
    expect(pedidos.at(-1)!.get('ruta')).toBe('/lugares/caminito');
  });

  it('si el comentario no sale, lo dice y no lo pierde', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('{}', { status: 502 })));
    render(<Opinar tipo="place" id="caminito" nombre="Caminito" />);
    await userEvent.click(screen.getByRole('button', { name: /5 ?Un golazo/ }));
    await userEvent.type(screen.getByRole('textbox'), 'Genial');
    await userEvent.click(screen.getByRole('button', { name: 'Mandar comentario' }));
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect((screen.getByRole('textbox') as HTMLTextAreaElement).value).toBe('Genial');
  });

  it('quien ya puntuó no lo ve de nuevo', async () => {
    anotarOpinion('place', 'caminito');
    render(<Opinar tipo="place" id="caminito" nombre="Caminito" />);
    expect(await screen.findByText(/Ya lo puntuaste/)).toBeTruthy();
  });

  it('el robot suma por ficha y descarta lo que no reconoce', () => {
    expect(opinionesPorFicha([['/lugares/a', 'opinion_5', 2], ['/lugares/a/', 'opinion_5', 1], ['/agenda/b', 'opinion_1', '1'], ['/blog/x', 'opinion_3', 9], ['/lugares/a', 'opinion_9', 9]])).toEqual({
      '/agenda/b': [1, 0, 0, 0, 0],
      '/lugares/a': [0, 0, 0, 0, 3],
    });
  });
});
