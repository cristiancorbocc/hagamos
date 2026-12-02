import { describe, expect, it } from 'vitest';
import { canonicalRedirect } from '../../functions/_middleware';
import { SITE_URL } from '../config/site';

describe('una sola dirección para el sitio', () => {
  it('la dirección vieja y la sin www redirigen a www.chehagamos.com conservando ruta y filtros', () => {
    expect(canonicalRedirect('https://hagamos.pages.dev/agenda/hoy?gratis=1')).toBe('https://www.chehagamos.com/agenda/hoy?gratis=1');
    expect(canonicalRedirect('https://chehagamos.com/blog/que-hacer-en-san-telmo')).toBe('https://www.chehagamos.com/blog/que-hacer-en-san-telmo');
    expect(canonicalRedirect('http://chehagamos.com/')).toBe('https://www.chehagamos.com/');
  });

  it('la dirección buena y las vistas previas no se tocan', () => {
    expect(canonicalRedirect('https://www.chehagamos.com/lugares')).toBeNull();
    expect(canonicalRedirect('https://abc123.hagamos.pages.dev/')).toBeNull();
  });

  it('coincide con la URL canónica del sitio', () => {
    expect(SITE_URL).toBe('https://www.chehagamos.com');
  });
});
