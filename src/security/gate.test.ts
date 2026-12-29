import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
// @ts-expect-error módulo JS de scripts sin tipos
import { SECRET_PATTERNS, FORBIDDEN_FILES, envExampleProblems, findSecrets, headerProblems, historySecrets, pasosDeWorkflow, securityTxtProblems, workflowProblems } from '../../scripts/security/gate.mjs';
import { headersFile, securityTxt } from '../seo/meta';

describe('control de seguridad (pre-deploy-security-gate)', () => {
  it('encuentra secretos con formato conocido y no confunde texto común', () => {
    expect(findSecrets('const k = "AIza' + 'A'.repeat(35) + '"')).toEqual([{ line: 1, name: 'Google API key' }]);
    expect(findSecrets('x\n-----BEGIN ' + 'PRIVATE KEY-----')[0]).toMatchObject({ line: 2, name: 'Clave privada' });
    expect(findSecrets('token: ghp_' + 'a'.repeat(36))[0].name).toBe('Token de GitHub');
    expect(findSecrets('PIXABAY_API_KEY: ${{ secrets.PIXABAY_API_KEY }}')).toEqual([]);
    expect(findSecrets('Planes gratis en Buenos Aires')).toEqual([]);
  });

  it('encuentra claves de Firecrawl y secretos en el historial, salteando los tests', () => {
    expect(findSecrets('FIRECRAWL_API_KEY=fc-' + 'a1'.repeat(16))[0].name).toBe('Clave de Firecrawl');
    const key = 'fc-' + 'b2'.repeat(16);
    const log = `commit 1234567aaaa\n+++ b/scripts/x.mjs\n+const k = '${key}';\ncommit 89abcdefff\n+++ b/src/x.test.ts\n+const k = '${key}';`;
    expect(historySecrets(log.split('\n'))).toEqual(['1234567 scripts/x.mjs (Clave de Firecrawl)']);
  });

  it('frena workflows sin permisos declarados o con triggers riesgosos', () => {
    expect(workflowProblems('on:\n  push:\npermissions:\n  contents: read\njobs: {}')).toEqual([]);
    expect(workflowProblems('on:\n  push:\njobs: {}')).toHaveLength(1);
    expect(workflowProblems('on:\n  pull_request_target:\npermissions:\n  contents: read')).toHaveLength(1);
    expect(workflowProblems('permissions:\n  contents: read\n      - run: node .claude/skills/watch/watch.mjs x.mp4')).toHaveLength(1);
    expect(workflowProblems('permissions:\n  contents: read\n      - run: echo "${{ github.event.issue.title }}"')).toHaveLength(1);
  });

  it('frena archivos de credenciales', () => {
    for (const f of ['.env', 'config/.env.local', 'key.pem', 'che-hagamos-beb218da7f3e.json', 'credentials.json']) expect(FORBIDDEN_FILES.test(f), f).toBe(true);
    for (const f of ['src/config/site.ts', 'package.json', '.env.example.md']) expect(FORBIDDEN_FILES.test(f), f).toBe(false);
    // .env.example solo con claves vacías.
    expect(envExampleProblems('# comentario\nPEXELS_API_KEY=\n\nFLICKR_API_KEY=\r\n')).toEqual([]);
    expect(envExampleProblems('PEXELS_API_KEY=abc123')).toHaveLength(1);
    expect(envExampleProblems('export X=1')).toHaveLength(1);
  });

  it('reconoce los formatos de claves que usa el proyecto y los archivos del OAuth de Google (SEG-04)', () => {
    expect(findSecrets('IG_TOKEN=IGAA' + 'Zb3'.repeat(20))[0].name).toBe('Token de Instagram');
    expect(findSecrets('YT_CLIENT_SECRET=GOCSPX-' + 'a1B2'.repeat(7))[0].name).toBe('Secreto de cliente de Google');
    expect(findSecrets('PIXABAY_API_KEY=12345678-' + 'ab12'.repeat(8))[0].name).toBe('Clave de Pixabay');
    // Armado en partes, como los demás ejemplos: si no, el propio control lo frena en este archivo.
    expect(findSecrets('GMAIL_APP_PASSWORD=' + ['abcd', 'efgh', 'ijkl', 'mnop'].join(' '))[0].name).toBe('Contraseña de aplicación de Gmail');
    // No son claves: un hash de PyPI, el nombre de la variable en un workflow, el comando que la usa.
    expect(findSecrets('    --hash=sha256:' + 'ab'.repeat(32))).toEqual([]);
    expect(findSecrets('GMAIL_APP_PASSWORD: ${{ secrets.GMAIL_APP_PASSWORD }}')).toEqual([]);
    expect(findSecrets('--user "chehagamos@gmail.com:$GMAIL_APP_PASSWORD"')).toEqual([]);
    for (const f of ['client_secret_123-abc.apps.googleusercontent.com.json', 'scripts/token.json']) expect(FORBIDDEN_FILES.test(f), f).toBe(true);
    expect(FORBIDDEN_FILES.test('src/token-de-ejemplo.ts')).toBe(false);
  });

  it('lee los pasos de cada job del workflow', () => {
    const t = 'jobs:\n  a:\n    steps:\n      - uses: x\n        with:\n          k: v\n      # comentario\n      - name: Dos\n        run: |\n          echo hola\n  b:\n    steps:\n      - run: echo chau\n';
    const pasos = pasosDeWorkflow(t);
    expect(pasos).toHaveLength(3);
    expect(pasos[1]).toContain('echo hola');
    expect(pasos[2]).toContain('echo chau');
  });

  it('frena acciones sin fijar por SHA (SEG-10)', () => {
    const base = 'permissions:\n  contents: read\njobs:\n  x:\n    runs-on: ubuntu-latest\n    steps:\n';
    expect(workflowProblems(base + '      - uses: actions/setup-node@v5\n')[0]).toMatch(/sin fijar por SHA/);
    expect(workflowProblems(base + '      - uses: actions/setup-node@a0853c24544627f65ddf259abe73b1d18a591444 # v5\n')).toEqual([]);
  });

  it('frena el token en disco o junto a paquetes de terceros, y pip sin versión fija (SEG-02)', () => {
    const base = 'permissions:\n  contents: write\njobs:\n  x:\n    runs-on: ubuntu-latest\n    steps:\n';
    const checkout = '      - uses: actions/checkout@fbc6f3992d24b796d5a048ff273f7fcc4a7b6c09\n        with:\n          persist-credentials: false\n';
    expect(workflowProblems(base + checkout)).toEqual([]);
    expect(workflowProblems(base + '      - uses: actions/checkout@fbc6f3992d24b796d5a048ff273f7fcc4a7b6c09\n')[0]).toMatch(/persist-credentials: false/);
    // El token de Actions solo en el paso que guarda; si ese paso también instala paquetes, frena.
    const guarda = '      - name: Guardar\n        env:\n          GIT_PUSH_TOKEN: ${{ github.token }}\n        run: node scripts/lib/git-token.mjs push\n';
    expect(workflowProblems(base + checkout + guarda)).toEqual([]);
    const mezcla = '      - name: Todo junto\n        env:\n          GIT_PUSH_TOKEN: ${{ github.token }}\n        run: |\n          npm ci\n          node scripts/social/guardar.mjs -m x a\n';
    expect(workflowProblems(base + checkout + mezcla)[0]).toMatch(/"Todo junto" tiene el token/);
    // Un comentario que nombra npm ci no cuenta.
    expect(workflowProblems(base + checkout + guarda.replace('        run:', '        # antes corría npm ci acá\n        run:'))).toEqual([]);
    // El token en el env del job lo ven todos los pasos.
    expect(workflowProblems(base.replace('    steps:\n', '    env:\n      SUBIDA_TOKEN: ${{ github.token }}\n    steps:\n') + checkout)[0]).toMatch(/env del job/);
    // pip: versión fija o requirements con == (mejor con hashes).
    const pip = (cmd: string) => `${base}${checkout}      - run: ${cmd}\n`;
    expect(workflowProblems(pip('pip install -q torch==2.6.0 --index-url https://download.pytorch.org/whl/cpu'))).toEqual([]);
    expect(workflowProblems(pip('pip install -q edge-tts || echo "sin edge-tts"'))[0]).toMatch(/pip install sin versión fija: edge-tts$/);
    const archivos: Record<string, string> = { 'a.txt': '# voz\nedge-tts==7.4.2 \\\n    --hash=sha256:' + 'a'.repeat(64) + '\n', 'b.txt': 'numpy>=2\n' };
    const leer = (r: string) => archivos[r] ?? null;
    expect(workflowProblems(pip('pip install --require-hashes -r a.txt'), { leer })).toEqual([]);
    expect(workflowProblems(pip('pip install -r b.txt'), { leer })[0]).toMatch(/b\.txt: numpy>=2/);
    expect(workflowProblems(pip('pip install -r c.txt'), { leer })[0]).toMatch(/c\.txt \(no se pudo leer\)/);
  });

  it('las cabeceras que publicamos pasan el control, con HSTS y aislamiento de ventana', () => {
    const h = headersFile();
    expect(headerProblems(h, { hsts: true })).toEqual([]);
    expect(h).toMatch(/Strict-Transport-Security: max-age=31536000; includeSubDomains\n/);
    expect(h).not.toMatch(/preload/);
    expect(h).toMatch(/Cross-Origin-Opener-Policy: same-origin/);
    expect(h).toMatch(/upgrade-insecure-requests/);
  });

  it('el security.txt que generamos cumple RFC 9116 y no vence', () => {
    const now = new Date('2026-12-04T12:00:00Z');
    const txt = securityTxt(now);
    expect(securityTxtProblems(txt, now)).toEqual([]);
    expect(txt).toMatch(/^Contact: mailto:chehagamos@gmail\.com$/m);
    expect(txt).toMatch(/^Canonical: https:\/\/www\.chehagamos\.com\/\.well-known\/security\.txt$/m);
  });

  it('detecta una CSP floja o cabeceras faltantes', () => {
    const weak = "Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'\nX-Content-Type-Options: nosniff";
    const p = headerProblems(weak, { hsts: true }).join(' | ');
    expect(p).toMatch(/código inyectado/);
    expect(p).toMatch(/object-src/);
    expect(p).toMatch(/X-Frame-Options/);
    expect(p).toMatch(/HSTS/);
  });

  it('security.txt según RFC 9116', () => {
    const now = new Date('2026-12-04T00:00:00Z');
    expect(securityTxtProblems('Contact: mailto:a@b.com\nExpires: 2027-06-01T00:00:00Z', now)).toEqual([]);
    expect(securityTxtProblems('Expires: 2026-01-01T00:00:00Z', now).join(' ')).toMatch(/Contact.*vencido|vencido/);
    expect(securityTxtProblems('Contact: mailto:a@b.com\nExpires: 2029-01-01T00:00:00Z', now).join(' ')).toMatch(/más de un año/);
  });
});

