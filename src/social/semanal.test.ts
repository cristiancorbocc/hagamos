import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { eml, mdToHtml, recentLearnings, weeklyMarkdown } from '../../scripts/semanal.mjs';

describe('resumen semanal', () => {
  it('toma solo los aprendizajes de los últimos 7 días (fechas ISO o argentinas)', () => {
    const md = '# A\n\n## 2026-11-20\n- viejo\n\n## 2026-12-01\n- nuevo\n\n## 02/12/2026 — algo\n- también';
    const out = recentLearnings(md, '2026-12-03');
    expect(out).toContain('nuevo');
    expect(out).toContain('también');
    expect(out).not.toContain('viejo');
  });
  it('arma el resumen con la meta y lo pasa a HTML y a un email UTF-8', () => {
    const md = weeklyMarkdown({
      today: '2026-12-07',
      analytics: { last7: { sessions: 1200, activeUsers: 900, screenPageViews: 3000, engagementRate: 0.6 }, goal: { month: '2026-12', target: 100000, sessions: 1500, pct: 1.5, neededPerDay: 4000, pace7: 200, projection: 6000, onTrack: false } },
      board: '# Tablero de redes\n\n| A | B |\n|---|---|\n| 1 | 2 |',
      learnings: '## 2026-12-05\n- ganó la serie',
    });
    expect(md).toContain('**1.500 de 100.000**');
    expect(md).toContain('### 2026-12-05');
    const html = mdToHtml(md);
    expect(html).toContain('<table');
    expect(html).toContain('<strong>1.500 de 100.000</strong>');
    const mail = eml({ from: 'a@b.com', to: 'a@b.com', subject: 'Resumen ñ', html });
    expect(mail).toContain('Subject: =?UTF-8?B?');
    expect(mail).toContain('Content-Type: text/html; charset=UTF-8');
  });
});
