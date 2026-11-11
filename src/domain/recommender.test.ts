import { afterEach, describe, expect, it, vi } from 'vitest';
import { makeMission, makePrefs } from '../test/fixtures';
import {
  DURATION_TOLERANCE,
  SURPRISE_PREFERENCES,
  audiencesOf,
  budgetAllowed,
  durationMatch,
  passesHardRules,
  pickDiverse,
  recommend,
  settingMatch,
} from './recommender';
import type { BudgetBand, Mission } from './types';

const ids = (ms: Mission[]) => ms.map((m) => m.id);

describe('reglas duras: publicación, locale y audiencia', () => {
  it('excluye drafts, reviewed y published inconsistente', () => {
    const catalog = [
      makeMission({ id: 'ok' }),
      makeMission({ id: 'draft', editorialStatus: 'draft', published: false }),
      makeMission({ id: 'reviewed', editorialStatus: 'reviewed', published: false }),
      makeMission({ id: 'approved-unpublished', editorialStatus: 'approved', published: false }),
      makeMission({ id: 'published-draft', editorialStatus: 'draft', published: true }),
    ];
    expect(ids(recommend(catalog, makePrefs()).missions)).toEqual(['ok']);
  });

  it('allowUnpublished solo afecta la publicación, no el resto de reglas', () => {
    const catalog = [
      makeMission({ id: 'draft-ok', editorialStatus: 'draft', published: false }),
      makeMission({
        id: 'draft-cost',
        editorialStatus: 'draft',
        published: false,
        requiredCost: true,
        budgetBand: 'flexible',
        styles: ['creative'],
      }),
    ];
    const res = recommend(catalog, makePrefs({ budget: 'free_required' }), { allowUnpublished: true });
    expect(ids(res.missions)).toEqual(['draft-ok']);
  });

  it('excluye locale o audiencia incorrectos', () => {
    const bad = [
      makeMission({ id: 'a', locale: 'es-ES' as never }),
      makeMission({ id: 'b', audience: 'group' as never }),
    ];
    expect(recommend(bad, makePrefs()).missions).toEqual([]);
  });
});

describe('matriz de presupuesto', () => {
  const cases: Array<[BudgetBand, BudgetBand, boolean, boolean]> = [
    // [preferencia, banda de la idea, requiredCost, permitido]
    ['free_required', 'free_required', false, true],
    ['free_required', 'low_optional_cost', false, false],
    ['free_required', 'flexible', false, false],
    ['free_required', 'flexible', true, false],
    ['low_optional_cost', 'free_required', false, true],
    ['low_optional_cost', 'low_optional_cost', false, true],
    ['low_optional_cost', 'flexible', false, false],
    ['low_optional_cost', 'flexible', true, false],
    ['flexible', 'free_required', false, true],
    ['flexible', 'low_optional_cost', false, true],
    ['flexible', 'flexible', false, true],
    ['flexible', 'flexible', true, true],
  ];
  it.each(cases)('pref %s × idea %s (requiredCost=%s) → %s', (pref, band, required, allowed) => {
    expect(budgetAllowed(makeMission({ budgetBand: band, requiredCost: required }), pref)).toBe(allowed);
  });

  it('“sin gasto” nunca devuelve requiredCost=true aunque sea la única opción', () => {
    const catalog = [makeMission({ id: 'pago', requiredCost: true, budgetBand: 'flexible' })];
    const res = recommend(catalog, makePrefs({ budget: 'free_required' }));
    expect(res.missions).toEqual([]);
    expect(res.messageKey).toBe('no-results');
  });
});

