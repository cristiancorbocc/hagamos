// Subida del sitio a Cloudflare desde GitHub (dueño, 10/12/2026: «Avancemos con tu recomendación»).
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { ROBOTS } from '../../scripts/lib/alarma.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { pasosDeWorkflow, workflowProblems } from '../../scripts/security/gate.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { RAMA_PRUEBA, baseDe, commitEnElAire, construyeCloudflare, decidir, pendientes, pideDeploy } from '../../scripts/subida/cloudflare.mjs';

const leer = (f: string) => readFileSync(f, 'utf8');
const proyectoGit = (config: Record<string, unknown>) => ({ source: { type: 'github', config: { production_branch: 'main', ...config } } });

describe('qué commits piden publicar', () => {
  it('[skip ci] y sus variantes no; cualquier otro sí', () => {
    expect(pideDeploy(['Redes: turno [skip ci]', 'Guardián [ci skip]', 'x [no ci]', 'y [skip actions]', 'z [actions skip]'])).toBe(false);
    expect(pideDeploy(['Redes: turno [skip ci]', 'Redes: video del turno'])).toBe(true);
    expect(pideDeploy(['Agenda: 120 de fuentes abiertas\n\nCuerpo largo'])).toBe(true);
    expect(pideDeploy([])).toBe(false);
  });
});

describe('Cloudflare: ¿sigue armando solo? ¿qué está en el aire?', () => {
  it('con la construcción automática de producción prendida, sí; apagada (o todas las de Git), no', () => {
    expect(construyeCloudflare(proyectoGit({ deployments_enabled: true, production_deployments_enabled: true }))).toBe(true);
    expect(construyeCloudflare(proyectoGit({ deployments_enabled: true, production_deployments_enabled: false }))).toBe(false);
    expect(construyeCloudflare(proyectoGit({ deployments_enabled: false, production_deployments_enabled: true }))).toBe(false);
  });

  it('un proyecto de subida directa no arma nada; sin datos, no se sabe', () => {
    expect(construyeCloudflare({})).toBe(false);
    expect(construyeCloudflare({ source: { type: 'github' } })).toBeNull();
    expect(construyeCloudflare(null)).toBeNull();
  });

  it('lo que está en el aire es el commit del último deploy de producción', () => {
    expect(commitEnElAire({ canonical_deployment: { deployment_trigger: { metadata: { commit_hash: 'abc' } } } })).toBe('abc');
    expect(commitEnElAire({})).toBeNull();
  });
});

describe('qué falta subir (comparación de GitHub entre lo que está en el aire y main)', () => {
  const c = (message: string) => ({ commit: { message } });
  it('igual o más viejo que lo que está en el aire: nada', () => {
    expect(pendientes({ status: 'identical', commits: [] })).toEqual([]);
    expect(pendientes({ status: 'behind', commits: [] })).toEqual([]);
  });
  it('main adelante: los mensajes; si son más de los que vinieron o la historia se separó, no se sabe', () => {
    expect(pendientes({ status: 'ahead', total_commits: 2, commits: [c('a [skip ci]'), c('b')] })).toEqual(['a [skip ci]', 'b']);
    expect(pendientes({ status: 'ahead', total_commits: 300, commits: [c('a')] })).toBeNull();
    expect(pendientes({ status: 'diverged', commits: [] })).toBeNull();
    expect(pendientes(null)).toBeNull();
  });
});

