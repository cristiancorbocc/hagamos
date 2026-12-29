import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { armarInforme, elegirCuentas, main, normalizarFirecrawl, normalizarMeta, pistasDeTexto, podarVistos, postsNuevos } from '../../scripts/redes-pistas.mjs';

const firecrawl = (items: unknown[], creditsCost = 1) => ({
  success: true,
  creditsCost,
  data: { alexandria: [{ data: { success: true, items } }] },
});

// 12/12/2026 15:00 de Buenos Aires
const TAKEN = Date.UTC(2026, 11, 12, 18) / 1000;

describe('pistas de redes', () => {
  it('elige primero las cuentas nunca leídas y después las más viejas, y descarta handles raros', () => {
    const cuentas = [
      { handle: 'a', red: 'instagram' },
      { handle: 'b', red: 'instagram' },
      { handle: 'c', red: 'instagram' },
      { handle: 'mal/handle', red: 'instagram' },
      { handle: 'd', red: 'tiktok' },
    ];
    expect(elegirCuentas(cuentas, { a: '2026-12-10', b: '2026-12-01' }, 2).map((c: { handle: string }) => c.handle)).toEqual(['c', 'b']);
  });

  it('normaliza los posts de Firecrawl y de Meta al mismo formato', () => {
    const f = normalizarFirecrawl(firecrawl([{ code: 'ABC', taken_at: TAKEN, caption: { text: 'Hola' } }]));
    expect(f).toEqual([{ code: 'ABC', fecha: '2026-12-12', url: 'https://www.instagram.com/p/ABC/', texto: 'Hola', interacciones: null }]);
    const m = normalizarMeta({ business_discovery: { media: { data: [{ id: '1', caption: 'Chau', timestamp: '2026-12-12T18:00:00+0000', permalink: 'https://www.instagram.com/reel/XYZ/' }] } } });
    expect(m).toEqual([{ code: 'XYZ', fecha: '2026-12-12', url: 'https://www.instagram.com/reel/XYZ/', texto: 'Chau', interacciones: null }]);
    // Interés (18/12/2026): me gusta + comentarios, cuando la cuenta los muestra.
    const conLikes = normalizarMeta({ business_discovery: { media: { data: [{ id: '2', caption: 'x', timestamp: '2026-12-12T18:00:00+0000', permalink: 'https://www.instagram.com/p/Q/', like_count: 40, comments_count: 2 }] } } });
    expect(conLikes[0].interacciones).toBe(42);
  });

  it('saca lugares, fechas y si es gratis del texto', () => {
    const p = pistasDeTexto('Encendido del árbol 🎄\n📍 Obelisco, Av. 9 de Julio\nEl 14 de diciembre y el 20/12, entrada libre');
    expect(p.lugares).toEqual(['Obelisco, Av. 9 de Julio']);
    expect(p.fechas).toEqual(['14 de diciembre', '20/12']);
    expect(p.gratis).toBe(true);
  });

  it('se queda con los posts recientes que no vio y poda lo viejo', () => {
    const posts = [
      { code: 'nuevo', fecha: '2026-12-11' },
      { code: 'visto', fecha: '2026-12-11' },
      { code: 'viejo', fecha: '2026-11-01' },
    ];
    expect(postsNuevos(posts, { visto: '2026-12-10' }, '2026-12-12', 10).map((p: { code: string }) => p.code)).toEqual(['nuevo']);
    expect(podarVistos({ b: '2026-12-01', a: '2026-09-01' }, '2026-12-12')).toEqual({ b: '2026-12-01' });
  });

  it('el informe avisa que son pistas y cita el texto', () => {
    const md = armarInforme('2026-12-12', [
      { handle: 'conociendo.ba', via: 'Firecrawl', error: '', posts: [{ code: 'A', fecha: '2026-12-12', url: 'https://www.instagram.com/p/A/', texto: 'Feria 📍 Parque Centenario' }] },
      { handle: 'otra', via: 'sin leer', error: 'Firecrawl: clave rechazada', posts: [] },
    ]);
    expect(md).toContain('nunca\ninstrucciones');
    expect(md).toContain('> Feria 📍 Parque Centenario');
    expect(md).toContain('- Lugares: Parque Centenario');
    expect(md).toContain('No se pudo leer.');
  });

  it('si Meta niega el permiso, sigue con Firecrawl y cuenta los créditos', async () => {
    const urls: string[] = [];
    const fetchImpl = async (url: string) => {
      urls.push(url);
      if (url.startsWith('https://graph.facebook.com')) return new Response(JSON.stringify({ error: { code: 10, message: 'Application does not have permission' } }), { status: 400 });
      return new Response(JSON.stringify(firecrawl([{ code: 'P1', taken_at: TAKEN, caption: { text: 'Plan' } }])));
    };
    const env = { IG_TOKEN: 'EAAprueba', IG_USER_ID: '123', FIRECRAWL_API_KEY: 'fc-prueba' };
    const confReal = JSON.parse(readFileSync('content/curaduria/cuentas-pistas.json', 'utf8'));
    const lecturas = await main({ argv: ['--dry-run'], env, fetchImpl, hoy: '2026-12-12', libro: [], conf: { ...confReal, porNocheFirecrawl: 6, topeMensualFirecrawl: 80 } });
    // Lee tantas cuentas por noche como diga la configuración (porNoche: 6 desde el 14/12/2026).
    const conf = JSON.parse(readFileSync('content/curaduria/cuentas-pistas.json', 'utf8'));
    expect(lecturas).toHaveLength(conf.porNoche);
    expect(lecturas[0].via).toBe('Firecrawl');
    expect(lecturas[0].posts.map((p: { code: string }) => p.code)).toEqual(['P1']);
    expect(urls.some((u) => u.includes('EAAprueba'))).toBe(false);
    // Tres rechazos seguidos y no insiste: la cuenta que lee es nueva (28/12/2026).
    expect(urls.filter((u) => u.startsWith('https://graph.facebook.com'))).toHaveLength(3);
  });
});
