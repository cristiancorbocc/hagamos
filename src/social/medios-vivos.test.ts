// Medios de redes fuera de git, fase A (12/12/2026): escritura doble en el Release `medios-vivos`, descarga antes del
// build, poda del Release y la fase B apagada. `gh` es un doble: ninguna prueba toca la red ni el Release de verdad.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
// @ts-expect-error módulo .mjs sin tipos
import { MEDIOS_SOLO_RELEASE, bajarMedios, esBinarioDeMedios, mediosLocales, nombreDeAsset, podarRelease, rutaDeAsset, stemDeAsset, subirMedios } from '../../scripts/social/medios-vivos.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { guardar } from '../../scripts/social/guardar.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { planDePoda, stemsPodables } from '../../scripts/social/podar-medios.mjs';

const carpetas: string[] = [];
afterEach(() => {
  for (const c of carpetas.splice(0)) rmSync(c, { recursive: true, force: true, maxRetries: 3 });
});
const tmp = () => {
  const d = mkdtempSync(join(tmpdir(), 'medios-vivos-test-'));
  carpetas.push(d);
  return d;
};
const escribir = (root: string, ruta: string, contenido = 'x') => {
  mkdirSync(dirname(join(root, ruta)), { recursive: true });
  writeFileSync(join(root, ruta), contenido);
};

/** Doble de `gh`: un Release con assets {nombre: contenido}; registra cada llamada. */
function ghFalso(inicial: Record<string, string> | null = {}, { falla = false }: { falla?: boolean } = {}) {
  const llamadas: string[][] = [];
  const subidos: { nombre: string; existia: boolean }[] = [];
  let release = inicial !== null;
  const assets = new Map(Object.entries(inicial ?? {}));
  const ids = new Map<string, number>();
  let proximoId = 100;
  const idDe = (n: string) => ids.get(n) ?? (ids.set(n, proximoId), proximoId++);
  const gh = (args: string[]) => {
    llamadas.push(args);
    if (falla) throw new Error('HTTP 500');
    const [a, b] = args;
    if (a === 'api' && args[1]?.includes('releases/tags/')) {
      if (!release) throw new Error('release not found');
      return '7\n';
    }
    if (a === 'release' && b === 'create') {
      release = true;
      return '';
    }
    if (a === 'api' && args.includes('--paginate')) return [...assets].map(([n, c]) => `${n}\t${c.length}\t${idDe(n)}`).join('\n');
    if (a === 'api' && args.includes('DELETE')) {
      const id = Number(args.at(-1)?.split('/').at(-1));
      for (const n of [...assets.keys()]) if (idDe(n) === id) assets.delete(n);
      return '';
    }
    if (a === 'release' && b === 'upload') {
      expect(args).toContain('--clobber');
      for (const f of args.slice(3).filter((x) => !x.startsWith('--'))) {
        const nombre = f.split(/[\\/]/).at(-1) as string;
        expect(existsSync(f)).toBe(true);
        subidos.push({ nombre, existia: assets.has(nombre) });
        assets.set(nombre, readFileSync(f, 'utf8'));
      }
      return '';
    }
    if (a === 'release' && b === 'download') {
      const dir = args[args.indexOf('--dir') + 1] as string;
      args.forEach((x, i) => {
        const p = args[i + 1] as string;
        if (x === '--pattern' && assets.has(p)) writeFileSync(join(dir as string, p), assets.get(p) as string);
      });
      return '';
    }
    throw new Error(`gh inesperado: ${args.join(' ')}`);
  };
  return { gh, llamadas, subidos, assets };
}
const HOY = '2026-12-12';
const sinLog = () => {};

