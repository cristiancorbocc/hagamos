// @vitest-environment jsdom
// Links compartidos que traen la elección en la dirección (auditoría PRO-06 y PRO-01, 10/12/2026). El HTML
// pre-armado se hace sin la parte "?…"; al hidratar con el link de verdad tiene que quedar a la vista lo que pide el
// link, sin que React tenga que rehacer la página. Antes, /arma-tu-salida?con=amigos abría con "En pareja" marcado y
// /buscar?q=tango abría vacío: el estado leía la dirección, pero el HTML viejo quedaba en pantalla. Y /lugares?tipo=gratis,
// /escapadas?tipo=agua, la agenda con filtros, el resultado del test (?r=) y el mapa se veían bien, pero React tiraba el
// HTML y armaba la página de cero (data-hidratacion="recuperada": más trabajo para el celular).
import { Profiler, act, type ReactNode } from 'react';
import { hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadAnalytics, resetAnalyticsForTests } from '../analytics/analytics';
import { FechasQueVienen } from '../components/FechasQueVienen';
import { HoyBarriosLinks } from '../components/HoyBarriosLinks';
import { ResumenLanding } from '../components/ResumenLanding';
import { ALL_MISSIONS } from '../content/catalog';
import { RESULTS } from '../domain/quiz';
import { ESCAPADAS, escapadaPath } from '../escapadas/escapadas';
import type { AgendaEvent } from '../events/importer';
import { landingFromPath } from '../events/landings';
import { AgendaPage } from '../pages/AgendaPage';
import { ESCAPADAS_DE_A, EscapadasPage } from '../pages/EscapadasPage';
import { MapPage } from '../pages/MapPage';
import { PlacesPage } from '../pages/PlacesPage';
import { QuizPage } from '../pages/QuizPage';
import { SalidaPage } from '../pages/SalidaPage';
import { SearchPage } from '../pages/SearchPage';
import { PLACE_COORDS } from '../places/coords';
import { PLACES } from '../places/places';
import { RouterProvider, useEstadoDeLaDireccion } from '../router';
import { ssrComponents } from '../ssrComponents';
import { AppStateProvider } from '../state/AppState';
import { memoryStore } from './fixtures';

// Como en el pre-render (entry-server.tsx): las partes de la agenda que en el navegador se bajan aparte, al toque.
ssrComponents.Fechas = FechasQueVienen;
ssrComponents.HoyLinks = HoyBarriosLinks;
ssrComponents.Resumen = ResumenLanding;

const AHORA = new Date('2026-12-10T15:00:00Z');
let root: Root | null = null;
let container: HTMLElement | null = null;

afterEach(() => {
  act(() => root?.unmount());
  container?.remove();
  root = null;
  container = null;
  window.history.replaceState({}, '', '/');
  vi.useRealTimers();
  resetAnalyticsForTests();
  delete (window as MedidoWindow).gtag;
  delete (window as MedidoWindow).dataLayer;
  document.head.querySelectorAll('script[src*="googletagmanager"]').forEach((s) => s.remove());
});

/** Medición prendida como en el sitio (sin red: jsdom no baja el script): lo que se mide queda en window.dataLayer. */
type MedidoWindow = Window & { gtag?: unknown; dataLayer?: unknown[] };
const medir = () => loadAnalytics('G-TEST', window);
const filtrosMedidos = () =>
  ((window as MedidoWindow).dataLayer ?? [])
    .map((a) => Array.from(a as ArrayLike<unknown>))
    .filter((a) => a[0] === 'event' && (a[1] === 'filtro' || a[1] === 'no_results'))
    .map((a) => [a[1], a[2]]);

/** Cada vez que React dibuja la página ('mount' es el hidratado; 'update', un dibujo más). */
let dibujos: string[] = [];

