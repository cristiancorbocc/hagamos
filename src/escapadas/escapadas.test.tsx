// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { matchRoute, RouterProvider } from '../router';
import { existsSync, statSync } from 'node:fs';
import { EscapadasPage, comoLlegarUrl, escapadaWhatsapp, fotoEscapada, pasaFiltro, vecinas } from '../pages/EscapadasPage';
import { ESCAPADA_PHOTOS } from './photos';
import { fotoIlustrativa } from './foto';
import { escapadaPins, MapSheet } from '../pages/MapPage';
import { PLACES } from '../places/places';
import { seoPages } from '../seo/meta';
import { ESCAPADAS, escapadaFaq, tiempoLabel } from './escapadas';

describe('escapadas', () => {
  it('cada escapada está a menos de 4 horas, tiene fuente, fecha y datos completos', () => {
    expect(new Set(ESCAPADAS.map((e) => e.slug)).size).toBe(ESCAPADAS.length);
    expect(ESCAPADAS.length).toBeGreaterThanOrEqual(12);
    for (const e of ESCAPADAS) {
      expect(e.slug, e.slug).toMatch(/^[a-z0-9-]+$/);
      expect(e.minutos, e.slug).toBeLessThanOrEqual(240);
      expect(e.km, e.slug).toBeGreaterThan(0);
      expect(e.duracion.length, e.slug).toBeGreaterThan(0);
      expect(e.actividades.length, e.slug).toBeGreaterThanOrEqual(3);
      expect(e.fuentes.length, e.slug).toBeGreaterThan(0);
      for (const f of e.fuentes) expect(f, e.slug).toMatch(/^https:\/\//);
      expect(e.verified, e.slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      // Provincia de Buenos Aires y alrededores (Rosario y la costa entrerriana, 06/12/2026): nada de coordenadas inventadas.
      expect(e.coords[0], e.slug).toBeGreaterThan(-39);
      expect(e.coords[0], e.slug).toBeLessThan(-32);
      expect(e.coords[1], e.slug).toBeGreaterThan(-63);
      expect(e.coords[1], e.slug).toBeLessThan(-57);
      for (const id of e.lugares ?? []) expect(PLACES.some((p) => p.id === id), `${e.slug}: ${id}`).toBe(true);
    }
  });

  it('responde primero, sin horarios, precios ni "app"', () => {
    for (const e of ESCAPADAS) {
      const words = e.lead.split(/\s+/).length;
      expect(words, e.slug).toBeGreaterThanOrEqual(25);
      expect(words, e.slug).toBeLessThanOrEqual(60);
      const all = [e.lead, e.comer, e.llegar, ...e.tips, ...e.actividades.flatMap((a) => [a.titulo, a.texto])].join(' ');
      expect(all, e.slug).not.toMatch(/\$\s?\d|\d{1,2}(:\d{2})\s*(hs|h)?\b|\d{1,2}\s*hs\b|pesos|\bapp\b/i);
    }
  });

  it('dice el tiempo en auto redondeado', () => {
    expect(tiempoLabel(26)).toBe('25 minutos');
    expect(tiempoLabel(60)).toBe('1 hora');
    expect(tiempoLabel(94)).toBe('1 h 35 min');
    expect(tiempoLabel(118)).toBe('2 horas');
  });

  it('filtra por duración y por agua', () => {
    const chascomus = ESCAPADAS.find((e) => e.slug === 'chascomus')!;
    const campanopolis = ESCAPADAS.find((e) => e.slug === 'campanopolis')!;
    expect(pasaFiltro(chascomus, 'agua')).toBe(true);
    expect(pasaFiltro(campanopolis, 'agua')).toBe(false);
    expect(pasaFiltro(campanopolis, 'dia')).toBe(true);
    expect(pasaFiltro(campanopolis, 'finde-largo')).toBe(false);
  });

  it('tiene páginas con WhatsApp, cómo llegar, preguntas y SEO', () => {
    expect(matchRoute('/escapadas')).toEqual({ name: 'escapadas' });
    expect(matchRoute('/escapadas/lobos')).toEqual({ name: 'escapadas', slug: 'lobos' });
    const e = ESCAPADAS.find((x) => x.slug === 'lobos')!;
    expect(escapadaWhatsapp(e)).toContain('utm_source=whatsapp');
    expect(new URL(comoLlegarUrl(e)).searchParams.get('travelmode')).toBe('driving');
    expect(escapadaFaq(e)[0]!.a).toContain(`${e.km} km`);
    render(
      <RouterProvider>
        <EscapadasPage slug="lobos" />
      </RouterProvider>,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Escapada a Lobos y su laguna');
    expect(screen.getByRole('link', { name: /Mandarla por WhatsApp/ })).toHaveAttribute('href', expect.stringContaining('wa.me'));
    expect(screen.getByRole('link', { name: 'Paracaidismo en Lobos' })).toHaveAttribute('href', '/lugares/paracaidismo-lobos');
    const metas = seoPages([]);
    for (const x of ESCAPADAS) expect(metas.some((m) => m.path === `/escapadas/${x.slug}` && m.listed), x.slug).toBe(true);
    expect(metas.find((m) => m.path === '/escapadas')?.title).toContain('Escapadas cerca de Buenos Aires');
  });

  it('cada foto propia existe, pesa poco y tiene crédito; casi todas tienen foto', () => {
    for (const [slug, ph] of Object.entries(ESCAPADA_PHOTOS)) {
      expect(ESCAPADAS.some((e) => e.slug === slug), slug).toBe(true);
      const f = `public/escapadas/${slug}.webp`;
      expect(existsSync(f), f).toBe(true);
      expect(statSync(f).size, f).toBeLessThan(80_000);
      expect(ph.author.length, slug).toBeGreaterThan(0);
      expect(ph.page, slug).toMatch(/^https:\/\/commons\.wikimedia\.org\//);
    }
    const conFoto = ESCAPADAS.filter((e) => fotoEscapada(e)).length;
    expect(conFoto / ESCAPADAS.length).toBeGreaterThanOrEqual(0.8);
  });

  it('sugiere escapadas vecinas sin repetir la actual', () => {
    const e = ESCAPADAS.find((x) => x.slug === 'carlos-keen')!;
    const v = vecinas(e);
    expect(v).toHaveLength(3);
    expect(v.some((x) => x.slug === e.slug)).toBe(false);
    expect(v.map((x) => x.slug)).toContain('lujan');
  });

  it('en el mapa cada escapada tiene su punto con pop up propio', () => {
    const pins = escapadaPins();
    expect(pins).toHaveLength(ESCAPADAS.length);
    const lobos = pins.find((p) => p.escapada.slug === 'lobos')!;
    const { container } = render(
      <RouterProvider>
        <MapSheet pin={lobos} today="2026-12-05" onClose={() => undefined} />
      </RouterProvider>,
    );
    expect(container.textContent).toContain('Escapada ·');
    expect(container.querySelector('a[href="/escapadas/lobos"]')).not.toBeNull();
  });

  it('la foto que no es del lugar se avisa como ilustrativa', () => {
    const c = ESCAPADAS.find((e) => e.slug === 'campanopolis')!;
    expect(fotoIlustrativa(c)).toBe(true);
    render(
      <RouterProvider>
        <EscapadasPage slug="campanopolis" />
      </RouterProvider>,
    );
    expect(screen.getByRole('img', { name: /Foto ilustrativa/ })).toBeInTheDocument();
    expect(screen.getByText(/No encontramos una foto libre de Campanópolis/)).toBeInTheDocument();
  });
});
