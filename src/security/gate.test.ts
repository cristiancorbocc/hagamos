import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { FORBIDDEN_FILES, envExampleProblems, findSecrets, headerProblems, historySecrets, securityTxtProblems, workflowProblems } from '../../scripts/security/gate.mjs';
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