describe('nombres de asset planos y reversibles', () => {
  it.each([
    ['v/2026-12-12.mp4', 'v__2026-12-12.mp4', '2026-12-12'],
    ['v/2026-12-12-9.mp4', 'v__2026-12-12-9.mp4', '2026-12-12-9'],
    ['p/2026-12-12/01.jpg', 'p__2026-12-12__01.jpg', '2026-12-12'],
    ['p/2026-12-12-3/portada.jpg', 'p__2026-12-12-3__portada.jpg', '2026-12-12-3'],
    ['p/2026-12-12/historia/01.png', 'p__2026-12-12__historia__01.png', '2026-12-12'],
  ])('%s ↔ %s', (rel, nombre, stem) => {
    expect(nombreDeAsset(rel)).toBe(nombre);
    expect(nombreDeAsset(`public/redes/${rel}`)).toBe(nombre);
    expect(rutaDeAsset(nombre)).toBe(rel);
    expect(stemDeAsset(nombre)).toBe(stem);
  });
  it('lo que no es un binario de una pieza no va al Release', () => {
    for (const rel of ['v/prueba.mp4', 'v/ejemplo-paseo.mp4', 'v/2026-12-12.calidad.json', 'v/2026-12-12.vtt', 'p/ejemplo-pov/01.jpg', 'p/2026-12-12/calidad.json', 'p/2026-12-12/mapa__x.png', 'otro/2026-12-12.mp4']) {
      expect(nombreDeAsset(rel)).toBeNull();
    }
    expect(rutaDeAsset('v__prueba.mp4')).toBeNull();
    expect(esBinarioDeMedios('public/redes/v/2026-12-12.mp4')).toBe(true);
    expect(esBinarioDeMedios('public/redes/v/2026-12-12.vtt')).toBe(false);
    expect(esBinarioDeMedios('content/social/cola/2026-12-12.json')).toBe(false);
  });
  it('mediosLocales toma las piezas de los últimos 3 días en adelante, las de hoy primero', () => {
    const root = tmp();
    for (const s of ['2026-12-08', '2026-12-09', '2026-12-12', '2026-12-13']) {
      escribir(root, `public/redes/v/${s}.mp4`);
      escribir(root, `public/redes/p/${s}/01.jpg`);
    }
    escribir(root, 'public/redes/v/prueba.mp4');
    const stems = [...new Set(mediosLocales({ root, hoy: HOY }).map((m: { stem: string }) => m.stem))];
    expect(stems).toEqual(['2026-12-13', '2026-12-12', '2026-12-09']);
  });
});

describe('subir: escritura doble en el Release', () => {
  const armar = () => {
    const root = tmp();
    escribir(root, 'public/redes/v/2026-12-12.mp4', 'video-nuevo');
    escribir(root, 'public/redes/p/2026-12-12/01.jpg', 'placa1');
    escribir(root, 'public/redes/p/2026-12-12/02.jpg', 'placa2');
    return root;
  };

  it('crea el Release si no existe y sube todo con nombres planos', () => {
    const root = armar();
    const f = ghFalso(null);
    const r = subirMedios({ root, gh: f.gh, hoy: HOY, log: sinLog });
    expect(r).toMatchObject({ ok: true, subidos: 3 });
    expect(f.llamadas.some((l) => l[0] === 'release' && l[1] === 'create' && l[2] === 'medios-vivos' && l.includes('--latest=false'))).toBe(true);
    expect([...f.assets.keys()].sort()).toEqual(['p__2026-12-12__01.jpg', 'p__2026-12-12__02.jpg', 'v__2026-12-12.mp4']);
  });

  it('solo sube lo que falta o cambió de tamaño (y pisa con --clobber)', () => {
    const root = armar();
    const f = ghFalso({ 'p__2026-12-12__01.jpg': 'placa1', 'v__2026-12-12.mp4': 'viejo' });
    const r = subirMedios({ root, gh: f.gh, hoy: HOY, log: sinLog });
    expect(r.subidos).toBe(2);
    expect(f.subidos).toEqual([
      { nombre: 'p__2026-12-12__02.jpg', existia: false },
      { nombre: 'v__2026-12-12.mp4', existia: true },
    ]);
    expect(f.assets.get('v__2026-12-12.mp4')).toBe('video-nuevo');
    // Segunda vez: nada que subir.
    f.subidos.length = 0;
    expect(subirMedios({ root, gh: f.gh, hoy: HOY, log: sinLog }).subidos).toBe(0);
    expect(f.subidos).toEqual([]);
  });

  it('--dry-run no crea ni sube nada', () => {
    const root = armar();
    const f = ghFalso(null);
    const r = subirMedios({ root, gh: f.gh, hoy: HOY, dryRun: true, log: sinLog });
    expect(r).toMatchObject({ ok: true, subidos: 0, faltan: 3, total: 3 });
    expect(f.llamadas.some((l) => l[0] === 'release')).toBe(false);
  });

  it('si el Release falla no tira: avisa y la publicación sigue como hoy (git tiene el binario)', () => {
    const root = armar();
    const avisos: string[] = [];
    const r = subirMedios({ root, gh: ghFalso({}, { falla: true }).gh, hoy: HOY, log: (m: string) => avisos.push(m) });
    expect(r.ok).toBe(false);
    expect(avisos.join('\n')).toMatch(/::warning::Medios vivos.*git sigue teniendo/);
  });

  it('el tope de tiempo corta entre lotes (lo de hoy sube primero) y el resto queda para la próxima', () => {
    const root = tmp();
    for (let i = 0; i < 25; i++) escribir(root, `public/redes/p/2026-12-12/${String(i + 1).padStart(2, '0')}.jpg`, `p${i}`);
    const f = ghFalso({});
    let t = 0;
    const r = subirMedios({ root, gh: f.gh, hoy: HOY, log: sinLog, topeSegundos: 1, ahora: () => (t += 700) });
    expect(r.subidos).toBe(20);
    expect(r.faltan).toBe(5);
  });
});

