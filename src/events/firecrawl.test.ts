import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { ENDPOINT, MAX_CHARS, fetchRawHtml, leerCache, guardarCache, loadKey, textoDirecto, pickMarkdown, pickRawHtml, rawHtmlBody, scrapeBody, urlProblem } from '../../scripts/firecrawl-scrape.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { decidir, ritmoIdeal, saldoFirecrawl } from '../../scripts/lib/firecrawl-presupuesto.mjs';

describe('presupuesto de Firecrawl (dueño, 14/12/2026)', () => {
  const saldo = (restante: number) => ({ restante, plan: 1000, inicio: '2026-12-06T20:44:24Z', fin: '2027-01-06T20:44:24Z' });
  const base = { holgura: 25, base: { desde: '2026-12-14T17:00:00Z', saldo: 454 } };
  const ahora = Date.parse('2026-12-24T17:00:00Z');
  it('reparte parejo lo que quedaba en la base hasta el fin del período', () => {
    // del 14/12 al 06/01 son ~23,2 días; el 24/12 faltan ~13,2: deberían quedar ~258
    expect(ritmoIdeal(saldo(300), base, ahora)).toBeGreaterThan(250);
    expect(ritmoIdeal(saldo(300), base, ahora)).toBeLessThan(265);
  });
  it('el curador lee si va dentro del ritmo y espera si va adelantado', () => {
    expect(decidir(saldo(300), base, { ahora }).ok).toBe(true);
    const adelantado = decidir(saldo(200), base, { ahora });
    expect(adelantado.ok).toBe(false);
    expect(adelantado.motivo).toMatch(/adelantado/);
  });
  it('el robot de agenda tiene prioridad, pero frena en el piso', () => {
    expect(decidir(saldo(200), base, { ahora, prioridad: 'alta' }).ok).toBe(true);
    expect(decidir(saldo(5), base, { ahora, prioridad: 'alta' }).ok).toBe(false);
  });
  it('en un período nuevo el ritmo usa el plan completo', () => {
    const nuevo = { restante: 1000, plan: 1000, inicio: '2027-01-06T20:44:24Z', fin: '2027-02-06T20:44:24Z' };
    expect(ritmoIdeal(nuevo, base, Date.parse('2027-01-06T20:44:24Z'))).toBe(1000);
  });
  it('sin dato de saldo no frena, y la consulta del saldo no rompe si la API falla', async () => {
    expect(decidir(null, base).ok).toBe(true);
    expect(await saldoFirecrawl('k', async () => ({ ok: false }))).toBeNull();
    const ok = async () => ({ ok: true, json: async () => ({ data: { remainingCredits: 10, planCredits: 1000, billingPeriodStart: 'a', billingPeriodEnd: 'b' } }) });
    expect(await saldoFirecrawl('k', ok)).toMatchObject({ restante: 10, plan: 1000 });
  });
});

describe('lecturas gratis antes de Firecrawl', () => {
  it('usa la página directa si trae texto o eventos en JSON-LD, y no un cascarón de JavaScript', () => {
    const largo = '<p>' + 'Funciones de teatro en la sala principal. '.repeat(60) + '</p>';
    expect(textoDirecto(`<html><script>var x=1</script>${largo}</html>`)).toMatch(/Funciones de teatro/);
    expect(textoDirecto('<html><div id="root"></div><script src="app.js"></script></html>')).toBe('');
    const ld = '<script type="application/ld+json">{"@type":"TheaterEvent","name":"Obra"}</script><div id="root"></div>';
    expect(textoDirecto(ld)).toMatch(/TheaterEvent/);
  });
  it('la misma URL sale de la caché del día', () => {
    const url = `https://ejemplo.com.ar/cartelera-${Math.random()}`;
    expect(leerCache(url)).toBe('');
    guardarCache(url, 0, 'texto');
    expect(leerCache(url)).toBe('texto');
    expect(leerCache(url, 0, Date.now() + 21 * 3_600_000)).toBe('');
  });
});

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
    expect(scrapeBody('https://a.com')).toEqual({ url: 'https://a.com', formats: ['markdown'], onlyMainContent: true, maxAge: 0, location: { country: 'AR', languages: ['es-AR'] }, proxy: 'basic' });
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
    // Desde Argentina y nunca con el proxy reforzado (cobra hasta 5 créditos): dueño, 17/12/2026.
    expect(rawHtmlBody('https://a.com')).toMatchObject({ location: { country: 'AR' }, proxy: 'basic' });
  });

  it('explica por qué falla: sin créditos, página caída o vacía', async () => {
    const con = (status: number, json: unknown) => async () => ({ status, json: async () => json });
    await expect(fetchRawHtml('https://a.com', 'k', con(402, {}))).rejects.toThrow(/sin créditos/);
    await expect(fetchRawHtml('https://a.com', 'k', con(200, { success: true, data: { metadata: { statusCode: 403 } } }))).rejects.toThrow(/403/);
    expect(pickRawHtml({ success: true, data: { rawHtml: '' } }).error).toMatch(/vacía/);
    await expect(fetchRawHtml('http://127.0.0.1/', 'k', con(200, {}))).rejects.toThrow();
  });
});
