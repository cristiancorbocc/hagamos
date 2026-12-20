// @vitest-environment jsdom
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Suspense, lazy, type ComponentType } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CONSENT_KEY, EQUIPO_KEY, esEquipo, esVisitaReal, loadAnalytics, readConsent, resetAnalyticsForTests, saveConsent, trackPageview, urlSinBusqueda } from './analytics';

const store = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};

beforeEach(() => {
  resetAnalyticsForTests();
  document.head.querySelectorAll('script[src*="googletagmanager"]').forEach((s) => s.remove());
  localStorage.clear();
});
afterEach(() => {
  vi.resetModules();
  vi.unstubAllGlobals();
});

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
    expect(config?.[2]).toMatchObject({ allow_google_signals: false, allow_ad_personalization_signals: false });
    expect(config?.[2]).not.toHaveProperty('send_page_view');
    const pvs = () => w.dataLayer.map((a) => Array.from(a as ArrayLike<unknown>)).filter((a) => a[1] === 'page_view');
    // La página de entrada la cuenta `config`: el primer aviso no manda otra (antes cada entrada contaba doble).
    trackPageview('/', 'Inicio', w);
    expect(pvs()).toHaveLength(0);
    trackPageview('/agenda', 'Agenda', w);
    expect(pvs()).toHaveLength(1);
    expect(pvs()[0]?.[2]).toMatchObject({ page_path: '/agenda', page_title: 'Agenda' });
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

  it('con ID: carga GA con el primer toque de la persona, sin aviso en pantalla', async () => {
    vi.doMock('../config/site', async (orig) => ({ ...(await orig<object>()), GA_MEASUREMENT_ID: 'G-TEST123' }));
    // jsdom corre en localhost: se simula la visita de una persona en www.chehagamos.com.
    vi.stubGlobal('location', { ...window.location, hostname: 'www.chehagamos.com', reload: () => {} });
    const { ConsentBar } = await import('../components/ConsentBar');
    const { RouterProvider } = await import('../router');
    const { container } = render(
      <RouterProvider initialPath="/">
        <ConsentBar />
      </RouterProvider>,
    );
    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByRole('button', { name: 'Dale' })).not.toBeInTheDocument();
    // Un robot que abre la página y no toca nada no se mide (lectores de links de Meta, Lighthouse).
    expect(document.head.querySelector('script[src*="googletagmanager"]')).toBeNull();
    fireEvent.pointerDown(window);
    expect(document.head.querySelector('script[src*="googletagmanager"]')).not.toBeNull();
  });

  it('con ID: quien la desactivó no carga GA; puede volver a activarla en Cómo funciona', async () => {
    vi.doMock('../config/site', async (orig) => ({ ...(await orig<object>()), GA_MEASUREMENT_ID: 'G-TEST123' }));
    // jsdom corre en localhost: se simula la visita de una persona en www.chehagamos.com.
    vi.stubGlobal('location', { ...window.location, hostname: 'www.chehagamos.com', reload: () => {} });
    localStorage.setItem(CONSENT_KEY, 'denied');
    const { ConsentBar } = await import('../components/ConsentBar');
    const { ConsentSetting } = await import('../components/ConsentSetting');
    const { RouterProvider } = await import('../router');
    render(
      <RouterProvider initialPath="/">
        <ConsentBar />
        <ConsentSetting />
      </RouterProvider>,
    );
    expect(document.head.querySelector('script[src*="googletagmanager"]')).toBeNull();
    expect(screen.getByText('desactivada')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Activar' }));
    expect(localStorage.getItem(CONSENT_KEY)).toBe('granted');
    expect(document.head.querySelector('script[src*="googletagmanager"]')).not.toBeNull();
  });

  it('nunca publicidad y en la UE sin cookies (modo de consentimiento)', () => {
    const w = { dataLayer: [] as unknown[] } as unknown as Window & { dataLayer: unknown[] };
    loadAnalytics('G-TEST123', w);
    const consents = w.dataLayer.map((a) => Array.from(a as ArrayLike<unknown>)).filter((a) => a[0] === 'consent');
    expect(consents).toHaveLength(2);
    const [eu, rest] = consents.map((c) => c[2] as Record<string, unknown>);
    expect(eu).toMatchObject({ analytics_storage: 'denied', ad_storage: 'denied' });
    expect(eu!.region).toEqual(expect.arrayContaining(['ES', 'DE', 'FR', 'GB', 'CH']));
    expect(rest).toMatchObject({ analytics_storage: 'granted', ad_storage: 'denied', ad_personalization: 'denied' });
    expect(rest!.region).toBeUndefined();
  });
});