describe('matriz de setting', () => {
  const home = makeMission({ id: 'home', setting: 'home' });
  const out = makeMission({ id: 'out', setting: 'out', environment: 'outdoors' });
  const eitherBoth = makeMission({
    id: 'either-both',
    setting: 'either',
    variants: { home: 'En casa así.', outdoors: 'Afuera así.' },
  });
  const eitherHomeOnly = makeMission({ id: 'either-home', setting: 'either', variants: { home: 'Solo casa.' } });
  const eitherOutOnly = makeMission({ id: 'either-out', setting: 'either', variants: { outdoors: 'Solo afuera.' } });
  const eitherNone = makeMission({ id: 'either-none', setting: 'either', variants: {} });

  it('home acepta home y either con variante home', () => {
    expect(settingMatch(home, 'home')).toBe('exact');
    expect(settingMatch(eitherBoth, 'home')).toBe('variant');
    expect(settingMatch(eitherHomeOnly, 'home')).toBe('variant');
    expect(settingMatch(eitherOutOnly, 'home')).toBeNull();
    expect(settingMatch(eitherNone, 'home')).toBeNull();
    expect(settingMatch(out, 'home')).toBeNull();
  });

  it('out acepta out y either con variante para salir', () => {
    expect(settingMatch(out, 'out')).toBe('exact');
    expect(settingMatch(eitherBoth, 'out')).toBe('variant');
    expect(settingMatch(eitherOutOnly, 'out')).toBe('variant');
    expect(settingMatch(eitherHomeOnly, 'out')).toBeNull();
    expect(settingMatch(home, 'out')).toBeNull();
  });

  it('cualquiera acepta todo', () => {
    for (const m of [home, out, eitherBoth, eitherNone]) expect(settingMatch(m, 'either')).toBe('any');
  });

  it('casa nunca devuelve una idea exclusivamente de salida', () => {
    const res = recommend([out, eitherOutOnly], makePrefs({ setting: 'home' }));
    expect(res.missions).toEqual([]);
  });
});

describe('tolerancias de duración en fronteras', () => {
  const at = (minutes: number, band: Mission['durationBand'] = ['short']) =>
    makeMission({ estimatedMinutes: minutes, durationBand: band });

  it('short acepta <= 75', () => {
    expect(durationMatch(at(75), 'short')).toBe('exact');
    expect(durationMatch(at(76, ['medium']), 'short')).toBeNull();
    expect(DURATION_TOLERANCE.short.max).toBe(75);
  });

  it('medium acepta 45–150', () => {
    expect(durationMatch(at(44), 'medium')).toBeNull();
    expect(durationMatch(at(45), 'medium')).toBe('tolerance');
    expect(durationMatch(at(150, ['medium']), 'medium')).toBe('exact');
    expect(durationMatch(at(151, ['long']), 'medium')).toBeNull();
  });

  it('long acepta >= 90', () => {
    expect(durationMatch(at(89, ['medium']), 'long')).toBeNull();
    expect(durationMatch(at(90, ['medium']), 'long')).toBe('tolerance');
    expect(durationMatch(at(240, ['long']), 'long')).toBe('exact');
  });

  it('any no filtra', () => {
    expect(durationMatch(at(500, ['long']), 'any')).toBe('any');
  });

  it('banda exacta puntúa más que tolerancia', () => {
    const exact = makeMission({ id: 'exact', estimatedMinutes: 90, durationBand: ['medium'], styles: ['play'] });
    const tol = makeMission({ id: 'tol', estimatedMinutes: 50, durationBand: ['short'], styles: ['creative'] });
    const res = recommend([tol, exact], makePrefs({ duration: 'medium' }));
    expect(ids(res.missions)).toEqual(['exact', 'tol']);
  });
});

