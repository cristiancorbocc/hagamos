// Credenciales de git en los flujos de GitHub Actions (auditoría SEG-02, 10/12/2026). Los checkouts van con
// persist-credentials: false y el token de Actions llega solo al paso que sube algo a main (GIT_PUSH_TOKEN,
// scripts/lib/git-token.mjs). Si un paso que sube se queda sin el token, su push falla en el robot: lo frena este test.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { pasosDeWorkflow, workflowProblems } from '../../scripts/security/gate.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { CABECERA, entornoGit } from '../../scripts/lib/git-token.mjs';

const DIR = '.github/workflows';
const flujos = readdirSync(DIR)
  .filter((f) => f.endsWith('.yml'))
  .map((f) => ({ f, texto: readFileSync(`${DIR}/${f}`, 'utf8') }));
const sinComentarios = (t: string) => t.replace(/^\s*#.*$/gm, '');
const leer = (ruta: string) => {
  try {
    return readFileSync(ruta, 'utf8');
  } catch {
    return null;
  }
};
// Lo que sube algo a main: guardar.mjs, el registro por red (registro.mjs y publish.mjs) y git-token.mjs (pull y push).
const SUBE = /node scripts\/social\/guardar\.mjs|node scripts\/social\/registro\.mjs subir|node scripts\/social\/publish\.mjs run|node scripts\/lib\/git-token\.mjs/;

describe('credenciales de git en los flujos (auditoría SEG-02)', () => {
  it('ningún flujo deja el token en disco, en el env del job ni junto a paquetes de terceros', () => {
    for (const { f, texto } of flujos) expect(workflowProblems(texto, { leer }), f).toEqual([]);
  });

  it('cada paso que sube a main tiene GIT_PUSH_TOKEN, y nadie usa git push o pull sin él', () => {
    let suben = 0;
    for (const { f, texto } of flujos)
      for (const paso of pasosDeWorkflow(texto).map(sinComentarios)) {
        expect(paso, `${f}: git push/pull directo`).not.toMatch(/(^|[\s;&|])git (push|pull)\b/m);
        if (!SUBE.test(paso)) continue;
        suben++;
        expect(paso, `${f}: ${paso.trim().split('\n')[0]}`).toMatch(/\n\s+GIT_PUSH_TOKEN: \$\{\{ github\.token \}\}/);
      }
    // agenda, analytics, banco, guardián, semanal, prueba de video y 8 de redes.
    expect(suben).toBeGreaterThanOrEqual(14);
  });

  it('redes.yml ya no lee las claves de X (red descartada el 07/12/2026)', () => {
    expect(readFileSync(`${DIR}/redes.yml`, 'utf8')).not.toMatch(/(secrets|vars)\.X_/);
  });

  it('cada llave renovada avisa si se guardó o no: ningún gh secret set suelto ni dentro de un &&', () => {
    // bash -e no corta por un comando que falla dentro de un &&: el paso quedaba en verde y la llave se perdía sin
    // aviso (10/12/2026). Se guarda solo con la función guardar(), que deja un notice o un warning.
    for (const { f, texto } of flujos) {
      const lineas = sinComentarios(texto).split('\n').filter((l) => l.includes('gh secret set') && !/^\s*echo /.test(l));
      for (const l of lineas) expect(l, f).toMatch(/^\s+elif gh secret set "\$2" < "\$RUNNER_TEMP\/\$1" > \/dev\/null; then$/);
    }
    const paso = pasosDeWorkflow(readFileSync(`${DIR}/redes.yml`, 'utf8')).find((p: string) => p.includes('name: Guardar tokens renovados'));
    expect(paso).toContain('::notice title=Llaves de redes::');
    expect(paso).toContain('::warning title=Llaves de redes::$3: la llave nueva NO se guardó');
    for (const secreto of ['IG_TOKEN', 'TIKTOK_REFRESH_TOKEN', 'TIKTOK_EMPRESA_REFRESH_TOKEN', 'THREADS_ACCESS_TOKEN', 'PINTEREST_REFRESH_TOKEN'])
      expect(paso).toMatch(new RegExp(`\\n\\s+guardar \\w+ ${secreto} `));
  });
});

describe('git-token: el token del paso solo por entorno', () => {
  it('sin GIT_PUSH_TOKEN no agrega nada (sesiones locales y tests)', () => {
    expect(entornoGit({})).toEqual({});
  });

  it('con el token, git lo lee del entorno (nunca de .git/config) y apaga los hooks', () => {
    const env = entornoGit({ GIT_PUSH_TOKEN: 'abc123' });
    expect(Object.values(env).join(' ')).not.toContain('abc123');
    const valor = (clave: string) => execFileSync('git', ['config', '--get', clave], { encoding: 'utf8', env: { ...process.env, ...env } }).trim();
    expect(valor(CABECERA)).toBe(`AUTHORIZATION: basic ${Buffer.from('x-access-token:abc123').toString('base64')}`);
    expect(valor('core.hooksPath')).toBe('/dev/null');
  });
});
