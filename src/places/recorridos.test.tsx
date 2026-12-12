// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { matchRoute, RouterProvider } from '../router';
import { RecorridosPage, walkingUrl, whatsappText } from '../pages/RecorridosPage';
import { PLACE_COORDS } from './coords';
import { PLACES } from './places';
import { RECORRIDOS } from './recorridos';

const km = (a: readonly [number, number], b: readonly [number, number]) => {
  const R = 6371;
  const dLat = ((b[0] - a[0]) * Math.PI) / 180;
  const dLng = ((b[1] - a[1]) * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos((a[0] * Math.PI) / 180) * Math.cos((b[0] * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

describe('recorridos a pie', () => {
  it('cada parada es un lugar real, con coordenadas, y se llega caminando a la siguiente', () => {
    expect(new Set(RECORRIDOS.map((r) => r.slug)).size).toBe(RECORRIDOS.length);
    for (const r of RECORRIDOS) {
      expect(r.stops.length, r.slug).toBeGreaterThanOrEqual(2);
      for (const s of r.stops) {
        expect(PLACES.some((p) => p.id === s.place), `${r.slug}: ${s.place}`).toBe(true);
        expect(PLACE_COORDS[s.place], `${r.slug}: ${s.place} sin coordenadas`).toBeTruthy();
      }
      for (let i = 1; i < r.stops.length; i++) {
        const d = km(PLACE_COORDS[r.stops[i - 1]!.place]!, PLACE_COORDS[r.stops[i]!.place]!);
        expect(d, `${r.slug}: tramo ${i}`).toBeLessThan(3);
      }
    }
  });

  it('responde primero, sin horarios ni precios, y sin decir “app”', () => {
    for (const r of RECORRIDOS) {
      const words = r.lead.split(/\s+/).length;
      expect(words, r.slug).toBeGreaterThanOrEqual(25);
      expect(words, r.slug).toBeLessThanOrEqual(60);
      const all = [r.lead, ...r.stops.map((s) => s.tip), ...r.tips].join(' ');
      expect(all, r.slug).not.toMatch(/\$\s?\d|\d{1,2}(:\d{2})?\s*(hs|horas)\b|pesos|\bapp\b/i);
    }
  });

  it('se manda por WhatsApp con las paradas y abre el camino a pie en Maps', () => {
    const r = RECORRIDOS[0]!;
    expect(whatsappText(r)).toContain('1. Feria de San Telmo');
    expect(whatsappText(r)).toContain('utm_source=whatsapp');
    const u = new URL(walkingUrl(r));
    expect(u.searchParams.get('travelmode')).toBe('walking');
    expect(u.searchParams.get('waypoints')?.split('|')).toHaveLength(r.stops.length - 2);
  });

  it('tiene su página y una lista', () => {
    expect(matchRoute('/recorridos')).toEqual({ name: 'recorridos' });
    expect(matchRoute('/recorridos/recoleta')).toEqual({ name: 'recorridos', slug: 'recoleta' });
    render(
      <RouterProvider>
        <RecorridosPage slug="recoleta" />
      </RouterProvider>,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Un día en Recoleta');
    expect(screen.getByRole('link', { name: /Mandarlo por WhatsApp/ })).toHaveAttribute('href', expect.stringContaining('wa.me'));
    expect(screen.getByRole('img', { name: /Mapa del recorrido/ })).toBeInTheDocument();
  });
});