describe('relajación secundaria', () => {
  const base = { setting: 'home' as const, environment: 'indoors' as const };

  it('no relaja si hay candidatas que cumplen todo', () => {
    const catalog = [makeMission({ id: 'a', ...base, energy: 'calm' })];
    const res = recommend(catalog, makePrefs({ energy: 'calm', environment: 'indoors' }));
    expect(res.relaxed).toEqual([]);
  });

  it('relaja primero environment', () => {
    const catalog = [makeMission({ id: 'a', ...base, energy: 'calm' })];
    const res = recommend(catalog, makePrefs({ energy: 'calm', environment: 'outdoors' }));
    expect(ids(res.missions)).toEqual(['a']);
    expect(res.relaxed).toEqual(['environment']);
    expect(res.messageKey).toBe('relaxed-secondary-filters');
  });

  it('después relaja energy, en ese orden, y lo informa', () => {
    const catalog = [makeMission({ id: 'a', ...base, energy: 'calm' })];
    const res = recommend(catalog, makePrefs({ energy: 'active', environment: 'outdoors' }));
    expect(ids(res.missions)).toEqual(['a']);
    expect(res.relaxed).toEqual(['environment', 'energy']);
  });

  it('si con environment relajado ya alcanza, no relaja energy', () => {
    const catalog = [
      makeMission({ id: 'a', ...base, energy: 'active' }),
      makeMission({ id: 'b', ...base, energy: 'calm', styles: ['calm'] }),
    ];
    const res = recommend(catalog, makePrefs({ energy: 'active', environment: 'outdoors' }));
    expect(ids(res.missions)).toEqual(['a']);
    expect(res.relaxed).toEqual(['environment']);
  });

  it('no informa como relajada una dimensión en “da igual”', () => {
    const catalog = [makeMission({ id: 'a', ...base, energy: 'calm' })];
    const res = recommend(catalog, makePrefs({ energy: 'active', environment: 'both' }));
    expect(ids(res.missions)).toEqual(['a']);
    expect(res.relaxed).toEqual(['energy']);
  });

  it('mixed es compatible con calm y active', () => {
    const catalog = [makeMission({ id: 'm', energy: 'mixed' })];
    expect(recommend(catalog, makePrefs({ energy: 'calm' })).relaxed).toEqual([]);
    expect(recommend(catalog, makePrefs({ energy: 'active' })).relaxed).toEqual([]);
  });

  it('nunca relaja costo, setting ni duración', () => {
    const catalog = [makeMission({ id: 'out', setting: 'out', estimatedMinutes: 200, durationBand: ['long'] })];
    const res = recommend(catalog, makePrefs({ setting: 'home', duration: 'short' }));
    expect(res.missions).toEqual([]);
    expect(res.relaxed).toEqual([]);
  });
});

describe('selección: máximo tres, sin duplicados y diversa', () => {
  const pool = [
    makeMission({ id: 'p1', styles: ['play'] }),
    makeMission({ id: 'p2', styles: ['play'] }),
    makeMission({ id: 'p3', styles: ['play'] }),
    makeMission({ id: 'c1', styles: ['creative'] }),
    makeMission({ id: 'k1', styles: ['calm'] }),
  ];

  it('devuelve como máximo 3 sin repetir', () => {
    const res = recommend(pool, makePrefs());
    expect(res.missions).toHaveLength(3);
    expect(new Set(ids(res.missions)).size).toBe(3);
  });

  it('prefiere styles principales distintos cuando el pool lo permite', () => {
    const res = recommend(pool, makePrefs());
    const primaries = res.missions.map((m) => m.styles[0]);
    expect(new Set(primaries).size).toBe(3);
  });

  it('permite duplicar style solo si no hay alternativa (fallback documentado)', () => {
    const onlyPlay = pool.filter((m) => m.styles[0] === 'play');
    const res = recommend(onlyPlay, makePrefs());
    expect(res.missions).toHaveLength(3);
  });

  it('pickDiverse respeta el orden del ranking en la primera pasada', () => {
    const picked = pickDiverse(pool, 3);
    expect(ids(picked)).toEqual(['p1', 'c1', 'k1']);
  });

  it('con 1–2 válidas devuelve menos y avisa, sin inventar', () => {
    const res = recommend(pool.slice(0, 2), makePrefs());
    expect(res.missions).toHaveLength(2);
    expect(res.messageKey).toBe('fewer-than-three');
  });

  it('pool vacío → [] y no-results', () => {
    const res = recommend([], makePrefs());
    expect(res).toEqual({ missions: [], relaxed: [], messageKey: 'no-results', allSeen: false });
  });
});

