// Prueba de coherencia (scorecard, área Coherencia): frena la vuelta de reglas viejas en las instrucciones
// de los agentes, comandos, skills y docs. Rige la última decisión con fecha (DECISIONS.md / PRINCIPIOS.md > Derogado).
// Solo lee texto del repo; no toca red ni datos.
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const RAIZ = process.cwd()
const leer = (ruta: string): string => (existsSync(join(RAIZ, ruta)) ? readFileSync(join(RAIZ, ruta), 'utf8') : '')
const mds = (dir: string): string[] =>
  existsSync(join(RAIZ, dir))
    ? readdirSync(join(RAIZ, dir), { withFileTypes: true }).flatMap((e) =>
        e.isDirectory() ? mds(`${dir}/${e.name}`) : e.name.endsWith('.md') ? [`${dir}/${e.name}`] : [],
      )
    : []

// Instrucciones que leen los agentes. PRINCIPIOS y DECISIONS quedan afuera: ahí viven las frases viejas como "Derogado".
const SKILLS_PROPIAS = ['hagamos-', 'chehagamos-', 'trend-pulse', 'social-music', 'social-seo', 'viral-retention', 'web-to-social', 'analytics-postmortem', 'zero-attribution', 'ba-visual', 'dynamic-media', 'local-audio']
const instrucciones = [
  'CLAUDE.md',
  ...mds('.claude/agents'),
  ...mds('.claude/commands'),
  ...mds('.claude/skills').filter((f) => SKILLS_PROPIAS.some((p) => (f.split('/')[2] ?? '').startsWith(p))),
]
const docsVivos = readdirSync(join(RAIZ, 'docs'))
  .filter((f) => f.endsWith('.md') && !f.startsWith('AUDITORIA_TOTAL') && f !== 'PRINCIPIOS.md')
  .map((f) => `docs/${f}`)

const lineas = (archivos: string[]) =>
  archivos.flatMap((f) => leer(f).split('\n').map((texto, i) => ({ f, n: i + 1, texto })))

function hallazgos(archivos: string[], patron: RegExp, permitida?: RegExp): string[] {
  return lineas(archivos)
    .filter((l) => patron.test(l.texto) && !(permitida && permitida.test(l.texto)))
    .map((l) => `${l.f}:${l.n}`)
}

