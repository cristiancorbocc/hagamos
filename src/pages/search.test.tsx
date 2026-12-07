import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import { ALL_MISSIONS } from '../content/catalog';
import { matchRoute } from '../router';
import { memoryStore } from '../test/fixtures';
import { parseIntent, searchSite } from './SearchPage';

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
    const { rest, on } = parseIntent('Teatro gratis');
    expect(rest).toBe('teatro');
    expect([...on]).toEqual(['gratis']);
    const groups = searchSite('teatro gratis', [], '2026-12-07');
    const agenda = groups.find((g) => g.title === 'Agenda');
    for (const i of agenda?.items ?? []) expect(i.meta).toBeTruthy();
    expect(groups.some((g) => g.title === 'Guías')).toBe(false);
  });
  it('“museos con chicos” y “bares a la noche” sacan las palabras de filtro', () => {
    expect(parseIntent('museos con chicos').rest).toBe('museos');
    expect([...parseIntent('bares a la noche').on]).toEqual(['noche']);
    expect(parseIntent('bares a la noche').rest).toBe('bares');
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
