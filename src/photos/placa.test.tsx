import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { BRAND, paletteFor } from '../../scripts/fotos-placa.mjs';
import { BrandPlaca } from '../components/BrandPlaca';
import { CardPhoto } from '../components/CardPhoto';
import { PLACES } from '../places/places';
import { placaTone } from './placa';

const HEX: Record<string, string> = { carbon: BRAND.carbon, amarillo: BRAND.amarillo, crema: BRAND.crema, naranja: BRAND.naranja };

describe('placa de marca (lo que no tiene foto)', () => {
  it('usa el mismo fondo que las placas de redes y OG para cada tipo de lugar', () => {
    for (const kind of new Set(PLACES.map((p) => p.kind))) expect(HEX[placaTone(kind)], kind).toBe(paletteFor(kind).bg);
  });

  it('es decorativa, sin crédito y con el tipo y el barrio', () => {
    const html = renderToStaticMarkup(<BrandPlaca kind="Bar notable" where="San Telmo" />);
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('brand-placa--carbon');
    expect(html).toContain('Bar notable');
    expect(html).toContain('San Telmo');
    expect(html).not.toMatch(/Commons|photo-credit/);
  });

  it('el crédito de las fotos es un © chico que igual dice autor y licencia a lectores de pantalla', () => {
    const html = renderToStaticMarkup(<CardPhoto src="/x.webp" />);
    expect(html).toMatch(/<span aria-hidden="true">©<\/span>/);
    expect(html).toContain('Foto: Wikimedia Commons (ver autor y licencia)');
    expect(html).toContain('href="/creditos-fotos#');
  });
});
