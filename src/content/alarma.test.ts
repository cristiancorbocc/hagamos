import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { ROBOTS, corridasQueCuentan, cuerpo, decidir, marca, pasosFallidos, rachaRoja } from '../../scripts/lib/alarma.mjs';

type Run = { id: number; status: string; conclusion: string; head_branch: string; event: string; html_url: string; updated_at: string };
const run = (conclusion: string, extra: Partial<Run> = {}): Run => ({
  id: 1,
  status: 'completed',
  conclusion,
  head_branch: 'main',
  event: 'schedule',
  html_url: 'https://github.com/x/y/actions/runs/1',
  updated_at: '2026-12-09T17:18:26Z',
  ...extra,
});
const redes = { archivo: 'redes.yml', nombre: 'Redes', umbral: 2 };
const agenda = { archivo: 'agenda-diaria.yml', nombre: 'Agenda diaria (03:30)', umbral: 1 };

describe('alarma de robots (AUT-02, dueño 09/12/2026)', () => {
  it('cuenta las corridas seguidas en rojo, sin canceladas, salteadas, pull requests ni otras ramas', () => {
    const runs = [
      run('failure'),
      run('cancelled'),
      run('failure', { event: 'pull_request' }),
      run('timed_out'),
      run('failure', { head_branch: 'otra' }),
      run('success'),
      run('failure'),
    ];
    expect(corridasQueCuentan(runs)).toHaveLength(4);
    expect(rachaRoja(runs)).toBe(2);
    expect(rachaRoja([run('success'), run('failure')])).toBe(0);
    expect(rachaRoja([run('failure'), run('failure')])).toBe(2);
  });

  it('un robot diario avisa con la primera falla; uno frecuente, recién con dos seguidas', () => {
    expect(decidir(agenda, [run('failure'), run('success')], false).accion).toBe('abrir');
    expect(decidir(redes, [run('failure'), run('success')], false).accion).toBe('nada');
    expect(decidir(redes, [run('failure'), run('failure'), run('success')], false).accion).toBe('abrir');
  });

  it('con aviso abierto: lo actualiza mientras siga en rojo y lo cierra con la próxima verde', () => {
    expect(decidir(redes, [run('failure'), run('success')], true).accion).toBe('actualizar');
    expect(decidir(redes, [run('success'), run('failure')], true).accion).toBe('cerrar');
    expect(decidir(redes, [run('success')], false).accion).toBe('nada');
    expect(decidir(redes, [], true).accion).toBe('nada');
  });

  it('el aviso no lleva números del negocio: robot, racha, hora, pasos y link, con su marca', () => {
    const d = decidir(agenda, [run('failure')], false);
    const t = cuerpo(agenda, d, pasosFallidos([
      { name: 'agenda', conclusion: 'failure', steps: [{ name: 'Verificar (pruebas y build)', conclusion: 'failure' }] },
      { name: 'otro', conclusion: 'success', steps: [] },
    ]));
    expect(t.startsWith(marca('agenda-diaria.yml'))).toBe(true);
    expect(t).toContain('**Agenda diaria (03:30)** está en rojo: 1 corrida seguida.');
    expect(t).toContain('09/12 14:18 (hora de Buenos Aires)');
    expect(t).toContain('- agenda: Verificar (pruebas y build)');
    expect(t).toContain('https://github.com/x/y/actions/runs/1');
    expect(t).not.toMatch(/sesiones|visitas|usuarios/i);
  });

  it('vigila workflows que existen, con umbral 1 o 2, y el workflow corre sin triggers riesgosos', () => {
    const workflows = new Set(readdirSync('.github/workflows'));
    for (const r of ROBOTS) {
      expect(workflows.has(r.archivo) || r.archivo.startsWith('reporte-'), r.archivo).toBe(true);
      expect([1, 2]).toContain(r.umbral);
    }
    const yml = readFileSync('.github/workflows/alarma.yml', 'utf8');
    expect(yml).toMatch(/^permissions:/m);
    expect(yml).not.toMatch(/workflow_run|pull_request_target/);
    expect(yml).toContain('node scripts/alarma.mjs');
  });
});
