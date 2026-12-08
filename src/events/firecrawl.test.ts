import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { ENDPOINT, MAX_CHARS, loadKey, pickMarkdown, scrapeBody, urlProblem } from '../../scripts/firecrawl-scrape.mjs';

describe('plan B de los curadores con Firecrawl', () => {
  it('toma la clave del entorno y, si no está, no inventa una', () => {
    expect(loadKey({ FIRECRAWL_API_KEY: ' fc-abc ' }, [])).toBe('fc-abc');
    expect(loadKey({}, ['no-existe.env'])).toBe('');
  });

  it('solo acepta páginas públicas por http(s)', () => {
    expect(urlProblem('https://complejoteatral.gob.ar/cartelera')).toBe('');
    expect(urlProblem('http://www.lujan.gob.ar/agenda')).toBe('');
    for (const u of ['file:///etc/passwd', 'https://localhost/x', 'http://127.0.0.1/', 'http://[::1]/', 'https://user:pw@sitio.com/', 'https://intranet/', 'nada'])
      expect(urlProblem(u), u).not.toBe('');
  });

  it('usa la API v2 (v1 se apagó el 10/12/2026)', () => {
    expect(ENDPOINT).toBe('https://api.firecrawl.dev/v2/scrape');
  });

  it('pide solo el Markdown del contenido principal, fresco y sin caché', () => {
    expect(scrapeBody('https://a.com')).toEqual({ url: 'https://a.com', formats: ['markdown'], onlyMainContent: true, maxAge: 0 });
    expect(scrapeBody('https://a.com', 3000).waitFor).toBe(3000);
  });

  it('devuelve el Markdown o un motivo claro', () => {
    expect(pickMarkdown({ success: true, data: { markdown: '# Cartelera', metadata: { statusCode: 200 } } })).toEqual({ markdown: '# Cartelera' });
    expect(pickMarkdown({ success: true, data: { markdown: '  ' } }).error).toMatch(/vacía/);
    expect(pickMarkdown({ success: true, data: { markdown: 'x', metadata: { statusCode: 404 } } }).error).toMatch(/404/);
    expect(pickMarkdown({ success: false, error: 'Payment required' }).error).toMatch(/sin éxito/);
    expect(pickMarkdown(null).error).toBeTruthy();
    expect(pickMarkdown({ success: true, data: { markdown: 'a'.repeat(MAX_CHARS + 10) } }).markdown).toMatch(/recortado/);
  });
});
