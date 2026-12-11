import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { SENTRY_DSN, SENTRY_HOST, debeMonitorear } from './errores';
import { headersFile } from '../seo/meta';

describe('monitoreo de errores (Sentry)', () => {
  it('solo en producción, en el dominio propio y sin robots de prueba', () => {
    expect(debeMonitorear({ prod: true, host: 'www.chehagamos.com' })).toBe(true);
    expect(debeMonitorear({ prod: true, host: 'chehagamos.com' })).toBe(true);
    expect(debeMonitorear({ prod: false, host: 'www.chehagamos.com' })).toBe(false);
    expect(debeMonitorear({ prod: true, host: 'localhost' })).toBe(false);
    expect(debeMonitorear({ prod: true, host: 'abc.chehagamos.pages.dev' })).toBe(false);
    expect(debeMonitorear({ prod: true, host: 'www.chehagamos.com', webdriver: true })).toBe(false);
  });

  it('el DSN apunta al host que permite la CSP, y solo en connect-src', () => {
    expect(SENTRY_DSN).toContain(new URL(SENTRY_HOST).host);
    const csp = headersFile().split('\n').find((l) => l.includes('Content-Security-Policy')) ?? '';
    const directivas = Object.fromEntries(
      csp.replace(/^\s*Content-Security-Policy:\s*/, '').split(';').map((d) => d.trim().split(/\s+/)).map(([k, ...v]) => [k, v]),
    );
    expect(directivas['connect-src']).toContain(SENTRY_HOST);
    expect(directivas['script-src']).not.toContain(SENTRY_HOST);
    expect(directivas['default-src']).not.toContain(SENTRY_HOST);
  });

  it('Sentry se baja aparte (import dinámico), nunca en el JS inicial', () => {
    const fuente = readFileSync('src/monitoreo/errores.ts', 'utf8');
    expect(fuente).toMatch(/import\('@sentry\/browser'\)/);
    expect(fuente).not.toMatch(/^import .*@sentry/m);
    expect(fuente).toMatch(/dataCollection: \{ userInfo: false, cookies: false, httpHeaders: false, httpBodies: \[\], urlQueryParams: false \}/);
    expect(fuente).not.toMatch(/replay|tracesSampleRate|browserTracing/i);
  });
});