describe('bajar: antes del build del sitio', () => {
  it('baja lo que falta en public/redes y nunca pisa lo que ya está en el árbol', () => {
    const root = tmp();
    escribir(root, 'public/redes/v/2026-12-12.mp4', 'del-arbol');
    const f = ghFalso({ 'v__2026-12-12.mp4': 'del-release', 'p__2026-12-12__01.jpg': 'placa', 'p__2026-12-12__historia__01.png': 'historia' });
    const r = bajarMedios({ root, gh: f.gh, log: sinLog });
    expect(r).toMatchObject({ ok: true, bajados: 2 });
    expect(readFileSync(join(root, 'public/redes/v/2026-12-12.mp4'), 'utf8')).toBe('del-arbol');
    expect(readFileSync(join(root, 'public/redes/p/2026-12-12/01.jpg'), 'utf8')).toBe('placa');
    expect(readFileSync(join(root, 'public/redes/p/2026-12-12/historia/01.png'), 'utf8')).toBe('historia');
  });
  it('no trae el corte de YouTube (no se sirve en el sitio) y sí el de TikTok', () => {
    const root = tmp();
    const f = ghFalso({ 'v__2026-12-12.youtube.mp4': 'yt', 'v__2026-12-12.tiktok.mp4': 'tt' });
    expect(bajarMedios({ root, gh: f.gh, log: sinLog })).toMatchObject({ ok: true, bajados: 1 });
    expect(existsSync(join(root, 'public/redes/v/2026-12-12.tiktok.mp4'))).toBe(true);
  });
  it('sin Release o con el Release caído no tira y no baja nada', () => {
    const root = tmp();
    expect(bajarMedios({ root, gh: ghFalso(null).gh, log: sinLog })).toMatchObject({ ok: true, bajados: 0 });
    expect(bajarMedios({ root, gh: ghFalso({}, { falla: true }).gh, log: sinLog }).ok).toBe(false);
    expect(readdirSync(root)).toEqual([]);
  });
  it('--dry-run cuenta sin bajar', () => {
    const root = tmp();
    const f = ghFalso({ 'v__2026-12-12.mp4': 'x' });
    expect(bajarMedios({ root, gh: f.gh, dryRun: true, log: sinLog })).toMatchObject({ bajados: 0, faltan: 1 });
    expect(existsSync(join(root, 'public/redes/v/2026-12-12.mp4'))).toBe(false);
  });
});

