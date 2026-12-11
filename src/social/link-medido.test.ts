// Links que la gente lee en los posts de Facebook y Threads y en la descripción de los Shorts de YouTube (dueño,
// 09/12/2026: «quedan horribles las utms»). El robot imprime www.chehagamos.com/fb/<ruta> (o /th/<ruta>, o /yt/<ruta>)
// y el sitio lo lleva con 302 a la ruta con la UTM de la red. Acá se controla que los dos lados digan lo mismo: todo
// link corto que arma el robot lo resuelve el middleware y llega exactamente a la URL con UTM que se usaba antes (los
// informes de GA4 siguen comparando).
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { linkDePost, UTM_POSTS } from '../../functions/_middleware';
import { matchRoute } from '../router';
// @ts-expect-error módulo JS de scripts sin tipos
import { REDES_MEDIDAS, SITE, conUtm, linkMedido, medirLinks, paginaDe, tieneLinkA } from '../../scripts/social/link-medido.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { fbText } from '../../scripts/social/publish.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { destinoDe } from '../../scripts/social/motivo-link.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { prepararThreads, threadsText } from '../../scripts/social/threads.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { youtubeText } from '../../scripts/social/captions.mjs';

const REDES = ['facebook', 'threads', 'youtube'] as const;
const COLA = 'content/social/cola';
const piezas = existsSync(COLA)
  ? readdirSync(COLA)
      .filter((f) => f.endsWith('.json'))
      .map((f) => ({ f, post: JSON.parse(readFileSync(`${COLA}/${f}`, 'utf8')) }))
      // Las piezas del dueño (piezaDelDueno, 11/12/2026) salen con su texto tal cual: no pasan por el link medido.
      .filter(({ post }) => typeof post.link === 'string' && !post.piezaDelDueno)
  : [];
const LINK_SITIO = /https:\/\/www\.chehagamos\.com\S*/g;

describe('link medido: el robot y el sitio dicen lo mismo', () => {
  it('mismas redes, prefijos y UTM en scripts/social/link-medido.mjs y en functions/_middleware.ts', () => {
    const delRobot = Object.fromEntries(Object.values(REDES_MEDIDAS as Record<string, { prefijo: string; utm: Record<string, string> }>).map((r) => [r.prefijo, r.utm]));
    expect(delRobot).toEqual(UTM_POSTS);
    expect(SITE).toBe('https://www.chehagamos.com');
  });

  it('cada link de la cola: corto, sin UTM a la vista, y el sitio lo lleva a la misma URL con UTM de antes', () => {
    expect(piezas.length).toBeGreaterThan(0);
    for (const { f, post } of piezas) {
      for (const red of REDES) {
        const corto = linkMedido(destinoDe(post), red);
        expect(corto, `${f} ${red}`).toMatch(new RegExp(`^https://www\\.chehagamos\\.com/${REDES_MEDIDAS[red].prefijo}/[a-z0-9]`));
        expect(corto, `${f} ${red}`).not.toContain('utm_');
        const destino = linkDePost(corto);
        expect(destino, `${f} ${red}`).toBe(conUtm(destinoDe(post), red));
        // Y esa ruta existe en el sitio (nunca un link corto a una página vacía).
        expect(matchRoute(new URL(destino!).pathname).name, `${f} ${red}`).not.toBe('not-found');
      }
    }
  });

  it('las secciones del sitio entran en el patrón (fichas, tipos, blog, barrios, filtros, inglés)', () => {
    for (const ruta of ['/agenda/cur-tango-gala-tango', '/agenda/hoy', '/lugares/tipo/museos', '/blog/piletas-en-buenos-aires-para-pasar-el-dia', '/barrios/san-telmo', '/recorridos/puerto-madero-y-costanera-sur', '/escapadas', '/mapa', '/arma-tu-salida?cuando=finde&con=amigos', '/en/places', '/juegos/desafio']) {
      for (const red of REDES) {
        const largo = `${SITE}${ruta}`;
        expect(linkDePost(linkMedido(largo, red)), `${ruta} ${red}`).toBe(conUtm(largo, red));
      }
    }
  });

  it('si la ruta no entra en el patrón, va el link largo con UTM: medido igual, nunca un corto que el sitio no resuelva', () => {
    for (const ruta of ['/', '/Lugares/X', '/lugares/pe%C3%B1a', '/redes/v/2026-12-10.mp4']) {
      const largo = `${SITE}${ruta}`;
      expect(linkMedido(largo, 'facebook'), ruta).toBe(conUtm(largo, 'facebook'));
      expect(linkMedido(largo, 'facebook'), ruta).toContain('utm_source=facebook');
    }
    expect(() => linkMedido(`${SITE}/agenda/hoy`, 'tiktok')).toThrow(/no tiene link medido/);
  });
});

