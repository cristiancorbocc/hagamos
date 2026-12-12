// Los 20 formatos creativos de redes (director creativo, 04/12/2026). Skill: .claude/skills/chehagamos-creative-director.
// "formatoCreativo" en la publicación dice qué formato es (para el análisis semanal de context/format-evolution-log.md);
// "formato" sigue diciendo con qué renderizador se dibuja (placas, paseo, versus, adivina, cuenta, pov).
export const ESTRELLAS = {
  'F01-chat-grupo': ['pov', 'placas'],
  'F02-radar-express': ['pov', 'paseo'],
  'F03-guia-bolsillo': ['placas'],
  'F04-duelo-barrial': ['versus', 'placas'],
};
export const COMPLEMENTARIOS = {
  'F05-rincon-secreto': ['adivina', 'paseo'],
  'F06-presupuesto-cero': ['placas', 'paseo'],
  'F07-top3-compania': ['cuenta'],
  'F08-pov-barrio': ['pov'],
  'F09-plan-b-clima': ['placas', 'paseo'],
  'F10-itinerario-horas': ['placas', 'paseo'],
  'F11-mapa-tesoro': ['placas', 'paseo'],
  'F12-checklist-finde': ['placas'],
  'F13-codex-amigos': ['placas'],
  'F14-mito-realidad': ['placas', 'versus'],
  'F15-pregunta-comunidad': ['placas'],
  'F16-dato-curioso': ['placas', 'adivina'],
};
export const LAB = /^F(17|18|19|20)-lab-[a-z0-9]+(-[a-z0-9]+)*$/;
export const RENDERERS = { ...ESTRELLAS, ...COMPLEMENTARIOS };

/** Rol en la grilla: estrella (50 %), complementario (35 %) o laboratorio (15 %).
 * @param {any} id
 */
export function rolDe(id) {
  if (ESTRELLAS[id]) return 'estrella';
  if (COMPLEMENTARIOS[id]) return 'complementario';
  if (LAB.test(id ?? '')) return 'lab';
  return null;
}

/** Cupos por etapa: mes 1 = 8 por día, mes 2 = 6, mes 3 en adelante = 4. */
export const CUPOS = { 8: { estrella: 4, complementario: 3, lab: 1 }, 6: { estrella: 3, complementario: 2, lab: 1 }, 4: { estrella: 2, complementario: 1, lab: 1 } };

/**
 * @param {any} p
 */
export function formatoCreativoProblems(p) {
  const id = p.formatoCreativo;
  if (id === undefined) return [];
  const rol = rolDe(id);
  if (!rol) return [`formatoCreativo "${id}" no existe (F01–F16 o F17..F20-lab-<nombre>)`];
  const ok = RENDERERS[id];
  if (ok && !ok.includes(p.formato ?? 'placas')) return [`${id} se arma con formato ${ok.join(' o ')}, no ${p.formato ?? 'placas'}`];
  return [];
}

/** Reglas del día: nunca el mismo formato creativo, barrio ni voz en dos turnos seguidos; cupos por rol.
 * @param {any} posts
 */
export function gridProblems(posts) {
  const e = [];
  const sorted = [...posts].sort((a, b) => (a.publishAt ?? '').localeCompare(b.publishAt ?? ''));
  for (let i = 1; i < sorted.length; i++) {
    const [a, b] = [sorted[i - 1], sorted[i]];
    const at = `${a.publishAt} y ${b.publishAt}`;
    if (!a.formatoCreativo || !b.formatoCreativo) continue; // publicaciones de antes del director creativo
    if (a.formatoCreativo && a.formatoCreativo === b.formatoCreativo) e.push(`${at}: mismo formato creativo seguido (${a.formatoCreativo})`);
    if (a.barrio && a.barrio === b.barrio) e.push(`${at}: mismo barrio seguido (${a.barrio})`);
    if (a.voz?.quien && a.voz.quien === b.voz?.quien) e.push(`${at}: misma voz seguida (${a.voz.quien})`);
  }
  const cupo = CUPOS[sorted.length];
  if (cupo && sorted.every((p) => p.formatoCreativo)) {
    const n = { estrella: 0, complementario: 0, lab: 0 };
    for (const p of sorted) n[rolDe(p.formatoCreativo)]++;
    for (const k of Object.keys(cupo)) if (n[k] !== cupo[k]) e.push(`grilla de ${sorted.length}: ${k} ${n[k]} (tienen que ser ${cupo[k]})`);
  }
  return e;
}