/** Arma el HTML como el pre-render (sin "?…") y lo hidrata con el link completo. Devuelve los errores recuperados. */
async function hidratarCon(ruta: string, link: string, arbol: () => ReactNode): Promise<unknown[]> {
  window.history.replaceState({}, '', ruta);
  const html = renderToString(arbol());
  container = document.createElement('div');
  container.innerHTML = html;
  document.body.appendChild(container);
  window.history.replaceState({}, '', link);
  const errores: unknown[] = [];
  dibujos = [];
  await act(async () => {
    root = hydrateRoot(
      container as HTMLElement,
      <Profiler id="pagina" onRender={(_id, fase) => dibujos.push(fase)}>
        {arbol()}
      </Profiler>,
      { onRecoverableError: (e) => errores.push(e) },
    );
  });
  return errores;
}

const salida = () => (
  <RouterProvider initialPath="/arma-tu-salida">
    <SalidaPage now={AHORA} />
  </RouterProvider>
);

const buscar = () => (
  <AppStateProvider catalog={[...ALL_MISSIONS]} includesDrafts={false} localStore={memoryStore()} sessionStore={memoryStore()}>
    <RouterProvider initialPath="/buscar">
      <SearchPage />
    </RouterProvider>
  </AppStateProvider>
);

const lugares = () => (
  <RouterProvider initialPath="/lugares">
    <PlacesPage now={AHORA} />
  </RouterProvider>
);

const escapadas = () => (
  <RouterProvider initialPath="/escapadas">
    <EscapadasPage />
  </RouterProvider>
);

/** Agenda chica y fija (jueves 10/12): dos cosas hoy (una gratis), una obra el sábado y una feria gratis el domingo. */
const evento = (id: string, dia: string, extra: Partial<AgendaEvent> = {}): AgendaEvent => ({
  id,
  title: id,
  description: '',
  category: 'Teatro',
  venue: 'Sala',
  address: '',
  barrio: 'San Telmo',
  lat: null,
  lng: null,
  free: null,
  start: dia,
  end: dia,
  schedule: '',
  sourceUrl: 'https://x',
  sourceName: 'X',
  sourceLicense: 'L',
  fetchedAt: '2026-12-10',
  ...extra,
});
const EVENTOS = [
  evento('obra-de-hoy', '2026-12-10'),
  evento('feria-de-hoy', '2026-12-10', { free: true }),
  evento('obra-del-finde', '2026-12-12'),
  evento('feria-del-finde', '2026-12-13', { free: true }),
];
const agenda = (ruta = '/agenda') => {
  const landing = ruta === '/agenda' ? undefined : (landingFromPath(ruta, '2026-12-10') ?? undefined);
  return () => (
    <RouterProvider initialPath={ruta}>
      <AgendaPage events={EVENTOS} now={AHORA} landing={landing} />
    </RouterProvider>
  );
};
const tarjetas = () => [...(container as HTMLElement).querySelectorAll('article.event-card')].map((a) => a.getAttribute('aria-labelledby')?.replace(/^ev-/, ''));
const diaDeHoy = () => [...(container as HTMLElement).querySelectorAll('button')].find((b) => b.getAttribute('aria-label')?.startsWith('Hoy, '));
const soloGratis = () => (container as HTMLElement).querySelector('[role="switch"][aria-label="Solo gratis"]');

const quiz = () => (
  <RouterProvider initialPath="/que-plan-va-con-vos">
    <QuizPage />
  </RouterProvider>
);

const mapa = () => (
  <RouterProvider initialPath="/mapa">
    <MapPage now={AHORA} />
  </RouterProvider>
);

const chip = (nombre: string | RegExp) =>
  [...(container as HTMLElement).querySelectorAll('button')].find((b) => {
    const texto = b.textContent?.trim().replace(/^✓\s*/, '') ?? '';
    return typeof nombre === 'string' ? texto === nombre : nombre.test(texto);
  });
const resumen = () => (container as HTMLElement).querySelector('.results-summary')?.textContent?.trim();

