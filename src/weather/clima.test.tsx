// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { PLACES } from '../places/places';
import { POSTS } from '../blog/posts';
import { CLIMA_KEY, CLIMA_KINDS, CLIMA_PICKS, CLIMA_URL, classify, climaLine, loadClima, parseClima, seasonGuess, type Clima } from './clima';

const sample = { current: { temperature_2m: 27.4, weather_code: 0 }, daily: { temperature_2m_max: [31.2], temperature_2m_min: [19], precipitation_probability_max: [10] } };
const day = (over: Partial<Clima>): Clima => ({ temp: 22, max: 24, min: 15, code: 1, rainProb: 0, ...over });

describe('clima: planes según el clima de hoy', () => {
  it('pide el pronóstico del centro de Buenos Aires, nunca la ubicación de la persona', () => {
    expect(CLIMA_URL).toMatch(/^https:\/\/api\.open-meteo\.com\//);
    expect(CLIMA_URL).toContain('latitude=-34.61&longitude=-58.38');
  });

  it('clasifica el día: la lluvia manda, después la máxima', () => {
    expect(classify(day({ code: 63 }))).toBe('lluvia');
    expect(classify(day({ code: 95, max: 33 }))).toBe('lluvia');
    expect(classify(day({ rainProb: 70 }))).toBe('lluvia');
    expect(classify(day({ max: 31 }))).toBe('calor');
    expect(classify(day({ max: 12 }))).toBe('frio');
    expect(classify(day({ max: 24 }))).toBe('lindo');
  });

  it('sin pronóstico, adivina por el mes', () => {
    expect(seasonGuess(12)).toBe('calor');
    expect(seasonGuess(1)).toBe('calor');
    expect(seasonGuess(7)).toBe('frio');
    expect(seasonGuess(10)).toBe('lindo');
  });

  it('lee la respuesta y arma una línea clara, sin datos a medias', () => {
    const c = parseClima(sample)!;
    expect(c).toEqual({ temp: 27.4, code: 0, max: 31.2, min: 19, rainProb: 10 });
    expect(climaLine(c)).toBe('Ahora en Buenos Aires: 27°, despejado. Máxima de 31°.');
    expect(climaLine({ ...c, code: 61, rainProb: 80 })).toContain('80 % de probabilidad de lluvia');
    expect(climaLine({ ...c, code: 0, rainProb: 71 })).toContain('despejado. Máxima de 31°; puede llover más tarde (71 %)');
    expect(parseClima({ current: {} })).toBeNull();
    expect(parseClima(null)).toBeNull();
  });

  it('guarda 30 minutos y no repite el pedido; si falla, devuelve null', async () => {
    const mem = new Map<string, string>();
    const store = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
    const ok = vi.fn(async () => new Response(JSON.stringify(sample)));
    expect(await loadClima(ok as unknown as typeof fetch, store, 1000)).not.toBeNull();
    expect(mem.has(CLIMA_KEY)).toBe(true);
    await loadClima(ok as unknown as typeof fetch, store, 1000 + 10 * 60 * 1000);
    expect(ok).toHaveBeenCalledTimes(1);
    await loadClima(ok as unknown as typeof fetch, store, 1000 + 31 * 60 * 1000);
    expect(ok).toHaveBeenCalledTimes(2);
    const fail = vi.fn(async () => {
      throw new Error('sin red');
    });
    expect(await loadClima(fail as unknown as typeof fetch, null)).toBeNull();
    const bad = vi.fn(async () => new Response('x', { status: 500 }));
    expect(await loadClima(bad as unknown as typeof fetch, null)).toBeNull();
  });

  it('cada tipo de día recomienda lugares reales del sitio y una guía publicada', () => {
    const published = new Set(POSTS.filter((p) => p.status === 'published').map((p) => `/blog/${p.slug}`));
    for (const k of CLIMA_KINDS) {
      const pick = CLIMA_PICKS[k];
      expect(pick.places).toHaveLength(3);
      for (const c of pick.places) {
        const real = PLACES.find((p) => p.id === c.id);
        expect(real, `${k}: ${c.id}`).toBeTruthy();
        expect([c.name, c.barrio, c.kind], c.id).toEqual([real!.name, real!.barrio, real!.kind]);
        expect(real!.photo, `${c.id} necesita foto`).not.toBe(false);
      }
      if (!pick.guide.to.startsWith('/blog/tema/')) expect(published.has(pick.guide.to), `${k}: ${pick.guide.to}`).toBe(true);
    }
  });

  it('en la portada se ajusta al pronóstico y respeta la elección a mano', async () => {
    localStorage.removeItem(CLIMA_KEY);
    const rainy = { ...sample, current: { temperature_2m: 18, weather_code: 63 } };
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(rainy))));
    const { HomeWeather } = await import('../pages/HomeWeather');
    const { RouterProvider } = await import('../router');
    await act(async () => {
      render(
        <RouterProvider>
          <HomeWeather />
        </RouterProvider>,
      );
    });
    expect(await screen.findByText(/Ahora en Buenos Aires: 18°, con lluvia/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Lluvia' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Planes bajo techo.')).toBeInTheDocument();
    await act(async () => screen.getByRole('button', { name: 'Calor' }).click());
    expect(screen.getByRole('button', { name: 'Calor' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('link', { name: /Jardín Botánico/ })).toBeInTheDocument();
    vi.unstubAllGlobals();
  });
});
