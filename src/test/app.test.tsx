// @vitest-environment jsdom
// Pruebas funcionales del flujo invitado (05 §3) con catálogo sintético aprobado.
import { BARRIOS_CON_MAS_LUGARES } from '../components/PlanesDeRescate';
import { barrioSlug } from '../events/zones';
import { BARRIOS_TODOS } from '../places/barrios';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { eventFromElement } from '../analytics/analytics';
import type { Mission } from '../domain/types';
import { salidaFromQuery } from '../events/salida';
import { salidaConPath } from '../events/salidaUrl';
import { ESCAPADAS } from '../escapadas/escapadas';
import { GUEST_STORAGE_KEY } from '../storage/guestStorage';
import { makeMission, memoryStore } from './fixtures';


const CATALOG: Mission[] = [
  makeMission({ id: 'casa-juego', title: 'Juego en casa', styles: ['play'], estimatedMinutes: 40 }),
  makeMission({ id: 'casa-arte', title: 'Arte en casa', styles: ['creative'], estimatedMinutes: 30 }),
  makeMission({ id: 'casa-calma', title: 'Calma en casa', styles: ['calm'], estimatedMinutes: 50 }),
  makeMission({ id: 'casa-equipo', title: 'Equipo en casa', styles: ['teamwork'], estimatedMinutes: 60 }),
  makeMission({
    id: 'paseo',
    title: 'Paseo largo',
    setting: 'out',
    environment: 'outdoors',
    energy: 'active',
    styles: ['exploration'],
    estimatedMinutes: 150,
    durationBand: ['medium', 'long'],
  }),
  makeMission({
    id: 'cafe',
    title: 'Café con charla',
    setting: 'out',
    requiredCost: true,
    budgetBand: 'flexible',
    styles: ['conversation'],
    estimatedMinutes: 90,
    durationBand: ['medium'],
  }),
  makeMission({
    id: 'torneo',
    title: 'Torneo con amigos',
    audience: ['friends', 'group'],
    styles: ['play'],
    estimatedMinutes: 60,
  }),
];

function setup(options: { local?: ReturnType<typeof memoryStore> | null; catalog?: Mission[]; path?: string } = {}) {
  const local = options.local === undefined ? memoryStore() : options.local;
  const session = memoryStore();
  if (options.path) window.history.replaceState({}, '', options.path);
  const user = userEvent.setup();
  const utils = render(
    <App catalog={options.catalog ?? CATALOG} includesDrafts={false} localStore={local} sessionStore={session} />,
  );
  return { user, local, session, ...utils };
}

const heading = () => screen.getByRole('heading', { level: 1 });
const cardTitles = () => screen.getAllByRole('article').map((a) => within(a).getByRole('heading').textContent);

afterEach(() => {
  vi.unstubAllGlobals();
});