// Sin red en los tests: el aviso de lluvia de Lugares pide el pronóstico.
let sinRed: { mockRestore: () => void } | null = null;
beforeEach(() => {
  sinRed = vi.spyOn(window, 'fetch').mockRejectedValue(new TypeError('sin red en los tests'));
});
afterEach(() => sinRed?.mockRestore());

describe('links con la elección en la dirección', () => {
  it('/arma-tu-salida?con=amigos abre con "Con amigos" marcado y la dirección intacta', async () => {
    const errores = await hidratarCon('/arma-tu-salida', '/arma-tu-salida?con=amigos', salida);
    expect(errores).toEqual([]);
    expect(chip('Con amigos')).toHaveAttribute('aria-pressed', 'true');
    expect(chip('En pareja')).toHaveAttribute('aria-pressed', 'false');
    expect(window.location.search).toBe('?con=amigos');
  });

  it('/arma-tu-salida?con=chicos&cuando=manana respeta los dos', async () => {
    const errores = await hidratarCon('/arma-tu-salida', '/arma-tu-salida?cuando=manana&con=chicos', salida);
    expect(errores).toEqual([]);
    expect(chip('Con chicos')).toHaveAttribute('aria-pressed', 'true');
    expect(chip('Mañana')).toHaveAttribute('aria-pressed', 'true');
    expect(chip('Hoy')).toHaveAttribute('aria-pressed', 'false');
  });

  it('/arma-tu-salida sin "?…" queda igual que el HTML y no escribe la dirección', async () => {
    const errores = await hidratarCon('/arma-tu-salida', '/arma-tu-salida', salida);
    expect(errores).toEqual([]);
    expect(chip('En pareja')).toHaveAttribute('aria-pressed', 'true');
    expect(window.location.search).toBe('');
  });

  it('/buscar?q=tango abre con la búsqueda hecha', async () => {
    const errores = await hidratarCon('/buscar', '/buscar?q=tango', buscar);
    expect(errores).toEqual([]);
    expect((container as HTMLElement).querySelector('input[type="search"]')).toHaveValue('tango');
    expect((container as HTMLElement).textContent).toMatch(/Tango/);
    expect(window.location.search).toBe('?q=tango');
  });
});

describe('Lugares con el filtro en la dirección (PRO-06)', () => {
  it('/lugares?tipo=gratis abre con "Gratis" marcado, la lista de gratis y la dirección intacta', async () => {
    const errores = await hidratarCon('/lugares', '/lugares?tipo=gratis', lugares);
    expect(errores).toEqual([]);
    expect(chip('Gratis')).toHaveAttribute('aria-pressed', 'true');
    expect(chip('Todo')).toHaveAttribute('aria-pressed', 'false');
    expect(resumen()).toBe(`${PLACES.filter((p) => p.free).length} lugares`);
    expect(window.location.search).toBe('?tipo=gratis');
  });

  it('/lugares?tipo=comer&rubro=pizzerias abre en Comer y beber con Pizzerías marcado', async () => {
    const errores = await hidratarCon('/lugares', '/lugares?tipo=comer&rubro=pizzerias', lugares);
    expect(errores).toEqual([]);
    expect(chip('Comer y beber')).toHaveAttribute('aria-pressed', 'true');
    expect(chip('Pizzerías')).toHaveAttribute('aria-pressed', 'true');
    expect(chip('Heladerías')).toHaveAttribute('aria-pressed', 'false');
    expect(resumen()).toBe(`${PLACES.filter((p) => p.kind === 'Pizzería').length} lugares`);
    expect(window.location.search).toBe('?tipo=comer&rubro=pizzerias');
  });

  it('/lugares?zona=centro&abierto=1 respeta la zona y "Abierto ahora"', async () => {
    const errores = await hidratarCon('/lugares', '/lugares?zona=centro&abierto=1', lugares);
    expect(errores).toEqual([]);
    expect(chip('Centro')).toHaveAttribute('aria-pressed', 'true');
    expect((container as HTMLElement).querySelector('[role="switch"]')).toHaveAttribute('aria-checked', 'true');
    expect(window.location.search).toBe('?zona=centro&abierto=1');
  });

  it('/lugares sin "?…" queda igual que el HTML y no escribe la dirección', async () => {
    const errores = await hidratarCon('/lugares', '/lugares', lugares);
    expect(errores).toEqual([]);
    expect(chip('Todo')).toHaveAttribute('aria-pressed', 'true');
    expect(window.location.search).toBe('');
  });

  it('lo que llega en el link no se mide como un cambio de filtro; un toque después, sí', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    medir();
    await hidratarCon('/lugares', '/lugares?tipo=gratis', lugares);
    act(() => vi.advanceTimersByTime(3000));
    expect(filtrosMedidos()).toEqual([]);
    act(() => chip('Con chicos')?.click());
    act(() => vi.advanceTimersByTime(3000));
    expect(filtrosMedidos()).toEqual([['filtro', expect.objectContaining({ content_type: 'lugares', tipo: 'chicos' })]]);
  });
});

