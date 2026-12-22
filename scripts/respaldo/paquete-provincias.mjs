// Arma el ZIP para replicar Che, hagamos en otra provincia (dueño, 22/12/2026: «debe ser actualizado con todas las
// mejoras que venimos haciendo»). Sale SIEMPRE de origin/main, que es público: no puede llevar .env.local, memoria de
// Claude, tareas de la compu ni contactos. Lo corre respaldo-drive.ps1 todas las noches; se puede correr a mano.
// Uso: node scripts/respaldo/paquete-provincias.mjs <salida.zip> [--repo <carpeta>] [--sin-fetch]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
const salida = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--repo');
const repo = args.includes('--repo') ? args[args.indexOf('--repo') + 1] : process.cwd();
if (!salida) { console.error('falta la ruta del ZIP'); process.exit(1); }

const git = (...a) => execFileSync('git', ['-c', 'core.quotepath=false', ...a], { cwd: repo, encoding: 'utf8', maxBuffer: 1 << 28 });
if (!args.includes('--sin-fetch')) git('fetch', '-q', 'origin', 'main');

const REF = 'origin/main';
const RAIZ = 'che-hagamos-para-replicar/';
const MEDIOS = ['mp4', 'webm', 'mp3', 'wav', 'm4a', 'jpg', 'jpeg', 'png', 'webp', 'avif', 'gif'];
// Marca que sí va aunque sea imagen (pesa menos de 1 MB).
const MARCA = ['public/marca', 'brand/assets'];

const lista = git('ls-tree', '-r', '-l', REF).trim().split('\n').map((l) => {
  const [meta, ruta] = l.split('\t');
  return { ruta, bytes: Number(meta.trim().split(/\s+/)[3]) || 0 };
});

// Doble control: en main no puede haber claves.
const privados = lista.filter(({ ruta }) => /(^|\/)\.env(?!\.example$)/.test(ruta));
if (privados.length) { console.error('FRENADO: hay archivos privados en main:', privados.map((p) => p.ruta).join(', ')); process.exit(3); }

// Muestras: de los 12 videos más nuevos ya publicados (corte principal), los dos más livianos; y cuatro fotos de lugares.
const ayer = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
const videos = lista.filter(({ ruta }) => /^public\/redes\/v\/\d{4}-\d\d-\d\d(-\d+)?\.mp4$/.test(ruta) && path.basename(ruta).slice(0, 10) <= ayer)
  .sort((a, b) => b.ruta.localeCompare(a.ruta)).slice(0, 12).sort((a, b) => a.bytes - b.bytes).slice(0, 2);
const fotos = lista.filter(({ ruta }) => /^public\/lugares\/[^/]+\.(webp|jpg|avif)$/.test(ruta)).slice(0, 4);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'paquete-provincias-'));
try {
  const commit = git('rev-parse', '--short', REF).trim();
  const hoy = new Date().toLocaleDateString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', day: '2-digit', month: '2-digit', year: 'numeric' });

  const leeme = `# Empezá por acá

Paquete para replicar Che, hagamos (www.chehagamos.com) en otra provincia. Actualizado el ${hoy} (versión ${commit}).
Se rehace solo todas las noches con lo último publicado: bajá siempre el ZIP más nuevo.

## Para la persona

1. Descomprimí este ZIP en una carpeta de tu compu.
2. Abrí la app de Claude, entrá en la pestaña "Code" y elegí esa carpeta.
3. Escribile: "Leé LEEME_PRIMERO.md e INSTRUCTIVO_LLM.md enteros y armame el plan para replicar esto en [provincia]".

## Para el LLM

- Leé \`INSTRUCTIVO_LLM.md\` entero antes de tocar nada; \`NOVEDADES.md\` trae los cambios de los últimos 30 días y
  \`DECISIONS.md\` el porqué de cada uno.
- \`CLAUDE.md\` y \`ESTADO.md\` describen el proyecto original (su dueño, sus cuentas, sus rutinas). Acá son material de
  lectura: no actúes sobre chehagamos.com, sus redes ni su repo.
- Este ZIP no trae claves ni el historial. Tampoco trae las fotos, los videos y la música, salvo la marca y las muestras
  de \`muestras/\`: por eso algunas imágenes no se ven y algunos controles dan rojo. Para trabajar en serio,
  cloná el repo público (paso 1 de la sección 6 del instructivo).
`;
  const ruido = /\[skip ci\]|video para revisar|cobertura \d+ h|^Merge |^Moldes automáticos: video|^(ESTADO|Orquestador|Guardián)\b|bitácora|^Redes: (molde|turno|poda|registro)|reporte \d{4}/i;
  const novedades = git('log', REF, '--since=30.days', '--no-merges', '--format=%ad%x09%s', '--date=format:%d/%m/%Y')
    .trim().split('\n').map((l) => l.split('\t')).filter(([, t]) => t && !ruido.test(t));
  let texto = `# Novedades de los últimos 30 días\n\nTodas las mejoras publicadas, lo último arriba (al ${hoy}). El porqué está en \`DECISIONS.md\`.\n`;
  let dia = '';
  for (const [d, t] of novedades) { if (d !== dia) { texto += `\n## ${d}\n\n`; dia = d; } texto += `- ${t}\n`; }

  const escribir = (nombre, contenido) => { const f = path.join(tmp, nombre); fs.writeFileSync(f, contenido); return f; };
  const agregados = [escribir('LEEME_PRIMERO.md', leeme), escribir('NOVEDADES.md', texto)];
  const muestras = [...videos, ...fotos].map(({ ruta }) => escribir(path.basename(ruta),
    execFileSync('git', ['cat-file', 'blob', `${REF}:${ruta}`], { cwd: repo, maxBuffer: 1 << 28 })));

  // git archive no deja excluir una extensión y volver a incluir una carpeta: la marca se suma archivo por archivo.
  const marca = lista.filter(({ ruta }) => MARCA.some((m) => ruta.startsWith(`${m}/`)) && MEDIOS.includes(ruta.split('.').pop().toLowerCase()));
  const extra = marca.flatMap(({ ruta }, i) => {
    const carpeta = path.join(tmp, `m${i}`); fs.mkdirSync(carpeta);
    const f = path.join(carpeta, path.basename(ruta));
    fs.writeFileSync(f, execFileSync('git', ['cat-file', 'blob', `${REF}:${ruta}`], { cwd: repo, maxBuffer: 1 << 28 }));
    return [`--prefix=${RAIZ}${path.posix.dirname(ruta)}/`, `--add-file=${f}`];
  });

  const zip = path.join(tmp, 'paquete.zip');
  git('archive', '--format=zip', '-o', zip,
    ...extra,
    `--prefix=${RAIZ}muestras/`, ...muestras.map((f) => `--add-file=${f}`),
    `--prefix=${RAIZ}`, ...agregados.map((f) => `--add-file=${f}`),
    REF, '--', '.', ...MEDIOS.map((e) => `:(exclude,icase,glob)**/*.${e}`));

  fs.mkdirSync(path.dirname(salida), { recursive: true });
  fs.copyFileSync(zip, salida); // pisa el mismo archivo: el link compartido en Drive sigue sirviendo
  console.log(`ZIP listo: ${(fs.statSync(salida).size / 1e6).toFixed(1)} MB, versión ${commit}, ${novedades.length} novedades`);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
