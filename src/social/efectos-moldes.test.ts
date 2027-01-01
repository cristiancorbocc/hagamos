// Dueño, 29/12/2026: «controlar el abuso [de] ese sonido como un bombo… tener una rotación de recursos para llamar la atención».
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { APERTURAS, DROPS, ENTRE_ACENTOS, ENTRE_BOMBOS, MAX_BOMBOS, MAX_POR_TIMBRE, PASES, TIMBRES, dropDe, paletaDe, planEfectos, semillaDe, type Evento } from '../../remotion/moldes/src/directorEfectos';

const dias = ['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03'];
const stems = dias.flatMap((d) => ['-3', '', '-6', '-7', '-8', '-4'].map((x) => d + x));
// Lo que un molde pedía antes: un cartel cada 0,7 s, pases y cierre.
const video: Evento[] = [
  { f: 0, rol: 'apertura' }, { f: 60, rol: 'clave' }, { f: 1100, rol: 'cierre' },
  ...Array.from({ length: 50 }, (_, i): Evento => ({ f: 20 + i * 21, rol: 'acento' })),
  ...Array.from({ length: 9 }, (_, i): Evento => ({ f: 100 + i * 105, rol: 'pase' })),
  { f: 300, rol: 'fijo', s: 'sello', v: 0.9 },
];

describe('director de efectos de los moldes', () => {
  it.each(stems)('%s: tres bombos como mucho y separados, contando el del drop', (stem) => {
    const semilla = semillaDe(stem);
    const plan = planEfectos(video, { drop: 450, semilla });
    const bombos = [...plan.filter((e) => e.s === 'golpe').map((e) => e.f), ...(dropDe(semilla).s === 'golpe' ? [450] : [])].sort((a, b) => a - b);
    expect(bombos.length).toBeLessThanOrEqual(MAX_BOMBOS);
    bombos.slice(1).forEach((b, i) => expect(b - bombos[i]!).toBeGreaterThanOrEqual(ENTRE_BOMBOS));
  });
  it('lo que aparece no suena siempre, ni siempre igual', () => {
    for (const stem of stems) {
      const semilla = semillaDe(stem);
      const nombres = paletaDe(semilla).map(([s]) => s);
      const ac = planEfectos(video.filter((e) => e.rol === 'acento'), { drop: null, semilla });
      expect(ac.length).toBeLessThanOrEqual(nombres.length * MAX_POR_TIMBRE);
      expect(new Set(ac.map((e) => e.s))).toEqual(new Set(nombres));
      ac.slice(1).forEach((e, i) => { expect(e.f - ac[i]!.f).toBeGreaterThanOrEqual(ENTRE_ACENTOS); expect(e.s).not.toBe(ac[i]!.s); });
    }
  });
  it('dos piezas seguidas no comparten timbres ni el recurso del drop', () => {
    const n = stems.map(semillaDe);
    n.slice(1).forEach((x, i) => {
      expect(x - n[i]!).toBe(1);
      expect(paletaDe(x).filter(([s]) => paletaDe(n[i]!).some(([z]) => z === s))).toEqual([]);
      expect(dropDe(x).tipo).not.toBe(dropDe(n[i]!).tipo);
    });
    expect(new Set(n.map((x) => dropDe(x).tipo)).size).toBe(DROPS.length);
  });
  it('todos los sonidos existen', () => {
    for (const s of new Set([...TIMBRES, ...PASES, ...APERTURAS.filter((x) => x !== null)].map((x) => x[0]).concat(DROPS.map((d) => d.s)))) expect(existsSync(`remotion/moldes/base/${s}.wav`), s).toBe(true);
  });
  it('ningún molde de la rotación vuelve a poner el bombo por su cuenta', () => {
    const auto = readFileSync('remotion/moldes/src/AutoRoot.tsx', 'utf8');
    const moldes = [...auto.matchAll(/conPotencia\((\w+) as any\)/g)].map((m) => new RegExp(`import \\{[^}]*\\b${m[1]}\\b[^}]*\\} from './(\\w+)'`).exec(auto)![1]!);
    expect(moldes.length).toBeGreaterThanOrEqual(12);
    const src = readdirSync('remotion/moldes/src');
    for (const m of new Set(moldes)) { expect(src).toContain(`${m}.tsx`); const t = readFileSync(`remotion/moldes/src/${m}.tsx`, 'utf8'); expect(t, m).not.toMatch(/golpe\.wav/); expect(t, m).toMatch(/<Efectos lista=/); }
  });
});
