// Agente semanal de I+D y graduación de formatos (dueño, 06/12/2026: motor editorial evolutivo 70/20/10).
// Corre los lunes en .github/workflows/semanal.yml, justo después de analyze-learnings.mjs (que deja las pruebas y el
// score de cada formato en content/social/formatos_activos.json y el índice promedio de la cuenta en LEARNINGS.md).
//
// 1. Graduación o descarte: cada formato TESTING con 3 pruebas medidas o más
//    - score_promedio ≥ promedio de la cuenta × 1,15 → ALWAYS_ON;
//    - si no → ARCHIVED, con el motivo en el registro y una línea en LEARNINGS.md ("Hipótesis descartadas").
//    Solo informe (auditoría LOOP-01, 09/12/2026): mientras el formato no tenga 6 piezas con datos reales
//    (MIN_PIEZAS_CON_DATOS: retención medida o alguna interacción), no cambia de estado; se imprime qué haría.
// 2. Formatos nuevos: si quedan menos de 2 en TESTING o menos de 10 activos (dueño 08/12), deja el pedido de I+D en content/social/formatos-pedido-id.md.
//    GitHub Actions no puede buscar en la web: el pedido lo atiende la rutina de redes de Claude (06:00, con WebSearch),
//    que diseña 1 formato experimental y lo carga con --agregar (este script valida que use una plantilla existente).
//
//   node scripts/social/evolve-formats.mjs [--dry-run] [--hoy AAAA-MM-DD]
//   node scripts/social/evolve-formats.mjs --agregar formato.json [--dry-run]
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { MIN_PIEZAS_CON_DATOS, evolucionarVoz, guardarRegistroVoz, leerRegistroVoz, REGISTRO_VOZ, registroVozProblems } from './voz-evolutiva.mjs';
import { ESTADOS, MIN_FORMATOS_SEMANA, PALANCAS, PLANTILLAS, PRUEBAS_PARA_DECIDIR, REGISTRO, guardarRegistro, leerRegistro } from './formatos-editoriales.mjs';
import { textoProblems } from './voz-editorial.mjs';
import { FAMILIAS, familiaDeFormato, quiebres, secuenciaFeed } from './feed-armonia.mjs';
import { fechaBA } from '../../src/lib/fechaBA.ts';

/**
 * Armonía de feed de la semana (dueño, 06/12/2026): cuántas piezas publicadas repitieron familia, layout o color con
 * las anteriores y qué familia faltó. Si una familia queda por debajo del 20 %, el I+D tiene que proponer formatos de
 * esa familia (la grilla la necesita para alternar sin que la guardia re-estilice todo).
 */
export function armoniaSemanal(hoy, secuencia = secuenciaFeed()) {
  const desde = new Date(Date.parse(`${hoy}T12:00:00Z`) - 7 * 864e5).toISOString().slice(0, 10);
  const semana = secuencia.filter((e) => e.date >= desde && e.date < hoy);
  const reparto = Object.fromEntries(Object.keys(FAMILIAS).map((f) => [f, semana.filter((e) => e.familia === f).length]));
  const q = quiebres(semana).length;
  const falta = semana.length ? Object.entries(reparto).filter(([, n]) => n / semana.length < 0.2).map(([f]) => f) : [];
  return { piezas: semana.length, reparto, quiebres: q, falta };
}

export const PEDIDO = 'content/social/formatos-pedido-id.md';
export const MINIMO_EN_PRUEBA = 2;
export const MEJORA_PARA_GRADUAR = 0.15;
const LEARNINGS = 'content/social/datos/LEARNINGS.md';

/** El índice promedio de la cuenta tal cual lo escribió analyze-learnings.mjs en LEARNINGS.md. */
export function promedioDeLearnings(md) {
  const m = md.match(/Índice promedio de la cuenta: \*\*([\d.]+)\*\*/);
  return m ? Number(m[1]) : null;
}