describe('Escapadas con el filtro en la dirección (PRO-06)', () => {
  it('/escapadas?tipo=agua abre con "Con laguna o río" marcado y la dirección intacta', async () => {
    const errores = await hidratarCon('/escapadas', '/escapadas?tipo=agua', escapadas);
    expect(errores).toEqual([]);
    expect(chip(/^Con laguna o río/)).toHaveAttribute('aria-pressed', 'true');
    expect(chip(/^Todas/)).toHaveAttribute('aria-pressed', 'false');
    // De a 12 (UX-16): las que se ven son todas con agua y el total es el del filtro.
    const conAgua = ESCAPADAS.filter((e) => e.agua);
    const vistas = [...(container as HTMLElement).querySelectorAll('.escapada-card__link')].map((a) => a.getAttribute('href'));
    expect(vistas).toHaveLength(Math.min(ESCAPADAS_DE_A, conAgua.length));
    expect(conAgua.map((e) => escapadaPath(e.slug))).toEqual(expect.arrayContaining(vistas));
    expect((container as HTMLElement).querySelector('.escapada-resultado')).toHaveTextContent(`${conAgua.length} escapadas`);
    expect(window.location.search).toBe('?tipo=agua');
  });

  it('/escapadas sin "?…" queda igual que el HTML y no escribe la dirección', async () => {
    const errores = await hidratarCon('/escapadas', '/escapadas', escapadas);
    expect(errores).toEqual([]);
    expect(chip(/^Todas/)).toHaveAttribute('aria-pressed', 'true');
    expect(window.location.search).toBe('');
  });
});

