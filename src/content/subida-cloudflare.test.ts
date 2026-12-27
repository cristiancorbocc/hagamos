// Subida del sitio a Cloudflare desde GitHub (dueño, 10/12/2026: «Avancemos con tu recomendación»).
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { ROBOTS } from '../../scripts/lib/alarma.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { pasosDeWorkflow, workflowProblems } from '../../scripts/security/gate.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { CODIGO_SITIO, CRON_DIA_NUEVO, RAMA_PRUEBA, baseDe, commitEnElAire, compuerta, construyeCloudflare, decidir, pendientes, pideDeploy } from '../../scripts/subida/cloudflare.mjs';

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

  it('a las 00:01 ART sube siempre, aunque main no tenga nada nuevo: la portada amanece con los 3 de hoy (dueño, 19/12)', () => {
    const base = { hayLlaves: true, evento: 'schedule', cloudflareConstruye: false, diaNuevo: true };
    expect(decidir({ ...base, pendientes: [] })).toMatchObject({ subir: true, destino: 'produccion', rama: 'main' });
    expect(decidir({ ...base, pendientes: ['Redes: turno [skip ci]'] })).toMatchObject({ subir: true, rama: 'main' });
    // Con la construcción de Cloudflare prendida, sigue publicando Cloudflare.
    expect(decidir({ ...base, cloudflareConstruye: true })).toMatchObject({ subir: false });
    // El workflow tiene la corrida, con el mismo texto que el script reconoce, y es la medianoche de Buenos Aires.
    expect(readFileSync('.github/workflows/subida-cloudflare.yml', 'utf8')).toContain(`- cron: '${CRON_DIA_NUEVO}'`);
    const [min, hora] = CRON_DIA_NUEVO.split(' ').map(Number);
    expect((hora - 3 + 24) % 24).toBe(0);
    expect(min).toBeLessThan(5);
  });

  it('se comprueba en el sitio real o en la vista previa de prueba', () => {
    expect(baseDe('main')).toBe('https://www.chehagamos.com');
    expect(baseDe(RAMA_PRUEBA)).toBe('https://subida-directa.hagamos.pages.dev');
  });
});

describe('compuerta: lint y tests antes de subir cuando cambia código del sitio (auditoría ING-02)', () => {
  const vivo = 'a'.repeat(40);
  const head = 'b'.repeat(40);
  const adelante = (...files: (string | { filename: string; previous_filename?: string })[]) => ({
    status: 'ahead',
    files: files.map((f) => (typeof f === 'string' ? { filename: f } : f)),
  });

  it('qué es código del sitio y qué es contenido', () => {
    for (const f of ['src/pages/HomePage.tsx', 'src/places/places.ts', 'src/content/missions_casa_claude.json', 'functions/_middleware.ts', 'scripts/prerender.mjs', 'scripts/og-finde.mjs', 'scripts/lib/archivo.mjs', 'index.html', 'package.json', 'package-lock.json', 'vite.config.ts', 'tsconfig.app.json', 'eslint.config.js', '.nvmrc', 'public/sw.js', 'public/manifest.webmanifest'])
      expect(CODIGO_SITIO.test(f), f).toBe(true);
    for (const f of ['src/social/cola.test.ts', 'src/pages/home.test.tsx', 'content/curated-events.json', 'content/social/cola/2026-12-11-3.json', 'public/redes/v/2026-12-11-3.mp4', 'public/fotos/x.webp', 'scripts/social/publish.mjs', 'remotion/package-lock.json', 'docs/UX_UI.md', 'ESTADO.md', '.github/workflows/redes.yml'])
      expect(CODIGO_SITIO.test(f), f).toBe(false);
  });

  it('con código del sitio en el medio, tests; con solo contenido, sube sin esperar', () => {
    const conCodigo = compuerta({ vivo, head, comparacion: adelante('content/social/cola/x.json', 'src/pages/HomePage.tsx') });
    expect(conCodigo.tests).toBe(true);
    expect(conCodigo.motivo).toContain('src/pages/HomePage.tsx');
    expect(compuerta({ vivo, head, comparacion: adelante('content/social/cola/x.json', 'public/redes/v/x.mp4', 'src/social/x.test.ts') }).tests).toBe(false);
    // Un archivo que salió de src/ (renombrado o movido) también es código.
    expect(compuerta({ vivo, head, comparacion: adelante({ filename: 'content/x.ts', previous_filename: 'src/x.ts' }) }).tests).toBe(true);
  });

  it('si no se puede saber, tests por las dudas; si no hay nada nuevo, nada', () => {
    expect(compuerta({ vivo: null, head, comparacion: null }).tests).toBe(true);
    expect(compuerta({ vivo, head, comparacion: null }).tests).toBe(true);
    expect(compuerta({ vivo, head, comparacion: { status: 'diverged', files: [] } }).tests).toBe(true);
    expect(compuerta({ vivo, head, comparacion: adelante(...Array.from({ length: 300 }, (_, i) => `content/x${i}.json`)) }).tests).toBe(true);
    expect(compuerta({ vivo: head, head, comparacion: null }).tests).toBe(false);
    expect(compuerta({ vivo, head, comparacion: { status: 'identical' } }).tests).toBe(false);
    expect(compuerta({ vivo, head, comparacion: { status: 'behind' } }).tests).toBe(false);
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

  it('la subida no baja los videos que el sitio no sirve y sí los de redes; el control, ninguno (dueño, 26/12/2026)', () => {
    const ci = leer('.github/workflows/ci.yml');
    for (const yml of [subida, ci]) for (const p of ['!/remotion/moldes/auto/salida/*.mp4', '!/content/youtube/*.mp4']) expect(yml).toContain(p);
    // TikTok baja su corte del sitio (PULL_FROM_URL); YouTube recibe el archivo.
    expect(subida.match(/!\/public\/redes\S*/g)).toEqual(['!/public/redes/v/*.youtube.mp4']);
    expect(ci).toContain('!/public/redes/v/*.mp4');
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

  it('con código nuevo, lint y tests antes del build: en rojo no se sube nada (auditoría ING-02)', () => {
    expect(subida).toMatch(/\n {6}vivo: \$\{\{ steps\.decidir\.outputs\.vivo \}\}/);
    const pasos = pasosDeWorkflow(subida);
    const i = (texto: string) => pasos.findIndex((p: string) => p.includes(texto));
    const compuertaPaso = pasos[i('cloudflare.mjs compuerta')];
    expect(compuertaPaso).toMatch(/id: compuerta/);
    expect(compuertaPaso).toContain('VIVO: ${{ needs.decidir.outputs.vivo }}');
    const tests = pasos[i('name: Lint y tests')];
    expect(tests).toContain("if: steps.compuerta.outputs.tests == 'true'");
    expect(tests).toMatch(/npm run lint\n\s+npm test/);
    expect(i('run: npm ci')).toBeLessThan(i('cloudflare.mjs compuerta'));
    expect(i('cloudflare.mjs compuerta')).toBeLessThan(i('name: Lint y tests'));
    expect(i('name: Lint y tests')).toBeLessThan(i('run: npm run build'));
  });

  it('la alarma vigila la subida', () => {
    expect(ROBOTS).toContainEqual(expect.objectContaining({ archivo: 'subida-cloudflare.yml', umbral: 2 }));
  });
});
