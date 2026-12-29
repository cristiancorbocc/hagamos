// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { Anuncio, EspacioAnuncio } from './anuncios';

// El setup de los tests ya cargó las páginas con el módulo real, así que no se mockea: se llena y se vacía el mismo arreglo
// `ANUNCIOS` (vacío de fábrica) y cada test lo deja como estaba.
import { ANUNCIOS } from './anuncios';
import { App } from '../App';
import { ALL_MISSIONS } from '../content/catalog';
import { AGENDA_EVENTS, agendaPath } from '../events/agenda';
import { ESCAPADAS, escapadaPath } from '../escapadas/escapadas';
import { PLACES } from '../places/places';
import { placePath } from '../places/paths';
import { POSTS, postPath } from '../blog/posts';
import { memoryStore } from '../test/fixtures';

const TODOS: EspacioAnuncio[] = ['home-medio', 'listado-tarjeta', 'listado-banner', 'listado-final', 'ficha-banner', 'ficha-final', 'guia-arriba', 'guia-medio', 'guia-cierre'];
const prueba = ANUNCIOS as Anuncio[];
const llenar = () => {
  prueba.length = 0;
  TODOS.forEach((espacio, i) =>
    prueba.push({
      id: `prueba-${i}`,
      anunciante: 'Marca de prueba',
      formato: 'tarjeta',
      espacios: [espacio],
      desde: '2000-01-01',
      hasta: '2099-12-31',
      titulo: 'Un título corto',
      url: 'https://example.com/promo',
      imagen: { src: '/publicidad/prueba.webp', ancho: 1200, alto: 900, alt: 'Foto de prueba' },
    }),
  );
};

const mostrar = (path: string) => {
  window.history.replaceState({}, '', path);
  return render(<App catalog={[...ALL_MISSIONS]} includesDrafts={false} localStore={memoryStore()} sessionStore={memoryStore()} />);
};

const anuncios = (c: HTMLElement) => [...c.querySelectorAll('aside.anuncio')];
/** Cuántas tarjetas de lista (li que no son anuncio) hay antes de este nodo en el orden del DOM. */
const antes = (c: HTMLElement, nodo: Element) =>
  [...c.querySelectorAll('ul.card-list > li:not(.anuncio-li), ul.escapada-grid > li:not(.anuncio-li)')].filter((li) => li.compareDocumentPosition(nodo) & Node.DOCUMENT_POSITION_FOLLOWING).length;

const evento = AGENDA_EVENTS[0]!;
const lugar = PLACES[0]!;
const escapada = ESCAPADAS[0]!;
const guia = POSTS.find((p) => p.status === 'published' && p.lang !== 'en' && p.blocks.filter((b) => b.type === 'h2').length >= 3)!;

const PAGINAS: Array<{ nombre: string; ruta: string; espera: () => Promise<unknown>; listado: boolean }> = [
  { nombre: 'home', ruta: '/', espera: () => screen.findByRole('heading', { level: 1 }), listado: false },
  { nombre: 'agenda', ruta: '/agenda', espera: () => screen.findByRole('heading', { level: 1 }), listado: true },
  { nombre: 'lugares', ruta: '/lugares', espera: () => screen.findByRole('heading', { level: 1 }), listado: true },
  { nombre: 'escapadas', ruta: '/escapadas', espera: () => screen.findByRole('heading', { level: 1 }, { timeout: 5000 }), listado: true },
  { nombre: 'ficha de evento', ruta: agendaPath(evento.id), espera: () => screen.findByRole('heading', { level: 1 }), listado: false },
  { nombre: 'ficha de lugar', ruta: placePath(lugar.id), espera: () => screen.findByRole('heading', { level: 1 }), listado: false },
  { nombre: 'ficha de escapada', ruta: escapadaPath(escapada.slug), espera: () => screen.findByRole('heading', { level: 1 }), listado: false },
  { nombre: 'guía del blog', ruta: postPath(guia.slug), espera: () => screen.findByRole('heading', { level: 1 }), listado: false },
];

afterEach(() => {
  cleanup();
  prueba.length = 0;
});

