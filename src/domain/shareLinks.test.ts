import { describe, expect, it } from 'vitest';
import { shareLinks, tagShareText, tagShareUrl, whatsappHref, withShareUtm } from './shareLinks';

const SITE = 'https://www.chehagamos.com';

describe('links para compartir (MED-05)', () => {
  it('withShareUtm: utm_source = canal, utm_medium=share y utm_campaign = tipo de página', () => {
    expect(withShareUtm('/agenda/abc', 'whatsapp', 'agenda')).toBe(`${SITE}/agenda/abc?utm_source=whatsapp&utm_medium=share&utm_campaign=agenda`);
    expect(withShareUtm('/idea/x', 'copy', 'idea')).toBe(`${SITE}/idea/x?utm_source=copy&utm_medium=share&utm_campaign=idea`);
    expect(withShareUtm('/idea/x', 'nativo', 'idea')).toContain('utm_source=nativo');
  });

  it('tagShareUrl: suma a una consulta existente, conserva el hash y no pisa una marca ya puesta', () => {
    expect(tagShareUrl(`${SITE}/mapa?tipo=parque`, 'whatsapp', 'mapa')).toBe(`${SITE}/mapa?tipo=parque&utm_source=whatsapp&utm_medium=share&utm_campaign=mapa`);
    expect(tagShareUrl(`${SITE}/x#a`, 'whatsapp', 'guia')).toBe(`${SITE}/x?utm_source=whatsapp&utm_medium=share&utm_campaign=guia#a`);
    const ya = `${SITE}/votar?p=l-1,l-2&utm_source=whatsapp&utm_medium=share&utm_campaign=votar`;
    expect(tagShareUrl(ya, 'whatsapp', 'otra')).toBe(ya);
  });

  it('tagShareText: marca todos los links del sitio del mensaje y deja el resto como está', () => {
    const t = tagShareText(`Che, mirá\n${SITE}/a\n• ${SITE}/b: otro https://example.com/c`, 'whatsapp', 'lista');
    expect(t).toContain(`${SITE}/a?utm_source=whatsapp&utm_medium=share&utm_campaign=lista\n`);
    expect(t).toContain(`${SITE}/b?utm_source=whatsapp&utm_medium=share&utm_campaign=lista: otro`);
    expect(t).toContain('https://example.com/c');
    expect(t).not.toContain('example.com/c?utm');
  });

  it('whatsappHref: wa.me con el link marcado como whatsapp', () => {
    const href = whatsappHref(`Che, ¿hagamos esto?\n${SITE}/agenda/abc`, 'agenda');
    expect(href.startsWith('https://wa.me/?text=')).toBe(true);
    expect(decodeURIComponent(href.split('text=')[1]!)).toBe(`Che, ¿hagamos esto?\n${SITE}/agenda/abc?utm_source=whatsapp&utm_medium=share&utm_campaign=agenda`);
  });

  it('el menú Compartir marca cada red con su propia fuente', () => {
    const links = shareLinks('/lugar/x', 'Texto', 'lugar');
    for (const l of links) expect(decodeURIComponent(l.href)).toContain(`utm_source=${l.network}&utm_medium=share&utm_campaign=lugar`);
  });
});
