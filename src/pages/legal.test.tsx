// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import { ALL_MISSIONS } from '../content/catalog';
import { matchRoute } from '../router';
import { memoryStore } from '../test/fixtures';

const renderAt = (path: string) => {
  window.history.replaceState({}, '', path);
  return render(<App catalog={[...ALL_MISSIONS]} includesDrafts={false} localStore={memoryStore()} sessionStore={memoryStore()} />);
};

describe('páginas de confianza', () => {
  it('/publicidad: media kit, botón de mail con asunto fijo, sin precios ni formulario; se llega desde el pie', async () => {
    const { container } = renderAt('/publicidad');
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Publicitá en Che, hagamos');
    for (const name of ['Formatos', 'Qué medimos y te mandamos', 'Cómo empezar'])
      expect(screen.getByRole('heading', { name })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Escribinos para anunciar' }).getAttribute('href')).toMatch(
      /^mailto:chehagamos@gmail\.com\?subject=Publicidad%20en%20Che%2C%20hagamos&body=/,
    );
    expect(screen.getByRole('link', { name: /media kit/ })).toHaveAttribute('href', '/publicidad/media-kit-che-hagamos.pdf');
    expect(screen.getByRole('link', { name: /Especificaciones/ })).toHaveAttribute('href', '/publicidad/especificaciones-che-hagamos.pdf');
    const main = container.querySelector('article.legal')?.textContent ?? '';
    expect(main).toContain('Patrocinio de rubro');
    expect(main).not.toMatch(/\$\s?\d|\bapp\b/i);
    expect(container.querySelector('article.legal form')).toBeNull();
    expect(container.querySelector('footer a[href="/publicidad"]')).not.toBeNull();
  });

  it('rutas propias', () => {
    expect(matchRoute('/privacidad')).toEqual({ name: 'legal', page: 'privacidad' });
    expect(matchRoute('/quienes-somos')).toEqual({ name: 'legal', page: 'quienes-somos' });
    expect(matchRoute('/fotosbuenosaires')).toEqual({ name: 'legal', page: 'fotosbuenosaires' });
  });

  it('fotógrafos: qué buscamos, cómo mandar, el crédito y las condiciones; se llega desde el pie, no desde el menú', () => {
    renderAt('/fotosbuenosaires');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Mandanos tus fotos de Buenos Aires');
    for (const name of ['Qué fotos buscamos', 'Cómo mandarlas', 'Qué ganás', 'Términos y condiciones para fotógrafos'])
      expect(screen.getByRole('heading', { name })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'chehagamos@gmail.com' })).toHaveAttribute(
      'href',
      'mailto:chehagamos@gmail.com?subject=Fotos%20para%20Che%2C%20hagamos',
    );
    expect(screen.getByText(/no pagamos por las fotos/)).toBeInTheDocument();
    expect(screen.getByText(/en un plazo de 7 días/)).toBeInTheDocument();
    expect(screen.getByText('No hace falta que sean fotos artísticas.')).toBeInTheDocument();
    expect(screen.getByText(/Sin esa frase no podemos usar las fotos/)).toBeInTheDocument();
    expect(screen.getByText(/combinarlas con otras imágenes/)).toBeInTheDocument();
    expect(screen.getByText('tu Instagram y el link a tu portfolio')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toContainElement(screen.getByRole('link', { name: 'Mandanos tus fotos' }));
    expect(screen.getByRole('navigation', { name: 'Principal' })).not.toHaveTextContent('Mandanos tus fotos');
  });

  it('contacto: ruta propia, un motivo por asunto con el email existente, enlazada desde el pie', () => {
    expect(matchRoute('/contacto')).toEqual({ name: 'legal', page: 'contacto' });
    renderAt('/contacto');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Contacto');
    expect(screen.getByRole('link', { name: 'Propuestas comerciales' })).toHaveAttribute(
      'href',
      'mailto:chehagamos@gmail.com?subject=Propuesta%20comercial',
    );
    expect(screen.getByRole('link', { name: 'Organizás algo' })).toHaveAttribute('href', expect.stringContaining('Quiero%20sumar%20mi%20evento'));
    expect(screen.getByRole('contentinfo')).toContainElement(screen.getByRole('link', { name: 'Contacto' }));
    expect(screen.getByText(/guardamos tu contacto para seguir la/)).toBeInTheDocument();
  });

  it('quiénes somos dice que lo hace una IA, de dónde salen los datos y cómo contactarnos', () => {
    renderAt('/quienes-somos');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Quiénes somos');
    expect(screen.getByText(/ClaudiA, una inteligencia artificial/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'De dónde salen los datos' })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'chehagamos@gmail.com' }).length).toBeGreaterThan(0);
  });

  it('privacidad explica Analytics, cómo desactivarlo y los derechos; el pie enlaza las tres páginas', () => {
    renderAt('/privacidad');
    expect(screen.getByRole('heading', { name: 'Cómo desactivar la medición' })).toBeInTheDocument();
    expect(screen.getByText(/Ley 25.326/)).toBeInTheDocument();
    for (const name of ['Quiénes somos', 'Privacidad', 'Términos']) expect(screen.getAllByRole('link', { name }).length).toBeGreaterThan(0);
  });
});

describe('página en inglés', () => {
  it('responde primero, tiene tabla, imprescindibles con link a cada lugar y se enlaza con De visita', async () => {
    const { headTags, seoPages, renderDocument } = await import('../seo/meta');
    renderAt('/en');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Things to do in Buenos Aires');
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Teatro Colón' })).toHaveAttribute('href', '/en/places/teatro-colon');
    expect(document.documentElement.lang).toBe('en');
    const page = seoPages([], []).find((p) => p.path === '/en')!;
    expect(headTags(page)).toContain('hreflang="es-AR" href="https://www.chehagamos.com/de-visita"');
    expect(renderDocument('<html lang="es-AR"><head></head><body><div id="root"></div></body></html>', page, '')).toContain('<html lang="en">');
  });
});
