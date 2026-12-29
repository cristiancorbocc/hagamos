// @vitest-environment jsdom
import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadAnalytics, resetAnalyticsForTests } from '../analytics/analytics';
import { SEGUNDOS_A_LA_VISTA } from '../components/ConsentBar';
import { PatrocinioJuegosCard } from './Afiliado';
import { PATROCINIO_JUEGOS } from './config';

type MedidoWindow = Window & { gtag?: unknown; dataLayer?: unknown[] };

describe('la vista de la tarjeta espera a que cargue Analytics (29/12/2026)', () => {
  const w = window as MedidoWindow;
  const eventos = () => (w.dataLayer ?? []).map((a) => Array.from(a as ArrayLike<unknown>)).filter((a) => a[0] === 'event');
  afterEach(() => {
    vi.useRealTimers();
    resetAnalyticsForTests();
    delete w.gtag;
    delete w.dataLayer;
  });

  it('a quien lee sin tocar nada se le carga a los 8 segundos, y su evento llega igual', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    render(<PatrocinioJuegosCard p={PATROCINIO_JUEGOS} />);
    vi.advanceTimersByTime(SEGUNDOS_A_LA_VISTA * 1000);
    loadAnalytics('G-TEST', window);
    expect(eventos()).toEqual([]);
    vi.advanceTimersByTime(1000);
    expect(eventos()).toEqual([['event', 'anuncio_impresion', expect.objectContaining({ item_id: PATROCINIO_JUEGOS?.marca, label: 'juegos' })]]);
  });
});