/**
 * Decide graduaciones y archivos. Devuelve { reg, cambios, vara, informe } sin escribir nada. `informe`: lo que haría
 * con los formatos que todavía no tienen MIN_PIEZAS_CON_DATOS piezas con datos reales (siguen en TESTING).
 */
export function evolucionar(reg, promedio, hoy) {
  const vara = Math.round(promedio * (1 + MEJORA_PARA_GRADUAR) * 100) / 100;
  const cambios = [];
  const informe = [];
  for (const f of reg.formatos) {
    if (f.estado !== 'TESTING' || (f.pruebas_realizadas ?? 0) < PRUEBAS_PARA_DECIDIR) continue;
    const score = f.score_promedio ?? 0;
    // Con una cuenta en 0 la vara sería 0: hace falta algún impacto real para graduar.
    const gradua = score >= vara && score > 0;
    // Solo informe (LOOP-01): con un índice que da 0 por falta de datos, archivar sería descartar a ciegas.
    const datos = f.piezas_con_datos ?? 0;
    if (datos < MIN_PIEZAS_CON_DATOS) {
      informe.push({ id: f.id, a: gradua ? 'ALWAYS_ON' : 'ARCHIVED', motivo: `score ${score} contra una vara de ${vara} en ${f.pruebas_realizadas} pruebas, pero ${datos} de ${MIN_PIEZAS_CON_DATOS} piezas con datos reales: sigue en TESTING` });
      continue;
    }
    if (gradua) {
      f.estado = 'ALWAYS_ON';
      const motivo = `score ${score} ≥ ${vara} (promedio ${promedio} + 15 %) en ${f.pruebas_realizadas} pruebas`;
      f.historial = [...(f.historial ?? []), { fecha: hoy, estado: 'ALWAYS_ON', motivo }];
      cambios.push({ id: f.id, de: 'TESTING', a: 'ALWAYS_ON', motivo });
    } else {
      f.estado = 'ARCHIVED';
      const pct = promedio ? Math.round((score / promedio - 1) * 100) : null;
      const motivo = `no funcionó: score ${score} contra una vara de ${vara} (promedio de la cuenta ${promedio}${pct != null ? `, ${pct > 0 ? '+' : ''}${pct} %` : ''}) en ${f.pruebas_realizadas} pruebas. Hipótesis descartada: "${f.hipotesis}"`;
      f.motivo_archivo = `${hoy}: ${motivo}`;
      f.historial = [...(f.historial ?? []), { fecha: hoy, estado: 'ARCHIVED', motivo }];
      cambios.push({ id: f.id, de: 'TESTING', a: 'ARCHIVED', motivo });
    }
  }
  reg.actualizado = hoy;
  return { reg, cambios, vara, informe };
}