describe('decidir: ¿subir, y adónde?', () => {
  it('sin llaves no sube nada (Cloudflare sigue armando solo)', () => {
    for (const evento of ['push', 'repository_dispatch', 'schedule', 'workflow_dispatch']) {
      expect(decidir({ hayLlaves: false, evento, cloudflareConstruye: true })).toMatchObject({ subir: false });
    }
  });

  it('mientras Cloudflare siga armando producción, solo vista previa, y nunca desde la revisión programada', () => {
    expect(decidir({ hayLlaves: true, evento: 'push', cloudflareConstruye: true })).toMatchObject({ subir: true, destino: 'vista-previa', rama: RAMA_PRUEBA });
    expect(decidir({ hayLlaves: true, evento: 'repository_dispatch', cloudflareConstruye: null })).toMatchObject({ subir: true, rama: RAMA_PRUEBA });
    expect(decidir({ hayLlaves: true, evento: 'schedule', cloudflareConstruye: true })).toMatchObject({ subir: false });
  });

  it('con la construcción de Cloudflare apagada, cada aviso sube a producción', () => {
    for (const evento of ['push', 'repository_dispatch', 'workflow_dispatch']) {
      expect(decidir({ hayLlaves: true, evento, cloudflareConstruye: false })).toMatchObject({ subir: true, destino: 'produccion', rama: 'main' });
    }
  });

  it('la revisión programada sube solo si main tiene un commit sin [skip ci] que no está en el aire (o si no se sabe)', () => {
    const base = { hayLlaves: true, evento: 'schedule', cloudflareConstruye: false };
    expect(decidir({ ...base, pendientes: [] })).toMatchObject({ subir: false });
    expect(decidir({ ...base, pendientes: ['Redes: turno [skip ci]'] })).toMatchObject({ subir: false });
    expect(decidir({ ...base, pendientes: ['Redes: turno [skip ci]', 'Agenda: 120'] })).toMatchObject({ subir: true, rama: 'main' });
    expect(decidir({ ...base, pendientes: null })).toMatchObject({ subir: true, rama: 'main' });
  });

  it('se comprueba en el sitio real o en la vista previa de prueba', () => {
    expect(baseDe('main')).toBe('https://www.chehagamos.com');
    expect(baseDe(RAMA_PRUEBA)).toBe('https://subida-directa.hagamos.pages.dev');
  });
});

describe('workflows', () => {
  const subida = leer('.github/workflows/subida-cloudflare.yml');

  it('la subida corre con cada push, con el aviso de los robots, cada 30 minutos y a mano; sin triggers riesgosos', () => {
    expect(workflowProblems(subida)).toEqual([]);
    expect(subida).toMatch(/^ {2}push:\n {4}branches: \[main\]/m);
    expect(subida).toMatch(/repository_dispatch:\n {4}types: \[subir-sitio\]/);
    expect(subida).toMatch(/schedule:\n {4}- cron: '12,42 \* \* \* \*'/);
    expect(subida).toContain('cancel-in-progress: false');
  });

  it('arma el main de ese momento, sube con una versión fija de Wrangler y comprueba lo subido', () => {
    expect(subida).toMatch(/ref: main\n {10}persist-credentials: false/);
    expect(subida).toMatch(/npx --yes wrangler@\d+\.\d+\.\d+ pages deploy dist --project-name=hagamos --branch="\$RAMA"/);
    expect(subida).toContain('node scripts/subida/cloudflare.mjs comprobar "$BASE"');
    // Las llaves de Cloudflare van solo por env:, nunca escritas en un comando.
    for (const linea of subida.split('\n').filter((l) => l.includes('secrets.'))) expect(linea).toMatch(/^\s+[A-Z_]+: \$\{\{ secrets\.[A-Z_]+ \}\}$/);
  });

  it('los robots que suben algo que se ve en el sitio piden la subida (su push no dispara el flujo solo)', () => {
    expect(leer('.github/workflows/agenda-diaria.yml')).toContain('node scripts/subida/cloudflare.mjs avisar "agenda diaria"');
    expect(leer('.github/workflows/analytics-diario.yml')).toContain('node scripts/subida/cloudflare.mjs avisar "analytics diario"');
    // Los pasos que guardan con scripts/social/guardar.mjs tienen el token: sin él, guardar.mjs no pide la subida y no
    // avisa (pasó con redes-prueba-video.yml, 10/12/2026). Desde el mismo día va en el env de cada paso que guarda y no
    // en el del job (auditoría SEG-02): los pasos que instalan paquetes no lo ven.
    const sinComentarios = (t: string) => t.replace(/^\s*#.*$/gm, '');
    const conGuardar = readdirSync('.github/workflows').filter((f) => sinComentarios(leer(`.github/workflows/${f}`)).includes('node scripts/social/guardar.mjs'));
    expect(conGuardar).toEqual(expect.arrayContaining(['redes.yml', 'redes-prueba-video.yml']));
    for (const f of conGuardar) {
      const pasos = pasosDeWorkflow(leer(`.github/workflows/${f}`)).map(sinComentarios).filter((p: string) => p.includes('node scripts/social/guardar.mjs'));
      expect(pasos.length, f).toBeGreaterThan(0);
      for (const paso of pasos) expect(paso, `${f}: ${paso.trim().split('\n')[0]}`).toMatch(/\n {10}SUBIDA_TOKEN: \$\{\{ github\.token \}\}/);
    }
    expect(leer('scripts/social/guardar.mjs')).toContain('avisarSubida(');
  });

  it('la alarma vigila la subida', () => {
    expect(ROBOTS).toContainEqual(expect.objectContaining({ archivo: 'subida-cloudflare.yml', umbral: 2 }));
  });
});
