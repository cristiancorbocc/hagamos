// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { seoPages } from '../seo/meta';
import { matchRoute } from '../router';
import { ALL_MISSIONS } from '../content/catalog';
import { eventFromElement } from '../analytics/analytics';
import { AVISO_COMISION_ES, AfiliadoLink, ToursCivitatis, DestacadoCard, ETIQUETA_AFILIADO, AVISO_COMISION_EN, ETIQUETA_DESTACADO, ToursGuiados, ETIQUETA_PATROCINADO, PatrocinioJuegosCard } from './Afiliado';
import { CONTACT_EMAIL, PUBLICIDAD_ASUNTO, publicidadLink } from '../config/site';
import { FORMATOS_PUBLICIDAD } from '../pages/LegalPages';
import { CIVITATIS_AFILIADO, CIVITATIS_BA, CIVITATIS_POR_ESCAPADA, CIVITATIS_POR_LUGAR, GYG_BA, GYG_POR_LUGAR, GYG_TOUR_BA, PATROCINIO_JUEGOS, UTM_PATROCINIO, civitatisUrl, getYourGuideUrl, urlConUtm } from './config';

const URL_OK = 'https://www.civitatis.com/es/buenos-aires/';

describe('monetización', () => {
  it('Civitatis (28/12/2026): número de afiliado del dueño y la ubicación como campaña', () => {
    expect(CIVITATIS_AFILIADO).toBe('117587');
    expect(civitatisUrl(URL_OK, undefined, 'de_visita')).toBe(`${URL_OK}?aid=117587&cmp=de_visita`);
    expect(civitatisUrl(URL_OK, '')).toBeNull();
  });

  it('tarjeta de Civitatis: sponsored, comisión avisada y clic medido por partner y ubicación', () => {
    expect(render(<ToursCivitatis ubicacion="x" tour={CIVITATIS_BA} codigo="" />).container).toBeEmptyDOMElement();
    expect(render(<ToursCivitatis ubicacion="x" />).container).toBeEmptyDOMElement();
    render(<ToursCivitatis ubicacion="de_visita" tour={CIVITATIS_BA} />);
    const a = screen.getByRole('link', { name: new RegExp(CIVITATIS_BA.cta) });
    expect(a.getAttribute('rel')).toContain('sponsored');
    expect(eventFromElement(a)).toEqual({ name: 'affiliate_click', params: { content_type: 'civitatis', item_id: 'de_visita', label: undefined } });
    expect(screen.getByText(AVISO_COMISION_ES)).toBeInTheDocument();
  });

  it('Civitatis por ficha: solo lugares y escapadas que existen, links válidos y sin precios', async () => {
    const { PLACES } = await import('../places/places');
    const { ESCAPADAS } = await import('../escapadas/escapadas');
    for (const id of Object.keys(CIVITATIS_POR_LUGAR)) expect(PLACES.some((p) => p.id === id), id).toBe(true);
    for (const id of Object.keys(CIVITATIS_POR_ESCAPADA)) expect(ESCAPADAS.some((e) => e.slug === id), id).toBe(true);
    for (const t of [...Object.values(CIVITATIS_POR_LUGAR), ...Object.values(CIVITATIS_POR_ESCAPADA)]) {
      expect(civitatisUrl(t.url), t.url).toContain('aid=117587');
      expect(`${t.titulo} ${t.gancho} ${t.cta}`).not.toMatch(/[$€]|gratis/i);
    }
  });

  it('link apagado no dibuja nada', () => {
    const { container } = render(<AfiliadoLink url={URL_OK} codigo="">Tour</AfiliadoLink>);
    expect(container).toBeEmptyDOMElement();
  });

  it('link prendido: etiqueta visible, sponsored y código; no arma links a otros dominios', () => {
    render(<AfiliadoLink url={URL_OK} codigo="ABC123">Tour</AfiliadoLink>);
    const a = screen.getByRole('link', { name: 'Tour' });
    expect(a.getAttribute('rel')).toContain('sponsored');
    expect(a).toHaveAttribute('target', '_blank');
    expect(a.getAttribute('href')).toBe(`${URL_OK}?aid=ABC123`);
    expect(screen.getByText(ETIQUETA_AFILIADO)).toBeInTheDocument();
    expect(civitatisUrl('https://evil.example/?x=1', 'ABC123')).toBeNull();
    expect(civitatisUrl('http://www.civitatis.com/', 'ABC123')).toBeNull();
  });

  it('GetYourGuide (19/12/2026): partner_id del dueño, marcado en inglés, sponsored y solo hacia getyourguide.com', () => {
    expect(getYourGuideUrl(GYG_BA)).toBe(`${GYG_BA}?partner_id=UC0C4VT&utm_medium=online_publisher`);
    expect(getYourGuideUrl('https://evil.example/', 'X')).toBeNull();
    expect(getYourGuideUrl('http://www.getyourguide.com/', 'X')).toBeNull();
    const apagado = render(<ToursGuiados id="t" tour={GYG_TOUR_BA} codigo="" />);
    expect(apagado.container).toBeEmptyDOMElement();
    render(<ToursGuiados id="t" tour={GYG_TOUR_BA} />);
    const a = screen.getByRole('link', { name: new RegExp(GYG_TOUR_BA.cta) });
    expect(a.getAttribute('rel')).toContain('sponsored');
    expect(a.getAttribute('data-ev-type')).toBe('getyourguide');
    // Sin etiqueta gris (dueño 19/12/2026), pero la comisión siempre avisada.
    expect(screen.getByText(AVISO_COMISION_EN)).toBeInTheDocument();
    expect(AVISO_COMISION_EN).toMatch(/commission/);
  });

  it('GetYourGuide por ficha: solo lugares con página en inglés y solo URLs https de getyourguide.com', async () => {
    const { EN_PLACES } = await import('../places/en');
    for (const [id, t] of Object.entries(GYG_POR_LUGAR)) {
      expect(EN_PLACES[id], id).toBeDefined();
      expect(getYourGuideUrl(t.url), id).toContain('partner_id=');
      // Gancho con datos verdaderos y sin precios (regla de verdad del sitio).
      expect(`${t.titulo} ${t.gancho} ${t.cta}`, id).not.toMatch(/[$€]|\bUSD\b|\bARS\b|\bcheap|\bbest price/i);
    }
  });

  it('Destacado: sin datos no se ve; con datos lleva la etiqueta', () => {
    const vacio = render(<DestacadoCard destacado={null} />);
    expect(vacio.container).toBeEmptyDOMElement();
    render(<DestacadoCard destacado={{ nombre: 'Sala X', texto: 'Texto', url: 'https://example.com/' }} />);
    expect(screen.getByText(ETIQUETA_DESTACADO)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver más' }).getAttribute('rel')).toContain('sponsored');
  });

  it('la página /como-nos-financiamos existe con título y descripción', () => {
    expect(matchRoute('/como-nos-financiamos')).toEqual({ name: 'legal', page: 'como-nos-financiamos' });
    const p = seoPages(ALL_MISSIONS).find((x) => x.path === '/como-nos-financiamos');
    expect(p?.title).toMatch(/financia/i);
    expect(p?.description?.length).toBeGreaterThan(50);
    expect(`${p?.title} ${p?.description}`).not.toMatch(/\bapp\b/i);
  });

  it('/publicidad (17/12/2026): contacto solo por mail con el asunto que lee el robot, media kit y sin precios', () => {
    expect(matchRoute('/publicidad')).toEqual({ name: 'legal', page: 'publicidad' });
    const p = seoPages(ALL_MISSIONS).find((x) => x.path === '/publicidad');
    expect(p?.title).toMatch(/Publicit/);
    expect(publicidadLink()).toContain(`subject=${encodeURIComponent(PUBLICIDAD_ASUNTO)}`);
    expect(publicidadLink().startsWith(`mailto:${CONTACT_EMAIL}?`)).toBe(true);
    expect(FORMATOS_PUBLICIDAD.length).toBeGreaterThanOrEqual(6);
  });
});

describe('patrocinio de /juegos', () => {
  it('sin patrocinio no dibuja nada', () => {
    const { container } = render(<PatrocinioJuegosCard p={null} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('cupón en el texto, sin ticket, etiqueta Patrocinado y link sponsored con las 4 UTMs', () => {
    render(<PatrocinioJuegosCard p={PATROCINIO_JUEGOS} />);
    expect(screen.getByText(ETIQUETA_PATROCINADO)).toBeInTheDocument();
    expect(screen.getByText('CHEHAGAMOS')).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
    const a = screen.getByRole('link', { name: /Alquilá en Boardbuster/ });
    expect(a.getAttribute('rel')).toContain('sponsored');
    const u = new URL(a.getAttribute('href') ?? '');
    expect(u.hostname).toBe('boardbusterar.com');
    expect(Object.fromEntries(u.searchParams)).toEqual({ ...UTM_PATROCINIO });
    expect(urlConUtm('http://boardbusterar.com/')).toBeNull();
  });
});

describe('patrocinio en la guía de alquiler', () => {
  it('la tarjeta de la guía mide su ubicación en el utm_content y mantiene la etiqueta Patrocinado', () => {
    render(<PatrocinioJuegosCard p={PATROCINIO_JUEGOS} ubicacion="guia_alquiler" />);
    expect(screen.getByText(ETIQUETA_PATROCINADO)).toBeInTheDocument();
    const a = screen.getByRole('link', { name: /Alquilá en Boardbuster/ });
    expect(a.getAttribute('rel')).toContain('sponsored');
    expect(new URL(a.getAttribute('href') ?? '').searchParams.get('utm_content')).toBe('guia_alquiler_tarjeta');
  });
});
