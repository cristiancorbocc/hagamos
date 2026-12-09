// Guardar en main (redes.yml): commit + rebase + push con reintentos y los choques resueltos solos. 09/12/2026 a las
// 12:38: la corrida 48336646105 chocó al rebasear en "Guardar lo publicado y los datos" y el turno quedó sin guardar.
// Repos de git de verdad (temporales): un "origin" pelado y clones que hacen de corridas del robot o de otras sesiones.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { fusionarJson, guardar, textoJson, unir, unirPublicado } from '../../scripts/social/guardar.mjs';

const carpetas: string[] = [];
afterAll(() => {
  for (const c of carpetas) {
    try {
      rmSync(c, { recursive: true, force: true });
    } catch {
      /* Windows a veces no suelta los objetos de git: queda en la carpeta temporal */
    }
  }
});

const git = (cwd: string, ...args: string[]) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }).trim();
const sinEspera = { esperar: () => {} };

const ig = { id: '18510854905099823', permalink: 'https://www.instagram.com/reel/Dgu5rXoq07J/', at: '2026-12-09T15:29:02.198Z' };
const yt = { id: 'XoImPdG7Ysk', url: 'https://www.youtube.com/shorts/XoImPdG7Ysk', at: '2026-12-09T15:30:08.059Z' };
const fb = { id: '1933200814717533', format: 'reel', at: '2026-12-09T15:29:56.091Z' };
const tablero = (cambios: Record<number, string> = {}) =>
  `# Tablero\n\n${[1, 2, 3, 4, 5, 6].map((n) => cambios[n] ?? `línea ${n}`).join('\n')}\n`;
const feed = (entradas: object[]) => `${JSON.stringify({ actualizado: '2026-12-09', entradas }, null, 1)}\n`;

/** main con lo que escribe un turno, y una función para clonar "corridas". */
function repos() {
  const raiz = mkdtempSync(join(tmpdir(), 'guardar-redes-'));
  carpetas.push(raiz);
  const origen = join(raiz, 'origen.git');
  mkdirSync(origen);
  git(origen, 'init', '--quiet', '--bare');
  git(origen, 'symbolic-ref', 'HEAD', 'refs/heads/main');
  const configurar = (dir: string) => {
    const config: [string, string][] = [['user.name', 'prueba'], ['user.email', 'prueba@example.com'], ['commit.gpgsign', 'false'], ['core.autocrlf', 'false']];
    for (const [k, v] of config) git(dir, 'config', k, v);
  };
  const semilla = join(raiz, 'semilla');
  mkdirSync(semilla);
  git(semilla, 'init', '--quiet');
  configurar(semilla);
  git(semilla, 'checkout', '--quiet', '-b', 'main');
  escribir(semilla, 'content/social/datos/instagram.json', `${JSON.stringify({ fetchedAt: '2026-12-09T15:00:00.000Z', media: [{ id: '1', like_count: 0 }] }, null, 2)}\n`);
  escribir(semilla, 'content/social/publicado/2026-12-09.json', textoJson({ instagram: ig }, '{\n  "x": 1\n}\n'));
  escribir(semilla, 'content/social/tablero.md', tablero());
  escribir(semilla, 'content/social/feed_secuencia.json', feed([{ stem: '2026-12-09', estado: 'planificada' }, { stem: '2026-12-09-2', estado: 'planificada' }]));
  escribir(semilla, 'content/social/cola/2026-12-10-3.json', `${JSON.stringify({ date: '2026-12-10', publishAt: '15:30', texto: 'hola' }, null, 2)}\n`);
  escribir(semilla, 'public/redes/p/2026-12-09/01.jpg', Buffer.from([0, 1, 2, 3])); // con NUL: git lo trata como binario
  escribir(semilla, 'public/redes/v/2026-12-09.calidad.json', '{"lufs": -14}\n');
  git(semilla, 'add', '-A');
  git(semilla, 'commit', '--quiet', '-m', 'inicio');
  git(semilla, 'remote', 'add', 'origin', origen);
  git(semilla, 'push', '--quiet', 'origin', 'main');
  const clonar = (nombre: string) => {
    git(raiz, 'clone', '--quiet', '-c', 'core.autocrlf=false', origen, nombre);
    configurar(join(raiz, nombre));
    return join(raiz, nombre);
  };
  const enMain = (ruta: string) => git(origen, 'show', `main:${ruta}`);
  const existeEnMain = (ruta: string) => git(origen, 'ls-tree', '--name-only', 'main', '--', ruta) === ruta;
  return { origen, clonar, enMain, existeEnMain };
}

