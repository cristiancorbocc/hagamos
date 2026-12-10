// Arma scripts/social/requirements-tts.txt: edge-tts (voz de respaldo de los videos de redes) y TODAS sus
// dependencias con versión fija y sus sha256 de PyPI (auditoría SEG-02, 10/12/2026). Así una versión nueva o
// comprometida de cualquier paquete no entra sola a un job que corre con el token de Actions y los secretos de redes.
//
//   node scripts/social/requirements-tts.mjs [versión de edge-tts]   → escribe el archivo (sin versión: la última)
//
// Después, comprobar que pip lo resuelve para Linux (lo que usa GitHub) sin instalar nada:
//   py -m pip download --require-hashes -r scripts/social/requirements-tts.txt --only-binary=:all: \
//     --platform manylinux_2_28_x86_64 --platform manylinux2014_x86_64 --python-version 3.12 -d <carpeta temporal>
// Cada dependencia va en la última versión publicada (pip avisa si choca con lo que pide otra) con todos los archivos
// de esa versión, así el mismo archivo sirve en Linux, Windows y otras versiones de Python.
import { writeFileSync } from 'node:fs';

const SALIDA = 'scripts/social/requirements-tts.txt';
// Entorno de los marcadores (python_version < "3.11" y similares): el runner de GitHub (Ubuntu 24.04, CPython 3.12).
const ENTORNO = { python_version: '3.12', python_full_version: '3.12.3', sys_platform: 'linux', platform_system: 'Linux', os_name: 'posix', implementation_name: 'cpython', platform_python_implementation: 'CPython' };

const normalizar = (n) => n.toLowerCase().replace(/[-_.]+/g, '-');
const comparar = (a, b) => {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) if ((pa[i] ?? 0) !== (pb[i] ?? 0)) return (pa[i] ?? 0) - (pb[i] ?? 0);
  return 0;
};

/** ¿Aplica el marcador (lo que va después de ";") en el runner? Las dependencias de "extras" nunca. */
export function aplica(marcador) {
  if (!marcador) return true;
  if (/\bextra\s*==/.test(marcador)) return false;
  return marcador.split(/\s+or\s+/).some((parte) =>
    parte.split(/\s+and\s+/).every((cond) => {
      const m = /^\(?\s*(\w+)\s*(==|!=|<=|>=|<|>|not in|in)\s*["']([^"']*)["']\s*\)?$/.exec(cond.trim());
      if (!m) throw new Error(`marcador que no sé leer: ${cond}`);
      const [, clave, op, valor] = m;
      const actual = ENTORNO[clave] ?? '';
      if (clave.includes('version')) {
        const d = comparar(actual, valor);
        return { '==': d === 0, '!=': d !== 0, '<=': d <= 0, '>=': d >= 0, '<': d < 0, '>': d > 0 }[op];
      }
      return { '==': actual === valor, '!=': actual !== valor, in: valor.includes(actual), 'not in': !valor.includes(actual) }[op];
    }),
  );
}

async function pypi(nombre, version) {
  const res = await fetch(`https://pypi.org/pypi/${normalizar(nombre)}/${version ? `${version}/` : ''}json`);
  if (!res.ok) throw new Error(`PyPI respondió ${res.status} para ${nombre}${version ? `==${version}` : ''}`);
  return res.json();
}

/** { nombre → { version, hashes } } de edge-tts y lo que necesita en el runner. */
export async function resolver(versionEdgeTts) {
  const fijos = new Map();
  const cola = [['edge-tts', versionEdgeTts]];
  while (cola.length) {
    const [nombre, version] = cola.shift();
    const clave = normalizar(nombre);
    if (fijos.has(clave)) continue;
    const j = await pypi(clave, version);
    fijos.set(clave, { version: j.info.version, hashes: j.urls.map((u) => u.digests.sha256).sort() });
    for (const req of j.info.requires_dist ?? []) {
      const [spec, marcador] = req.split(';').map((s) => s.trim());
      if (aplica(marcador)) cola.push([/^[A-Za-z0-9_.-]+/.exec(spec)[0], undefined]);
    }
  }
  return new Map([...fijos].sort(([a], [b]) => a.localeCompare(b)));
}

export function texto(fijos) {
  const barra = String.fromCharCode(92);
  const encabezado = [
    '# Voz de respaldo de los videos de redes (edge-tts: scripts/social/voz.mjs y voz_palabras.py). Versiones fijas y',
    '# sha256 de PyPI de edge-tts y de todas sus dependencias (auditoría SEG-02, 10/12/2026). Lo instala redes.yml con',
    '#   pip install -q --require-hashes -r scripts/social/requirements-tts.txt',
    '# NO se edita a mano: se rearma con node scripts/social/requirements-tts.mjs [versión] (instrucciones ahí).',
  ];
  const bloques = [...fijos].map(([nombre, { version, hashes }]) => [`${nombre}==${version} ${barra}`, ...hashes.map((h, i) => `    --hash=sha256:${h}${i < hashes.length - 1 ? ` ${barra}` : ''}`)].join('\n'));
  return `${[...encabezado, ...bloques].join('\n')}\n`;
}

if (process.argv[1]?.endsWith('requirements-tts.mjs')) {
  const fijos = await resolver(process.argv[2]);
  writeFileSync(SALIDA, texto(fijos));
  for (const [nombre, { version, hashes }] of fijos) console.log(`${nombre}==${version} (${hashes.length} archivos)`);
  console.log(`Listo: ${SALIDA}. Comprobalo con pip download para Linux (ver el encabezado de este script).`);
}