describe('quien lee sin tocar nada también cuenta', () => {
  it('a los 8 segundos con la página a la vista se mide; antes, no (los robots se van en 3 a 5 s)', async () => {
    vi.useFakeTimers();
    try {
      vi.doMock('../config/site', async (orig) => ({ ...(await orig<object>()), GA_MEASUREMENT_ID: 'G-TEST123' }));
      vi.stubGlobal('location', { ...window.location, hostname: 'www.chehagamos.com', reload: () => {} });
      const { ConsentBar } = await import('../components/ConsentBar');
      const { RouterProvider } = await import('../router');
      render(
        <RouterProvider initialPath="/">
          <ConsentBar />
        </RouterProvider>,
      );
      vi.advanceTimersByTime(5000);
      expect(document.head.querySelector('script[src*="googletagmanager"]')).toBeNull();
      vi.advanceTimersByTime(3000);
      expect(document.head.querySelector('script[src*="googletagmanager"]')).not.toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('dispositivos del equipo (?equipo=1)', () => {
  const mem = () => {
    const m = new Map<string, string>();
    return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
  };

  it('?equipo=1 marca el navegador para siempre y ?equipo=0 lo desmarca', () => {
    const s = mem();
    expect(esEquipo({ search: '' }, s)).toBe(false);
    expect(esEquipo({ search: '?equipo=1' }, s)).toBe(true);
    expect(s.getItem(EQUIPO_KEY)).toBe('1');
    expect(esEquipo({ search: '?cuando=hoy' }, s)).toBe(true);
    expect(esEquipo({ search: '?equipo=0' }, s)).toBe(false);
    expect(esEquipo({ search: '' }, s)).toBe(false);
  });

  it('marcado: GA recibe traffic_type=internal y la URL no lleva el parámetro', () => {
    const w = { dataLayer: [] as unknown[], location: { href: 'https://www.chehagamos.com/?equipo=1&utm_source=x', pathname: '/' } } as unknown as Window & { dataLayer: unknown[] };
    loadAnalytics('G-TEST123', w, { equipo: true });
    const config = w.dataLayer.map((a) => Array.from(a as ArrayLike<unknown>)).find((a) => a[0] === 'config');
    expect(config?.[2]).toMatchObject({ traffic_type: 'internal', page_location: 'https://www.chehagamos.com/?utm_source=x' });
  });

  it('sin marca no manda traffic_type', () => {
    const w = { dataLayer: [] as unknown[] } as unknown as Window & { dataLayer: unknown[] };
    loadAnalytics('G-TEST123', w);
    const config = w.dataLayer.map((a) => Array.from(a as ArrayLike<unknown>)).find((a) => a[0] === 'config');
    expect(config?.[2]).not.toHaveProperty('traffic_type');
  });

  it('marcado: no carga ni GA ni el píxel de Meta (11/12/2026: traffic_type solo no alcanzaba)', async () => {
    vi.doMock('../config/site', async (orig) => ({ ...(await orig<object>()), GA_MEASUREMENT_ID: 'G-TEST123' }));
    vi.stubGlobal('location', { ...window.location, hostname: 'www.chehagamos.com', search: '?equipo=1', reload: () => {} });
    const meta = await import('./meta');
    meta.resetMetaForTests();
    document.head.querySelectorAll('script[src*="fbevents"]').forEach((s) => s.remove());
    const { ConsentBar } = await import('../components/ConsentBar');
    const { RouterProvider } = await import('../router');
    render(
      <RouterProvider initialPath="/">
        <ConsentBar />
      </RouterProvider>,
    );
    fireEvent.keyDown(window, { key: 'Tab' });
    expect(document.head.querySelector('script[src*="googletagmanager"]')).toBeNull();
    expect(document.head.querySelector('script[src*="fbevents"]')).toBeNull();
    expect(localStorage.getItem(EQUIPO_KEY)).toBe('1');
    localStorage.removeItem(EQUIPO_KEY);
  });
});

describe('página vista una sola vez aunque GA cargue tarde', () => {
  it('saltea solo la página que contó el config; las siguientes van una vez cada una', () => {
    const w = { dataLayer: [] as unknown[], location: { href: 'https://www.chehagamos.com/agenda', pathname: '/agenda' } } as unknown as Window & { dataLayer: unknown[]; gtag?: (...a: unknown[]) => void };
    loadAnalytics('G-TEST123', w);
    const pvs = () => w.dataLayer.map((a) => Array.from(a as ArrayLike<unknown>)).filter((a) => a[1] === 'page_view');
    trackPageview('/agenda', 'Agenda', w);
    expect(pvs()).toHaveLength(0);
    trackPageview('/lugares', 'Lugares', w);
    trackPageview('/agenda', 'Agenda', w);
    expect(pvs().map((p) => (p[2] as { page_path: string }).page_path)).toEqual(['/lugares', '/agenda']);
  });
});

describe('página vista con el título de su página (10/12/2026)', () => {
  afterEach(() => {
    vi.doUnmock('./analytics');
    vi.doUnmock('./meta');
    delete document.documentElement.dataset.titulo;
    window.history.replaceState({}, '', '/');
  });

  it('una página que se baja aparte manda su título, no el de la anterior', async () => {
    const vistas: string[][] = [];
    // Módulos frescos: ConsentBar puede venir del caché con la medición real (apagada fuera del dominio).
    vi.resetModules();
    vi.doMock('./analytics', async (orig) => ({
      ...(await orig<object>()),
      analyticsEnabled: () => true,
      esVisitaReal: () => true,
      loadAnalytics: () => true,
      installClickTracking: () => {},
      trackPageview: (path: string, title: string) => void vistas.push([path, title]),
    }));
    vi.doMock('./meta', async (orig) => ({ ...(await orig<object>()), loadMetaPixel: () => {} }));
    const { ConsentBar } = await import('../components/ConsentBar');
    const { PageHeading } = await import('../components/PageHeading');
    const { Link, RouterProvider, useRouter } = await import('../router');
    let bajar: ((m: { default: ComponentType }) => void) | undefined;
    const Juegos = lazy(
      () =>
        new Promise<{ default: ComponentType }>((r) => {
          bajar = r;
        }),
    );
    function Paginas() {
      const { path } = useRouter();
      if (path === '/juegos')
        return (
          <Suspense fallback={<p role="status">Cargando…</p>}>
            <Juegos />
          </Suspense>
        );
      return (
        <>
          <PageHeading title="Buscar" />
          <Link to="/juegos">Juegos</Link>
        </>
      );
    }
    window.history.replaceState({}, '', '/buscar');
    render(
      <RouterProvider>
        <Paginas />
        <ConsentBar />
      </RouterProvider>,
    );
    fireEvent.pointerDown(window);
    expect(vistas).toEqual([['/buscar', 'Buscar · Che, hagamos']]);
    await act(async () => screen.getByRole('link', { name: 'Juegos' }).click());
    expect(screen.getByRole('status')).toHaveTextContent('Cargando…');
    // Hasta el 10/12 salía acá, con el título de Buscar.
    expect(vistas).toHaveLength(1);
    await act(async () => bajar?.({ default: () => <PageHeading title="Juegos porteños" /> }));
    await waitFor(() => expect(vistas).toEqual([['/buscar', 'Buscar · Che, hagamos'], ['/juegos', 'Juegos porteños · Che, hagamos']]));
  });

  it('si el título no llega, sale igual: a los 3 segundos, al irse a otra página o al esconder la pestaña', async () => {
    const { conTituloDe } = await import('../components/ConsentBar');
    vi.useFakeTimers();
    try {
      document.documentElement.dataset.titulo = '/buscar';
      const enviadas: string[] = [];
      conTituloDe('/a', () => enviadas.push('a'));
      vi.advanceTimersByTime(2999);
      expect(enviadas).toEqual([]);
      vi.advanceTimersByTime(1);
      expect(enviadas).toEqual(['a']);
      const irse = conTituloDe('/b', () => enviadas.push('b'));
      irse();
      irse();
      vi.advanceTimersByTime(5000);
      expect(enviadas).toEqual(['a', 'b']);
      conTituloDe('/c', () => enviadas.push('c'));
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
      document.dispatchEvent(new Event('visibilitychange'));
      vi.advanceTimersByTime(5000);
      expect(enviadas).toEqual(['a', 'b', 'c']);
    } finally {
      delete (document as { visibilityState?: unknown }).visibilityState;
      vi.useRealTimers();
    }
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

describe('píxel de Meta y conversiones del dueño', () => {
  type W = Window & import('./meta').MetaWindow & { dataLayer: unknown[]; gtag?: (...a: unknown[]) => void };
  const fbqCalls = (w: W) => ((w.fbq as unknown as { queue: ArrayLike<unknown>[] }).queue ?? []).map((a) => Array.from(a));

  it('se carga sin script en línea, sin recolección automática y no en Europa', async () => {
    const { loadMetaPixel, resetMetaForTests } = await import('./meta');
    resetMetaForTests();
    expect(loadMetaPixel('123', {} as W, 'Europe/Madrid')).toBe(false);
    const w = {} as W;
    expect(loadMetaPixel('123', w, 'America/Argentina/Buenos_Aires')).toBe(true);
    expect(loadMetaPixel('123', w, 'America/Argentina/Buenos_Aires')).toBe(false);
    expect(fbqCalls(w)).toEqual([
      ['set', 'autoConfig', false, '123'],
      ['init', '123'],
    ]);
    const s = document.head.querySelector<HTMLScriptElement>('script[src="https://connect.facebook.net/en_US/fbevents.js"]');
    expect(s?.async).toBe(true);
    s?.remove();
    const { META_PIXEL_ID } = await import('../config/site');
    expect(META_PIXEL_ID).toMatch(/^\d{15,16}$/);
  });

  it('compartir por WhatsApp, guardar y agregar a la pantalla de inicio salen con su nombre en GA4 y en Meta', async () => {
    const { loadAnalytics, trackEvent, conversionDe } = await import('./analytics');
    const { loadMetaPixel } = await import('./meta');
    const w = { dataLayer: [] as unknown[] } as unknown as W;
    loadAnalytics('G-TEST123', w);
    (window as unknown as W).fbq = undefined;
    loadMetaPixel('123', window as unknown as W, 'America/Argentina/Buenos_Aires');
    trackEvent('share', { content_type: 'place', item_id: 'planetario', label: 'whatsapp' }, w);
    trackEvent('share', { content_type: 'plan', item_id: 'x', label: 'copied' }, w);
    trackEvent('save_plan', { content_type: 'event', item_id: 'e1' }, w);
    trackEvent('install_app', {}, w);
    const ga = w.dataLayer.map((a) => Array.from(a as ArrayLike<unknown>)).filter((a) => a[0] === 'event').map((a) => a[1]);
    expect(ga).toEqual(['share', 'compartir_whatsapp', 'share', 'save_plan', 'guardar', 'install_app', 'agregar_pantalla_inicio']);
    const meta = fbqCalls(window as unknown as W).filter((a) => a[0] === 'trackCustom');
    expect(meta).toEqual([
      ['trackCustom', 'compartir_whatsapp', { content_type: 'place', item_id: 'planetario' }],
      ['trackCustom', 'guardar', { content_type: 'event', item_id: 'e1' }],
      ['trackCustom', 'agregar_pantalla_inicio', {}],
    ]);
    expect(conversionDe('ticket_click', {})).toBeNull();
    expect(conversionDe('share', { label: 'votar_whatsapp' })).toBe('compartir_whatsapp');
    expect(conversionDe('share', { label: 'whatsapp_barra' })).toBe('compartir_whatsapp');
    expect(conversionDe('share', { label: 'copiar' })).toBeNull();
  });
});

describe('urlSinBusqueda', () => {
  it('deja utm y fbclid (de qué red vino) y saca lo que la persona escribió', () => {
    expect(urlSinBusqueda({ href: 'https://www.chehagamos.com/buscar?q=mi%20casa&utm_source=ig#x' })).toBe('https://www.chehagamos.com/buscar?utm_source=ig');
    expect(urlSinBusqueda({ href: 'https://www.chehagamos.com/lugares/cafe-tortoni?fbclid=abc' })).toBe('https://www.chehagamos.com/lugares/cafe-tortoni?fbclid=abc');
    expect(urlSinBusqueda(undefined)).toBeUndefined();
  });
});

describe('esVisitaReal', () => {
  const ua = 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36';
  it('mide solo personas en el sitio publicado, no las pruebas automáticas', () => {
    expect(esVisitaReal({ hostname: 'www.chehagamos.com' }, { userAgent: ua, webdriver: false })).toBe(true);
    expect(esVisitaReal({ hostname: 'localhost' }, { userAgent: ua, webdriver: false })).toBe(false);
    expect(esVisitaReal({ hostname: 'www.chehagamos.com' }, { userAgent: ua, webdriver: true })).toBe(false);
    expect(esVisitaReal({ hostname: 'www.chehagamos.com' }, { userAgent: `${ua} Chrome-Lighthouse`, webdriver: false })).toBe(false);
    expect(esVisitaReal({ hostname: 'www.chehagamos.com' }, { userAgent: ua.replace('Chrome/', 'HeadlessChrome/'), webdriver: false })).toBe(false);
  });

  it('no cuenta al lector de links de Meta (sale a la vez que cada publicación)', () => {
    const p = { hostname: 'www.chehagamos.com' };
    expect(esVisitaReal(p, { userAgent: 'facebookexternalhit/1.1', webdriver: false })).toBe(false);
    expect(esVisitaReal(p, { userAgent: 'meta-externalagent/1.1', webdriver: false })).toBe(false);
    expect(esVisitaReal(p, { userAgent: ua, webdriver: false }, { width: 2000, height: 2000 })).toBe(false);
    expect(esVisitaReal(p, { userAgent: ua, webdriver: false }, { width: 412, height: 915 })).toBe(true);
  });

  it('no cuenta un navegador con pantalla de 0×0 (automático o escondido, 20/12/2026)', () => {
    const p = { hostname: 'www.chehagamos.com' };
    expect(esVisitaReal(p, { userAgent: ua, webdriver: false }, { width: 0, height: 0 })).toBe(false);
    expect(esVisitaReal(p, { userAgent: ua, webdriver: false }, { width: 1536, height: 0 })).toBe(false);
    expect(esVisitaReal(p, { userAgent: ua, webdriver: false }, { width: 1536, height: 864 })).toBe(true);
  });

  it('no cuenta la firma nueva de Meta: 412×915, en inglés y llegando de Facebook o Threads (11/12/2026)', () => {
    const pantalla = { width: 412, height: 915 };
    const en = { userAgent: ua, webdriver: false, language: 'en-US' };
    const es = { ...en, language: 'es-AR' };
    const fb = { hostname: 'www.chehagamos.com', search: '?utm_source=facebook&utm_medium=social' };
    expect(esVisitaReal(fb, en, pantalla, '')).toBe(false);
    expect(esVisitaReal({ hostname: 'www.chehagamos.com', search: '?fbclid=IwZX' }, en, pantalla, '')).toBe(false);
    expect(esVisitaReal({ hostname: 'www.chehagamos.com', search: '' }, en, pantalla, 'https://l.threads.com/')).toBe(false);
    expect(esVisitaReal({ hostname: 'www.chehagamos.com', search: '' }, en, pantalla, 'https://m.facebook.com/')).toBe(false);
    // Personas: misma pantalla en castellano, o en inglés llegando desde Google; inglés desde Meta con otra pantalla.
    expect(esVisitaReal(fb, es, pantalla, '')).toBe(true);
    expect(esVisitaReal({ hostname: 'www.chehagamos.com', search: '' }, en, pantalla, 'https://www.google.com/')).toBe(true);
    expect(esVisitaReal(fb, en, { width: 390, height: 844 }, '')).toBe(true);
  });

  it('no cuenta la firma iOS de Meta: 440×956, en inglés y llegando de Facebook o Threads (19/12/2026)', () => {
    const pantalla = { width: 440, height: 956 };
    const en = { userAgent: ua, webdriver: false, language: 'en-US' };
    const fb = { hostname: 'www.chehagamos.com', search: '?utm_source=facebook&utm_medium=social' };
    expect(esVisitaReal(fb, en, pantalla, '')).toBe(false);
    expect(esVisitaReal({ hostname: 'www.chehagamos.com', search: '' }, en, pantalla, 'https://l.threads.com/')).toBe(false);
    // Personas con un iPhone de esa pantalla: en castellano, o en inglés llegando desde Google.
    expect(esVisitaReal(fb, { ...en, language: 'es-AR' }, pantalla, '')).toBe(true);
    expect(esVisitaReal({ hostname: 'www.chehagamos.com', search: '' }, en, pantalla, 'https://www.google.com/')).toBe(true);
  });

  it('no cuenta los links de prueba de Claude (utm_source o fbclid que empiezan con "prueba")', () => {
    const nav = { userAgent: ua, webdriver: false };
    expect(esVisitaReal({ hostname: 'www.chehagamos.com', search: '?utm_source=prueba-claude' }, nav)).toBe(false);
    expect(esVisitaReal({ hostname: 'www.chehagamos.com', search: '?fbclid=prueba-claude' }, nav)).toBe(false);
    expect(esVisitaReal({ hostname: 'www.chehagamos.com', search: '?utm_source=instagram' }, nav)).toBe(true);
  });
});
