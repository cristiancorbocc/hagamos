// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RouterProvider, matchRoute } from '../router';
import { SocialPage } from '../pages/SocialPage';
import { seoPages } from '../seo/meta';
import type { AgendaEvent } from '../events/importer';
import { buildSlides, wrapLines } from './slides';
import { pickWeekend, weekendCaption, weekendRange } from './weekendPicks';

const ev = (id: string, category: AgendaEvent['category'], start: string, extra: Partial<AgendaEvent> = {}): AgendaEvent => ({
  id,
  title: id,
  description: '',
  category,
  venue: 'Sala',
  address: '',
  barrio: '',
  lat: null,
  lng: null,
  free: null,
  start,
  end: start,
  schedule: '',
  sourceUrl: 'https://x',
  sourceName: 'X',
  sourceLicense: 'CC BY 2.5 AR',
  fetchedAt: '2026-11-12',
  ...extra,
});

describe('carrusel del finde', () => {
  it('el finde es de viernes a domingo y, si ya empezó, desde hoy', () => {
    expect(weekendRange('2026-11-12')).toEqual(['2026-11-13', '2026-11-15']); // jueves
    expect(weekendRange('2026-11-13')).toEqual(['2026-11-13', '2026-11-15']); // viernes
    expect(weekendRange('2026-11-14')).toEqual(['2026-11-14', '2026-11-15']); // sábado
    expect(weekendRange('2026-11-15')).toEqual(['2026-11-15', '2026-11-15']); // domingo
    expect(weekendRange('2026-11-16')).toEqual(['2026-11-20', '2026-11-22']); // lunes
  });

  it('elige variado: una por categoría por vuelta, puntuales y gratis primero', () => {
    const events = [
      ev('t1', 'Teatro', '2026-11-14', { recurring: true, start: '2026-11-01', end: '2026-12-30' }),
      ev('t2', 'Teatro', '2026-11-14'),
      ev('t3', 'Teatro', '2026-11-15', { free: true }),
      ev('m1', 'Música', '2026-11-13'),
      ev('c1', 'Cine', '2026-11-14'),
      ev('fuera', 'Cine', '2026-11-20'),
    ];
    const picks = pickWeekend(events, '2026-11-12', 4).map((e) => e.id);
    expect(picks).toEqual(['t3', 'c1', 'm1', 't2']);
    expect(picks).not.toContain('fuera');
  });

  it('el texto trae cada actividad, el link y hashtags', () => {
    const caption = weekendCaption([ev('Obra linda', 'Teatro', '2026-11-14', { free: true })], '2026-11-12');
    expect(caption).toContain('Che, ¿qué hacemos este finde?');
    expect(caption).toContain('👉 Obra linda (teatro) · Sala · gratis');
    expect(caption).toContain('www.chehagamos.com/agenda');
    expect(caption).toMatch(/#BuenosAires/);
  });

  it('portada + una placa por actividad + cierre', () => {
    const slides = buildSlides([ev('a', 'Teatro', '2026-11-14'), ev('b', 'Cine', '2026-11-14')], 'x', '2026-11-12');
    expect(slides.map((s) => s.kind)).toEqual(['cover', 'event', 'event', 'closing']);
  });

  it('corta títulos largos en líneas y agrega “…” si no entran', () => {
    const measure = (s: string) => s.length;
    expect(wrapLines(measure, 'uno dos tres cuatro', 8, 3)).toEqual(['uno dos', 'tres', 'cuatro']);
    expect(wrapLines(measure, 'uno dos tres cuatro cinco seis', 8, 2)).toEqual(['uno dos', 'tres…']);
  });

  it('/redes existe, no se indexa y muestra el texto listo para copiar', () => {
    expect(matchRoute('/redes')).toEqual({ name: 'social' });
    const page = seoPages([], []).find((p) => p.path === '/redes')!;
    expect(page.noindex).toBe(true);
    expect(page.listed).toBe(false);
    render(
      <RouterProvider initialPath="/redes">
        <SocialPage events={[ev('Obra linda', 'Teatro', '2026-11-14')]} now={new Date('2026-11-12T15:00:00Z')} />
      </RouterProvider>,
    );
    const box = screen.getByRole('textbox', { name: 'Texto para la publicación' }) as HTMLTextAreaElement;
    expect(box.value).toContain('Obra linda');
    expect(screen.getByRole('heading', { name: 'Placas (3)' })).toBeInTheDocument();
  });
});
