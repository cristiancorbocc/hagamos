import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { ENDPOINT, MAX_CHARS, fetchRawHtml, loadKey, pickMarkdown, pickRawHtml, rawHtmlBody, scrapeBody, urlProblem } from '../../scripts/firecrawl-scrape.mjs';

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

describe('plan B del robot de agenda (HTML crudo)', () => {
  it('pide rawHtml sin caché y devuelve el HTML', async () => {
    let body = '';
    const fake = async (_u: string, init: { body: string }) => {
      body = init.body;
      return { status: 200, json: async () => ({ success: true, data: { rawHtml: '<html>ok</html>', metadata: { statusCode: 200 } } }) };
    };
    expect(await fetchRawHtml('https://palaciolibertad.gob.ar/agenda/', 'fc-x', fake)).toBe('<html>ok</html>');
    expect(JSON.parse(body)).toMatchObject({ formats: ['rawHtml'], maxAge: 0 });
    expect(rawHtmlBody('https://a.com').onlyMainContent).toBe(false);
  });

  it('explica por qué falla: sin créditos, página caída o vacía', async () => {
    const con = (status: number, json: unknown) => async () => ({ status, json: async () => json });
    await expect(fetchRawHtml('https://a.com', 'k', con(402, {}))).rejects.toThrow(/sin créditos/);
    await expect(fetchRawHtml('https://a.com', 'k', con(200, { success: true, data: { metadata: { statusCode: 403 } } }))).rejects.toThrow(/403/);
    expect(pickRawHtml({ success: true, data: { rawHtml: '' } }).error).toMatch(/vacía/);
    await expect(fetchRawHtml('http://127.0.0.1/', 'k', con(200, {}))).rejects.toThrow();
  });
});