describe('manejo de secretos (SEG-11)', () => {
  it('frena el valor pegado al nombre de claves sin prefijo propio, y no el uso normal', () => {
    for (const n of ['CLOUDFLARE_API_TOKEN', 'GH_SECRETS_TOKEN', 'FB_TOKEN', 'YT_REFRESH_TOKEN', 'THREADS_ACCESS_TOKEN'])
      expect(findSecrets(`${n}=` + 'a1B2c3D4'.repeat(5))[0].name, n).toBe('Clave de los robots junto a su nombre');
    expect(findSecrets('CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}')).toEqual([]);
    expect(findSecrets('CLOUDFLARE_API_TOKEN=$CLOUDFLARE_API_TOKEN')).toEqual([]);
    expect(findSecrets('FIRECRAWL_API_KEY=')).toEqual([]);
  });

  it('.env.example lista todos los secretos que usan los workflows, vacíos', () => {
    const ejemplo = readFileSync(join(process.cwd(), '.env.example'), 'utf8');
    const nombres = new Set([...ejemplo.matchAll(/^([A-Z][A-Z0-9_]*)=$/gm)].map((m) => m[1]!));
    const usados = new Set<string>();
    for (const f of readdirSync(join(process.cwd(), '.github/workflows'))) {
      if (!/\.ya?ml$/.test(f)) continue;
      for (const m of readFileSync(join(process.cwd(), '.github/workflows', f), 'utf8').matchAll(/secrets\.([A-Z][A-Z0-9_]*)/g)) usados.add(m[1]!);
    }
    // GITHUB_TOKEN lo pone GitHub solo; no se carga a mano.
    usados.delete('GITHUB_TOKEN');
    expect([...usados].filter((n) => !nombres.has(n)).sort()).toEqual([]);
  });
});

describe('clave de IA o dirección web (28/12/2026)', () => {
  const re = SECRET_PATTERNS.find(([n]: (string | RegExp)[]) => n === 'Clave de OpenAI/Anthropic')![1] as RegExp;
  // Partidas a propósito: el control también lee este archivo.
  const pre = 's' + 'k-';
  it('una dirección web con «-sk-» no es una clave', () => {
    expect(re.test(`teatrina-enez-4r-kilo-${pre}nit-de-llum-y-benjamin-gerez-pzxj49`)).toBe(false);
  });
  it('las claves de verdad se siguen frenando, también pegadas a otra palabra', () => {
    const cuerpo = 'aB3dE5fG7hJ9kL1mN3pQ5';
    for (const x of [pre + cuerpo, `${pre}ant-api03-${cuerpo}`, `clave="${pre}${cuerpo}"`, `mi-clave-${pre}${cuerpo}`, `${pre}or-v1-${'a1b2c3d4'.repeat(8)}`]) expect(re.test(x)).toBe(true);
  });
});