function escribir(dir: string, ruta: string, contenido: string | Buffer) {
  mkdirSync(dirname(join(dir, ruta)), { recursive: true });
  writeFileSync(join(dir, ruta), contenido);
}
const leerJson = (dir: string, ruta: string) => JSON.parse(readFileSync(join(dir, ruta), 'utf8'));

describe('choques de JSON: cada archivo con su regla', () => {
  it('registro de publicado: unión por red; lo que salió nunca se pisa con un omitido ni se pierde', () => {
    const main = { instagram: ig, youtube: yt };
    const corrida = { youtube: { omitido: 'regla de 4 h' }, facebook: fb };
    expect(unirPublicado(main, corrida)).toEqual({ instagram: ig, youtube: yt, facebook: fb });
    // Si los dos dicen que salió, queda lo de esta corrida (miniatura, lista de YouTube).
    expect(unirPublicado({ youtube: yt }, { youtube: { ...yt, portada: true } }).youtube.portada).toBe(true);
    expect(fusionarJson({}, main, corrida, 'content/social/publicado/2026-12-09.json').valor).toEqual({ instagram: ig, youtube: yt, facebook: fb });
  });

  it('métricas (fetchedAt): queda la bajada más nueva, entera, venga de main o de esta corrida', () => {
    const vieja = { fetchedAt: '2026-12-09T15:30:00.000Z', media: [{ id: '1', like_count: 5 }] };
    const nueva = { fetchedAt: '2026-12-09T15:40:00.000Z', media: [{ id: '1', like_count: 1 }, { id: '2', like_count: 0 }] };
    expect(fusionarJson(undefined, nueva, vieja, 'content/social/datos/instagram.json').valor).toBe(nueva);
    expect(fusionarJson(undefined, vieja, nueva, 'content/social/datos/instagram.json').valor).toBe(nueva);
  });

  it('listas con clave (stem, id): se une entrada por entrada; si los dos cambian el mismo valor, gana esta corrida', () => {
    const o = { entradas: [{ stem: 'a', estado: 'planificada' }, { stem: 'b', estado: 'planificada' }, { stem: 'c', estado: 'planificada' }] };
    const main = { entradas: [{ stem: 'a', estado: 'publicada' }, { stem: 'b', estado: 'retirada' }, { stem: 'c', estado: 'planificada' }, { stem: 'm', estado: 'nueva' }] };
    const corrida = { entradas: [{ stem: 'a', estado: 'planificada', familia: 'B' }, { stem: 'b', estado: 'publicada' }, { stem: 'n', estado: 'nueva' }] };
    // a: main cambió el estado y la corrida sumó la familia; b: los dos cambiaron el estado (gana la corrida);
    // c: la corrida la sacó y main no la tocó (sale); m y n: nuevas de cada lado (quedan las dos).
    expect(unir(o, main, corrida)).toEqual({
      entradas: [{ stem: 'a', estado: 'publicada', familia: 'B' }, { stem: 'b', estado: 'publicada' }, { stem: 'm', estado: 'nueva' }, { stem: 'n', estado: 'nueva' }],
    });
  });

  it('listas sin clave única (registros que solo crecen): suma lo de los dos lados sin repetir', () => {
    const uso = (clave: string, stem: string) => ({ clave, stem, date: stem.slice(0, 10) });
    const o = [uso('sitio:rosedal', '2026-12-02'), uso('sitio:rosedal', '2026-12-05')];
    const main = [...o, uso('sitio:tortoni', '2026-12-09')];
    const corrida = [o[1], uso('sitio:rosedal', '2026-12-09'), uso('sitio:tortoni', '2026-12-09')];
    // La corrida podó el uso viejo (sale) y sumó uno; el de Tortoni, que sumaron los dos, queda una sola vez.
    expect(unir(o, main, corrida)).toEqual([o[1], uso('sitio:tortoni', '2026-12-09'), uso('sitio:rosedal', '2026-12-09')]);
  });

  it('objetos: un borrado sin cambio del otro lado se respeta; un cambio le gana a un borrado', () => {
    expect(unir({ a: 1, b: 2, c: 3 }, { a: 1, c: 4 }, { a: 5, b: 2 })).toEqual({ a: 5, c: 4 });
    expect(unir(undefined, { a: 1, x: 1 }, { a: 2, y: 2 })).toEqual({ a: 2, x: 1, y: 2 });
  });

  it('el texto conserva la sangría y el salto final del archivo', () => {
    expect(textoJson({ a: [1] }, '{\n "b": 1\n}\n')).toBe('{\n "a": [\n  1\n ]\n}\n');
    expect(textoJson({ a: 1 }, '{"b":1}')).toBe('{\n  "a": 1\n}');
  });
});