describe('coherencia de las instrucciones con las decisiones vigentes', () => {
  it('hay archivos para revisar', () => {
    expect(instrucciones.length).toBeGreaterThan(20)
    expect(docsVivos.length).toBeGreaterThan(10)
  })

  it('son seis redes (las 5 de la cola + Pinterest con estrategia propia): nadie manda "las 4 redes siempre" ni "las cuatro redes"', () => {
    expect(hallazgos(instrucciones, /las 4 redes siempre|las cuatro redes|solo instagram y tiktok/i)).toEqual([])
  })

  it('cadencia vigente: 6 por día desde el 10/12 (4 desde el 30/01/2027); sin turnos 10:30 ni 17:30 como vigentes', () => {
    const base = ['CLAUDE.md', '.claude/commands/social-8x4.md', 'docs/REDES_PLAYBOOK.md']
    for (const f of base) expect(leer(f), f).toMatch(/\b6 (piezas )?por d[ií]a|\b6 turnos/)
    const viejos = /(08:00, 10:30|10:30, 12:30|12:30, 17:30|8 (piezas )?por d[ií]a)/
    const historia = /derogad|hasta el|hist|antes|sin 10:30|\b6\b/i
    expect(hallazgos(['CLAUDE.md', ...mds('.claude/agents'), ...mds('.claude/skills/hagamos-redes-calidad')], viejos, historia)).toEqual([])
  })

  it('red X descartada: ningún workflow la corre y las instrucciones la dan por apagada', () => {
    const wf = readdirSync(join(RAIZ, '.github/workflows')).filter((f) => f.endsWith('.yml'))
    const corren = wf.filter((f) => /scripts\/social\/x\.mjs/.test(leer(`.github/workflows/${f}`)))
    expect(corren).toEqual([])
    const conX = hallazgos(instrucciones, /\bx\.mjs\b/).filter((h) => !/X \(descartada|descartad/i.test(leer(h.split(':')[0] ?? '')))
    expect(conX).toEqual([])
  })

  it('Unsplash prohibido: solo se nombra para prohibirlo', () => {
    expect(hallazgos([...instrucciones, ...docsVivos], /unsplash/i, /nunca|no se usa|nada de|prohib|descart|frena|ni |sin /i)).toEqual([])
  })

  it('Google Maps no es fuente de datos ni de fotos', () => {
    expect(leer('CLAUDE.md')).toMatch(/nunca Google Maps/)
    expect(leer('docs/PRINCIPIOS.md')).toMatch(/Google Maps/)
  })

  it('el sitio no es una "app" en textos de skills y agentes de contenido público', () => {
    const files = ['.claude/agents/curador-agenda.md', '.claude/agents/curador-escapadas.md', '.claude/skills/hagamos-content/SKILL.md', '.claude/skills/hagamos-brand/SKILL.md']
    // permitido: la regla misma ("NUNCA app"), o citas entre comillas
    expect(hallazgos(files, /\b(la|nuestra|esta) app\b/i, /nunca|no digas|sin decir|["“«]app["”»]/i)).toEqual([])
  })

  it('curaduría autónoma: nada de "planes en borrador" ni "requieren aprobación" como regla vigente', () => {
    expect(hallazgos(instrucciones, /planes? (nuevos? )?(van|quedan|salen) (como |en )?borrador|requieren aprobaci[oó]n del due[ñn]o/i, /nunca|no hay|derogad|ya no/i)).toEqual([])
  })

  it('analista SEO: diario, no "lunes y jueves"', () => {
    expect(hallazgos([...instrucciones, ...docsVivos], /lunes y jueves/i)).toEqual([])
  })

  it('formatos F01–F20 y "Hoy sábado" quedaron derogados', () => {
    const f = /F01.F20/
    expect(hallazgos([...instrucciones, ...docsVivos], f, /derogad|ya no se usa|reemplaz/i)).toEqual([])
    expect(hallazgos([...instrucciones, ...docsVivos], /hoy s[aá]bado/i, /sin "hoy"|derogad|frena|no /i)).toEqual([])
  })

  it('YouTube sube todas las piezas (tope 12), no "hasta 5 por día"', () => {
    expect(hallazgos(instrucciones, /hasta 5 por d[ií]a|first 5 slots/i)).toEqual([])
  })

  it('música: Remotion gratis aprobado y MusicGen en todo video (nada de "Remotion queda fuera")', () => {
    expect(hallazgos(instrucciones, /Remotion queda fuera/i)).toEqual([])
    expect(leer('.claude/skills/social-music-composer/SKILL.md')).toMatch(/MusicGen/)
  })

  it('redes: documentos y agentes de redes sin cadencias, redes ni reglas derogadas como vigentes', () => {
    const redes = [
      ...mds('docs').filter((f) => /REDES_|IDENTIDAD_PERFILES_REDES|PINTEREST_ESTRATEGIA/.test(f)),
      '.claude/commands/social-8x4.md',
      '.claude/agents/social-media-manager.md',
      ...mds('.claude/agents').filter((f) => f.includes('/redes-')),
      '.claude/skills/hagamos-redes-alcance/SKILL.md',
      '.claude/skills/hagamos-redes-calidad/SKILL.md',
      '.claude/skills/chehagamos-creative-director/SKILL.md',
    ]
    const historia = /derogad|hist[oó]ric|antes|hasta el|ya no|reemplaz|se sac|sin |\bnunca\b|no se /i
    // Turnos 10:30 y 17:30 (derogados el 10/12/2026) nombrados como vigentes
    expect(hallazgos(redes, /\b(jueves|viernes|lunes|martes|mi[eé]rcoles|s[aá]bado|domingo)s? (a las )?(10:30|17:30)|\*\*jueves (10:30|17:30)/i, historia)).toEqual([])
    // Historias de Instagram: una sola por pieza (09/12/2026)
    expect(hallazgos(redes, /van 2 a 4 por d[ií]a|2 a 4 historias|sube de 2 a 4 historias/i, historia)).toEqual([])
    // Cinco redes: nadie empaqueta "en las cuatro" ni "las 4 redes" (incluye agentes y docs de redes)
    expect(hallazgos(redes, /en las cuatro\b|las 4 redes\b|\bcuatro redes\b/i, historia)).toEqual([])
    // Música: nunca "sin música" como estado vigente del video (MusicGen en todos, 08/12/2026)
    expect(hallazgos(redes, /el video sale sin m[uú]sica|por API va sin m[uú]sica/i)).toEqual([])
    // YouTube: todas las piezas, sin tope de 5 por día
    expect(hallazgos(redes, /youtube.{0,40}(tope de 5|5 por d[ií]a|hasta 5)/i)).toEqual([])
  })

  it('agentes compartiendo repo no usan comandos de git que borran trabajo ajeno', () => {
    expect(hallazgos(mds('.claude/agents'), /git clean|git checkout -- \.|git reset --hard/i, /nunca|no /i)).toEqual([])
  })

  it('curadores: horario real 01:00 en AGENTES (no 08:00 ni 12:00)', () => {
    expect(hallazgos(['docs/AGENTES.md'], /\| `curador-(agenda|escapadas)` \| Nube, (08|12):00/)).toEqual([])
  })
})
