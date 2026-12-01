import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CONSENT_KEY, loadAnalytics, readConsent, resetAnalyticsForTests, saveConsent, trackPageview } from './analytics';

const store = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};

beforeEach(() => {
  resetAnalyticsForTests();
  document.head.querySelectorAll('script[src*="googletagmanager"]').forEach((s) => s.remove());
  localStorage.clear();
});
afterEach(() => vi.resetModules());

describe('medición con permiso', () => {
  it('guarda y lee la elección; ignora valores raros', () => {
    const s = store();
    expect(readConsent(s)).toBeNull();
    saveConsent(s, 'granted');
    expect(readConsent(s)).toBe('granted');
    s.setItem(CONSENT_KEY, 'quizas');
    expect(readConsent(s)).toBeNull();
    expect(readConsent(null)).toBeNull();
  });

  it('carga gtag una sola vez, sin señales de publicidad, y manda la ruta sin la búsqueda', () => {
    const w = { dataLayer: [] as unknown[] } as unknown as Window & { dataLayer: unknown[]; gtag?: (...a: unknown[]) => void };
    expect(loadAnalytics('G-TEST123', w)).toBe(true);
    expect(loadAnalytics('G-TEST123', w)).toBe(false);
    const script = document.head.querySelector<HTMLScriptElement>('script[src*="googletagmanager"]');
    expect(script?.src).toBe('https://www.googletagmanager.com/gtag/js?id=G-TEST123');
    const config = w.dataLayer.map((a) => Array.from(a as ArrayLike<unknown>)).find((a) => a[0] === 'config');
    expect(config?.[2]).toMatchObject({ send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
    trackPageview('/agenda', 'Agenda', w);
    const pv = w.dataLayer.map((a) => Array.from(a as ArrayLike<unknown>)).find((a) => a[1] === 'page_view');
    expect(pv?.[2]).toMatchObject({ page_path: '/agenda', page_title: 'Agenda' });
  });

  it('sin ID configurado no hay aviso ni carga', async () => {
    vi.doMock('../config/site', async (orig) => ({ ...(await orig<object>()), GA_MEASUREMENT_ID: '' }));
    const { ConsentBar } = await import('../components/ConsentBar');
    const { RouterProvider } = await import('../router');
    render(
      <RouterProvider initialPath="/">
        <ConsentBar />
      </RouterProvider>,
    );
    expect(screen.queryByRole('region', { name: 'Medición de visitas' })).not.toBeInTheDocument();
    expect(document.head.querySelector('script[src*="googletagmanager"]')).toBeNull();
  });

  it('con ID: pregunta una vez; “No, gracias” no carga nada y “Dale” carga GA', async () => {
    vi.doMock('../config/site', async (orig) => ({ ...(await orig<object>()), GA_MEASUREMENT_ID: 'G-TEST123' }));
    const { ConsentBar } = await import('../components/ConsentBar');
    const { RouterProvider } = await import('../router');
    const { unmount } = render(
      <RouterProvider initialPath="/">
        <ConsentBar />
      </RouterProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'No, gracias' }));
    expect(screen.queryByRole('region', { name: 'Medición de visitas' })).not.toBeInTheDocument();
    expect(document.head.querySelector('script[src*="googletagmanager"]')).toBeNull();
    expect(localStorage.getItem(CONSENT_KEY)).toBe('denied');
    unmount();
    localStorage.clear();
    render(
      <RouterProvider initialPath="/">
        <ConsentBar />
      </RouterProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Dale' }));
    expect(localStorage.getItem(CONSENT_KEY)).toBe('granted');
    expect(document.head.querySelector('script[src*="googletagmanager"]')).not.toBeNull();
  });
});

describe('ID de Google Analytics del sitio', () => {
  it('tiene el formato de un ID de medición de GA4', async () => {
    const { GA_MEASUREMENT_ID } = await import('../config/site');
    expect(GA_MEASUREMENT_ID).toMatch(/^G-[A-Z0-9]{6,12}$/);
  });
});

describe('eventos', () => {
  const calls = (w: { dataLayer: unknown[] }) => w.dataLayer.map((a) => Array.from(a as ArrayLike<unknown>));

  it('sin permiso (GA sin cargar) no manda nada', async () => {
    const { trackEvent } = await import('./analytics');
    const w = { dataLayer: [] as unknown[], gtag: vi.fn() };
    trackEvent('save_plan', { item_id: 'x' }, w);
    expect(w.gtag).not.toHaveBeenCalled();
  });

  it('con GA cargado manda el evento sin valores vacíos y con textos acotados', async () => {
    const { loadAnalytics, trackEvent } = await import('./analytics');
    const w = { dataLayer: [] as unknown[] } as unknown as Window & { dataLayer: unknown[]; gtag?: (...a: unknown[]) => void };
    loadAnalytics('G-TEST123', w);
    trackEvent('ticket_click', { content_type: 'event', item_id: 'a'.repeat(300), label: undefined }, w);
    const ev = calls(w).find((a) => a[0] === 'event' && a[1] === 'ticket_click');
    expect(ev?.[2]).toEqual({ content_type: 'event', item_id: 'a'.repeat(100) });
  });

  it('lee el evento de los atributos data-ev del link tocado (o de un ancestro)', async () => {
    const { eventFromElement } = await import('./analytics');
    document.body.innerHTML = '<a data-ev="directions_click" data-ev-type="place" data-ev-id="planetario"><span id="in">Cómo llegar</span></a><p id="out">x</p>';
    expect(eventFromElement(document.getElementById('in'))).toEqual({
      name: 'directions_click',
      params: { content_type: 'place', item_id: 'planetario', label: undefined },
    });
    expect(eventFromElement(document.getElementById('out'))).toBeNull();
  });
});
