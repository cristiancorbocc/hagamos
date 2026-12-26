// Guardar en main lo que deja cada paso del robot de redes (redes.yml): commit, rebase sobre el main de ese momento y
// push, con 4 intentos. Otras sesiones y rutinas empujan a main todo el tiempo y el rebase puede chocar: acá el choque
// se resuelve solo. Antes, un choque abortaba el rebase y los 3 reintentos volvían a chocar igual; el turno quedaba
// sin guardar (corrida 48336646105 del 09/12/2026 a las 12:38, paso "Guardar lo publicado y los datos").
// También sube los commits de pasos anteriores que no llegaron a main.
//
// Cómo se resuelve cada choque (el robot nunca se frena por uno):
//   - content/social/publicado/*.json: unión por red (unirRegistro de registro.mjs). Lo que dice que salió nunca se
//     pierde ni se borra.
//   - JSON con "fetchedAt" (métricas de content/social/datos/): queda la bajada más nueva, entera.
//   - Otros JSON: unión por clave (listas por id, stem o clave; las que solo crecen, elemento por elemento). Si los dos
//     cambiaron el mismo valor, gana esta corrida: es lo que pasó en las redes. Un cambio le gana a un borrado.
//   - Texto (tablero.md, cobertura.md…): git une lo que no choca y en lo que choca gana esta corrida (-X theirs).
//   - Binarios (placas, videos, mapas): gana esta corrida.
//   - Archivo borrado de un lado y cambiado del otro: gana el borrado (nunca revive una pieza retirada de la cola),
//     salvo un registro de publicado, que nunca se borra.
//
//   node scripts/social/guardar.mjs -m "<mensaje>" <ruta>...   → add + commit + subir a main (sale 1 si no pudo)
//     Si lo que subió tiene algún commit sin [skip ci] (placas, videos, portadas), pide la subida del sitio a Cloudflare
//     (scripts/subida/cloudflare.mjs): lo que sube el token de Actions no dispara el flujo solo.
//   node scripts/social/guardar.mjs --driver %O %A %B %P        → driver de merge para JSON (lo configura este script)
import { spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { unirRegistro } from './registro.mjs';
import { avisarSubida, pideDeploy } from '../subida/cloudflare.mjs';
import { entornoGit } from '../lib/git-token.mjs';
import { leerVale } from './almacen-videos.mjs';
import { sha256 } from './huella-video.mjs';
import { MEDIOS_SOLO_RELEASE, esBinarioDeMedios, hayAccesoAlRelease, subirMedios } from './medios-vivos.mjs';

const ESTE = fileURLToPath(import.meta.url);
export const RUTA_PUBLICADO = /^content\/social\/publicado\/[^/]+\.json$/;
/** Campos que identifican un elemento de una lista de objetos (el primero que esté en todos y no se repita). */
const CLAVES_DE_LISTA = ['id', 'stem', 'clave', 'slug', 'key', 'url'];

const esObjeto = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** Igualdad de valores JSON sin importar el orden de las claves. */
export function igual(a, b) {
  if (a === b) return true;
  if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((x, i) => igual(x, b[i]));
  if (esObjeto(a)) {
    if (!esObjeto(b)) return false;
    const ka = Object.keys(a);
    return ka.length === Object.keys(b).length && ka.every((k) => Object.hasOwn(b, k) && igual(a[k], b[k]));
  }
  return false;
}

/**
 * Registro de publicado: unión por red con unirRegistro de registro.mjs (una sola regla para el registro por red y
 * para los choques): lo que dice que salió nunca se pisa con algo que no (un omitido, un error o nada); si los dos dicen
 * que salió, queda lo de esta corrida. Un lado que no es un objeto cuenta como vacío.
 */
export const unirPublicado = (main, corrida) => unirRegistro(esObjeto(main) ? main : {}, esObjeto(corrida) ? corrida : {});

/** Texto canónico de un valor (claves ordenadas): identidad de un elemento en una lista sin clave. */
const canon = (v) => JSON.stringify(v, (_, x) => (esObjeto(x) ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, x[k]])) : x));

function claveDeLista(listas) {
  const todos = listas.flat();
  if (!todos.length || !todos.every(esObjeto)) return null;
  const unica = (l, k) => {
    const vistos = new Set();
    return l.every((x) => (typeof x[k] === 'string' || typeof x[k] === 'number') && !vistos.has(x[k]) && vistos.add(x[k]));
  };
  return CLAVES_DE_LISTA.find((k) => listas.every((l) => unica(l, k))) ?? null;
}

