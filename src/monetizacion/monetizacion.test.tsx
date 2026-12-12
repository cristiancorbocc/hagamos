// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { seoPages } from '../seo/meta';
import { matchRoute } from '../router';
import { ALL_MISSIONS } from '../content/catalog';
import { AfiliadoLink, DestacadoCard, ETIQUETA_AFILIADO, ETIQUETA_DESTACADO } from './Afiliado';
import { CIVITATIS_AFILIADO, civitatisUrl } from './config';

const URL_OK = 'https://www.civitatis.com/es/buenos-aires/';

describe('monetización (apagada por defecto)', () => {
  it('viene apagada', () => {
    expect(CIVITATIS_AFILIADO).toBe('');
    expect(civitatisUrl(URL_OK)).toBeNull();
  });

  it('link apagado no dibuja nada', () => {
    const { container } = render(<AfiliadoLink url={URL_OK}>Tour</AfiliadoLink>);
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
});
