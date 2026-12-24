// Registro por red (auditoría RED-01, 09/12/2026): lo que sale en cada red queda en main apenas responde. Un corte a
// mitad de turno, o una corrida que arrancó con el registro viejo, no hace repetir nada. Repos de git de verdad
// (temporales): un "origin" pelado y clones que hacen de corridas del robot, copiados de una semilla que se arma una
// sola vez por archivo.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { guardarEnMain, registrosSinSubir, rutaRegistro, salio, subirPendientes, textoRegistro, unirRegistro } from '../../scripts/social/registro.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { isDue } from '../../scripts/social/publish.mjs';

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

const git = (cwd: string, ...args: string[]) =>
  execFileSync('git', ['-c', 'user.name=prueba', '-c', 'user.email=prueba@example.com', '-c', 'commit.gpgsign=false', ...args], { cwd, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }).trim();

/**
 * La semilla: un main pelado (origen.git) con la carpeta de registros y datos, y un clon suyo. Se arma con git una sola
 * vez; cada prueba se lleva copias hechas con fs. Armar todo con git en cada prueba eran 8 procesos más por caso, y en
 * la compu del dueño (Windows) cada proceso de git tarda de 0,1 a 2 s según la carga (09/12/2026).
 */
function armarSemilla() {
  const dir = mkdtempSync(join(tmpdir(), 'registro-redes-semilla-'));
  carpetas.push(dir);
  const inicio = join(dir, 'inicio');
  mkdirSync(join(inicio, 'content/social/publicado'), { recursive: true });
  mkdirSync(join(inicio, 'content/social/datos'), { recursive: true });
  writeFileSync(join(inicio, 'content/social/publicado/.gitkeep'), '');
  writeFileSync(join(inicio, 'content/social/datos/instagram.json'), '{}\n');
  git(inicio, 'init', '--quiet', '-b', 'main');
  git(inicio, 'add', '-A');
  git(inicio, 'commit', '--quiet', '-m', 'inicio');
  git(dir, 'clone', '--quiet', '--bare', 'inicio', 'origen.git');
  git(dir, 'clone', '--quiet', 'origen.git', 'corrida');
  // Remoto relativo: cada copia del clon trae y empuja del origen.git que tiene al lado, nunca del de la semilla.
  git(join(dir, 'corrida'), 'remote', 'set-url', 'origin', '../origen.git');
  return { origen: join(dir, 'origen.git'), corrida: join(dir, 'corrida') };
}
let semilla: ReturnType<typeof armarSemilla>;

/**
 * Un main propio de la prueba (copia del de la semilla) y las corridas que arrancan con ese main tal cual (copias del
 * clon). Una corrida que arranca después de que main cambió sale de `clonar`: un `git clone` de verdad.
 */
function repos<C extends string>(...corridas: C[]) {
  const raiz = mkdtempSync(join(tmpdir(), 'registro-redes-'));
  carpetas.push(raiz);
  const origen = join(raiz, 'origen.git');
  cpSync(semilla.origen, origen, { recursive: true });
  const copias = {} as Record<C, string>;
  for (const nombre of corridas) {
    copias[nombre] = join(raiz, nombre);
    cpSync(semilla.corrida, copias[nombre], { recursive: true });
  }
  const clonar = (nombre: string) => {
    git(raiz, 'clone', '--quiet', origen, nombre);
    return join(raiz, nombre);
  };
  const enMain = (stem: string) => JSON.parse(git(origen, 'show', `main:${rutaRegistro(stem)}`));
  return { ...copias, origen, clonar, enMain };
}

const sinEspera = { esperar: () => {} };
const post = { date: '2026-12-09', publishAt: '12:30' };
const ig = { id: '18510854905099823', permalink: 'https://www.instagram.com/reel/Dgu5rXoq07J/', at: '2026-12-09T15:29:02.198Z' };
const tt = { publish_id: 'v_inbox_url~v2.7717326706168367125', mode: 'bandeja', format: 'video', at: '2026-12-09T15:29:45.454Z' };
const yt = { id: 'XoImPdG7Ysk', url: 'https://www.youtube.com/shorts/XoImPdG7Ysk', at: '2026-12-09T15:30:08.059Z' };

describe('registro por red: qué cuenta como "ya salió"', () => {
  it('salió = id del post, publish_id de TikTok o ids de las historias; un omitido o un error no', () => {
    expect([salio(ig), salio(tt), salio({ ids: ['1'] }), salio({ omitido: '4 h' }), salio({ error: 'x' }), salio(undefined)]).toEqual([true, true, true, false, false, false]);
  });

  it('lo que main sabe que salió nunca se pisa con un omitido, un error o nada', () => {
    const enMain = { instagram: ig, youtube: yt };
    const local = { youtube: { omitido: 'regla de 4 h' }, threads: { omitido: 'repetido' }, facebook: { id: 'fb1' } };
    expect(unirRegistro(enMain, local)).toEqual({ instagram: ig, youtube: yt, threads: { omitido: 'repetido' }, facebook: { id: 'fb1' } });
    // Si los dos dicen que salió, queda lo de esta corrida (miniatura y lista de YouTube, por ejemplo).
    expect(unirRegistro({ youtube: yt }, { youtube: { ...yt, portada: true } }).youtube.portada).toBe(true);
  });
});