/** Pedido de I+D para la rutina de Claude: qué buscar, qué ganó, qué se descartó y el molde del JSON. */
export function pedidoMd(reg, learnings, hoy) {
  const ganadores = learnings.split('## Reglas para el próximo guion')[1]?.split('\n## ')[0]?.trim() ?? '(sin reglas todavía)';
  const fuera = reg.formatos.filter((f) => f.estado === 'ARCHIVED');
  return `# Pedido de I+D de formatos (${hoy}) — estado: PENDIENTE

> Lo dejó \`scripts/social/evolve-formats.mjs\`: quedan menos de ${MINIMO_EN_PRUEBA} formatos en TESTING. Lo atiende la rutina
> de redes de Claude (06:00) antes de armar la grilla. Al terminar, \`--agregar\` cambia el estado a ATENDIDO.

## Qué hacer
1. WebSearch (fuentes con fecha, últimos 30 días): qué formatos narrativos o visuales están generando alta retención y
   conversación hoy en cuentas culturales y urbanas (guías de ciudad, agendas culturales, medios de barrio), en Reels,
   TikTok y Shorts. Anotá 2 o 3 fuentes en "fuentes".
2. Cruzalo con lo que gana en la cuenta (abajo) y no repitas una hipótesis descartada.
3. Diseñá **1 formato experimental** que se dibuje con una plantilla existente (${PLANTILLAS.join(', ')}) y cargalo:
   \`node scripts/social/evolve-formats.mjs --agregar <archivo.json>\` (entra en TESTING con 0 pruebas).

## Lo que gana en la cuenta (LEARNINGS.md)
${ganadores}

## Hipótesis descartadas (no repetir)
${fuera.length ? fuera.map((f) => `- ${f.id}: ${f.hipotesis}`).join('\n') : '- Ninguna todavía.'}

## Formatos vivos
${reg.formatos.filter((f) => f.estado !== 'ARCHIVED').map((f) => `- ${f.id} (${f.estado}, ${f.plantilla_remotion}): ${f.hipotesis}`).join('\n')}

## Molde del JSON
\`\`\`json
{
  "id": "kebab-case-nuevo",
  "nombre": "Nombre de revista",
  "hipotesis": "Por qué debería rendir (qué palanca y qué métrica mueve)",
  "estructura_guion": "Gancho → beat 1 → beat 2 → cierre",
  "plantilla_remotion": "lista | versus | foco | ruta | placas",
  "pieza": "reel | carrusel",
  "gancho": "${PALANCAS.join(' | ')}",
  "familia_visual": "A | B | C (A foto limpia, B placa tipográfica, C contraste: elegí la que menos sale en el feed)",
  "ejemplo": "Una línea de gancho en la voz de la marca",
  "requisitos": { "barrio": true },
  "fuentes": ["https://… (fecha)"]
}
\`\`\`
`;
}

/** Problemas de un formato nuevo antes de entrar al registro. */
export function formatoNuevoProblems(f, reg) {
  const e = [];
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(f.id ?? '')) e.push('id en kebab-case');
  if (reg.formatos.some((x) => x.id === f.id)) e.push(`el id "${f.id}" ya existe (también cuentan los archivados)`);
  for (const k of ['nombre', 'hipotesis', 'estructura_guion', 'ejemplo']) if (typeof f[k] !== 'string' || f[k].trim().length < 3) e.push(`falta "${k}"`);
  if (!PLANTILLAS.includes(f.plantilla_remotion)) e.push(`plantilla_remotion tiene que ser una existente: ${PLANTILLAS.join(', ')}`);
  if (f.render && !Array.isArray(f.render)) e.push('render es una lista');
  if (f.gancho && !PALANCAS.includes(f.gancho)) e.push(`gancho: ${PALANCAS.join(', ')}`);
  if (f.familia_visual !== undefined && !FAMILIAS[f.familia_visual]) e.push('familia_visual: A, B o C (armonía de feed)');
  if (!['reel', 'carrusel'].includes(f.pieza ?? 'reel')) e.push('pieza: reel o carrusel');
  if (f.plantilla_remotion === 'placas' && (f.pieza ?? 'reel') !== 'carrusel') e.push('plantilla placas = pieza carrusel');
  for (const k of ['nombre', 'ejemplo']) e.push(...textoProblems(f[k] ?? '', { pantalla: true }).map((x) => `${k}: ${x}`));
  const fuera = reg.formatos.filter((x) => x.estado === 'ARCHIVED').map((x) => x.hipotesis.toLowerCase().trim());
  if (fuera.includes((f.hipotesis ?? '').toLowerCase().trim())) e.push('esa hipótesis ya se descartó');
  return e;
}