describe('poda del Release', () => {
  it('borra los assets de las piezas podables y deja los demás', () => {
    const f = ghFalso({ 'v__2026-12-07.mp4': 'a', 'p__2026-12-07__01.jpg': 'b', 'v__2026-12-12.mp4': 'c', 'p__2026-12-12__01.jpg': 'd' });
    const r = podarRelease({ stems: ['2026-12-07'], gh: f.gh, log: sinLog });
    expect(r).toMatchObject({ ok: true, borrados: 2 });
    expect([...f.assets.keys()].sort()).toEqual(['p__2026-12-12__01.jpg', 'v__2026-12-12.mp4']);
  });
  it('--dry-run no borra; un Release caído no tira', () => {
    const f = ghFalso({ 'v__2026-12-07.mp4': 'a' });
    expect(podarRelease({ stems: ['2026-12-07'], gh: f.gh, dryRun: true, log: sinLog })).toMatchObject({ borrados: 0, faltan: 1 });
    expect(f.assets.size).toBe(1);
    expect(podarRelease({ stems: ['2026-12-07'], gh: ghFalso({}, { falla: true }).gh, log: sinLog }).ok).toBe(false);
  });
  it('la poda nunca incluye una pieza con una red pendiente de reintento', () => {
    const root = tmp();
    const post = { date: '2026-12-10', publishAt: '12:30', instagram: {}, tiktok: {} };
    const salio = (h: string) => ({ id: '1', at: `2026-12-10T${h}:00Z` });
    for (const stem of ['2026-12-10', '2026-12-10-3']) escribir(root, `content/social/cola/${stem}.json`, JSON.stringify(post));
    escribir(root, 'content/social/publicado/2026-12-10.json', JSON.stringify({ instagram: salio('15:30'), facebook: salio('15:31'), tiktok: salio('15:32') }));
    // La segunda salió en Instagram y TikTok; a Facebook no llegó y se la espera hasta agotar las 48 h.
    escribir(root, 'content/social/publicado/2026-12-10-3.json', JSON.stringify({ instagram: salio('15:30'), tiktok: salio('15:32') }));
    escribir(root, 'public/redes/v/2026-12-10-3.mp4');
    escribir(root, 'public/redes/v/2026-12-10.mp4');
    // Pasadas las 48 h del reintento, las dos se podan (la ventana de la segunda ya se agotó).
    const nowMs = Date.parse('2026-12-13T15:33:00Z');
    expect(stemsPodables({ nowMs, root, dias: 3 }).sort()).toEqual(['2026-12-10', '2026-12-10-3']);
    // Con una gracia corta (dias: 1) y dentro de las 48 h, la pieza sin Facebook no se toca (salioEnTodas solo la daría por hecha).
    expect(stemsPodables({ nowMs: Date.parse('2026-12-11T20:00:00Z'), root, dias: 1 })).toEqual(['2026-12-10']);
    expect(planDePoda({ nowMs, root, dias: 3 }).stems.sort()).toEqual(['2026-12-10', '2026-12-10-3']);
  });
});

describe('fase B: apagada, con su llave en una línea', () => {
  it('MEDIOS_SOLO_RELEASE está apagada (la fase A deja a git con los binarios)', () => {
    expect(MEDIOS_SOLO_RELEASE).toBe(false);
  });

  const commitDe = (soloRelease?: boolean) => {
    const root = tmp();
    const g = (...a: string[]) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', '-c', 'core.autocrlf=false', ...a], { cwd: root, encoding: 'utf8' }).trim();
    g('init', '--quiet', '-b', 'main');
    for (const [k, v] of [['user.name', 't'], ['user.email', 't@t'], ['commit.gpgsign', 'false'], ['core.autocrlf', 'false']] as [string, string][]) g('config', k, v);
    escribir(root, 'content/social/x.json', '{}');
    g('add', '-A');
    g('commit', '--quiet', '-m', 'inicio');
    escribir(root, 'public/redes/v/2026-12-12.mp4', 'video');
    escribir(root, 'public/redes/v/2026-12-12.vtt', 'WEBVTT');
    escribir(root, 'public/redes/v/2026-12-12.calidad.json', '{}');
    escribir(root, 'public/redes/p/2026-12-12/01.jpg', 'placa');
    escribir(root, 'public/redes/p/2026-12-12/calidad.json', '{}');
    // Sin remoto: el commit se hace igual y el push falla, que acá no importa.
    guardar({ cwd: root, mensaje: 'Redes: prueba', rutas: ['public/redes'], intentos: 1, esperar: () => {}, ...(soloRelease === undefined ? {} : { soloRelease }) });
    return g('show', '--name-only', '--format=', 'HEAD').split('\n').filter(Boolean).sort();
  };
  it('apagada: git commitea todo, binarios incluidos (como hoy)', () => {
    expect(commitDe()).toEqual(['public/redes/p/2026-12-12/01.jpg', 'public/redes/p/2026-12-12/calidad.json', 'public/redes/v/2026-12-12.calidad.json', 'public/redes/v/2026-12-12.mp4', 'public/redes/v/2026-12-12.vtt']);
  }, 60_000);
  it('prendida: los binarios de piezas no se commitean; los JSON y .vtt siguen en git', () => {
    expect(commitDe(true)).toEqual(['public/redes/p/2026-12-12/calidad.json', 'public/redes/v/2026-12-12.calidad.json', 'public/redes/v/2026-12-12.vtt']);
  }, 60_000);
});