describe('Agenda con los filtros en la dirección (PRO-06)', () => {
  it('/agenda?cuando=hoy abre en "Hoy" y la dirección intacta', async () => {
    const errores = await hidratarCon('/agenda', '/agenda?cuando=hoy', agenda());
    expect(errores).toEqual([]);
    expect(diaDeHoy()).toHaveAttribute('aria-pressed', 'true');
    expect(chip(/^Este finde\d/)).toHaveAttribute('aria-pressed', 'false');
    expect(tarjetas()).toEqual(expect.arrayContaining(['obra-de-hoy', 'feria-de-hoy']));
    expect(tarjetas()).toHaveLength(2);
    expect(window.location.search).toBe('?cuando=hoy');
  });

  it('/agenda?cuando=finde abre en "Este finde" con lo del finde', async () => {
    const errores = await hidratarCon('/agenda', '/agenda?cuando=finde', agenda());
    expect(errores).toEqual([]);
    expect(chip(/^Este finde\d/)).toHaveAttribute('aria-pressed', 'true');
    expect(diaDeHoy()).toHaveAttribute('aria-pressed', 'false');
    expect(tarjetas().sort()).toEqual(['feria-del-finde', 'obra-del-finde']);
    expect(window.location.search).toBe('?cuando=finde');
  });

  it('/agenda?gratis=1 abre con "Solo gratis" prendido y solo lo gratis', async () => {
    const errores = await hidratarCon('/agenda', '/agenda?gratis=1', agenda());
    expect(errores).toEqual([]);
    expect(soloGratis()).toHaveAttribute('aria-checked', 'true');
    expect(tarjetas()).toEqual(['feria-de-hoy']);
    expect(new URLSearchParams(window.location.search).get('gratis')).toBe('1');
  });

  it('/agenda?q=feria abre con la búsqueda hecha', async () => {
    const errores = await hidratarCon('/agenda', '/agenda?q=feria', agenda());
    expect(errores).toEqual([]);
    expect((container as HTMLElement).querySelector('#agenda-q')).toHaveValue('feria');
    expect((container as HTMLElement).querySelector('#agenda-search')).not.toHaveAttribute('hidden');
    expect(tarjetas().sort()).toEqual(['feria-de-hoy', 'feria-del-finde']);
    expect(new URLSearchParams(window.location.search).get('q')).toBe('feria');
  });

  it('una página temática (/agenda/gratis?cuando=finde) suma el link a su propio filtro', async () => {
    const errores = await hidratarCon('/agenda/gratis', '/agenda/gratis?cuando=finde', agenda('/agenda/gratis'));
    expect(errores).toEqual([]);
    expect(chip(/^Este finde\d/)).toHaveAttribute('aria-pressed', 'true');
    expect(soloGratis()).toHaveAttribute('aria-checked', 'true');
    expect(tarjetas()).toEqual(['feria-del-finde']);
    expect(window.location.search).toBe('?cuando=finde');
  });

  it('/agenda sin "?…" queda igual que el HTML y no escribe la dirección', async () => {
    const errores = await hidratarCon('/agenda', '/agenda', agenda());
    expect(errores).toEqual([]);
    expect(diaDeHoy()).toHaveAttribute('aria-pressed', 'true');
    expect(window.location.search).toBe('');
  });

  it('el filtro del link no se mide como un cambio', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    medir();
    await hidratarCon('/agenda', '/agenda?cuando=finde', agenda());
    act(() => vi.advanceTimersByTime(3000));
    expect(filtrosMedidos()).toEqual([]);
    act(() => chip(/^Todo\d/)?.click());
    act(() => vi.advanceTimersByTime(3000));
    expect(filtrosMedidos()).toEqual([['filtro', expect.objectContaining({ content_type: 'agenda', when: 'all' })]]);
  });
});

describe('el resultado del test y el mapa, desde el link (PRO-06)', () => {
  it('/que-plan-va-con-vos?r=parques abre con el resultado compartido', async () => {
    const errores = await hidratarCon('/que-plan-va-con-vos', '/que-plan-va-con-vos?r=parques', quiz);
    expect(errores).toEqual([]);
    expect((container as HTMLElement).querySelector('h1')).toHaveTextContent(RESULTS.find((r) => r.id === 'parques')!.title);
    expect((container as HTMLElement).querySelector('.eyebrow')).toHaveTextContent('A alguien le salió');
    expect(chip('Hacer el test')).toBeInTheDocument();
    expect(window.location.search).toBe('?r=parques');
  });

  it('/mapa?zona=palermo&gratis=1 abre con Palermo y "Gratis" puestos', async () => {
    const errores = await hidratarCon('/mapa', '/mapa?zona=palermo&gratis=1', mapa);
    expect(errores).toEqual([]);
    expect(chip('Gratis')).toHaveAttribute('aria-pressed', 'true');
    const n = PLACES.filter((p) => p.zone === 'Palermo y Chacarita' && p.free && PLACE_COORDS[p.id]).length;
    expect((container as HTMLElement).querySelector('[aria-label^="Mapa: "]')?.getAttribute('aria-label')).toMatch(new RegExp(`^Mapa: ${n} lugares, 0 escapadas`));
    expect(window.location.search).toBe('?zona=palermo&gratis=1');
  });
});

