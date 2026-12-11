import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { cicloMarkdown, eml, gastronomiaMarkdown, mdToHtml, recentLearnings, teamMarkdown, weeklyMarkdown } from '../../scripts/semanal.mjs';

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
  it('junta las bitácoras de los agentes y sube arriba lo que necesita al dueño', () => {
    const t = teamMarkdown([
      { title: 'Guardián del sitio', text: '## Guardián (2026-12-04)\n- Arreglé 3 títulos.\n- 👤 Para el dueño: habilitar internet en la nube.' },
      { title: 'Curador de la agenda', text: '' },
    ]);
    expect(t.owner).toEqual(['- Guardián del sitio: habilitar internet en la nube.']);
    expect(t.body).toContain('### Guardián del sitio\n#### Guardián (2026-12-04)');
    expect(t.body).not.toContain('Curador');
    const md = weeklyMarkdown({ today: '2026-12-07', analytics: {}, board: '', learnings: '', team: [{ title: 'Guardián del sitio', text: '- 👤 Para el dueño: algo' }] });
    expect(md.indexOf('## 👤 Necesita tu mano')).toBeLessThan(md.indexOf('## Visitas'));
  });
  it('suma comer y beber: totales, días del curador, qué entró y lo que necesita al dueño (dueño, 09/12/2026)', () => {
    const cobertura = [
      '# Cobertura de comer y beber (2026-12-13)',
      '',
      'Generado por `node scripts/gastronomia-cobertura.mjs`.',
      '',
      '**150 lugares de comer y beber** en la guía.',
      '',
      '| Rubro | Lugares |',
      '|---|---|',
      '| Restaurantes | 26 |',
      '',
      '| Sello | Lugares |',
      '|---|---|',
      '| Guía Michelin | 18 |',
      '',
      '## Por dónde arranca la tanda de hoy',
      '',
      '| Barrio | Zona |',
    ].join('\n');
    const bitacora = [
      '# Bitácora del curador gastronómico',
      '',
      '## 2026-12-13 — curador gastronómico',
      '',
      '- **Sumados (2):** Uno (Palermo, bar) y',
      '  Dos (Boedo, café).',
      '- **Re-verificados (fecha nueva):** A, B y C. Salió: nadie.',
      '- **Fuentes que fallaron:** una.',
      '- 👤 Para el dueño: habilitar el acceso a internet del entorno de la nube.',
      '',
      '## 2026-12-12 — estrellas Michelin (sesión de gastronomía)',
      '',
      '- **Sumados (1):** Tres (Once, pizzería).',
      '',
      '## 2026-12-11 — curador gastronómico',
      '',
      '- **Sumados (0, mejor nada que dudoso):** ninguno.',
      '',
      '## 2026-11-30 — curador gastronómico',
      '',
      '- **Sumados (9):** viejo.',
    ].join('\n');
    const g = gastronomiaMarkdown({ cobertura, bitacora, candidatos: { candidatos: [{ id: 'x', sello: 'michelin' }, { id: 'y' }] }, today: '2026-12-14' });
    expect(g.body).toContain('**150 lugares de comer y beber** (al 13/12)');
    // Corridas del curador (no la sesión manual) y lugares que entraron en la semana, de cualquiera.
    expect(g.body).toContain('corrió **2 de 7** días y entraron **3** lugares');
    expect(g.body).toContain('Candidatos en la cola: 2 (1 con sello).');
    expect(g.body).toContain('- 13/12 · **Sumados (2):** Uno (Palermo, bar) y Dos (Boedo, café).');
    expect(g.body).toContain('- 13/12 · **Re-verificados (fecha nueva):** A, B y C.');
    expect(g.body).not.toContain('Fuentes que fallaron');
    expect(g.body).not.toContain('viejo');
    expect(g.body).not.toContain('Por dónde arranca');
    expect(g.owner).toEqual(['- Curador gastronómico: habilitar el acceso a internet del entorno de la nube.']);
    const md = weeklyMarkdown({ today: '2026-12-14', analytics: {}, board: '', learnings: '', gastronomia: g });
    expect(md.indexOf('## 👤 Necesita tu mano')).toBeLessThan(md.indexOf('## Comer y beber'));
    expect(md.indexOf('## Comer y beber')).toBeLessThan(md.indexOf('## El equipo de agentes'));
    const html = mdToHtml(md);
    // Las dos tablas de la cobertura salen como dos tablas, no una.
    expect(html.match(/<table/g)).toHaveLength(2);
    expect(html).toContain('<strong>150 lugares de comer y beber</strong>');
    expect(gastronomiaMarkdown({ cobertura, bitacora: '', today: '2026-12-14' }).body).toContain('no dejó entradas en su bitácora');
  });
});

describe('ciclo semanal de aprendizaje', () => {
  const md = [
    '- P1 · hipótesis: a · cierre: 2026-12-14 · resultado: pendiente',
    '- P2 · hipótesis: b · cierre: 2026-12-18 · resultado: pendiente',
    '- P3 · hipótesis: c · cierre: 2026-12-07 · resultado: subió a 6,1; se escala',
  ].join('\n');
  it('marca vencidas las pruebas sin resultado y deja abiertas las demás', () => {
    const c = cicloMarkdown(md, '2026-12-14');
    expect(c.vencidas.map((p: { id: string }) => p.id)).toEqual(['P1']);
    expect(c.body).toContain('VENCIDA P1');
    expect(c.body).toContain('Abierta P2');
    expect(c.body).not.toContain('P3');
  });
  it('avisa al dueño y muestra la sección en el resumen', () => {
    const out = weeklyMarkdown({ today: '2026-12-14', analytics: {}, board: '', learnings: '', ciclo: cicloMarkdown(md, '2026-12-14') });
    expect(out).toContain('Necesita tu mano');
    expect(out).toContain('## Ciclo de aprendizaje');
  });
});
