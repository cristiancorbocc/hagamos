// Registro por red de lo publicado (auditoría RED-01, 09/12/2026). Lo que sale en cada red queda anotado en
// content/social/publicado/<pieza>.json Y en main apenas esa red responde, sin esperar al final de la corrida. Si la
// corrida se corta a mitad de turno, o el guardado final choca, la corrida siguiente sabe qué ya salió y no lo repite.
//
// Cómo: sube SOLO el registro de la pieza, encima del main de ese momento, con plomería de git (índice temporal +
// commit-tree + push). No toca la rama local ni el índice: no choca con lo que el robot tenga a medio guardar (datos,
// tablero, videos). Si alguien empujó en el medio, vuelve a intentar sobre el main nuevo. La unión es por red, en JSON
// (nunca por líneas de texto): lo que main sabe que salió no se pisa nunca.
// Antes de publicar, la misma operación trae lo que main ya sabe de la pieza ("por registro"): otra corrida pudo haberla
// publicado y esta arrancar con un registro viejo (09/12/2026, turno de las 12:30: dos corridas encoladas).
//
// Los commits llevan "[skip ci]" al principio: no disparan el CI ni un build de Cloudflare Pages.
//
//   node scripts/social/registro.mjs subir   → sube a main los registros locales que difieran (pasos de redes.yml).
//     Un registro local ilegible (marcas de choque de git) se reemplaza por el de main: nunca se commitea JSON roto.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { entornoGit } from '../lib/git-token.mjs';

export const PUB_DIR = 'content/social/publicado';
/**
 * @param {any} stem
 */
export const rutaRegistro = (stem) => `${PUB_DIR}/${stem}.json`;
const BOT = { nombre: 'hagamos-redes-bot', mail: '41898282+github-actions[bot]@users.noreply.github.com' };

/** ¿Esa entrada dice que la red ya publicó? (id del post, publish_id de TikTok o ids de las historias)
 * @param {any} v
 */
export const salio = (v) => Boolean(v && typeof v === 'object' && (v.id || v.publish_id || v.ids?.length));

/**
 * Une lo que main sabe de la pieza con lo de esta corrida, red por red. Lo que dice que salió nunca se pisa con algo
 * que no (un omitido, un error o nada): así un registro viejo no hace volver a publicar. Si los dos dicen que salió,
 * queda lo de esta corrida (es lo más nuevo: por ejemplo, la miniatura y la lista de YouTube).
 * @param {any} [enMain]
 * @param {any} [local]
 */
export function unirRegistro(enMain = {}, local = {}) {
  const out = { ...enMain };
  for (const [red, v] of Object.entries(local ?? {})) if (!(salio(out[red]) && !salio(v))) out[red] = v;
  return out;
}

/**
 * @param {any} r
 */
export const textoRegistro = (r) => `${JSON.stringify(r, null, 2)}\n`;

// El token del paso (GIT_PUSH_TOKEN) llega a git solo por entorno: los checkouts no dejan credenciales en disco (SEG-02).
/**
 * @param {any} args
 * @param {Record<string, any>} opts
 */
function git(args, { cwd, env, input } = {}) {
  return execFileSync('git', args, {
    cwd,
    input,
    encoding: 'utf8',
    stdio: ['pipe', 'pipe', 'pipe'],
    env: {
      ...process.env,
      ...entornoGit(),
      GIT_AUTHOR_NAME: BOT.nombre,
      GIT_AUTHOR_EMAIL: BOT.mail,
      GIT_COMMITTER_NAME: BOT.nombre,
      GIT_COMMITTER_EMAIL: BOT.mail,
      GIT_TERMINAL_PROMPT: '0',
      ...env,
    },
  }).trim();
}

/** Espera sin promesas (el robot guarda en orden, red por red).
 * @param {number} ms
 */
const esperarSync = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

/**
 * @param {any} e
 */
const motivoGit = (e) => String(e?.stderr || e?.message || e).trim().split('\n').filter(Boolean).pop()?.slice(0, 200) ?? 'error de git';

/** El registro de la pieza en un commit: {} si no existe; null si existe pero no se puede leer.
 * @param {any} commit
 * @param {any} stem
 * @param {any} cwd
 */
function registroEn(commit, stem, cwd) {
  let texto;
  try {
    texto = git(['show', `${commit}:${rutaRegistro(stem)}`], { cwd });
  } catch {
    return {};
  }
  try {
    return JSON.parse(texto);
  } catch {
    return null;
  }
}

/**
 * Trae lo que main sabe de la pieza, lo une con `local`, lo escribe en el archivo local y, si main no lo tenía, lo
 * sube. Nunca tira: devuelve { ok, registro, subido, intentos, error }. `registro` es lo unido: la corrida sigue con
 * eso (si main dice que una red ya salió, no se vuelve a publicar).
 * `antesDeSubir(intento)`: solo para los tests (simula que otro empuja en el medio).
 * @param {any} stem
 * @param {any} local
 * @param {Record<string, any>} opts
 */
