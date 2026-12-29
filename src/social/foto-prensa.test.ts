import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de remotion sin tipos
import { dominioBase, fotoPrensa, paginaNombra } from '../../remotion/moldes/herramientas/auto-pieza.mjs';

// Fotos de prensa del organizador (dueño 21/12/2026): solo en la pieza de ese plan, con «Foto: prensa de X».
describe('foto de prensa', () => {
  it('compara sitios por dominio base, también los .com.ar y .gob.ar', () => {
    expect(dominioBase('https://www.teatrocolon.org.ar/es/prensa')).toBe('teatrocolon.org.ar');
    expect(dominioBase('https://linda.buenosaires.gob.ar/eventos/x')).toBe('buenosaires.gob.ar');
    expect(dominioBase('https://prensa.ccrecoleta.com/foto')).toBe('ccrecoleta.com');
  });

  it('frena la foto si su página no es del sitio de ninguna fuente de la pieza', async () => {
    const p = { url: 'https://otro.com/a.jpg', pagina: 'https://otro.com/prensa', de: 'Otro' };
    await expect(fotoPrensa(p, ['https://www.teatrocolon.org.ar/es/evento (leída 21/12)'], 'x.jpg')).rejects.toThrow(/ninguna fuente/);
  });

  it('pide la foto, la página y de quién es', async () => {
    await expect(fotoPrensa({ url: 'https://a.com/a.jpg' }, [], 'x.jpg')).rejects.toThrow(/necesita/);
  });
});

it('una página con un «%» suelto no frena la foto (28/12/2026), y el nombre vale codificado', () => {
  expect(paginaNombra('<a>100% gratis</a><img src="/m/foto.jpg">', 'foto.jpg')).toBe(true);
  expect(paginaNombra('<img src="/m/foto%20uno.jpg">', 'foto uno.jpg')).toBe(true);
  expect(paginaNombra('<img src="/m/otra.jpg">', 'foto.jpg')).toBe(false);
});
