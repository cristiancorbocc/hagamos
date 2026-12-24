// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import { ALL_MISSIONS } from '../content/catalog';
import { matchRoute } from '../router';
import { memoryStore } from '../test/fixtures';
import { interpretarBusqueda, searchSite } from './SearchPage';

describe('buscador general', () => {
  it('ruta propia', () => expect(matchRoute('/buscar')).toEqual({ name: 'search' }));

  it('encuentra lugares sin importar acentos ni mayúsculas, y guías', () => {
    const groups = searchSite('jardin japones', ALL_MISSIONS, '2026-12-02');
    expect(groups.find((g) => g.title === 'Lugares')?.items.map((i) => i.to)).toContain('/lugares/jardin-japones');
    const telmo = searchSite('san telmo', ALL_MISSIONS, '2026-12-02');
    expect(telmo.find((g) => g.title === 'Guías')?.items.some((i) => i.to === '/blog/que-hacer-en-san-telmo')).toBe(true);
  });

  it('sin resultados lo dice y sugiere qué probar; la lupa está en el encabezado', () => {
    window.history.replaceState({}, '', '/buscar?q=zzzzqqq');
    render(<App catalog={[...ALL_MISSIONS]} includesDrafts={false} localStore={memoryStore()} sessionStore={memoryStore()} />);
    expect(screen.getByRole('searchbox')).toHaveValue('zzzzqqq');
    expect(screen.getAllByRole('status').some((s) => /No encontramos nada/.test(s.textContent ?? ''))).toBe(true);
    expect(screen.getByRole('link', { name: 'Buscar en el sitio' })).toHaveAttribute('href', '/buscar');
  });
});

describe('búsqueda con filtros en palabras', () => {
  it('“teatro gratis” busca teatro y filtra lo gratis', () => {
    const i = interpretarBusqueda('Teatro gratis', '2026-12-07');
    expect(i.tipo?.clave).toBe('teatro');
    expect(i.gratis).toBe(true);
    const groups = searchSite('teatro gratis', [], '2026-12-07');
    const agenda = groups.find((g) => g.title === 'Agenda');
    for (const it of agenda?.items ?? []) expect(it.meta).toBeTruthy();
    expect(groups.some((g) => g.title === 'Guías')).toBe(false);
  });
  it('“museos con chicos” y “bares a la noche” sacan las palabras de filtro', () => {
    expect(interpretarBusqueda('museos con chicos', '2026-12-07')).toMatchObject({ chicos: true, tipo: { clave: 'museo' }, texto: [] });
    expect(interpretarBusqueda('bares a la noche', '2026-12-07')).toMatchObject({ momento: 'noche', tipo: { clave: 'bar' }, texto: [] });
  });
});

describe('preguntas como las haría una persona (dueño, 21/12/2026)', () => {
  const HOY = '2026-12-21';
  it('“qué hacer en San Telmo” trae lugares de San Telmo y la guía del barrio (antes: nada)', () => {
    const g = searchSite('¿Qué hacer en San Telmo?', ALL_MISSIONS, HOY);
    const lugares = g.find((x) => x.key === 'lugares')!.items;
    expect(lugares.length).toBeGreaterThan(3);
    expect(lugares.every((i) => i.barrio === 'San Telmo')).toBe(true);
    expect(g.find((x) => x.key === 'guias')?.items.some((i) => i.to === '/blog/que-hacer-en-san-telmo')).toBe(true);
  });
  it('“dónde comer en Palermo” trae solo lugares de comer en Palermo', () => {
    const lugares = searchSite('dónde comer en Palermo', ALL_MISSIONS, HOY).find((x) => x.key === 'lugares')!.items;
    expect(lugares.length).toBeGreaterThan(0);
    expect(lugares.every((i) => i.barrio === 'Palermo' && ['Restaurante', 'Parrilla', 'Bodegón', 'Pizzería'].includes(i.tipo))).toBe(true);
  });
  it('“museos si llueve” no trae parques ni paseos', () => {
    const lugares = searchSite('qué hago si llueve', ALL_MISSIONS, HOY).find((x) => x.key === 'lugares')!.items;
    expect(lugares.some((i) => ['Parque', 'Paseo', 'Mirador'].includes(i.tipo))).toBe(false);
  });
  it('una palabra de más no deja la pantalla vacía: se afloja de a una', () => {
    expect(searchSite('jardín japonés zzzz', ALL_MISSIONS, HOY).flatMap((g) => g.items).some((i) => i.to === '/lugares/jardin-japones')).toBe(true);
  });
  it('muestra “Entendimos” y tocar un chip lo saca de la búsqueda', async () => {
    const { fireEvent } = await import('@testing-library/react');
    window.history.replaceState({}, '', '/buscar?q=' + encodeURIComponent('dónde comer en Palermo'));
    render(<App catalog={[...ALL_MISSIONS]} includesDrafts={false} localStore={memoryStore()} sessionStore={memoryStore()} />);
    const grupo = screen.getByRole('group', { name: 'Lo que entendimos' });
    expect(within(grupo).getAllByRole('button').map((b) => b.textContent?.replace('×', '').trim())).toEqual(['Para comer', 'Palermo']);
    fireEvent.click(within(grupo).getByRole('button', { name: /^Palermo\./ }));
    expect(screen.getByRole('searchbox')).toHaveValue('dónde comer');
  });
});

describe('sugerencias al escribir', () => {
  it('completa barrios e intenciones, sin repetir lo ya escrito', async () => {
    const { sugerencias } = await import('./SearchPage');
    expect(sugerencias('pale')).toContain('Palermo');
    expect(sugerencias('grat')[0]).toBe('gratis hoy');
    expect(sugerencias('p')).toEqual([]);
    expect(sugerencias('Palermo')).not.toContain('Palermo');
  });
});