export function agregarFormato(reg, f, hoy) {
  const nuevo = {
    id: f.id,
    nombre: f.nombre,
    hipotesis: f.hipotesis,
    estructura_guion: f.estructura_guion,
    plantilla_remotion: f.plantilla_remotion,
    ...(f.render ? { render: f.render } : {}),
    pieza: f.pieza ?? (f.plantilla_remotion === 'placas' ? 'carrusel' : 'reel'),
    gancho: f.gancho ?? PALANCAS[0],
    familia_visual: FAMILIAS[f.familia_visual] ? f.familia_visual : familiaDeFormato(f),
    ejemplo: f.ejemplo,
    requisitos: f.requisitos ?? {},
    estado: 'TESTING',
    pruebas_realizadas: 0,
    score_promedio: null,
    score_origen: 'a medir',
    creado: hoy,
    origen: 'I+D semanal (WebSearch + LEARNINGS)',
    ...(f.fuentes ? { fuentes: f.fuentes } : {}),
    historial: [{ fecha: hoy, estado: 'TESTING', motivo: 'formato experimental nuevo' }],
  };
  if (nuevo.plantilla_remotion === 'placas') nuevo.requisitos = { carrusel: true, ...nuevo.requisitos };
  reg.formatos.push(nuevo);
  return nuevo;
}

/** Revisa que el registro sea coherente (lo usan los tests y --dry-run). */
export function registroProblems(reg) {
  const e = [];
  const ids = new Set();
  for (const f of reg.formatos ?? []) {
    if (ids.has(f.id)) e.push(`id repetido: ${f.id}`);
    ids.add(f.id);
    if (!ESTADOS.includes(f.estado)) e.push(`${f.id}: estado ${f.estado}`);
    if (!PLANTILLAS.includes(f.plantilla_remotion)) e.push(`${f.id}: plantilla ${f.plantilla_remotion}`);
    if (f.familia_visual !== undefined && !FAMILIAS[f.familia_visual]) e.push(`${f.id}: familia_visual A, B o C`);
    if (!Number.isInteger(f.pruebas_realizadas) || f.pruebas_realizadas < 0) e.push(`${f.id}: pruebas_realizadas entero ≥ 0`);
    if (f.score_promedio != null && typeof f.score_promedio !== 'number') e.push(`${f.id}: score_promedio número o null`);
    for (const k of ['nombre', 'hipotesis', 'estructura_guion']) if (!f[k]) e.push(`${f.id}: falta ${k}`);
  }
  if (!(reg.formatos ?? []).some((f) => f.estado === 'ALWAYS_ON')) e.push('ningún formato ALWAYS_ON: el 70 % de explotación no tendría de dónde elegir');
  return e;
}

