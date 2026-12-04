import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { FORBIDDEN_FILES, findSecrets, headerProblems, securityTxtProblems } from '../../scripts/security/gate.mjs';
import { headersFile } from '../seo/meta';

describe('control de seguridad (pre-deploy-security-gate)', () => {
  it('encuentra secretos con formato conocido y no confunde texto común', () => {
    expect(findSecrets('const k = "AIza' + 'A'.repeat(35) + '"')).toEqual([{ line: 1, name: 'Google API key' }]);
    expect(findSecrets('x\n-----BEGIN ' + 'PRIVATE KEY-----')[0]).toMatchObject({ line: 2, name: 'Clave privada' });
    expect(findSecrets('token: ghp_' + 'a'.repeat(36))[0].name).toBe('Token de GitHub');
    expect(findSecrets('PIXABAY_API_KEY: ${{ secrets.PIXABAY_API_KEY }}')).toEqual([]);
    expect(findSecrets('Planes gratis en Buenos Aires')).toEqual([]);
  });

  it('frena archivos de credenciales', () => {
    for (const f of ['.env', 'config/.env.local', 'key.pem', 'che-hagamos-beb218da7f3e.json', 'credentials.json']) expect(FORBIDDEN_FILES.test(f), f).toBe(true);
    for (const f of ['src/config/site.ts', 'package.json', '.env.example.md']) expect(FORBIDDEN_FILES.test(f), f).toBe(false);
  });

  it('las cabeceras que publicamos pasan el control', () => {
    expect(headerProblems(headersFile())).toEqual([]);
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
