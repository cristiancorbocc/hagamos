// Cobertura de comer y beber por barrio y rubro, y estado de los candidatos: con esto arranca la tanda diaria de
// gastronomía (docs/PLAN_GASTRONOMIA.md). Arma su propia build de servidor (unos segundos). Nada sale de Google Maps.
//
//   node scripts/gastronomia-cobertura.mjs   → content/gastronomia/cobertura.md
import { readFileSync, writeFileSync } from 'node:fs';
import { loadSite } from './lib/ssr.mjs';

const CANDIDATOS = 'content/gastronomia/candidatos.json';

/** Markdown de la cobertura. `c` sale de coberturaGastro (src/places/gastronomia.ts); `cand` es candidatos.json. */
export function coberturaMarkdown(c, rubros, sellos, cand, hoy) {
  const porBarrio = new Map();
  for (const x of cand.candidatos) porBarrio.set(x.barrio ?? '', (porBarrio.get(x.barrio ?? '') ?? 0) + 1);
  // Los barrios que todavía no tienen nada en la guía pero sí candidatos van primero: son los que más faltan.
  const filas = [
    ...[...porBarrio.keys()].filter((b) => b && !c.barrios.some((x) => x.barrio === b)).sort((a, b) => a.localeCompare(b, 'es')).map((b) => ({ barrio: b, zona: '—', total: 0, rubros: {} })),
    ...c.barrios,
  ];
  const conSello = cand.candidatos.filter((x) => x.sello).length;
  const sinBarrio = porBarrio.get('') ?? 0;
  return `# Cobertura de comer y beber (${hoy})

Generado por \`node scripts/gastronomia-cobertura.mjs\`. No editar a mano. Proceso: \`docs/PLAN_GASTRONOMIA.md\`.

**${c.total} lugares de comer y beber** en la guía. Un lugar puede contar en dos rubros (un bar notable es café y bar).

| Rubro | Lugares |
|---|---|
${rubros.map((r) => `| ${r.label} | ${c.rubros[r.id]} |`).join('\n')}

| Sello | Lugares |
|---|---|
${sellos.map((s) => `| ${s.label} | ${c.sellos[s.id]} |`).join('\n')}

## Por dónde arranca la tanda de hoy

De menos a más lugares de comer y beber. Cupo: 10 por día, 2 por barrio como máximo y al menos uno por zona; primero
los barrios de arriba y los rubros en 0.

| Barrio | Zona | Total | ${rubros.map((r) => r.label).join(' | ')} | Candidatos |
|---|---|---|${rubros.map(() => '---|').join('')}---|
${filas.map((b) => `| ${b.barrio} | ${b.zona} | ${b.total} | ${rubros.map((r) => b.rubros[r.id] ?? 0).join(' | ')} | ${porBarrio.get(b.barrio) ?? 0} |`).join('\n')}

## Candidatos

${cand.candidatos.length} en \`${CANDIDATOS}\` (${conSello} con sello${sinBarrio ? `, ${sinBarrio} sin barrio todavía: lo da OpenStreetMap` : ''}).
${cand.candidatos.length < 20 ? '\n**Quedan menos de 20: sumar candidatos con fuente abierta antes de la tanda.**\n' : ''}
## Sellos por confirmar

${cand.sellosPorConfirmar.length ? cand.sellosPorConfirmar.map((s) => `- \`${s.id}\` (${sellos.find((x) => x.id === s.sello)?.label ?? s.sello}): ${s.falta}`).join('\n') : 'Ninguno.'}
`;
}

if (process.argv[1]?.endsWith('gastronomia-cobertura.mjs')) {
  const site = await loadSite();
  const c = site.coberturaGastro(site.PLACES);
  const cand = JSON.parse(readFileSync(CANDIDATOS, 'utf8'));
  writeFileSync('content/gastronomia/cobertura.md', coberturaMarkdown(c, site.RUBROS, site.SELLOS, cand, site.todayInBuenosAires()));
  console.log(`cobertura: ${c.total} lugares de comer y beber, ${cand.candidatos.length} candidatos → content/gastronomia/cobertura.md`);
}