describe('guardar en main (git de verdad)', { timeout: 60_000 }, () => {
  it('dos corridas chocan en métricas, registro, tablero y feed: la segunda guarda igual y no se pierde nada', () => {
    const { clonar, enMain } = repos();
    const a = clonar('corrida-a');
    const b = clonar('corrida-b'); // arrancó con el main de antes (como la corrida encolada del 09/12)
    escribir(a, 'content/social/datos/instagram.json', `${JSON.stringify({ fetchedAt: '2026-12-09T15:40:00.000Z', media: [{ id: '1', like_count: 1 }] }, null, 2)}\n`);
    escribir(a, 'content/social/publicado/2026-12-09.json', textoJson({ instagram: ig, youtube: yt }, '{\n  "x": 1\n}\n'));
    escribir(a, 'content/social/tablero.md', tablero({ 2: 'línea 2 (A)', 6: 'línea 6 (A)' }));
    escribir(a, 'content/social/feed_secuencia.json', feed([{ stem: '2026-12-09', estado: 'publicada' }, { stem: '2026-12-09-2', estado: 'planificada' }]));
    expect(guardar({ cwd: a, mensaje: 'Redes: turno A [skip ci]', rutas: ['content/social'], ...sinEspera })).toMatchObject({ ok: true, subido: true, commit: true });

    escribir(b, 'content/social/datos/instagram.json', `${JSON.stringify({ fetchedAt: '2026-12-09T15:30:00.000Z', media: [{ id: '1', like_count: 5 }] }, null, 2)}\n`);
    escribir(b, 'content/social/publicado/2026-12-09.json', textoJson({ instagram: ig, youtube: { omitido: 'regla de 4 h' }, facebook: fb }, '{\n  "x": 1\n}\n'));
    escribir(b, 'content/social/tablero.md', tablero({ 2: 'línea 2 (B)' }));
    escribir(b, 'content/social/feed_secuencia.json', feed([{ stem: '2026-12-09', estado: 'planificada' }, { stem: '2026-12-09-2', estado: 'publicada' }, { stem: '2026-12-09-3', estado: 'planificada' }]));
    const r = guardar({ cwd: b, mensaje: 'Redes: turno B [skip ci]', rutas: ['content/social'], ...sinEspera });
    expect(r).toMatchObject({ ok: true, subido: true, commit: true, intentos: 1 });
    // Lo unió el driver de JSON (con -X theirs a secas, el registro y las métricas quedaban como los de esta corrida).
    expect(r.resueltos).toEqual(
      expect.arrayContaining([
        'content/social/publicado/2026-12-09.json: registro unido por red',
        'content/social/datos/instagram.json: queda la bajada más nueva (2026-12-09T15:40:00.000Z)',
        'content/social/feed_secuencia.json: unión por clave',
      ]),
    );

    expect(JSON.parse(enMain('content/social/publicado/2026-12-09.json'))).toEqual({ instagram: ig, youtube: yt, facebook: fb });
    expect(JSON.parse(enMain('content/social/datos/instagram.json')).fetchedAt).toBe('2026-12-09T15:40:00.000Z');
    expect(enMain('content/social/tablero.md')).toBe(tablero({ 2: 'línea 2 (B)', 6: 'línea 6 (A)' }).trim());
    const feedMain = enMain('content/social/feed_secuencia.json');
    expect(JSON.parse(feedMain).entradas).toEqual([
      { stem: '2026-12-09', estado: 'publicada' },
      { stem: '2026-12-09-2', estado: 'publicada' },
      { stem: '2026-12-09-3', estado: 'planificada' },
    ]);
    expect(feedMain.startsWith('{\n "actualizado"')).toBe(true); // misma sangría que el archivo
    expect(git(b, 'status', '--porcelain')).toBe('');
  });

  it('borrado contra cambio: gana el borrado (una pieza retirada no revive), pero un registro de publicado nunca se borra', () => {
    const { clonar, existeEnMain, enMain } = repos();
    const sesion = clonar('sesion');
    const corrida = clonar('corrida');
    git(sesion, 'rm', '--quiet', 'content/social/cola/2026-12-10-3.json', 'content/social/publicado/2026-12-09.json');
    escribir(sesion, 'public/redes/p/2026-12-09/01.jpg', Buffer.from([0, 4, 5, 6]));
    git(sesion, 'commit', '--quiet', '-am', 'Sesión: retira la pieza y vuelve a dibujar la placa');
    git(sesion, 'push', '--quiet', 'origin', 'main');

    escribir(corrida, 'content/social/cola/2026-12-10-3.json', `${JSON.stringify({ date: '2026-12-10', publishAt: '15:30', texto: 'hola!' }, null, 2)}\n`);
    escribir(corrida, 'content/social/publicado/2026-12-09.json', textoJson({ instagram: ig, facebook: fb }, '{\n  "x": 1\n}\n'));
    git(corrida, 'rm', '--quiet', 'public/redes/p/2026-12-09/01.jpg'); // limpieza de placas viejas
    const r = guardar({ cwd: corrida, mensaje: 'Redes: turno [skip ci]', rutas: ['content/social', 'public/redes/p'], ...sinEspera });
    expect(r).toMatchObject({ ok: true, subido: true });
    expect(existeEnMain('content/social/cola/2026-12-10-3.json')).toBe(false);
    expect(existeEnMain('public/redes/p/2026-12-09/01.jpg')).toBe(false);
    expect(JSON.parse(enMain('content/social/publicado/2026-12-09.json'))).toEqual({ instagram: ig, facebook: fb });
    expect(r.resueltos.join('\n')).toMatch(/cola\/2026-12-10-3\.json: borrado/);
  });

  it('el mismo registro nuevo creado de los dos lados (registro por red ya en main): se unen las redes', () => {
    const { clonar, enMain } = repos();
    const registro = clonar('registro');
    const corrida = clonar('corrida');
    escribir(registro, 'content/social/publicado/2026-12-09-2.json', textoJson({ instagram: ig }, '{\n  "x": 1\n}\n'));
    git(registro, 'add', '-A');
    git(registro, 'commit', '--quiet', '-m', '[skip ci] Redes: registro de 2026-12-09-2 (instagram)');
    git(registro, 'push', '--quiet', 'origin', 'main');
    escribir(corrida, 'content/social/publicado/2026-12-09-2.json', textoJson({ instagram: { omitido: 'sin permalink' }, youtube: yt }, '{\n  "x": 1\n}\n'));
    const r = guardar({ cwd: corrida, mensaje: 'Redes: turno [skip ci]', rutas: ['content/social'], ...sinEspera });
    expect(r).toMatchObject({ ok: true, subido: true });
    expect(JSON.parse(enMain('content/social/publicado/2026-12-09-2.json'))).toEqual({ instagram: ig, youtube: yt });
  });

  it('binarios que cambiaron los dos (placas): gana esta corrida', () => {
    const { clonar, origen } = repos();
    const sesion = clonar('sesion');
    const corrida = clonar('corrida');
    escribir(sesion, 'public/redes/p/2026-12-09/01.jpg', Buffer.from([0, 9, 9]));
    git(sesion, 'commit', '--quiet', '-am', 'Sesión: placa');
    git(sesion, 'push', '--quiet', 'origin', 'main');
    escribir(corrida, 'public/redes/p/2026-12-09/01.jpg', Buffer.from([0, 7, 7, 7]));
    expect(guardar({ cwd: corrida, mensaje: 'Redes: placas', rutas: ['public/redes/p'], ...sinEspera })).toMatchObject({ ok: true, subido: true });
    expect([...execFileSync('git', ['show', 'main:public/redes/p/2026-12-09/01.jpg'], { cwd: origen })]).toEqual([0, 7, 7, 7]);
  });

  it('sube los commits de pasos anteriores que no llegaron a main y respeta lo que quedó sin commitear', () => {
    const { clonar, enMain, existeEnMain } = repos();
    const sesion = clonar('sesion');
    const corrida = clonar('corrida');
    // Un paso anterior commiteó placas pero su push falló.
    escribir(corrida, 'public/redes/p/2026-12-10/01.jpg', Buffer.from([1]));
    git(corrida, 'add', '-A');
    git(corrida, 'commit', '--quiet', '-m', 'Redes: placas que faltaban');
    // Mientras tanto, otra sesión empujó a main.
    escribir(sesion, 'content/social/cola/2026-12-11.json', '{"date": "2026-12-11"}\n');
    git(sesion, 'add', '-A');
    git(sesion, 'commit', '--quiet', '-m', 'Redes: cola de mañana');
    git(sesion, 'push', '--quiet', 'origin', 'main');
    // Un video armado sin subir (fuera de las rutas que guarda este paso) no se pierde.
    escribir(corrida, 'public/redes/v/2026-12-09.calidad.json', '{"lufs": -13}\n');
    escribir(corrida, 'content/social/datos/instagram.json', `${JSON.stringify({ fetchedAt: '2026-12-09T16:00:00.000Z', media: [] }, null, 2)}\n`);
    const r = guardar({ cwd: corrida, mensaje: 'Redes: turno [skip ci]', rutas: ['content/social'], ...sinEspera });
    expect(r).toMatchObject({ ok: true, subido: true });
    expect(existeEnMain('public/redes/p/2026-12-10/01.jpg')).toBe(true);
    expect(existeEnMain('content/social/cola/2026-12-11.json')).toBe(true);
    expect(JSON.parse(enMain('content/social/datos/instagram.json')).fetchedAt).toBe('2026-12-09T16:00:00.000Z');
    expect(leerJson(corrida, 'public/redes/v/2026-12-09.calidad.json')).toEqual({ lufs: -13 });
    expect(JSON.parse(enMain('public/redes/v/2026-12-09.calidad.json'))).toEqual({ lufs: -14 });
  });

  it('si otro empuja justo antes del push, vuelve a intentar sobre el main nuevo', () => {
    const { clonar, enMain } = repos();
    const otra = clonar('otra');
    const corrida = clonar('corrida');
    escribir(corrida, 'content/social/tablero.md', tablero({ 1: 'línea 1 (corrida)' }));
    const r = guardar({
      cwd: corrida,
      mensaje: 'Redes: turno [skip ci]',
      rutas: ['content/social'],
      ...sinEspera,
      antesDeSubir: (i: number) => {
        if (i !== 1) return;
        escribir(otra, 'content/social/tablero.md', tablero({ 5: 'línea 5 (otra)' }));
        git(otra, 'commit', '--quiet', '-am', 'otra');
        git(otra, 'push', '--quiet', 'origin', 'main');
      },
    });
    expect(r).toMatchObject({ ok: true, subido: true, intentos: 2 });
    expect(enMain('content/social/tablero.md')).toBe(tablero({ 1: 'línea 1 (corrida)', 5: 'línea 5 (otra)' }).trim());
  });

  it('sin cambios no commitea ni empuja nada', () => {
    const { clonar, origen } = repos();
    const corrida = clonar('corrida');
    const antes = git(origen, 'rev-parse', 'main');
    expect(guardar({ cwd: corrida, mensaje: 'x', rutas: ['content/social'], ...sinEspera })).toMatchObject({ ok: true, subido: false, commit: false });
    expect(git(origen, 'rev-parse', 'main')).toBe(antes);
  });
});