if (process.argv[1]?.endsWith('evolve-formats.mjs')) {
  const dry = process.argv.includes('--dry-run');
  const ih = process.argv.indexOf('--hoy');
  const hoy = ih > 0 ? process.argv[ih + 1] : fechaBA();
  const reg = leerRegistro();
  const ia = process.argv.indexOf('--agregar');
  if (ia > 0) {
    const f = JSON.parse(readFileSync(process.argv[ia + 1], 'utf8'));
    const p = formatoNuevoProblems(f, reg);
    if (p.length) {
      console.error(p.map((x) => `- ${x}`).join('\n'));
      process.exit(1);
    }
    const nuevo = agregarFormato(reg, f, hoy);
    if (!dry) {
      guardarRegistro(reg);
      if (existsSync(PEDIDO)) writeFileSync(PEDIDO, readFileSync(PEDIDO, 'utf8').replace('estado: PENDIENTE', `estado: ATENDIDO (${hoy}: ${nuevo.id})`));
    }
    console.log(`${dry ? '[dry-run] ' : ''}formato nuevo en TESTING: ${nuevo.id} (${nuevo.plantilla_remotion})`);
    process.exit(0);
  }
  const md = existsSync(LEARNINGS) ? readFileSync(LEARNINGS, 'utf8') : '';
  const promedio = promedioDeLearnings(md);
  if (promedio == null) throw new Error('LEARNINGS.md no tiene "Índice promedio de la cuenta": correr antes node scripts/social/analyze-learnings.mjs');
  const { cambios, vara, informe } = evolucionar(reg, promedio, hoy);
  const enPrueba = reg.formatos.filter((f) => f.estado === 'TESTING').length;
  // Variedad (dueño, 08/12/2026): siempre 10 formatos activos o más (ALWAYS_ON + TESTING); si el lunes archiva y quedan
  // menos, también se pide uno nuevo.
  const activos = reg.formatos.filter((f) => f.estado !== 'ARCHIVED').length;
  const pedir = enPrueba < MINIMO_EN_PRUEBA || activos < MIN_FORMATOS_SEMANA;
  const problemas = registroProblems(reg);
  console.log(`${dry ? '[dry-run] ' : ''}Evolución de formatos ${hoy}: promedio de la cuenta ${promedio}, vara de graduación ${vara}`);
  for (const f of reg.formatos) console.log(`- ${f.id.padEnd(18)} ${f.estado.padEnd(9)} pruebas ${f.pruebas_realizadas} · con datos reales ${f.piezas_con_datos ?? 0}/${MIN_PIEZAS_CON_DATOS} · score ${f.score_promedio ?? 'sin dato'}`);
  if (cambios.length) console.log(cambios.map((c) => `→ ${c.id}: ${c.de} → ${c.a} (${c.motivo})`).join('\n'));
  if (informe.length) console.log(informe.map((c) => `→ Solo informe (LOOP-01): ${c.id} pasaría a ${c.a} (${c.motivo})`).join('\n'));
  if (!cambios.length && !informe.length) console.log(`→ Sin cambios de estado (ningún formato en prueba llegó a ${PRUEBAS_PARA_DECIDIR} pruebas medidas).`);
  else if (!cambios.length) console.log(`→ Sin cambios de estado: ningún formato en prueba tiene todavía ${MIN_PIEZAS_CON_DATOS} piezas con datos reales.`);
  console.log(pedir ? `→ Quedan ${enPrueba} en TESTING y ${activos} activos (mínimo ${MIN_FORMATOS_SEMANA}): ${dry ? 'se dejaría' : 'queda'} el pedido de I+D en ${PEDIDO}.` : `→ ${enPrueba} formatos en TESTING: no hace falta uno nuevo.`);
  const arm = armoniaSemanal(hoy);
  console.log(`→ Armonía de feed (7 días): ${arm.piezas} piezas · A ${arm.reparto.A} · B ${arm.reparto.B} · C ${arm.reparto.C} · quiebres ${arm.quiebres}${arm.falta.length ? ` · falta familia ${arm.falta.join(', ')}: el próximo formato de I+D va con familia_visual ${arm.falta[0]}` : ''}`);
  // Voz evolutiva (06/12/2026): cierres y perfiles de voz con la misma vara (+15 % gradúa, −30 % archiva).
  const regVoz = existsSync(REGISTRO_VOZ) ? leerRegistroVoz() : null;
  const informeVoz = [];
  const cambiosVoz = regVoz ? evolucionarVoz(regVoz, promedio, hoy, informeVoz) : [];
  if (regVoz) {
    console.log(cambiosVoz.length ? cambiosVoz.map((c) => `→ voz: ${c}`).join('\n') : '→ Voz: sin cambios de estado en cierres ni perfiles.');
    if (informeVoz.length) console.log(informeVoz.map((c) => `→ Solo informe (LOOP-01), voz: ${c}`).join('\n'));
    problemas.push(...registroVozProblems(regVoz));
  }
  if (problemas.length) {
    console.error(problemas.map((x) => `- ${x}`).join('\n'));
    process.exit(1);
  }
  if (!dry) {
    guardarRegistro(reg);
    if (regVoz) guardarRegistroVoz(regVoz);
    if (cambios.some((c) => c.a === 'ARCHIVED')) {
      const { escribirLearnings } = await import('./analyze-learnings.mjs');
      escribirLearnings({ hoy: new Date(`${hoy}T12:00:00-03:00`) });
    }
    if (pedir && !(existsSync(PEDIDO) && readFileSync(PEDIDO, 'utf8').includes('estado: PENDIENTE'))) writeFileSync(PEDIDO, pedidoMd(reg, readFileSync(LEARNINGS, 'utf8'), hoy));
  }
  console.log(`Registro: ${REGISTRO}${dry ? ' (sin tocar)' : ''}`);
}