describe('semilla determinística', () => {
  const pool = Array.from({ length: 12 }, (_, i) =>
    makeMission({ id: `idea-${i}`, styles: [(['play', 'creative', 'calm', 'teamwork'] as const)[i % 4]!] }),
  );

  it('misma semilla → mismo resultado', () => {
    const a = recommend(pool, makePrefs({ seed: 'abc' }));
    const b = recommend(pool, makePrefs({ seed: 'abc' }));
    expect(ids(a.missions)).toEqual(ids(b.missions));
  });

  it('semillas distintas pueden cambiar los desempates', () => {
    const results = new Set(
      ['s1', 's2', 's3', 's4', 's5', 's6'].map((seed) => ids(recommend(pool, makePrefs({ seed })).missions).join()),
    );
    expect(results.size).toBeGreaterThan(1);
  });

  it('el orden del catálogo no altera el resultado', () => {
    const a = recommend(pool, makePrefs({ seed: 'x' }));
    const b = recommend([...pool].reverse(), makePrefs({ seed: 'x' }));
    expect(ids(a.missions)).toEqual(ids(b.missions));
  });
});

describe('exclusión de vistas en la sesión', () => {
  const pool = [
    makeMission({ id: 'a', styles: ['play'] }),
    makeMission({ id: 'b', styles: ['creative'] }),
    makeMission({ id: 'c', styles: ['calm'] }),
    makeMission({ id: 'd', styles: ['teamwork'] }),
  ];

  it('excluidas no reaparecen si hay alternativas', () => {
    const res = recommend(pool, makePrefs({ excludedIds: ['a', 'b'] }));
    expect(ids(res.missions).sort()).toEqual(['c', 'd']);
  });

  it('si todas fueron vistas devuelve [] con allSeen para ofrecer “Verlas de nuevo”', () => {
    const res = recommend(pool, makePrefs({ excludedIds: ['a', 'b', 'c', 'd'] }));
    expect(res.missions).toEqual([]);
    expect(res.allSeen).toBe(true);
    expect(res.messageKey).toBe('no-results');
  });

  it('repetición voluntaria explícita: sin exclusiones vuelven a aparecer', () => {
    const res = recommend(pool, makePrefs({ excludedIds: [] }));
    expect(res.missions).toHaveLength(3);
  });
});

describe('sin red ni APIs en runtime', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('recommend no llama fetch ni geolocalización', () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    recommend([makeMission()], makePrefs());
    recommend([], makePrefs());
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});

describe('Sorpréndannos', () => {
  it('usa defaults neutros sin gasto obligatorio', () => {
    expect(SURPRISE_PREFERENCES.budget).toBe('low_optional_cost');
    const paid = makeMission({ id: 'paid', requiredCost: true, budgetBand: 'flexible' });
    expect(passesHardRules(paid, { ...SURPRISE_PREFERENCES })).toBe(false);
  });
});

describe('¿Quiénes van? (público)', () => {
  const pareja = makeMission({ id: 'pareja', audience: 'couple' });
  const amigos = makeMission({ id: 'amigos', audience: ['couple', 'friends'], styles: ['creative'] });
  const grupo = makeMission({ id: 'grupo', audience: ['friends', 'group'], styles: ['calm'] });
  const catalog = [pareja, amigos, grupo];

  it('el formato legado "couple" equivale a pareja', () => {
    expect(audiencesOf(pareja)).toEqual(['couple']);
    expect(audiencesOf(makeMission({ audience: 'otro' as never }))).toEqual([]);
  });

  it('filtra estrictamente por público (regla dura, nunca se relaja)', () => {
    expect(ids(recommend(catalog, makePrefs({ audience: 'couple' })).missions).sort()).toEqual(['amigos', 'pareja']);
    expect(ids(recommend(catalog, makePrefs({ audience: 'friends' })).missions).sort()).toEqual(['amigos', 'grupo']);
    expect(ids(recommend(catalog, makePrefs({ audience: 'group' })).missions)).toEqual(['grupo']);
  });

  it('sin ideas para ese público → [] y no-results', () => {
    const res = recommend([pareja], makePrefs({ audience: 'group' }));
    expect(res.missions).toEqual([]);
    expect(res.messageKey).toBe('no-results');
    expect(res.relaxed).toEqual([]);
  });
});
