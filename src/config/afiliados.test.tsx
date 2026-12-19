// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LinkCivitatis } from '../components/LinkCivitatis';
import { CIVITATIS_AFILIADO } from '../monetizacion/config';
import { CIVITATIS_ESCAPADAS, CIVITATIS_PRODUCTOS, civitatisActivo, civitatisUrl } from './afiliados';

describe('afiliados: Civitatis', () => {
  it('sin código no hay link ni párrafo de privacidad', () => {
    expect(civitatisActivo('')).toBe(false);
    expect(civitatisUrl('buenos-aires', '')).toBeNull();
    const { container } = render(
      <LinkCivitatis producto="buenos-aires" pagina="de-visita" aid="">
        Ver tours
      </LinkCivitatis>,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('usa el mismo interruptor que el resto de la monetización', () => {
    expect(civitatisActivo()).toBe(CIVITATIS_AFILIADO.trim() !== '');
  });

  it('con código, agrega aid a la página verificada de Civitatis', () => {
    expect(civitatisUrl('tigre-barco', '123456')).toBe('https://www.civitatis.com/es/buenos-aires/excursion-tigre-barco/?aid=123456');
    for (const u of Object.values(CIVITATIS_PRODUCTOS)) expect(new URL(u).hostname).toBe('www.civitatis.com');
    for (const p of Object.values(CIVITATIS_ESCAPADAS)) expect(p && p in CIVITATIS_PRODUCTOS).toBe(true);
  });

  it('el link va marcado, con rel sponsored y medido como affiliate_click', () => {
    render(
      <LinkCivitatis producto="buenos-aires" pagina="de-visita" aid="123456">
        Ver tours
      </LinkCivitatis>,
    );
    const a = screen.getByRole('link', { name: /Ver tours/ });
    expect(a).toHaveAttribute('href', 'https://www.civitatis.com/es/buenos-aires/?aid=123456');
    expect(a.getAttribute('rel')).toContain('sponsored');
    expect(a).toHaveAttribute('data-ev', 'affiliate_click');
    expect(a).toHaveAttribute('data-ev-type', 'civitatis');
    expect(a).toHaveAttribute('data-ev-id', 'buenos-aires');
    expect(a).toHaveAttribute('data-ev-label', 'de-visita');
    expect(screen.getByText(/Enlace de afiliado/)).toBeInTheDocument();
  });

  it('en inglés dice Affiliate link', () => {
    render(
      <LinkCivitatis producto="day-trips-en" pagina="en-day-trips" lang="en" aid="123456">
        See day trips
      </LinkCivitatis>,
    );
    expect(screen.getByText(/Affiliate link/)).toBeInTheDocument();
  });
});