function unirListas(o, a, b) {
  const base = Array.isArray(o) ? o : [];
  const clave = claveDeLista([base, a, b]);
  if (clave) {
    const mapa = (l) => new Map(l.map((x) => [x[clave], x]));
    const [mO, mA, mB] = [mapa(base), mapa(a), mapa(b)];
    const out = [];
    for (const x of a) {
      const k = x[clave];
      if (mB.has(k)) out.push(unir(mO.get(k), x, mB.get(k)));
      // La corrida lo sacó y main no lo tocó: sale. Si main lo cambió, queda.
      else if (!(mO.has(k) && igual(mO.get(k), x))) out.push(x);
    }
    for (const x of b) if (!mA.has(x[clave]) && !(mO.has(x[clave]) && igual(mO.get(x[clave]), x))) out.push(x);
    return out;
  }
  // Sin clave única (registros que solo crecen): cada elemento es su propia identidad; se suman los de los dos lados.
  const enO = new Set(base.map(canon));
  const enB = new Set(b.map(canon));
  const out = a.filter((x) => !(enO.has(canon(x)) && !enB.has(canon(x))));
  const ya = new Set(out.map(canon));
  for (const x of b) {
    const c = canon(x);
    if (!ya.has(c) && !enO.has(c)) {
      out.push(x);
      ya.add(c);
    }
  }
  return out;
}

function unirObjetos(o, a, b) {
  const base = esObjeto(o) ? o : {};
  const en = (obj, k) => Object.hasOwn(obj, k);
  const out = [];
  for (const k of Object.keys(a)) {
    if (en(b, k)) out.push([k, unir(en(base, k) ? base[k] : undefined, a[k], b[k])]);
    else if (!(en(base, k) && igual(base[k], a[k]))) out.push([k, a[k]]);
  }
  for (const k of Object.keys(b)) if (!en(a, k) && !(en(base, k) && igual(base[k], b[k]))) out.push([k, b[k]]);
  return Object.fromEntries(out);
}

/** Unión de 3 vías de valores JSON: o = ancestro (undefined si no hay), a = main, b = esta corrida. */
export function unir(o, a, b) {
  if (igual(a, b)) return a;
  if (o !== undefined && igual(o, a)) return b;
  if (o !== undefined && igual(o, b)) return a;
  if (esObjeto(a) && esObjeto(b)) return unirObjetos(o, a, b);
  if (Array.isArray(a) && Array.isArray(b)) return unirListas(o, a, b);
  return b;
}

/** Une dos versiones de un JSON del robot según su ruta. Devuelve { valor, regla }. */
export function fusionarJson(o, main, corrida, ruta = '') {
  if (RUTA_PUBLICADO.test(ruta)) return { valor: unirPublicado(main, corrida), regla: 'registro unido por red' };
  if (esObjeto(main) && esObjeto(corrida) && typeof main.fetchedAt === 'string' && typeof corrida.fetchedAt === 'string') {
    const deMain = Date.parse(main.fetchedAt) > Date.parse(corrida.fetchedAt);
    return { valor: deMain ? main : corrida, regla: `queda la bajada más nueva (${deMain ? main.fetchedAt : corrida.fetchedAt})` };
  }
  return { valor: unir(o, main, corrida), regla: 'unión por clave' };
}

/** JSON con la sangría y el salto final del archivo original (el primero de los modelos que tenga sangría). */
export function textoJson(valor, ...modelos) {
  const conSangria = modelos.find((t) => /^[ \t]+\S/m.test(t ?? ''));
  const sangria = conSangria ? /^([ \t]+)\S/m.exec(conSangria)[1] : 2;
  const fin = modelos.some((t) => t?.endsWith('\n')) ? '\n' : '';
  return `${JSON.stringify(valor, null, sangria)}${fin}`;
}

/** Modo driver de git: une %O (ancestro), %A (main) y %B (esta corrida) y deja el resultado en %A. 0 = unido. */
export function comoDriver([archivoO, archivoA, archivoB, ruta = '']) {
  const leer = (f) => {
    const texto = readFileSync(f, 'utf8');
    return { texto, valor: texto.trim() ? JSON.parse(texto) : undefined };
  };
  let a;
  let b;
  try {
    a = leer(archivoA);
    b = leer(archivoB);
  } catch {
    console.error(`guardar: ${ruta} no es JSON válido de un lado; se resuelve aparte`);
    return 1;
  }
  if (a.valor === undefined || b.valor === undefined) return 1;
  let o;
  try {
    o = leer(archivoO).valor;
  } catch {
    o = undefined; // ancestro ilegible: unión sin base
  }
  const { valor, regla } = fusionarJson(o, a.valor, b.valor, ruta);
  writeFileSync(archivoA, textoJson(valor, b.texto, a.texto));
  // guardar() lee esta bitácora para contar en el log de la corrida qué unió y cómo.
  if (process.env.GUARDAR_REDES_BITACORA) appendFileSync(process.env.GUARDAR_REDES_BITACORA, `${ruta}: ${regla}\n`);
  return 0;
}