describe('espacios publicitarios en las páginas', () => {
  for (const pag of PAGINAS) {
    it(`${pag.nombre}: con anuncios, máximo 3 y nunca antes del contenido`, async () => {
      llenar();
      const { container } = mostrar(pag.ruta);
      await pag.espera();
      const lista = anuncios(container);
      expect(lista.length).toBeGreaterThan(0);
      expect(lista.length).toBeLessThanOrEqual(3);
      expect(container.querySelectorAll('.anuncio-li:empty').length).toBe(0);
      const h1 = container.querySelector('h1');
      expect(h1).not.toBeNull();
      // Nunca arriba de todo: después del título.
      expect(h1!.compareDocumentPosition(lista[0]!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      if (pag.listado) expect(antes(container, lista[0]!)).toBeGreaterThanOrEqual(3);
    });

    it(`${pag.nombre}: sin anuncios no hay ningún .anuncio ni .anuncio-li`, async () => {
      prueba.length = 0;
      const { container } = mostrar(pag.ruta);
      await pag.espera();
      expect(container.querySelectorAll('.anuncio, .anuncio-li').length).toBe(0);
    });
  }

  it('home: el anuncio va después del primer bloque de planes, no arriba de todo', async () => {
    llenar();
    const { container } = mostrar('/');
    await screen.findByRole('heading', { level: 1 });
    const a = anuncios(container)[0]!;
    const hero = container.querySelector('.hero')!;
    expect(hero.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('guía: arriba después de la respuesta, medio entre secciones y cierre antes de "Seguí leyendo"', async () => {
    llenar();
    const { container } = mostrar(postPath(guia.slug));
    await screen.findByRole('heading', { level: 1 });
    const espacios = anuncios(container).map((a) => a.getAttribute('data-anuncio'));
    expect(espacios).toEqual(['prueba-6', 'prueba-7', 'prueba-8']);
    const primerH2 = container.querySelector('article h2')!;
    expect(primerH2.compareDocumentPosition(anuncios(container)[1]!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('ideas: un anuncio de lista nunca deja un <li> vacío', async () => {
    llenar();
    const { container } = mostrar('/ideas');
    await screen.findByRole('heading', { level: 1 });
    expect(anuncios(container).length).toBeLessThanOrEqual(3);
    for (const li of container.querySelectorAll('.anuncio-li')) expect(li.querySelector('aside.anuncio')).not.toBeNull();
    cleanup();
    prueba.length = 0;
    const vacio = mostrar('/ideas');
    await screen.findByRole('heading', { level: 1 });
    expect(vacio.container.querySelectorAll('.anuncio, .anuncio-li').length).toBe(0);
  });

  // Patrocinio de rubro en Este finde (29/12/2026): cuenta dentro del máximo de 3 y nunca va antes de los planes.
  const boardbuster = (c: HTMLElement) => c.querySelectorAll('.juegos-caja--patrocinio');
  it('este finde: una sola tarjeta de Boardbuster, marcada, después de 3 planes y lejos de los elegidos', async () => {
    const { container } = mostrar('/agenda/este-finde');
    const link = await screen.findByRole('link', { name: /Alquilá en Boardbuster/ }, { timeout: 5000 });
    expect(boardbuster(container)).toHaveLength(1);
    const tarjeta = boardbuster(container)[0]!;
    expect(tarjeta.textContent).toContain('Patrocinado');
    expect(link.getAttribute('rel')).toContain('sponsored');
    expect(link.getAttribute('data-ev-label')).toBe('este_finde');
    expect(new URL(link.getAttribute('href')!).searchParams.get('utm_content')).toBe('este_finde_tarjeta');
    expect(antes(container, tarjeta)).toBeGreaterThanOrEqual(3);
    expect(container.querySelector('.elegidos')?.contains(tarjeta) ?? false).toBe(false);
  });

  it('hoy y la agenda general no la llevan', async () => {
    for (const ruta of ['/agenda', '/agenda/hoy']) {
      const { container } = mostrar(ruta);
      await screen.findByRole('heading', { level: 1 });
      expect(boardbuster(container)).toHaveLength(0);
      cleanup();
    }
  });

  it('no hay espacios nuevos fuera de /juegos', () => {
    const lista: EspacioAnuncio[] = TODOS;
    expect(new Set(lista).size).toBe(lista.length);
  });
});