export function guardarEnMain(stem, local, { cwd = '.', remoto = 'origin', rama = 'main', intentos = 4, motivo = '', esperar = esperarSync, antesDeSubir } = {}) {
  const ruta = rutaRegistro(stem);
  let registro = { ...(local ?? {}) };
  let error = null;
  for (let i = 1; i <= intentos; i++) {
    const indice = join(tmpdir(), `registro-redes-${process.pid}-${Date.now()}-${i}.idx`);
    try {
      git(['fetch', '--quiet', '--no-tags', remoto, rama], { cwd });
      const base = git(['rev-parse', 'FETCH_HEAD'], { cwd });
      // Ilegible en main (no debería pasar: "subir" nunca deja commitear JSON roto): se reescribe con lo de esta corrida.
      const enMain = registroEn(base, stem, cwd) ?? {};
      registro = unirRegistro(enMain, registro);
      // Sin nada que anotar no se crea el archivo: su sola existencia ya dice "la pieza salió" (reemplazo, portadas).
      if (!Object.keys(registro).length) return { ok: true, registro, subido: false, intentos: i };
      const texto = textoRegistro(registro);
      mkdirSync(join(cwd, PUB_DIR), { recursive: true });
      writeFileSync(join(cwd, ruta), texto);
      if (textoRegistro(enMain) === texto) return { ok: true, registro, subido: false, intentos: i };
      const blob = git(['hash-object', '-w', '--stdin'], { cwd, input: texto });
      const conIndice = { GIT_INDEX_FILE: indice };
      git(['read-tree', base], { cwd, env: conIndice });
      git(['update-index', '--add', '--cacheinfo', `100644,${blob},${ruta}`], { cwd, env: conIndice });
      // --missing-ok: en la copia parcial del turno (redes.yml), sin esto git baja TODOS los videos del repo para armar el
      // árbol (24/12/2026: 11 minutos entre Instagram y TikTok). Lo que falta ya está en main.
      const arbol = git(['write-tree', '--missing-ok'], { cwd, env: conIndice });
      const commit = git(['commit-tree', arbol, '-p', base, '-m', `[skip ci] Redes: registro de ${stem}${motivo ? ` (${motivo})` : ''}`], { cwd });
      antesDeSubir?.(i);
      git(['push', '--quiet', remoto, `${commit}:refs/heads/${rama}`], { cwd });
      return { ok: true, registro, subido: true, intentos: i, commit };
    } catch (e) {
      error = motivoGit(e);
      if (i < intentos) esperar(1500 * i);
    } finally {
      rmSync(indice, { force: true });
    }
  }
  return { ok: false, registro, subido: false, intentos, error };
}

/** Registros locales (content/social/publicado) nuevos o cambiados respecto del commit actual.
 * @param {Record<string, any>} opts
 */
export function registrosSinSubir({ cwd = '.' } = {}) {
  const cambiados = git(['diff', '--name-only', 'HEAD', '--', PUB_DIR], { cwd });
  const nuevos = git(['ls-files', '--others', '--exclude-standard', '--', PUB_DIR], { cwd });
  const stems = `${cambiados}\n${nuevos}`
    .split('\n')
    .map((f) => f.trim())
    .filter((f) => f.endsWith('.json'))
    .map((f) => f.split('/').pop().slice(0, -5));
  return [...new Set(stems)].sort();
}

/**
 * Registro local ilegible (por ejemplo, con las marcas de un choque de git): se reemplaza por el de main, o por el del
 * commit actual si main no lo tiene. Se pierde solo lo que esta corrida no llegó a subir (lo publicado ya está en main).
 * @param {any} stem
 * @param {Record<string, any>} opts
 */
function restaurar(stem, { cwd, remoto = 'origin', rama = 'main' }) {
  let deMain = null;
  try {
    git(['fetch', '--quiet', '--no-tags', remoto, rama], { cwd });
    deMain = registroEn('FETCH_HEAD', stem, cwd);
  } catch {
    deMain = null;
  }
  const bueno = deMain && Object.keys(deMain).length ? deMain : registroEn('HEAD', stem, cwd);
  const archivo = join(cwd, rutaRegistro(stem));
  if (bueno && Object.keys(bueno).length) writeFileSync(archivo, textoRegistro(bueno));
  else rmSync(archivo, { force: true });
  return bueno;
}

/** Sube a main todo registro local que difiera. Devuelve [{ stem, ok, subido, error, restaurado? }].
 * @param {Record<string, any>} opts
 */
export function subirPendientes({ cwd = '.', ...opts } = {}) {
  return registrosSinSubir({ cwd }).map((stem) => {
    const archivo = join(cwd, rutaRegistro(stem));
    if (!existsSync(archivo)) return { stem, ok: true, subido: false, error: null };
    let local;
    try {
      local = JSON.parse(readFileSync(archivo, 'utf8'));
    } catch (e) {
      restaurar(stem, { cwd, remoto: opts.remoto, rama: opts.rama });
      return { stem, ok: true, subido: false, error: null, restaurado: `registro local ilegible (${String(e.message).slice(0, 80)}): quedó el de main` };
    }
    const r = guardarEnMain(stem, local, { cwd, motivo: 'guardado del turno', ...opts });
    return { stem, ok: r.ok, subido: r.subido, error: r.error ?? null };
  });
}

if (process.argv[1]?.endsWith('registro.mjs') && process.argv[2] === 'subir') {
  const hechos = subirPendientes();
  if (!hechos.length) console.log('Registro: nada pendiente, main ya tiene todo lo publicado.');
  for (const h of hechos) {
    if (h.restaurado) console.log(`::warning::Registro de ${h.stem}: ${h.restaurado}`);
    else console.log(h.ok ? `Registro de ${h.stem}: ${h.subido ? 'subido a main' : 'main ya lo tenía'}` : `::error::Registro de ${h.stem} sin subir a main: ${h.error}`);
  }
  if (hechos.some((h) => !h.ok)) process.exit(1);
}