describe('resultados completos y filtros (dueño, 10/12/2026)', () => {
  const HOY = '2026-12-10';

  it('“restaurante”: el número de la sección es lo que se puede ver, con “Ver los N” para el resto', async () => {
    const { fireEvent } = await import('@testing-library/react');
    const lugares = searchSite('restaurante', ALL_MISSIONS, HOY).find((g) => g.key === 'lugares')!;
    expect(lugares.items.length).toBeGreaterThan(15);
    window.history.replaceState({}, '', '/buscar?q=restaurante');
    render(<App catalog={[...ALL_MISSIONS]} includesDrafts={false} localStore={memoryStore()} sessionStore={memoryStore()} />);
    const seccion = screen.getByRole('heading', { name: new RegExp(`^Lugares ${lugares.items.length}$`) }).closest('section')!;
    expect(seccion.querySelectorAll('li')).toHaveLength(12);
    fireEvent.click(screen.getByRole('button', { name: `Ver los ${lugares.items.length} lugares` }));
    expect(seccion.querySelectorAll('li')).toHaveLength(lugares.items.length);
    expect(new URLSearchParams(window.location.search).get('ver')).toBe('lugares');
  });

  it('filtra por barrio y por tipo, cuenta cada opción y lo deja en la dirección', async () => {
    const { fireEvent } = await import('@testing-library/react');
    const { filtrarResultados } = await import('./SearchPage');
    const groups = searchSite('restaurante', ALL_MISSIONS, HOY);
    const f = filtrarResultados(groups, '', '');
    const top = f.barrios[0]!;
    const conBarrio = filtrarResultados(groups, top.slug, '');
    expect(conBarrio.barrio?.nombre).toBe(top.nombre);
    const visibles = conBarrio.groups.flatMap((g) => g.items);
    expect(visibles).toHaveLength(top.n);
    expect(visibles.every((i) => i.barrio === top.nombre)).toBe(true);

    window.history.replaceState({}, '', '/buscar?q=restaurante');
    render(<App catalog={[...ALL_MISSIONS]} includesDrafts={false} localStore={memoryStore()} sessionStore={memoryStore()} />);
    const fila = screen.getByRole('group', { name: 'Barrio' });
    fireEvent.click(within(fila).getByRole('button', { name: `${top.nombre} ${top.n}` }));
    expect(new URLSearchParams(window.location.search).get('barrio')).toBe(top.slug);
    expect(within(fila).getByRole('button', { name: `${top.nombre} ${top.n}` })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getAllByRole('status').some((s) => (s.textContent ?? '').startsWith(`${top.n} de `))).toBe(true);
  });

  it('“volver” trae la búsqueda con el filtro; un valor que no existe se ignora y no se pinta', () => {
    window.history.replaceState({}, '', '/buscar?q=restaurante&barrio=palermo&tipo=%3Cscript%3E&ver=lugares,nada');
    render(<App catalog={[...ALL_MISSIONS]} includesDrafts={false} localStore={memoryStore()} sessionStore={memoryStore()} />);
    const fila = screen.getByRole('group', { name: 'Barrio' });
    expect(within(fila).getByRole('button', { name: /^Palermo \d+$/ })).toHaveAttribute('aria-pressed', 'true');
    expect(document.body.textContent).not.toContain('<script>');
    const p = new URLSearchParams(window.location.search);
    expect(p.get('tipo')).toBeNull();
    expect(p.get('ver')).toBe('lugares');
  });

  it('leerBusqueda acepta solo slugs y secciones de la lista cerrada', async () => {
    const { leerBusqueda, escribirBusqueda } = await import('./SearchPage');
    expect(leerBusqueda('?q=bar&barrio=villa-crespo&tipo=Bad Value&ver=agenda,x,agenda')).toEqual({ q: 'bar', barrio: 'villa-crespo', tipo: '', ver: ['agenda'] });
    expect(escribirBusqueda({ q: ' bar ', barrio: 'villa-crespo', tipo: 'bodegon', ver: ['lugares', 'agenda'] }, true, false)).toBe('?q=bar&barrio=villa-crespo&ver=lugares,agenda');
    expect(escribirBusqueda({ q: '', barrio: 'x', tipo: '', ver: [] }, true, true)).toBe('');
  });
});

describe('sin resultados con todo junto (dueño, 21/12/2026)', () => {
  it('ofrece sacar una parte y dice cuánto aparece', () => {
    // La agenda crece a diario: una combinación fija deja de dar cero (24/12/2026, "stand up en villa crespo"
    // empezó a tener resultados y el CI de main quedó rojo). Se usa la primera de la lista que hoy da cero.
    const candidatas = ['stand up en villa crespo', 'stand up en villa riachuelo', 'tango en villa soldati', 'jazz en villa riachuelo', 'opera en villa riachuelo'];
    let botones: HTMLElement[] = [];
    for (const consulta of candidatas) {
      window.history.replaceState({}, '', '/buscar?q=' + encodeURIComponent(consulta));
      const { unmount } = render(<App catalog={[...ALL_MISSIONS]} includesDrafts={false} localStore={memoryStore()} sessionStore={memoryStore()} />);
      if (screen.queryByText('No encontramos nada con todo eso junto. Probá sacando una parte:')) {
        botones = screen.getAllByRole('button', { name: /^Sin “/ });
        break;
      }
      unmount();
    }
    expect(botones.length).toBeGreaterThan(0);
    expect(botones[0]!.textContent).toMatch(/resultados?$/);
  });
});