describe('useEstadoDeLaDireccion: un dibujo de más solo si el link trae "?…"', () => {
  /** Lo mínimo: un estado que arranca de ?x= (las páginas suman otras cosas que se completan al hidratar, como la hora). */
  function Eco() {
    const [x] = useEstadoDeLaDireccion((s) => new URLSearchParams(s).get('x') ?? 'nada', () => window.location.pathname === '/prueba');
    return <p>{x}</p>;
  }

  it('sin "?…", React no vuelve a dibujar después de hidratar (la visita común no trabaja de más)', async () => {
    expect(await hidratarCon('/prueba', '/prueba', () => <Eco />)).toEqual([]);
    expect(container).toHaveTextContent('nada');
    expect(dibujos).toEqual(['mount']);
  });

  it('con "?…", un solo dibujo más y con lo del link', async () => {
    expect(await hidratarCon('/prueba', '/prueba?x=hola', () => <Eco />)).toEqual([]);
    expect(container).toHaveTextContent('hola');
    expect(dibujos).toEqual(['mount', 'update']);
  });
});

// RED-30 (10/12/2026): los links de redes (/fb/<ruta>, /th/<ruta>, /yt/<ruta>) llegan con utm_*; GA los lee recién al
// cargar (primer toque u 8 s). Las páginas que escriben sus filtros en la dirección los borraban antes: la visita
// llegaba sin campaña y sin utm_content (personas por pieza).
describe('los parámetros de origen (utm_*, fbclid) sobreviven a los filtros (RED-30)', () => {
  const UTM = 'utm_source=facebook&utm_medium=social&utm_campaign=pagina&utm_content=pieza-1';
  const origen = () => Object.fromEntries([...new URLSearchParams(window.location.search)].filter(([k]) => k.startsWith('utm_') || k === 'fbclid'));
  const esperado = { utm_source: 'facebook', utm_medium: 'social', utm_campaign: 'pagina', utm_content: 'pieza-1' };
  const casos: [string, string, () => ReactNode, string][] = [
    ['/lugares', `/lugares?tipo=gratis&${UTM}`, lugares, 'tipo=gratis'],
    ['/lugares', `/lugares?${UTM}`, lugares, ''],
    ['/escapadas', `/escapadas?tipo=agua&${UTM}`, escapadas, 'tipo=agua'],
    ['/agenda', `/agenda?${UTM}`, agenda(), 'cuando=hoy'],
    ['/mapa', `/mapa?${UTM}&fbclid=abc`, mapa, ''],
    ['/arma-tu-salida', `/arma-tu-salida?con=amigos&${UTM}`, salida, 'con=amigos'],
  ];
  it.each(casos)('%s: %s conserva la campaña al escribir los filtros', async (ruta, link, arbol, filtro) => {
    expect(await hidratarCon(ruta, link, arbol)).toEqual([]);
    expect(origen()).toMatchObject(esperado);
    if (filtro) expect(window.location.search).toContain(filtro);
    // Y GA, que carga después, se lleva la URL de entrada con la campaña.
    medir();
    const config = ((window as MedidoWindow).dataLayer ?? []).map((a) => Array.from(a as ArrayLike<unknown>)).find((a) => a[0] === 'config');
    expect(String((config?.[2] as { page_location?: string })?.page_location)).toContain('utm_content=pieza-1');
  });

  it('un toque en un filtro tampoco borra la campaña', async () => {
    await hidratarCon('/lugares', `/lugares?tipo=gratis&${UTM}`, lugares);
    act(() => chip('Con chicos')?.click());
    expect(window.location.search).toContain('tipo=chicos');
    expect(origen()).toMatchObject(esperado);
  });
});