describe('link medido: links dentro de un texto', () => {
  it('acorta cada link a una página del sitio y deja la puntuación que lo cierra afuera', () => {
    expect(medirLinks(`Más museos: ${SITE}/lugares/tipo/museos.`, 'facebook')).toBe(`Más museos: ${SITE}/fb/lugares/tipo/museos.`);
    expect(medirLinks(`(Mirá ${SITE}/agenda/hoy?gratis=1) y ${SITE}/blog/x, che`, 'threads')).toBe(`(Mirá ${SITE}/th/agenda/hoy?gratis=1) y ${SITE}/th/blog/x, che`);
    expect(medirLinks(`${SITE}/agenda/hoy?utm_source=instagram&gratis=1`, 'facebook')).toBe(`${SITE}/fb/agenda/hoy?gratis=1`);
  });

  it('la portada, los links de las bios, otros sitios y lo que no es link quedan como están', () => {
    for (const texto of [`Todo en ${SITE}`, `Todo en ${SITE}/`, `${SITE}/ig`, `${SITE}/fb`, 'Más en chehagamos.com', 'https://otro.example/agenda/hoy', `${SITE}/Lugares/X`]) {
      expect(medirLinks(texto, 'facebook'), texto).toBe(texto);
    }
  });

  it('es idempotente y un link corto de otra red se pasa a la red del post', () => {
    const una = medirLinks(`Más: ${SITE}/lugares/el-globo`, 'facebook');
    expect(medirLinks(una, 'facebook')).toBe(una);
    expect(medirLinks(`Más: ${SITE}/th/lugares/el-globo`, 'facebook')).toBe(una);
    expect(paginaDe(`${SITE}/fb/lugares/el-globo`)).toEqual({ ruta: '/lugares/el-globo', search: '', hash: '' });
  });

  it('reconoce la misma página aunque venga larga, corta, con UTM o con barra final; otra página o filtro, no', () => {
    const link = `${SITE}/lugares/el-globo`;
    for (const texto of [`Más: ${link}`, `Más: ${link}/.`, `Más: ${SITE}/fb/lugares/el-globo`, `${link}?utm_source=facebook`]) expect(tieneLinkA(texto, link), texto).toBe(true);
    for (const texto of [`Más: ${SITE}/lugares/el-imparcial`, `${link}?con=amigos`, 'Más en chehagamos.com', '']) expect(tieneLinkA(texto, link), texto).toBe(false);
  });
});

describe('los posts de la cola no muestran UTM', () => {
  it('Facebook: todo link al sitio es corto y medido, y el del plan aparece una sola vez', () => {
    for (const { f, post } of piezas) {
      const t = fbText(post);
      expect(t, f).not.toContain('utm_');
      const links = [...t.matchAll(LINK_SITIO)].map((m) => m[0].replace(/[.,;:!?)]+$/, ''));
      expect(links.length, f).toBeGreaterThan(0);
      for (const l of links) expect(linkDePost(l), `${f}: ${l}`).toMatch(/[?&]utm_source=facebook&utm_medium=social&utm_campaign=pagina$/);
      expect(links.filter((l) => tieneLinkA(l, destinoDe(post))).length, f).toBe(1);
    }
  });

  it('Threads: el post de texto no trae URL y la tarjeta lleva la UTM; el de video, el link corto en el texto', () => {
    for (const { f, post } of piezas) {
      if (post.threads?.skip) continue;
      const prep = prepararThreads(post, { stem: f, nowMs: Date.parse('2026-12-01T12:00:00Z'), hoy: '2026-12-01', agenda: [], historial: [] });
      expect(prep.payload.text, f).not.toMatch(/chehagamos\.com\/\S*utm_/);
      expect(prep.payload.link_attachment, f).toBe(conUtm(destinoDe(post), 'threads', f));
      const video = threadsText(post, { tarjeta: false });
      expect(video, f).not.toContain('utm_');
      // Un texto propio de la cola que ya trae su link lo deja como está (acortado y medido).
      if (!post.threads?.text) expect(video, f).toContain(linkMedido(destinoDe(post), 'threads'));
    }
  });

  it('YouTube: la descripción de cada Short muestra el link corto una sola vez y el sitio le pone la UTM de siempre', () => {
    let shorts = 0;
    for (const { f, post } of piezas) {
      const yt = youtubeText(post);
      if (!yt) continue;
      shorts += 1;
      expect(yt.description, f).not.toContain('utm_');
      const links = [...yt.description.matchAll(LINK_SITIO)].map((m) => m[0].replace(/[.,;:!?)]+$/, ''));
      for (const l of links) expect(linkDePost(l), `${f}: ${l}`).toMatch(/[?&]utm_source=youtube&utm_medium=social&utm_campaign=shorts$/);
      expect(links.filter((l) => tieneLinkA(l, destinoDe(post))).length, f).toBe(1);
    }
    expect(shorts).toBeGreaterThan(0);
  });
});
