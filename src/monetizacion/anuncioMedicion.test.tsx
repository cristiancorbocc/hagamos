// @vitest-environment jsdom
import { render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { trackEvent } from '../analytics/analytics';
import { SEGUNDOS_A_LA_VISTA } from '../components/ConsentBar';
import { PatrocinioJuegosCard } from './Afiliado';
import { PATROCINIO_JUEGOS } from './config';

vi.mock('../analytics/analytics', async (original) => ({ ...(await original<typeof import('../analytics/analytics')>()), trackEvent: vi.fn() }));

describe('la vista de la tarjeta espera a que cargue Analytics (29/12/2026)', () => {
  const w = window as Window & { gtag?: unknown };
  beforeEach(() => {
    vi.useFakeTimers();
    vi.mocked(trackEvent).mockClear();
    delete w.gtag;
  });
  afterEach(() => {
    vi.useRealTimers();
    delete w.gtag;
  });

  it('a quien lee sin tocar nada, Analytics le carga a los 8 segundos: el evento no se manda antes, cuando se perdería', () => {
    render(<PatrocinioJuegosCard p={PATROCINIO_JUEGOS} />);
    vi.advanceTimersByTime(SEGUNDOS_A_LA_VISTA * 1000);
    expect(trackEvent).not.toHaveBeenCalled();
    w.gtag = () => undefined;
    vi.advanceTimersByTime(1000);
    expect(trackEvent).toHaveBeenCalledWith('anuncio_impresion', expect.objectContaining({ item_id: PATROCINIO_JUEGOS?.marca, label: 'juegos' }));
  });
});