// ---------------------------------------------------------------------------------------------------------- git

// El token del paso (GIT_PUSH_TOKEN) llega a git solo por entorno: los checkouts no dejan credenciales en disco (SEG-02).
function git(cwd, args, env = {}) {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, env: { ...process.env, ...entornoGit(), GIT_TERMINAL_PROMPT: '0', GIT_EDITOR: 'true', ...env } });
  return { ok: r.status === 0, out: (r.stdout ?? '').trim(), err: `${r.stderr ?? ''}${r.error ? String(r.error) : ''}`.trim() };
}

/** Lo que importa del error de git (las líneas fatal:, error: y ! [rejected]; si no hay, la última). */
function ultima(texto) {
  const lineas = String(texto || '').split('\n').map((l) => l.trim()).filter(Boolean);
  const claves = lineas.filter((l) => /^(fatal|error):|^! \[/.test(l)).slice(0, 2);
  return (claves.length ? claves.join(' · ') : lineas.pop() ?? 'error de git').slice(0, 300);
}

/** Espera sin promesas (el robot guarda en orden). */
const esperarSync = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

function rebaseEnCurso(cwd) {
  return ['rebase-merge', 'rebase-apply'].some((d) => {
    const r = git(cwd, ['rev-parse', '--git-path', d]);
    return r.ok && existsSync(resolve(cwd, r.out));
  });
}

/**
 * Config de un solo comando: los JSON se unen con este script (driver) y nada queda escrito en el repo. El driver anota
 * en `bitacora` cada archivo que unió.
 */
function configDeChoques(carpeta) {
  const barra = (p) => p.replace(/\\/g, '/');
  const atributos = join(carpeta, 'attributes');
  const bitacora = join(carpeta, 'unidos.txt');
  writeFileSync(atributos, '*.json merge=redes-json\n');
  writeFileSync(bitacora, '');
  return {
    bitacora,
    env: { GUARDAR_REDES_BITACORA: bitacora },
    args: [
      '-c', `core.attributesFile=${barra(atributos)}`,
      '-c', 'merge.redes-json.name=JSON del robot de redes (scripts/social/guardar.mjs)',
      '-c', `merge.redes-json.driver="${barra(process.execPath)}" "${barra(ESTE)}" --driver %O %A %B %P`,
    ],
  };
}

/** Rutas en choque durante el rebase: { ruta → { '1': sha, '2': sha, '3': sha } } (1 ancestro, 2 main, 3 esta corrida). */
function rutasEnChoque(cwd) {
  const r = git(cwd, ['ls-files', '-u', '-z']);
  const rutas = new Map();
  for (const linea of r.out.split('\0').filter(Boolean)) {
    const tab = linea.indexOf('\t');
    const [, sha, etapa] = linea.slice(0, tab).split(' ');
    const ruta = linea.slice(tab + 1);
    if (!rutas.has(ruta)) rutas.set(ruta, {});
    rutas.get(ruta)[etapa] = sha;
  }
  return rutas;
}

/** Lo que git no pudo unir solo (borrado contra cambio, JSON roto, renombres cruzados). Devuelve qué se hizo. */
function resolverRuta(cwd, ruta, et) {
  const blob = (sha) => git(cwd, ['cat-file', 'blob', sha]).out;
  const tomar = (lado) => {
    git(cwd, ['checkout', lado, '--', ruta]);
    git(cwd, ['add', '--', ruta]);
  };
  if (RUTA_PUBLICADO.test(ruta)) {
    const leer = (sha) => {
      if (!sha) return {};
      try {
        return JSON.parse(blob(sha));
      } catch {
        return {};
      }
    };
    const valor = unirPublicado(leer(et['2']), leer(et['3']));
    if (!Object.keys(valor).length && (et['3'] || et['2'])) {
      tomar(et['3'] ? '--theirs' : '--ours');
      return `${ruta}: registro ilegible, queda ${et['3'] ? 'el de esta corrida' : 'el de main'}`;
    }
    writeFileSync(join(cwd, ruta), textoJson(valor, et['3'] ? blob(et['3']) : '', et['2'] ? blob(et['2']) : ''));
    git(cwd, ['add', '--', ruta]);
    return `${ruta}: registro unido por red (nunca se borra)`;
  }
  if (et['2'] && et['3']) {
    let lado = '--theirs';
    if (ruta.endsWith('.json')) {
      try {
        JSON.parse(blob(et['3']));
      } catch {
        lado = '--ours';
      }
    }
    tomar(lado);
    return `${ruta}: ${lado === '--theirs' ? 'gana esta corrida' : 'queda el de main (el de esta corrida no es JSON válido)'}`;
  }
  if (!et['1'] && (et['2'] || et['3'])) {
    // Sin ancestro en esta ruta: un lado la creó (por ejemplo, al mover un archivo) y se queda.
    tomar(et['3'] ? '--theirs' : '--ours');
    return `${ruta}: queda (la creó ${et['3'] ? 'esta corrida' : 'main'})`;
  }
  git(cwd, ['rm', '--quiet', '--force', '--', ruta]);
  return `${ruta}: borrado (${et['3'] ? 'lo borraron en main' : et['2'] ? 'lo borró esta corrida' : 'lo borraron los dos'})`;
}

/** Termina un rebase frenado por choques: resuelve cada ruta y sigue, commit por commit. null = terminó. */
function destrabar(cwd, config, resueltos, errorGit) {
  let ultimoError = errorGit;
  for (let vuelta = 0; vuelta < 200 && rebaseEnCurso(cwd); vuelta++) {
    const choques = rutasEnChoque(cwd);
    if (!choques.size) return `el rebase se frenó sin choques para resolver: ${ultima(ultimoError)}`;
    for (const [ruta, etapas] of choques) resueltos.push(resolverRuta(cwd, ruta, etapas));
    const vacio = git(cwd, ['diff', '--cached', '--quiet']).ok;
    ultimoError = git(cwd, [...config.args, 'rebase', vacio ? '--skip' : '--continue'], config.env).err;
  }
  return rebaseEnCurso(cwd) ? `el rebase no terminó: ${ultima(ultimoError)}` : null;
}

/**
 * Commit de `rutas` (si cambió algo) y subida a main con reintentos y choques resueltos. Nunca tira.
 * Devuelve { ok, subido, commit, intentos, resueltos, error, despliega }. `despliega`: lo subido tiene algún commit sin
 * [skip ci], o sea algo que se tiene que ver en el sitio.
 * `antesDeSubir(intento)`: solo para los tests (simula que otro empuja en el medio).
 */
export function guardar({ cwd = '.', mensaje = 'Redes: guardado [skip ci]', rutas = [], intentos = 4, remoto = 'origin', rama = 'main', esperar = esperarSync, antesDeSubir, soloRelease = MEDIOS_SOLO_RELEASE } = {}) {
  if (rebaseEnCurso(cwd)) git(cwd, ['rebase', '--abort']);
  // --sparse: el turno trabaja con un checkout parcial (redes.yml) y sin esto git no agrega un video nuevo que quede afuera
  // de los patrones. Lo que no se bajó no se toca: no cuenta como borrado.
  for (const ruta of rutas) git(cwd, ['add', '-A', '--sparse', '--', ruta]);
  // Fase B de medios fuera de git (apagada, MEDIOS_SOLO_RELEASE en medios-vivos.mjs): los binarios de piezas van solo al
  // Release; acá se sacan de lo que se commitea (los JSON, .vtt y demás datos de public/redes siguen en git).
  if (soloRelease) {
    const staged = git(cwd, ['diff', '--cached', '--name-only', '-z']);
    const binarios = staged.ok ? staged.out.split('\u0000').filter((r) => r && esBinarioDeMedios(r)) : [];
    if (binarios.length) git(cwd, ['reset', '--quiet', '--', ...binarios]);
  }
  // Un video que se bajó del Release para este turno (almacen-videos.mjs) no vuelve a git: ya está su vale.
  const nuevos = git(cwd, ['diff', '--cached', '--name-only', '--diff-filter=A', '-z']);
  const conVale = nuevos.ok ? nuevos.out.split('\u0000').filter((r) => r.endsWith('.mp4') && leerVale(join(cwd, r))?.sha256 === sha256(join(cwd, r))) : [];
  if (conVale.length) git(cwd, ['rm', '--cached', '--quiet', '--sparse', '--', ...conVale]);
  let commit = false;
  if (!git(cwd, ['diff', '--cached', '--quiet']).ok) {
    const c = git(cwd, ['commit', '--quiet', '-m', mensaje]);
    if (!c.ok) return { ok: false, subido: false, commit, intentos: 0, resueltos: [], error: `commit: ${ultima(c.err)}` };
    commit = true;
  }
  const carpeta = mkdtempSync(join(tmpdir(), 'guardar-redes-'));
  const config = configDeChoques(carpeta);
  const resueltos = [];
  let error = null;
  try {
    for (let i = 1; i <= intentos; i++) {
      if (i > 1) esperar(2000 * (i - 1));
      const f = git(cwd, ['fetch', '--quiet', '--no-tags', remoto, rama]);
      if (!f.ok) {
        error = `fetch: ${ultima(f.err)}`;
        continue;
      }
      const pendientes = git(cwd, ['rev-list', '--count', 'FETCH_HEAD..HEAD']);
      if (pendientes.ok && pendientes.out === '0') return { ok: true, subido: false, commit, intentos: i, resueltos: [...new Set(resueltos)], error: null };
      writeFileSync(config.bitacora, '');
      const resueltosAntes = resueltos.length;
      const r = git(cwd, [...config.args, 'rebase', '--autostash', '--strategy-option=theirs', 'FETCH_HEAD'], config.env);
      if (!r.ok) {
        const traba = rebaseEnCurso(cwd) ? destrabar(cwd, config, resueltos, r.err) : `rebase: ${ultima(r.err)}`;
        if (traba) {
          error = traba;
          if (rebaseEnCurso(cwd)) git(cwd, ['rebase', '--abort']);
          resueltos.length = resueltosAntes; // lo de un intento abortado no quedó en ningún lado
          continue;
        }
      }
      // Lo que el driver unió en este rebase ya quedó en los commits locales (también si el push falla y se reintenta).
      resueltos.push(...readFileSync(config.bitacora, 'utf8').split('\n').filter(Boolean));
      const porSubir = git(cwd, ['log', '--format=%B%x00', 'FETCH_HEAD..HEAD']);
      const despliega = porSubir.ok && pideDeploy(porSubir.out.split('\u0000').map((m) => m.trim()).filter(Boolean));
      antesDeSubir?.(i);
      const p = git(cwd, ['push', '--quiet', remoto, `HEAD:refs/heads/${rama}`]);
      if (p.ok) return { ok: true, subido: true, commit, intentos: i, resueltos: [...new Set(resueltos)], error: null, despliega };
      error = `push: ${ultima(p.err)}`;
    }
  } finally {
    rmSync(carpeta, { recursive: true, force: true });
  }
  return { ok: false, subido: false, commit, intentos, resueltos: [...new Set(resueltos)], error };
}

if (process.argv[1]?.endsWith('guardar.mjs')) {
  const args = process.argv.slice(2);
  if (args[0] === '--driver') process.exit(comoDriver(args.slice(1)));
  const i = args.indexOf('-m');
  const mensaje = i >= 0 ? args[i + 1] : undefined;
  const rutas = args.filter((_, j) => i < 0 || (j !== i && j !== i + 1));
  const r = guardar({ mensaje, rutas });
  // Fase A de medios fuera de git (12/12/2026): lo que el robot dejó en public/redes también va al Release `medios-vivos`,
  // además de git. Después del guardado y sin frenar nada: si el Release falla, queda un aviso y todo sigue como hoy.
  if (process.env.GITHUB_ACTIONS === 'true' && hayAccesoAlRelease() && !/poda/i.test(mensaje ?? '') && rutas.some((x) => x.replace(/\\/g, '/').startsWith('public/redes'))) {
    try {
      subirMedios();
    } catch (e) {
      console.log(`::warning::Medios vivos: ${String(e.message).slice(0, 200)}`);
    }
  }
  // Anotaciones de Actions (se ven en el resumen de la corrida sin abrir el log); escape del formato de comandos.
  const anotar = (texto) => String(texto).replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
  for (const x of r.resueltos) console.log(`Resuelto al guardar: ${x}`);
  if (r.resueltos.length) {
    console.log(`::notice title=Guardado con choques resueltos::${anotar(`${mensaje ?? ''} → ${r.resueltos.join(' · ')}`)}`);
  }
  if (!r.ok) {
    console.log(`::error::${anotar(`No se pudo guardar en main "${mensaje ?? ''}" (${r.intentos} intentos): ${r.error}`)}`);
    process.exit(1);
  }
  console.log(r.subido ? `Guardado en main (intento ${r.intentos}).` : r.commit ? 'Main ya tenía todo.' : 'Sin cambios.');
  if (r.subido && r.despliega) {
    const a = await avisarSubida({ de: `redes: ${mensaje ?? ''}` });
    if (a.ok) console.log('Subida del sitio pedida a Cloudflare.');
    else if (!a.sinToken) console.log(`::warning title=Subida a Cloudflare::${anotar(`No se pudo pedir la subida del sitio (${a.motivo}); la revisión de cada 30 minutos sube igual.`)}`);
  }
}
