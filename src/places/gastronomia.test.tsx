// @vitest-environment jsdom
import { existsSync, readFileSync } from 'node:fs';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from '../App';
import { ALL_MISSIONS } from '../content/catalog';
import { PlacesPage, gastroFromQuery } from '../pages/PlacesPage';
import { RouterProvider } from '../router';
import { memoryStore } from '../test/fixtures';
// @ts-expect-error módulo JS de scripts sin tipos
import { coberturaMarkdown } from '../../scripts/gastronomia-cobertura.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { SENALES } from '../../scripts/lib/orquestador.mjs';
import { GASTRO_KINDS, OCASIONES, RUBROS, SELLOS, SELLOS_DE, coberturaGastro, enRubro, esGastronomia, ocasionesDe, selloDeTarjeta, sellosDe } from './gastronomia';
import { PLACES, groupOf, inGroup } from './places';
import { TYPE_PAGES, placesOfType } from './typePages';

afterEach(() => window.history.replaceState({}, '', '/'));

const lugar = (id: string) => PLACES.find((p) => p.id === id)!;

describe('gastronomía: datos', () => {
  it('cada sello es de un lugar de comer y beber de la guía, con fuente https', () => {
    for (const [id, sellos] of Object.entries(SELLOS_DE)) {
      const p = PLACES.find((x) => x.id === id);
      expect(p, id).toBeDefined();
      expect(esGastronomia(p!), id).toBe(true);
      for (const s of sellos) {
        expect(s.detalle.length, id).toBeGreaterThan(10);
        // Los rankings no tienen una lista única: cada lugar lleva la suya.
        const fuente = s.fuente ?? SELLOS.find((x) => x.id === s.sello)!.fuente;
        expect(fuente, `${id} ${s.sello}`).toMatch(/^https:\/\//);
      }
    }
  });

  it('están los 11 Bib Gourmand 2026 de la Ciudad', () => {
    const bib = Object.entries(SELLOS_DE).filter(([, s]) => s.some((x) => x.detalle.startsWith('Bib Gourmand')));
    expect(bib.map(([id]) => id).sort()).toEqual(['acido', 'ajo-negro', 'anafe', 'bis-bistro', 'caseros', 'chuchu', 'garabato-bistro', 'la-alacena-trattoria', 'mengano', 'mn-santa-ines', 'reliquia']);
  });

  it('están las cinco estrellas Michelin 2026 de la Ciudad y la tarjeta lo dice (dueño, 09/12/2026)', () => {
    const conEstrella = Object.entries(SELLOS_DE).filter(([, s]) => s.some((x) => /estrellas?, Guía Michelin/i.test(x.detalle)));
    expect(conEstrella.map(([id]) => id).sort()).toEqual(['aramburu', 'crizia', 'don-julio', 'han', 'trescha']);
    expect(selloDeTarjeta(lugar('aramburu'))).toBe('Dos estrellas Michelin');
    for (const id of ['crizia', 'don-julio', 'han', 'trescha']) expect(selloDeTarjeta(lugar(id)), id).toBe('Estrella Michelin');
  });

  it('los bares notables tienen su sello; el Bar de Rodney no está en el catálogo oficial', () => {
    for (const p of PLACES.filter((x) => x.kind === 'Bar notable')) expect(sellosDe(p).map((s) => s.sello), p.id).toContain('notable');
    expect(lugar('bar-de-rodney').kind).not.toBe('Bar notable');
    expect(sellosDe(lugar('bar-de-rodney'))).toEqual([]);
    // Un bodegón del catálogo también es Bar Notable, y los sellos van del más pesado al más liviano.
    expect(sellosDe(lugar('miramar')).map((s) => s.sello)).toEqual(['iconico', 'notable']);
  });

  it('todo lugar de comer y beber entra en un rubro, y cada rubro tiene 5 o más', () => {
    for (const p of PLACES.filter(esGastronomia)) expect(RUBROS.some((r) => enRubro(p, r.id)), p.id).toBe(true);
    for (const r of RUBROS) expect(PLACES.filter((p) => enRubro(p, r.id)).length, r.id).toBeGreaterThanOrEqual(5);
    expect(new Set(RUBROS.flatMap((r) => r.kinds))).toEqual(GASTRO_KINDS);
  });

  it('cada sello y cada ocasión dejan al menos 2 lugares', () => {
    for (const s of SELLOS) expect(PLACES.filter((p) => sellosDe(p).some((x) => x.sello === s.id)).length, s.id).toBeGreaterThanOrEqual(2);
    for (const o of OCASIONES) expect(PLACES.filter((p) => esGastronomia(p) && ocasionesDe(p).includes(o.id)).length, o.id).toBeGreaterThanOrEqual(2);
  });

  it('la tarjeta muestra un solo sello, el más pesado (en un bar notable, el tipo ya lo dice)', () => {
    expect(selloDeTarjeta(lugar('acido'))).toBe('Bib Gourmand');
    expect(selloDeTarjeta(lugar('don-julio'))).toBe('Estrella Michelin');
    expect(selloDeTarjeta(lugar('atte-pizzeria'))).toBe('50 Top Pizza');
    expect(selloDeTarjeta(lugar('miramar'))).toBe('Restaurante Icónico');
    expect(selloDeTarjeta(lugar('cafe-tortoni'))).toBe('Bar Notable');
    expect(selloDeTarjeta(lugar('los-galgos'))).toBeNull();
    expect(selloDeTarjeta(lugar('teatro-colon'))).toBeNull();
  });

  it('"Comer y beber" incluye los bares, que siguen en "Salir de noche"', () => {
    const bar = PLACES.find((p) => p.kind === 'Coctelería')!;
    expect(inGroup(bar, 'comer')).toBe(true);
    expect(inGroup(bar, 'noche')).toBe(true);
    expect(groupOf(bar.kind)).toBe('noche');
    expect(inGroup(lugar('teatro-colon'), 'comer')).toBe(false);
  });

  it('la página de Bares Notables sale del sello, no del tipo', () => {
    const notables = placesOfType(TYPE_PAGES.find((t) => t.slug === 'bares-notables')!).map((p) => p.id);
    expect(notables).toEqual(expect.arrayContaining(['cafe-tortoni', 'homero-manzi', 'miramar', 'los-galgos', 'el-boliche-de-roberto']));
    expect(notables).not.toContain('bar-de-rodney');
  });

  it('de la dirección solo entran valores conocidos', () => {
    expect(gastroFromQuery('?rubro=pizzerias&sello=michelin&ocasion=chicos&barrio=palermo')).toEqual({ rubro: 'pizzerias', sello: 'michelin', ocasion: 'chicos', barrio: 'Palermo' });
    expect(gastroFromQuery('?rubro=<script>&sello=x&ocasion=&barrio=zzz')).toEqual({ rubro: 'all', sello: 'all', ocasion: 'all', barrio: 'all' });
  });
});

describe('gastronomía: filtros de /lugares', () => {
  const abrir = (path: string) => {
    window.history.replaceState({}, '', path);
    render(
      <RouterProvider>
        <PlacesPage />
      </RouterProvider>,
    );
  };

  it('rubro a la vista y sello en el panel; lo que dejaría la lista vacía no se ofrece; todo queda en la dirección', async () => {
    const user = userEvent.setup();
    abrir('/lugares');
    expect(screen.queryByRole('group', { name: 'Rubro' })).toBeNull();
    await user.click(within(screen.getByRole('group', { name: 'Qué buscás' })).getByRole('button', { name: 'Comer y beber' }));
    await user.click(within(screen.getByRole('group', { name: 'Rubro' })).getByRole('button', { name: 'Pizzerías' }));
    expect(screen.getByRole('status')).toHaveTextContent(`${PLACES.filter((p) => p.kind === 'Pizzería').length} lugares`);
    expect(window.location.search).toBe('?tipo=comer&rubro=pizzerias');
    await user.click(screen.getByRole('button', { name: /^Filtros/ }));
    const sello = screen.getByRole('group', { name: 'Sello' });
    expect(within(sello).queryByRole('button', { name: 'Guía Michelin' })).toBeNull();
    await user.click(within(sello).getByRole('button', { name: 'Ranking internacional' }));
    expect(screen.getByRole('status')).toHaveTextContent('2 lugares');
    expect(screen.getByRole('article', { name: 'Atte. Pizzeria Napoletana' })).toHaveTextContent('50 Top Pizza');
    expect(window.location.search).toBe('?tipo=comer&rubro=pizzerias&sello=ranking');
    expect(screen.getByRole('button', { name: 'Filtros · 1' })).toBeInTheDocument();
  });

  it('un link con barrio y ocasión abre directo en "Comer y beber"', () => {
    abrir('/lugares?ocasion=clasicos&barrio=almagro');
    expect(within(screen.getByRole('group', { name: 'Qué buscás' })).getByRole('button', { name: 'Comer y beber' })).toHaveAttribute('aria-pressed', 'true');
    const esperados = PLACES.filter((p) => p.barrio === 'Almagro' && ocasionesDe(p).includes('clasicos'));
    expect(esperados.length).toBeGreaterThanOrEqual(4);
    expect(screen.getByRole('status')).toHaveTextContent(`${esperados.length} lugares`);
    for (const p of esperados) expect(screen.getByRole('article', { name: p.name })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Filtros · 2' })).toBeInTheDocument();
    expect(window.location.search).toBe('?tipo=comer&barrio=almagro&ocasion=clasicos');
  });

  it('el barrio filtra cualquier tipo de lugar y no se pierde al cambiarlo (27/12/2026)', async () => {
    const user = userEvent.setup();
    abrir('/lugares?tipo=noche&barrio=san-telmo');
    const enSanTelmo = PLACES.filter((p) => p.barrio === 'San Telmo');
    expect(screen.getByRole('button', { name: 'Filtros · 1' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Todo sobre San Telmo' })).toHaveAttribute('href', '/barrios/san-telmo');
    await user.click(within(screen.getByRole('group', { name: 'Qué buscás' })).getByRole('button', { name: 'Todo' }));
    expect(window.location.search).toBe('?barrio=san-telmo');
    expect(screen.getByRole('status')).toHaveTextContent(`${enSanTelmo.length} lugares`);
  });

  it('barrio en el panel; cambiar a una zona de la que no es lo suelta', async () => {
    const user = userEvent.setup();
    abrir('/lugares?tipo=comer');
    await user.click(screen.getByRole('button', { name: /^Filtros/ }));
    await user.selectOptions(screen.getByRole('combobox', { name: 'Barrio' }), 'Palermo');
    expect(screen.getByRole('status')).toHaveTextContent(`${PLACES.filter((p) => p.barrio === 'Palermo' && esGastronomia(p)).length} lugares`);
    expect(window.location.search).toBe('?tipo=comer&barrio=palermo');
    await user.click(screen.getByRole('button', { name: 'Zona Sur' }));
    expect(window.location.search).toBe('?zona=sur&tipo=comer');
  });

  it('salir de "Comer y beber" limpia sus filtros, y sin resultados hay salida', async () => {
    const user = userEvent.setup();
    abrir('/lugares?tipo=comer&rubro=heladerias&sello=michelin');
    expect(screen.getByRole('status')).toHaveTextContent('0 lugares con esos filtros');
    await user.click(screen.getByRole('button', { name: 'Ver todo para comer y beber' }));
    expect(window.location.search).toBe('?tipo=comer');
    await user.click(within(screen.getByRole('group', { name: 'Rubro' })).getByRole('button', { name: 'Bares' }));
    await user.click(within(screen.getByRole('group', { name: 'Qué buscás' })).getByRole('button', { name: 'Salir de noche' }));
    expect(window.location.search).toBe('?tipo=noche');
    expect(screen.queryByRole('group', { name: 'Rubro' })).toBeNull();
  });
});

describe('gastronomía: ficha', () => {
  it('muestra los sellos con su lista abierta y la pregunta de reconocimientos', () => {
    window.history.replaceState({}, '', '/lugares/miramar');
    render(<App catalog={[...ALL_MISSIONS]} includesDrafts={false} localStore={memoryStore()} sessionStore={memoryStore()} />);
    const sellos = screen.getByText('Sellos').closest('div')!;
    expect(within(sellos as HTMLElement).getByRole('link', { name: 'Restaurante Icónico de Buenos Aires' }).getAttribute('href')).toContain('turismo.buenosaires.gob.ar');
    expect(within(sellos as HTMLElement).getByRole('link', { name: 'Bar Notable de la Ciudad de Buenos Aires' }).getAttribute('href')).toContain('boletinoficial.buenosaires.gob.ar');
    expect(screen.getByText('¿Qué reconocimientos tiene Miramar?')).toBeInTheDocument();
  });
});

interface Candidato { id: string; nombre: string; rubro: string; barrio?: string; direccion?: string; sello?: string; fuentes: string[]; falta: string }
const CANDIDATOS = JSON.parse(readFileSync('content/gastronomia/candidatos.json', 'utf8')) as {
  candidatos: Candidato[];
  sellosPorConfirmar: { id: string; sello: string; falta: string }[];
};

describe('gastronomía: candidatos y cobertura', () => {
  it('cada candidato tiene rubro, fuente abierta y lo que le falta; nada de Google Maps', () => {
    const campos = new Set(['id', 'nombre', 'rubro', 'barrio', 'direccion', 'sello', 'fuentes', 'falta']);
    const ids = new Set<string>();
    for (const c of CANDIDATOS.candidatos) {
      expect(ids.has(c.id), c.id).toBe(false);
      ids.add(c.id);
      // Campos fijos: ni notas, estrellas ni opiniones copiadas de un mapa.
      expect(Object.keys(c).filter((k) => !campos.has(k)), c.id).toEqual([]);
      expect(PLACES.some((p) => p.id === c.id), `${c.id} ya está publicado: sale de candidatos`).toBe(false);
      expect(RUBROS.map((r) => r.id), c.id).toContain(c.rubro);
      if (c.sello) expect(SELLOS.map((s) => s.id), c.id).toContain(c.sello);
      expect(c.fuentes.length, c.id).toBeGreaterThan(0);
      for (const f of c.fuentes) expect(f, c.id).toMatch(/^https:\/\/(?!(?:www\.)?(?:google\.|goo\.gl|maps\.))/);
      expect(c.falta.length, c.id).toBeGreaterThan(20);
    }
  });

  it('los sellos por confirmar son de lugares publicados que todavía no lo tienen', () => {
    for (const s of CANDIDATOS.sellosPorConfirmar) {
      const p = PLACES.find((x) => x.id === s.id);
      expect(p, s.id).toBeDefined();
      expect(SELLOS.map((x) => x.id), s.id).toContain(s.sello);
      expect(sellosDe(p!).map((x) => x.sello), s.id).not.toContain(s.sello);
    }
  });

  it('el curador gastronómico tiene rol, bitácora con fecha y lugar en el parte del orquestador', () => {
    const s = SENALES.find((x: { id: string }) => x.id === 'curador-gastronomico');
    expect(s?.bitacora).toBe('content/gastronomia/bitacora.md');
    // Sin rutas propias (places.ts lo tocan varios agentes): la bitácora es la prueba de que corrió.
    expect(s?.rutas).toEqual([]);
    expect(readFileSync(s.bitacora, 'utf8')).toMatch(/^## \d{4}-\d{2}-\d{2} — /m);
    expect(existsSync('.claude/agents/curador-gastronomico.md')).toBe(true);
  });

  it('la cobertura arranca por los barrios con menos y suma los que solo tienen candidatos', () => {
    const c = coberturaGastro(PLACES);
    expect(c.total).toBe(PLACES.filter(esGastronomia).length);
    expect(c.barrios.every((b) => b.zona !== 'Escapadas')).toBe(true);
    expect(c.barrios[0]!.total).toBeLessThanOrEqual(c.barrios.at(-1)!.total);
    // Guía Michelin 2026: 5 con estrella, 12 recomendados cargados y 11 Bib Gourmand.
    expect(c.sellos.michelin).toBe(30);
    const md: string = coberturaMarkdown(c, RUBROS, SELLOS, { candidatos: [{ id: 'x', nombre: 'X', rubro: 'cafes', barrio: 'Barrio Nuevo', fuentes: ['https://example.com'], falta: 'todo' }], sellosPorConfirmar: [] }, '2026-12-09');
    expect(md).toContain('| Barrio Nuevo | — | 0 |');
    expect(md.indexOf('| Barrio Nuevo |')).toBeLessThan(md.indexOf(`| ${c.barrios.at(-1)!.barrio} |`));
    expect(md).toContain('Quedan menos de 20');
    expect(md).not.toMatch(/\bapp\b/i);
  });
});
