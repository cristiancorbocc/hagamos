// Zonas seguras y buenas prácticas de cada red (dueño, 08/12/2026).
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
// @ts-expect-error módulo .mjs sin tipos
import { ZONAS, fueraDeZona, universalProblemas, zona } from '../../scripts/social/zonas-seguras.mjs';
import { SUBS as SUBS_REMOTION, ZONA } from '../../remotion/src/zonas';
// @ts-expect-error módulo .mjs sin tipos
import { avisosBuenasPracticas, cortarPorPalabra, ganchoAparte, recortarHashtags } from '../../scripts/social/buenas-practicas.mjs';

describe('zona universal', () => {
  it('es la más estricta de todas las redes (nada la tapa en TikTok, Reels, Shorts, Reels de Facebook ni historias)', () => {
    expect(universalProblemas('vertical')).toEqual([]);
  });
  it('9:16: de x=80 a x=880 y de y=290 a y=1360', () => {
    expect(zona('vertical')).toMatchObject({ x: 80, y: 290, x2: 880, y2: 1360 });
  });
  it('4:5: entra en el recorte 3:4 de la grilla (34 px por lado) y deja 90 px abajo', () => {
    const z = zona('feed');
    expect(z.x).toBeGreaterThanOrEqual(34);
    expect(1080 - z.x2).toBeGreaterThanOrEqual(34);
    expect(1350 - z.y2).toBeGreaterThanOrEqual(90);
  });
  it('Remotion lee los mismos números que las placas', () => {
    const u = ZONAS.vertical.universal;
    expect(ZONA).toMatchObject({ arriba: u.arriba, abajo: u.abajo, izq: u.izq, der: u.der, x2: 880, y2: 1360 });
    // Subtítulos apoyados en el borde de abajo de la zona y la escena por encima de ellos.
    expect(SUBS_REMOTION.abajo).toBeGreaterThanOrEqual(u.abajo);
    expect(SUBS_REMOTION.escenaConSubs).toBeGreaterThan(SUBS_REMOTION.abajo + 100);
  });
  it('fueraDeZona marca lo que pisa cada franja', () => {
    const z = zona('vertical');
    expect(fueraDeZona([{ nombre: 'ok', x: 80, y: 300, w: 800, h: 1000 }], z)).toEqual([]);
    const [p] = fueraDeZona([{ nombre: 'número', x: 70, y: 1400, w: 900, h: 300 }], z);
    expect(p).toMatch(/franja de abajo/);
    expect(p).toMatch(/botones de la derecha/);
    expect(p).toMatch(/borde izquierdo/);
  });
});

describe('placas dibujadas dentro de la zona', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'zonas-'));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  // Una placa de cada tipo, con la capa gráfica (número grande y mini-mapa: el 08/12 caían en la franja de abajo del
  // video) y títulos largos, en los cuatro estilos y en 4:5 y 9:16.
  const slides = [
    { kind: 'cover', title: 'Chacarita: no termines en la cuadra equivocada', subtitle: 'Tres paradas para una tarde larga' },
    { kind: 'item', title: 'El Cementerio de la Chacarita, el más grande', lines: ['Ahí descansa Carlos Gardel.', 'Entrada libre, confirmalo en la fuente.'], grafico: true, lugar: 'cementerio-chacarita', numero: 3 },
    { kind: 'item', title: 'El Imperio de la Pizza', lines: ['Frente a la estación Lacroze.'], grafico: true },
    { kind: 'closing', title: 'Guardalo antes de ir', subtitle: 'Más bodegones y bares en chehagamos.com' },
  ];
  for (const estilo of ['naranja', 'noche', 'papel']) {
    it(`estilo ${estilo}: nada fuera de la zona (4:5 y 9:16)`, async () => {
      // @ts-expect-error módulo .mjs sin tipos
      const { renderSlides } = await import('../../scripts/social/render.mjs');
      await renderSlides('2099-01-01', slides, dir, { estilo });
      await renderSlides('2099-01-01', slides, dir, { estilo, sub: 'animado', withMark: false, animated: true });
      const a = JSON.parse(readFileSync(`${dir}/2099-01-01/calidad.json`, 'utf8'));
      const b = JSON.parse(readFileSync(`${dir}/2099-01-01/animado/calidad.json`, 'utf8'));
      expect(a.zonaSegura).toEqual([]);
      expect(b.zonaSegura).toEqual([]);
      expect(b.zonas).toBe(ZONAS.version);
    }, 60_000);
  }
});

describe('buenas prácticas de cada red', () => {
  it('el título de Shorts se corta por palabra', () => {
    expect(cortarPorPalabra('Una tarde en San Telmo con antigüedades', 30)).toBe('Una tarde en San Telmo con');
    expect(cortarPorPalabra('Corto', 30)).toBe('Corto');
  });
  it('Facebook: quedan 3 hashtags', () => {
    expect(recortarHashtags('Plan de finde.\n\n#BuenosAires #Palermo #Gratis #Finde #Plan', 3)).toBe('Plan de finde.\n\n#BuenosAires #Palermo #Gratis');
  });
  it('gancho aparte: el primer renglón termina en una oración entera antes del "Ver más", sin cambiar palabras', () => {
    const t = `Barrio Chino sin la marea del finde. ${'Andá un martes temprano, comé en el patio y llevate algo dulce para el camino. '.repeat(3)}`.trim();
    const g = ganchoAparte(t, 125);
    const l1 = g.split('\n')[0];
    expect(l1.length).toBeLessThanOrEqual(125);
    expect(l1.startsWith('Barrio Chino sin la marea del finde.')).toBe(true);
    expect(l1.endsWith('.')).toBe(true);
    expect(g.replace('\n', ' ')).toBe(t);
    expect(ganchoAparte('Corto.', 125)).toBe('Corto.');
  });
  it('avisa (sin frenar) un gancho largo y pocos hashtags', () => {
    const avisos = (avisosBuenasPracticas({ instagram: { format: 'reel', caption: `${'a'.repeat(140)}\n#BuenosAires` }, tiktok: { format: 'video', caption: 'Corto #BA #Plan #Finde', title: 'x' } }) as string[]);
    expect(avisos.some((a: string) => a.startsWith('Instagram: el gancho'))).toBe(true);
    expect(avisos.some((a: string) => a.startsWith('Instagram: 1 hashtags'))).toBe(true);
    expect(avisos.some((a: string) => a.startsWith('TikTok'))).toBe(false);
  });
});
