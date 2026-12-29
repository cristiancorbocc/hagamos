import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { abrirChromium, chromiumInstalado, decidirNavegador, esDireccionPrivada, hostEsPublico, htmlAMarkdown, leerConNavegador, urlPublicaProblema } from '../../scripts/lib/navegador-lector.mjs';

describe('htmlAMarkdown', () => {
  const html = `<main><h1>Cartelera &amp; más</h1><script>x=1</script><nav><a href="/m">Menú</a></nav>
    <p>Obra <strong>Hamlet</strong> en el <a href="/teatro/ciudad?x=1">Teatro Ciudad</a>.</p>
    <ul><li>Viernes 20 hs</li><li>Sábado 21 hs</li></ul>
    <table><tr><td>Sala</td><td>Azul</td></tr></table><a href="javascript:alert(1)">malo</a>
    <style>.a{}</style><footer>pie</footer></main>`;
  const md = htmlAMarkdown(html, 'https://sitio.com.ar/agenda/');
  it('arma títulos, párrafos, listas y links absolutos', () => {
    expect(md).toContain('# Cartelera & más');
    expect(md).toContain('**Hamlet**');
    expect(md).toContain('[Teatro Ciudad](https://sitio.com.ar/teatro/ciudad?x=1)');
    expect(md).toContain('- Viernes 20 hs');
    expect(md).toContain('Sala | Azul');
  });
  it('descarta scripts, menús, pies, estilos y links peligrosos', () => {
    expect(md).not.toMatch(/x=1<|Menú|pie|\.a\{|javascript:/);
    expect(md).toContain('malo');
  });
});

describe('seguridad de la URL', () => {
  it('rechaza lo que no es público', () => {
    expect(urlPublicaProblema('http://localhost/x')).not.toBe('');
    expect(urlPublicaProblema('http://127.0.0.1/')).not.toBe('');
    expect(urlPublicaProblema('file:///etc/passwd')).not.toBe('');
    expect(urlPublicaProblema('https://u:p@sitio.com/')).not.toBe('');
    expect(urlPublicaProblema('https://www.alternativateatral.com/')).toBe('');
  });
  it('detecta direcciones privadas y resuelve DNS sin red', async () => {
    for (const ip of ['10.0.0.5', '192.168.1.1', '172.20.0.1', '169.254.169.254', '127.0.0.1', '::1', 'fd00::1']) expect(esDireccionPrivada(ip)).toBe(true);
    expect(esDireccionPrivada('8.8.8.8')).toBe(false);
    expect(await hostEsPublico('malo.test', async () => [{ address: '10.1.1.1' }])).toBe(false);
    expect(await hostEsPublico('bueno.test', async () => [{ address: '93.184.216.34' }])).toBe(true);
    expect(await hostEsPublico('roto.test', async () => { throw new Error('ENOTFOUND'); })).toBe(false);
  });
  it('sin Chromium falla limpio con SIN_CHROMIUM', async () => {
    const bueno = async () => [{ address: '93.184.216.34' }];
    await expect(leerConNavegador('https://sitio-prueba.com/a', { robots: false, resolver: bueno, buscarChromium: () => '', importarPlaywright: async () => ({ chromium: { launch: async () => { throw new Error('Executable doesn\'t exist'); } } }) })).rejects.toMatchObject({ codigo: 'SIN_CHROMIUM' });
  });
});

describe('Chromium de la nube (29/12/2026: el lector gratis no arrancaba nunca ahí)', () => {
  const env = { PLAYWRIGHT_BROWSERS_PATH: '/pw' };
  const falta = new Error("browserType.launch: Executable doesn't exist at /pw/chromium_headless_shell-1255/chrome");
  it('encuentra el Chromium instalado más nuevo aunque no sea la versión que pide Playwright', () => {
    const hay = new Set(['/pw/chromium-1243/chrome-linux64/chrome', '/pw/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell', '/pw/chromium-1100/chrome-linux/chrome']);
    const unix = (r: string) => r.replaceAll('\\', '/'); // en Windows las rutas salen con la otra barra
    const existe = (r: string) => hay.has(unix(r));
    expect(unix(chromiumInstalado({ env, listar: () => ['ffmpeg-1011', 'firefox-1500', 'chromium-1100', 'chromium-1243', 'chromium_headless_shell-1243'], existe }))).toBe('/pw/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell');
    expect(unix(chromiumInstalado({ env, listar: () => ['chromium-1243', 'chromium-1100'], existe }))).toBe('/pw/chromium-1243/chrome-linux64/chrome');
    expect(unix(chromiumInstalado({ env, listar: () => ['firefox-1500'], existe }))).toBe('');
    expect(unix(chromiumInstalado({ env, listar: () => { throw new Error('ENOENT'); }, existe }))).toBe('');
  });
  it('si falta la versión exacta, abre la instalada; cualquier otro error sigue como error', async () => {
    const pedidos: Array<Record<string, unknown>> = [];
    const chromium = { launch: async (o: Record<string, unknown>) => { pedidos.push(o); if (!o.executablePath) throw falta; return 'navegador'; } };
    expect(await abrirChromium(chromium, () => '/pw/chromium-1243/chrome-linux64/chrome')).toBe('navegador');
    expect(pedidos).toHaveLength(2);
    expect(pedidos[1]).toEqual({ headless: true, executablePath: '/pw/chromium-1243/chrome-linux64/chrome' });
    await expect(abrirChromium(chromium, () => '')).rejects.toThrow(/Executable/);
    await expect(abrirChromium({ launch: async () => { throw new Error('se cerró solo'); } }, () => '/pw/x')).rejects.toThrow('se cerró solo');
  });
});

describe('cuándo usar el navegador', () => {
  it('no se usa si Firecrawl anda y hay permiso', () => {
    expect(decidirNavegador({ env: {}, hayClave: true, permiso: { ok: true } }).usar).toBe(false);
  });
  it('se usa sin clave, sin permiso, si falla o si se fuerza', () => {
    expect(decidirNavegador({ env: {}, hayClave: false }).usar).toBe(true);
    expect(decidirNavegador({ env: {}, hayClave: true, permiso: { ok: false, motivo: 'sin saldo' } }).motivo).toContain('sin saldo');
    expect(decidirNavegador({ env: {}, hayClave: true, fallo: 'HTTP 402' }).usar).toBe(true);
    expect(decidirNavegador({ env: { FIRECRAWL_SOLO_NAVEGADOR: '1' }, hayClave: true, permiso: { ok: true } }).usar).toBe(true);
  });
});