// 120 s por prueba y para la semilla, a propósito. Aun con la semilla compartida, la prueba más larga lanza 22 procesos
// de git (antes 32). En la compu del dueño (Windows), con la suite entera y otras sesiones corriendo a la vez, cada
// proceso llegó a tardar 1,4 a 2 s: los 30 s de vitest rompían el npm run check local (09/12/2026). En Linux (CI y
// robots) tarda mucho menos.
const ESPERA_GIT = 120_000;

describe('registro por red en main (git de verdad)', { timeout: ESPERA_GIT }, () => {
  beforeAll(() => {
    semilla = armarSemilla();
  }, ESPERA_GIT);

  it('cada red queda en main apenas responde, sin tocar el árbol de trabajo ni la rama local', () => {
    const { origen, corrida, enMain } = repos('corrida');
    writeFileSync(join(corrida, 'content/social/datos/instagram.json'), '{"a medio guardar":true}\n');
    const r = guardarEnMain('2026-12-09', { instagram: ig }, { cwd: corrida, motivo: 'instagram', ...sinEspera });
    expect(r).toMatchObject({ ok: true, subido: true });
    expect(enMain('2026-12-09')).toEqual({ instagram: ig });
    // El archivo local queda igual que main (el guardado final del turno no choca con él).
    expect(readFileSync(join(corrida, rutaRegistro('2026-12-09')), 'utf8')).toBe(textoRegistro({ instagram: ig }));
    // Los datos siguen sin commitear y HEAD no se movió: nada más del robot viajó con el registro.
    expect(git(corrida, 'status', '--porcelain', '--', 'content/social/datos')).toContain('instagram.json');
    expect(git(corrida, 'log', '--oneline')).not.toContain('registro');
    expect(git(origen, 'show', 'main:content/social/datos/instagram.json')).toBe('{}');
    // Sin CI ni build de Cloudflare: la marca va al principio del mensaje.
    expect(git(origen, 'log', '-1', '--format=%s', 'main')).toBe('[skip ci] Redes: registro de 2026-12-09 (instagram)');
  });

  it('un corte a mitad de turno no hace repetir nada: la corrida siguiente solo publica lo que faltaba', () => {
    const { primera, clonar } = repos('primera');
    // Instagram y TikTok responden; la corrida se corta antes de Facebook y nunca llega al guardado final.
    let pub: Record<string, object> = {};
    for (const [red, valor] of [['instagram', ig], ['tiktok', tt]] as const) pub = guardarEnMain('2026-12-09', { ...pub, [red]: valor }, { cwd: primera, motivo: red, ...sinEspera }).registro;
    const siguiente = clonar('siguiente');
    const visto = JSON.parse(readFileSync(join(siguiente, rutaRegistro('2026-12-09')), 'utf8'));
    const ahora = { date: '2026-12-09', time: '12:42' };
    expect(isDue(post, visto.instagram, ahora)).toBe(false);
    expect(isDue(post, visto.tiktok, ahora)).toBe(false);
    expect(isDue(post, visto.facebook, ahora)).toBe(true);
    expect(isDue(post, visto.youtube, ahora)).toBe(true);
  });

  it('una corrida que arrancó con el registro viejo trae lo de main antes de publicar (09/12, 12:30)', () => {
    // La vieja se encoló antes de que la primera guardara: las dos arrancan con el main de antes.
    const { vieja, primera, enMain } = repos('vieja', 'primera');
    guardarEnMain('2026-12-09', { instagram: ig, youtube: yt }, { cwd: primera, ...sinEspera });
    expect(existsSync(join(vieja, rutaRegistro('2026-12-09')))).toBe(false);
    const r = guardarEnMain('2026-12-09', {}, { cwd: vieja, motivo: 'antes de publicar', ...sinEspera });
    expect(r).toMatchObject({ ok: true, subido: false });
    expect(isDue(post, r.registro.youtube, { date: '2026-12-09', time: '12:42' })).toBe(false);
    expect(isDue(post, r.registro.instagram, { date: '2026-12-09', time: '12:42' })).toBe(false);
    // Lo que esta corrida anota después (un omitido) se suma sin borrar lo que ya salió.
    guardarEnMain('2026-12-09', { ...r.registro, threads: { omitido: 'repetido' }, youtube: { omitido: 'x' } }, { cwd: vieja, ...sinEspera });
    expect(enMain('2026-12-09')).toEqual({ instagram: ig, youtube: yt, threads: { omitido: 'repetido' } });
  });

  it('si otro robot empuja en el medio, reintenta sobre el main nuevo sin pisar lo ajeno', () => {
    const { origen, corrida, otro, enMain } = repos('corrida', 'otro');
    const r = guardarEnMain('2026-12-09', { facebook: { id: 'fb1' } }, {
      cwd: corrida,
      ...sinEspera,
      antesDeSubir: (intento: number) => {
        if (intento !== 1) return;
        writeFileSync(join(otro, 'content/social/datos/instagram.json'), '{"otro":true}\n');
        git(otro, 'commit', '--quiet', '-am', 'otro robot');
        git(otro, 'push', '--quiet', 'origin', 'main');
      },
    });
    expect(r).toMatchObject({ ok: true, subido: true, intentos: 2 });
    expect(enMain('2026-12-09')).toEqual({ facebook: { id: 'fb1' } });
    expect(git(origen, 'show', 'main:content/social/datos/instagram.json')).toBe('{"otro":true}');
  });

  it('sin poder llegar a main no frena: devuelve el motivo y deja el registro para el guardado del turno', () => {
    const { corrida } = repos('corrida');
    const r = guardarEnMain('2026-12-09', { instagram: ig }, { cwd: corrida, remoto: 'no-existe', intentos: 2, ...sinEspera });
    expect(r.ok).toBe(false);
    expect(r.error).toBeTruthy();
    expect(r.registro).toEqual({ instagram: ig });
  });

  it('sin nada que anotar no crea el archivo (su sola existencia ya dice "salió")', () => {
    const { corrida } = repos('corrida');
    expect(guardarEnMain('2026-12-10', {}, { cwd: corrida, ...sinEspera })).toMatchObject({ ok: true, subido: false });
    expect(existsSync(join(corrida, rutaRegistro('2026-12-10')))).toBe(false);
  });

  it('el paso "Guardar el registro" sube lo que quedó solo en local, y repetirlo no hace nada', () => {
    const { corrida, enMain } = repos('corrida');
    writeFileSync(join(corrida, rutaRegistro('2026-12-09-3')), textoRegistro({ threads: { id: 't1' } }));
    expect(registrosSinSubir({ cwd: corrida })).toEqual(['2026-12-09-3']);
    expect(subirPendientes({ cwd: corrida, ...sinEspera })).toEqual([{ stem: '2026-12-09-3', ok: true, subido: true, error: null }]);
    expect(enMain('2026-12-09-3')).toEqual({ threads: { id: 't1' } });
    expect(subirPendientes({ cwd: corrida, ...sinEspera })).toEqual([{ stem: '2026-12-09-3', ok: true, subido: false, error: null }]);
  });

  it('un registro local con marcas de choque de git nunca se commitea: queda el de main', () => {
    const { primera, clonar, enMain } = repos('primera');
    guardarEnMain('2026-12-09', { instagram: ig, youtube: yt }, { cwd: primera, ...sinEspera });
    const corrida = clonar('corrida');
    const roto = `{\n<<<<<<< Updated upstream\n  "instagram": {}\n=======\n  "instagram": {},\n  "x": {}\n>>>>>>> Stashed changes\n}\n`;
    writeFileSync(join(corrida, rutaRegistro('2026-12-09')), roto);
    const [r] = subirPendientes({ cwd: corrida, ...sinEspera });
    expect(r).toMatchObject({ stem: '2026-12-09', ok: true, subido: false });
    expect(r.restaurado).toMatch(/ilegible/);
    expect(readFileSync(join(corrida, rutaRegistro('2026-12-09')), 'utf8')).toBe(textoRegistro({ instagram: ig, youtube: yt }));
    expect(enMain('2026-12-09')).toEqual({ instagram: ig, youtube: yt });
  });

  it('en una copia parcial (la del turno) anota sin bajar los archivos que faltan', () => {
    const { primera, enMain } = repos('primera');
    writeFileSync(join(primera, 'video.mp4'), 'un video pesado');
    git(primera, 'add', '-A');
    git(primera, 'commit', '--quiet', '-m', 'video');
    git(primera, 'push', '--quiet', 'origin', 'HEAD:main');
    const raiz = join(primera, '..');
    const origen = join(raiz, 'origen.git');
    git(origen, 'config', 'uploadpack.allowFilter', 'true');
    git(origen, 'config', 'uploadpack.allowAnySHA1InWant', 'true');
    git(raiz, 'clone', '--quiet', '--no-checkout', '--filter=blob:none', pathToFileURL(origen).href, 'parcial');
    const parcial = join(raiz, 'parcial');
    const faltan = () => git(parcial, 'rev-list', '--objects', '--missing=print', 'HEAD').split('\n').filter((l) => l.startsWith('?')).sort();
    const video = git(primera, 'rev-parse', 'HEAD:video.mp4');
    expect(faltan()).toContain(`?${video}`);
    expect(guardarEnMain('2026-12-24-3', { instagram: ig }, { cwd: parcial, ...sinEspera })).toMatchObject({ ok: true, subido: true });
    expect(enMain('2026-12-24-3')).toEqual({ instagram: ig });
    expect(git(origen, 'rev-parse', 'main:video.mp4')).toBe(video);
    expect(faltan()).toContain(`?${video}`);
  });
});