// "¿Con quién salís?" lleva a planes reales de hoy: Armá tu salida con ese público ya elegido (auditoría PRO-01,
// 10/12/2026). Antes corría el recomendador de Ideas: ideas genéricas, 2 de cada 3 para hacer en casa.
describe('inicio de un toque', () => {
  it('“En pareja” abre Armá tu salida con pareja elegida', async () => {
    const { user } = setup();
    expect(heading()).toHaveTextContent('Che, ¿qué hacemos hoy?');
    const who = screen.getByRole('group', { name: '¿Con quién salís?' });
    await user.click(within(who).getByRole('link', { name: /En pareja/ }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Armá tu salida' }, { timeout: 10_000 })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/arma-tu-salida');
    const conQuien = screen.getByRole('group', { name: '¿Con quién?' });
    expect(within(conQuien).getByRole('button', { name: 'En pareja' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('“Con amigos” llega con amigos elegido y la elección queda en la dirección', async () => {
    const { user } = setup();
    await user.click(within(screen.getByRole('group', { name: '¿Con quién salís?' })).getByRole('link', { name: /Con amigos/ }));
    await screen.findByRole('heading', { level: 1, name: 'Armá tu salida' }, { timeout: 10_000 });
    expect(window.location.search).toBe('?con=amigos');
    const conQuien = screen.getByRole('group', { name: '¿Con quién?' });
    expect(within(conQuien).getByRole('button', { name: 'Con amigos' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('la portada dice qué hacemos por vos y el botón abre Armá tu salida, antes de los 3 de hoy (26/12/2026)', () => {
    setup();
    const promesa = screen.getByText(/Decinos cuándo y con quién\. Te resolvemos la salida entera/);
    const boton = promesa.parentElement!.querySelector('a.btn--primary')!;
    expect(boton).toHaveTextContent('Armá tu salida');
    expect(boton).toHaveAttribute('href', '/arma-tu-salida');
  });

  it('“¿Salís con chicos?” está arriba, entre los 3 de hoy y Armá tu salida, y lleva a Familia (24/12/2026)', () => {
    setup();
    const chicos = screen.getByRole('link', { name: /¿Salís con chicos\?/ });
    expect(chicos).toHaveAttribute('href', '/familia');
    const salida = screen.getByRole('group', { name: '¿Con quién salís?' });
    expect(chicos.compareDocumentPosition(salida) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('cada público de la portada arma un link que Armá tu salida entiende', () => {
    for (const a of ['couple', 'friends', 'group', 'family'] as const) {
      expect(salidaFromQuery(new URL(salidaConPath(a), 'https://www.chehagamos.com').search).who).toBe(a);
    }
  });

  it('en resultados de Ideas se cambia quiénes van con un toque', async () => {
    const { user } = setup();
    await user.click(within(screen.getByRole('navigation', { name: 'Principal' })).getByRole('link', { name: 'Ideas' }));
    await user.click(screen.getByRole('radio', { name: /En pareja/ }));
    await user.click(screen.getByRole('button', { name: 'Dale, mostrame' }));
    const quick = screen.getByRole('group', { name: 'Cambiar quiénes van' });
    expect(within(quick).getByRole('button', { name: 'En pareja' })).toHaveAttribute('aria-pressed', 'true');
    await user.click(within(quick).getByRole('button', { name: 'En grupo' }));
    expect(cardTitles()).toEqual(['Torneo con amigos']);
    expect(within(quick).getByRole('button', { name: 'En grupo' })).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('flujo invitado completo', () => {
  it('selector de una pantalla → resultados → detalle → guardar → guardadas → hecha', async () => {
    const { user, local } = setup();

    await user.click(within(screen.getByRole('navigation', { name: 'Principal' })).getByRole('link', { name: 'Ideas' }));
    expect(heading()).toHaveTextContent('Contanos cómo salen');
    await user.click(screen.getByRole('radio', { name: /En pareja/ }));
    await user.click(screen.getByRole('radio', { name: '30 a 60 min' }));
    await user.click(screen.getByRole('radio', { name: 'Sin gastar' }));
    await user.click(screen.getByText('Más opciones: energía y lugar'));
    await user.click(screen.getByRole('radio', { name: 'En casa' }));
    await user.click(screen.getByRole('button', { name: 'Dale, mostrame' }));

    expect(heading()).toHaveTextContent('Tres planes que pintan');
    const cards = screen.getAllByRole('article');
    expect(cards).toHaveLength(3);
    expect(screen.queryByText('Paseo largo')).not.toBeInTheDocument();
    expect(screen.queryByText('Café con charla')).not.toBeInTheDocument();

    const first = cards[0]!;
    const title = within(first).getByRole('heading').textContent ?? '';
    expect(within(first).getByRole('link', { name: /WhatsApp/ })).toHaveAttribute(
      'href',
      expect.stringContaining('https://wa.me/?text='),
    );
    // Toda la tarjeta lleva al plan: el link es el título.
    await user.click(within(first).getByRole('link', { name: title }));

    expect(heading()).toHaveTextContent(title);
    expect(screen.getByRole('heading', { name: 'Paso a paso' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Agregar a mi lista/ }));
    expect(screen.getByRole('status')).toHaveTextContent('Listo, quedó en “Para después” (en este dispositivo)');
    expect(screen.getByRole('button', { name: /^Está en tu lista/ })).toHaveAttribute('aria-pressed', 'true');
    expect(local!.getItem(GUEST_STORAGE_KEY)).toContain('"status":"saved"');

    await user.click(screen.getByRole('link', { name: /Mi lista/ }));
    // Guardadas se carga aparte (lazy): con toda la suite corriendo, 1 s no alcanza.
    expect(await screen.findByRole('heading', { level: 1, name: 'Mi lista' }, { timeout: 5000 })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Para después/ })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('link', { name: title })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: new RegExp(`Marcar como hecha: ${title}`) }));
    await user.click(screen.getByRole('tab', { name: /Hechas/ }));
    expect(screen.getByRole('link', { name: title })).toBeInTheDocument();
    expect(local!.getItem(GUEST_STORAGE_KEY)).toContain('"status":"done"');
  });

  it('“Ajustar filtros” conserva las respuestas', async () => {
    const { user } = setup({ path: '/ideas' });
    await user.click(screen.getByRole('radio', { name: 'Más de 2 h' }));
    await user.click(screen.getByRole('radio', { name: 'Flexible' }));
    await user.click(screen.getByRole('button', { name: 'Dale, mostrame' }));
    await user.click(screen.getByRole('button', { name: 'Ajustar filtros' }));
    expect(screen.getByRole('radio', { name: 'Más de 2 h' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Flexible' })).toBeChecked();
  });

  it('sin tocar nada igual muestra ideas', async () => {
    const { user } = setup({ path: '/ideas' });
    await user.click(screen.getByRole('button', { name: 'Dale, mostrame' }));
    expect(screen.getAllByRole('article').length).toBeGreaterThan(0);
  });

  it('Otra tanda prioriza lo no visto y nunca deja la pantalla vacía', async () => {
    const { user } = setup({ path: '/ideas' });
    await user.click(screen.getByText('Más opciones: energía y lugar'));
    await user.click(screen.getByRole('radio', { name: 'En casa' }));
    await user.click(screen.getByRole('button', { name: 'Dale, mostrame' }));

    const firstBatch = cardTitles();
    expect(firstBatch).toHaveLength(3);

    // Queda 1 sin ver (4 ideas de casa para pareja): va primero y se completa con las mejores.
    await user.click(screen.getByRole('button', { name: 'Mostrame otros' }));
    const second = cardTitles();
    expect(second).toHaveLength(3);
    expect(firstBatch).not.toContain(second[0]);
    expect(heading()).toHaveTextContent('Tres planes que pintan');

    // Ya se vieron todas: vuelve a mostrar, avisa y no aparece el callejón “Ya viste todo”.
    await user.click(screen.getByRole('button', { name: 'Mostrame otros' }));
    expect(screen.getAllByRole('article')).toHaveLength(3);
    expect(screen.getByText(/Ya te mostramos todas las ideas para esta búsqueda/)).toBeInTheDocument();
    expect(screen.queryByText('Ya viste todo lo que hay para esto')).not.toBeInTheDocument();
  });

  it('regresión: después de agotar una búsqueda, cambiar quiénes van sigue mostrando planes', async () => {
    const { user } = setup({ path: '/ideas' });
    await user.click(screen.getByRole('button', { name: 'Dale, mostrame' }));
    for (let i = 0; i < 4; i++) await user.click(screen.getByRole('button', { name: 'Mostrame otros' }));
    for (const who of ['Con amigos', 'En grupo', 'En pareja']) {
      await user.click(screen.getByRole('button', { name: who }));
      expect(screen.getAllByRole('article').length).toBeGreaterThan(0);
      expect(screen.getByRole('button', { name: 'Mostrame otros' })).toBeInTheDocument();
    }
  });

  it('informa cuando relaja filtros secundarios', async () => {
    const { user } = setup({ path: '/ideas' });
    await user.click(screen.getByText('Más opciones: energía y lugar'));
    await user.click(screen.getByRole('radio', { name: 'Con movimiento' }));
    await user.click(screen.getByRole('radio', { name: 'En casa' }));
    await user.click(screen.getByRole('button', { name: 'Dale, mostrame' }));
    expect(screen.getByText(/no tuvimos en cuenta energía/)).toBeInTheDocument();
  });
});

// El menú se decide con datos (auditoría PRO-02, 10/12/2026): cada link del menú, de la cabecera y del pie manda el
// evento `nav` con su sección. Sin esto no hay con qué decidir qué pestañas quedan.
describe('menú medido', () => {
  it('cada link del menú y del pie manda nav con su sección', () => {
    setup();
    const menu = screen.getByRole('navigation', { name: 'Principal' });
    for (const a of within(menu).getAllByRole('link')) {
      expect(a).toHaveAttribute('data-ev', 'nav');
      expect(a).toHaveAttribute('data-ev-label', 'menu');
    }
    expect(within(menu).getByRole('link', { name: 'Inicio' })).toHaveAttribute('data-ev-id', 'inicio');
    const ideas = within(menu).getByRole('link', { name: 'Ideas' });
    expect(eventFromElement(ideas)).toEqual({ name: 'nav', params: { content_type: undefined, item_id: 'ideas', label: 'menu' } });
    expect(screen.getByRole('link', { name: 'Buscar en el sitio' })).toHaveAttribute('data-ev-id', 'buscar');
    expect(screen.getByRole('link', { name: /^Mi lista/ })).toHaveAttribute('data-ev-id', 'guardadas');
    const pie = screen.getByRole('navigation', { name: 'Planes' });
    for (const a of within(pie).getAllByRole('link')) expect(a).toHaveAttribute('data-ev-label', 'pie');
    expect(within(pie).getByRole('link', { name: 'Planes en casa' })).toHaveAttribute('data-ev-id', 'ideas/en-casa');
  });
});

describe('estados y degradación', () => {
  it('sin catálogo publicado lo dice con honestidad', async () => {
    const { user } = setup({ catalog: [] });
    await user.click(within(screen.getByRole('navigation', { name: 'Principal' })).getByRole('link', { name: 'Ideas' }));
    await user.click(screen.getByRole('radio', { name: /En pareja/ }));
    await user.click(screen.getByRole('button', { name: 'Dale, mostrame' }));
    expect(heading()).toHaveTextContent('Todavía no hay ideas publicadas');
    expect(screen.getByText(/revisión editorial/)).toBeInTheDocument();
  });

  it('storage bloqueado: avisa y permite guardar en memoria', async () => {
    const { user } = setup({ local: null, path: '/idea/casa-juego' });
    expect(screen.getByText(/no nos deja guardar nada/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Agregar a mi lista/ }));
    expect(screen.getByRole('status')).toHaveTextContent('solo mientras esté abierta esta pestaña');
    expect(screen.getByRole('button', { name: /^Está en tu lista/ })).toBeInTheDocument();
  });

  it('error de cuota al guardar se informa', async () => {
    const local = memoryStore();
    const { user } = setup({ local, path: '/idea/casa-juego' });
    local.setItem = () => {
      throw new DOMException('lleno', 'QuotaExceededError');
    };
    await user.click(screen.getByRole('button', { name: /^Agregar a mi lista/ }));
    expect(screen.getByRole('alert')).toHaveTextContent(/no pudimos guardar el último cambio/);
  });

  it('idea inexistente muestra estado no disponible con salida', () => {
    setup({ path: '/idea/no-existe' });
    expect(heading()).toHaveTextContent('Este plan no está disponible');
    expect(screen.getByRole('link', { name: 'Buscar otros planes' })).toBeInTheDocument();
  });

  it('ruta desconocida', async () => {
    setup({ path: '/cualquier-cosa' });
    // La página de error se baja aparte (27/12/2026).
    await screen.findByRole('search');
    expect(heading()).toHaveTextContent('Esta página no existe');
    // UX-10: buscador que lleva a /buscar y barrios que existen.
    expect(screen.getByRole('search')).toHaveAttribute('action', '/buscar');
    expect(screen.getByRole('searchbox')).toHaveAttribute('name', 'q');
    for (const b of BARRIOS_CON_MAS_LUGARES) {
      expect(BARRIOS_TODOS).toContain(b);
      expect(screen.getByRole('link', { name: b })).toHaveAttribute('href', `/barrios/${barrioSlug(b)}`);
    }
  });

  it('guardadas vacías tiene acción', async () => {
    setup({ path: '/guardadas' });
    expect(screen.getByText('Todavía no guardaste ningún plan.')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Armá tu salida' }).length).toBeGreaterThan(0);
  });

  it('con algo guardado y sin ideas, Mi lista muestra solo la lista: ningún aviso de vacío (UX-02)', () => {
    const local = memoryStore();
    local.setItem(GUEST_STORAGE_KEY, JSON.stringify({ version: 1, items: {}, bookmarks: { [`escapada:${ESCAPADAS[0]!.slug}`]: { kind: 'escapada', id: ESCAPADAS[0]!.slug, savedAt: '2026-12-11T10:00:00.000Z' } } }));
    setup({ local, path: '/guardadas' });
    expect(screen.queryByText('Todavía no guardaste ningún plan.')).not.toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Planes guardados' })).toBeInTheDocument();
    expect(screen.queryByRole('tab')).not.toBeInTheDocument();
    expect(document.querySelector('.empty-state')).toBeNull();
  });
});

describe('guardadas: quitar, deshacer y borrar datos', () => {
  it('quitar se puede deshacer', async () => {
    const { user } = setup({ path: '/idea/casa-arte' });
    await user.click(screen.getByRole('button', { name: /^Agregar a mi lista/ }));
    await user.click(screen.getByRole('link', { name: /Mi lista/ }));
    await user.click(screen.getByRole('button', { name: /Quitar “Arte en casa”/ }));
    expect(screen.queryByRole('link', { name: 'Arte en casa' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Deshacer' }));
    expect(screen.getByRole('link', { name: 'Arte en casa' })).toBeInTheDocument();
  });

  it('borrar datos pide confirmación, se puede cancelar y luego borra todo', async () => {
    const { user, local } = setup({ path: '/idea/casa-arte' });
    await user.click(screen.getByRole('button', { name: /^Agregar a mi lista/ }));
    await user.click(screen.getByRole('link', { name: /Mi lista/ }));

    await user.click(screen.getByRole('button', { name: 'Borrar mis datos de este dispositivo' }));
    expect(screen.getByText(/No se puede deshacer/)).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(screen.getByRole('button', { name: 'Borrar mis datos de este dispositivo' })).toHaveFocus();
    expect(screen.getByRole('link', { name: 'Arte en casa' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Borrar mis datos de este dispositivo' }));
    await user.click(screen.getByRole('button', { name: 'Sí, borrar todo' }));
    expect(screen.queryByRole('link', { name: 'Arte en casa' })).not.toBeInTheDocument();
    expect(local!.getItem(GUEST_STORAGE_KEY)).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent('borramos todo lo del sitio');
  });

  it('persiste entre recargas', async () => {
    const local = memoryStore();
    const first = setup({ local, path: '/idea/casa-calma' });
    await first.user.click(screen.getByRole('button', { name: /^Agregar a mi lista/ }));
    first.unmount();

    setup({ local, path: '/guardadas' });
    expect(screen.getByRole('link', { name: 'Calma en casa' })).toBeInTheDocument();
  });
});

describe('detalle: hecha y feedback', () => {
  it('marcar hecha muestra feedback opcional y se guarda', async () => {
    const { user, local } = setup({ path: '/idea/casa-equipo' });
    await user.click(screen.getByRole('button', { name: '¡La hicimos!' }));
    expect(screen.getByRole('heading', { name: '¿Qué tal estuvo?' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '¡Un golazo!' }));
    expect(screen.getByRole('button', { name: '¡Un golazo!' })).toHaveAttribute('aria-pressed', 'true');
    expect(local!.getItem(GUEST_STORAGE_KEY)).toContain('"feedback":"liked"');
  });
});

describe('compartir', () => {
  it('el menú trae las redes con el link de la idea y nada personal', async () => {
    const { user } = setup({ path: '/idea/casa-juego' });
    await user.click(screen.getAllByText(/^Compartir/)[0]!);
    await screen.findAllByRole('button', { name: 'Copiar link' });
    const menu = within(document.querySelector<HTMLElement>('.share-menu-list')!);
    for (const red of ['Facebook', 'Threads', 'Telegram', 'X']) {
      const link = menu.getByRole('link', { name: new RegExp(`^${red}`) });
      expect(decodeURIComponent(link.getAttribute('href')!)).toContain('/idea/casa-juego');
      expect(link.getAttribute('href')).not.toMatch(/budget|duration|seed/);
    }
  });

  it('sin portapapeles deja el link para copiar a mano', async () => {
    const prompt = vi.spyOn(window, 'prompt').mockReturnValue(null);
    const { user } = setup({ path: '/idea/casa-juego' });
    // user-event instala un stub de portapapeles: lo quitamos para simular un navegador sin API.
    Object.defineProperty(window.navigator, 'clipboard', { value: undefined, configurable: true });
    await user.click(screen.getAllByText(/^Compartir/)[0]!);
    await user.click((await screen.findAllByRole('button', { name: 'Copiar link' }))[0]!);
    expect(prompt).toHaveBeenCalledWith(expect.any(String), expect.stringContaining('/idea/casa-juego'));
    prompt.mockRestore();
  });

  it('con portapapeles copia y lo anuncia', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    const { user } = setup({ path: '/idea/casa-juego' });
    Object.defineProperty(window.navigator, 'clipboard', { value: { writeText }, configurable: true });
    await user.click(screen.getAllByText(/^Compartir/)[0]!);
    await user.click((await screen.findAllByRole('button', { name: 'Copiar link' }))[0]!);
    expect(await screen.findByText(/Link copiado/)).toBeInTheDocument();
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('/idea/casa-juego'));
  });
});

describe('accesibilidad básica', () => {
  it('tiene skip link, landmarks y nav con página actual', () => {
    setup({ path: '/guardadas' });
    expect(screen.getByRole('link', { name: 'Saltar al contenido' })).toHaveAttribute('href', '#contenido');
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Principal' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Mi lista/ })).toHaveAttribute('aria-current', 'page');
  });

  it('las opciones del selector son radios agrupados con leyenda', () => {
    setup({ path: '/ideas' });
    const group = screen.getByRole('group', { name: '¿Cuánto tiempo tienen?' });
    expect(within(group).getAllByRole('radio')).toHaveLength(4);
  });

  it('al cambiar de ruta el foco va al título', async () => {
    const { user } = setup();
    await user.click(within(screen.getByRole('navigation', { name: 'Principal' })).getByRole('link', { name: 'Agenda' }));
    expect(heading()).toHaveFocus();
  });
});

describe('bugs corregidos (iteración 5)', () => {
  it('“← Volver” en el detalle vuelve a la pantalla de origen', async () => {
    const { user } = setup({ path: '/idea/casa-arte' });
    await user.click(screen.getByRole('button', { name: /^Agregar a mi lista/ }));
    await user.click(screen.getByRole('link', { name: /Mi lista/ }));
    await user.click(screen.getByRole('link', { name: 'Arte en casa' }));
    expect(screen.getByRole('link', { name: '← Volver' })).toHaveAttribute('href', '/guardadas');
  });

  it('entrando directo al detalle, “← Volver” lleva a buscar planes', () => {
    setup({ path: '/idea/casa-arte' });
    expect(screen.getByRole('link', { name: '← Volver' })).toHaveAttribute('href', '/ideas');
  });

  it('el aviso de una pantalla se cierra al navegar a otra', async () => {
    const { user } = setup({ path: '/idea/casa-arte' });
    await user.click(screen.getByRole('button', { name: /^Agregar a mi lista/ }));
    expect(screen.getByRole('status')).toHaveTextContent('Para después');
    await user.click(within(screen.getByRole('navigation', { name: 'Principal' })).getByRole('link', { name: 'Agenda' }));
    expect(document.querySelector('.toast-message')).toHaveTextContent('');
  });
});
