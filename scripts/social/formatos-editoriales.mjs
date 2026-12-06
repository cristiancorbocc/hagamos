// Motor de diversidad editorial (dueño, 06/12/2026): 6 formatos rotativos, nivel editorial adulto.
// Reemplaza a los 20 formatos creativos F01–F20 (formatos-creativos.mjs queda solo para leer publicaciones viejas).
// Skill: .claude/skills/chehagamos-creative-director. Cada publicación lleva "formatoEditorial" con uno de los 6 ids.
//
// Reglas de rotación (las controla validate.mjs desde EDITORIAL_DESDE):
// - nunca el mismo formato en dos turnos seguidos (también de un día al siguiente: 22:00 → 08:00);
// - nunca el mismo formato en el mismo turno dos días seguidos (si el 08:00 de ayer fue duelo, hoy no);
// - un día de 6 turnos o más usa los 6 formatos.
//
//   node scripts/social/formatos-editoriales.mjs 2026-12-08 [--turnos 8]   → grilla sugerida + aprendizajes + fotos libres
import { existsSync, readdirSync, readFileSync } from 'node:fs';

/** Desde esta fecha los formatos, la voz editorial y el bloqueo visual de 45 días son obligatorios. */
export const EDITORIAL_DESDE = '2026-12-08';

/**
 * Los 6 formatos. render: con qué se dibuja ("remotion:<plantilla>" o el formato de placas/ffmpeg).
 * gancho: la palanca psicológica por defecto (brecha de curiosidad, contraste o aversión a la pérdida).
 */
export const FORMATOS_EDITORIALES = {
  'anti-plan': {
    nombre: 'El Anti-Plan',
    que: 'Dónde ir para esquivar lo saturado o turístico: la alternativa concreta y qué evitar.',
    pieza: 'reel',
    render: ['remotion:lista', 'paseo', 'pov'],
    gancho: 'aversión a la pérdida',
    ejemplo: 'Si vas a Caminito un domingo a las 15, perdiste. Tres esquinas de La Boca sin la fila.',
  },
  'micro-itinerario': {
    nombre: 'Micro-Itinerario',
    que: 'Ruta cronológica de 3 paradas en un barrio, con hora sugerida de cada parada y gasto estimado (gratis, bajo, medio o alto).',
    pieza: 'reel',
    render: ['remotion:ruta'],
    gancho: 'brecha de curiosidad',
    ejemplo: 'San Telmo de 17 a 22, en el orden que nadie hace.',
  },
  duelo: {
    nombre: 'El Duelo',
    que: 'Dos opciones opuestas para el mismo momento (gratis cultural vs. gastronómico, sur vs. norte) y para quién es cada una.',
    pieza: 'reel',
    render: ['remotion:versus', 'versus'],
    gancho: 'contraste',
    ejemplo: 'Mismo sábado, dos ciudades: Mataderos o Palermo.',
  },
  zoom: {
    nombre: 'Zoom Quirúrgico',
    que: 'Un solo lugar o actividad de la agenda contado con profundidad: contexto, el dato que nadie dice y cuándo ir.',
    pieza: 'reel',
    render: ['remotion:foco', 'paseo'],
    gancho: 'brecha de curiosidad',
    ejemplo: 'El Palacio Barolo tiene un faro. Casi nadie sube a la hora en que vale la pena.',
  },
  'mapa-barrio': {
    nombre: 'Mapa Táctico de Barrio',
    que: 'Carrusel: curaduría de una zona con criterio real (dónde comer, dónde no, qué cuadra caminar, a qué hora).',
    pieza: 'carrusel',
    render: ['placas'],
    gancho: 'aversión a la pérdida',
    ejemplo: 'Chacarita en 6 paradas. Guardalo antes de ir y no termines en la cuadra equivocada.',
  },
  clima: {
    nombre: 'Reactivo al Clima',
    que: 'Planes filtrados por la temperatura o la lluvia real de hoy en Buenos Aires (radar de Open-Meteo).',
    pieza: 'reel',
    render: ['remotion:lista', 'paseo', 'placas'],
    gancho: 'aversión a la pérdida',
    ejemplo: '34 °C a las 16. Tres lugares con sombra o aire de verdad, sin pagar entrada.',
  },
};
export const ORDEN = Object.keys(FORMATOS_EDITORIALES);
export const GASTOS = ['gratis', 'bajo', 'medio', 'alto'];
export const CLIMAS = ['lluvia', 'calor', 'frio', 'lindo'];
const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const TURNOS = ['08:00', '10:30', '12:30', '15:30', '17:30', '18:30', '20:30', '22:00'];
const TURNOS_N = { 8: TURNOS, 6: ['08:00', '12:30', '15:30', '18:30', '20:30', '22:00'], 4: ['08:00', '12:30', '18:30', '20:30'] };

/** Con qué se dibuja la publicación: "remotion:<plantilla>" o el formato de placas. */
export const renderDe = (post) => (post.remotion ? `remotion:${post.remotion.plantilla ?? 'lista'}` : (post.formato ?? 'placas'));

const largo = (t, n) => typeof t === 'string' && t.trim().length > 0 && t.length <= n;

/** Lo que exige cada formato a la pieza (además de validatePost). */
export function formatoEditorialProblems(post) {
  const id = post.formatoEditorial;
  if (!id) return [`falta formatoEditorial (${ORDEN.join(', ')})`];
  const f = FORMATOS_EDITORIALES[id];
  if (!f) return [`formatoEditorial "${id}" no existe (${ORDEN.join(', ')})`];
  const e = [];
  const r = renderDe(post);
  if (!f.render.includes(r)) e.push(`${id} se dibuja con ${f.render.join(' o ')}, no con ${r}`);
  const g = post.remotion;
  const paradas = g?.paradas ?? [];
  if (g && g.formato !== id) e.push(`remotion.formato tiene que ser "${id}" (igual a formatoEditorial: sale como etiqueta y habilita la capa gráfica)`);
  const items = (post.slides ?? []).filter((s) => s.kind === 'item');
  if (!post.barrio && id !== 'clima' && id !== 'duelo') e.push(`${id}: falta "barrio" (el principal de la pieza)`);
  if (id === 'anti-plan') {
    const conEvitar = g ? paradas.filter((p) => largo(p.evitar, 42)).length : items.filter((s) => largo(s.evitar, 60) || (s.lines ?? []).some((l) => /^(evit[aá]|ojo|no vayas|esquiv[aá])/i.test(l))).length;
    if (conEvitar < 1) e.push('anti-plan: al menos una parada con "evitar" (qué esquivar: fila, hora pico, combo turístico), hasta 42 caracteres');
  }
  if (id === 'micro-itinerario') {
    if (paradas.length !== 3) e.push('micro-itinerario: exactamente 3 paradas');
    const horas = paradas.map((p) => p.hora);
    if (!horas.every((h) => HORA.test(h ?? ''))) e.push('micro-itinerario: cada parada con "hora" HH:MM (hora sugerida de la ruta, no el horario del lugar)');
    else if (horas.some((h, i) => i && h <= horas[i - 1])) e.push('micro-itinerario: las horas van en orden cronológico');
    if (!GASTOS.includes(g?.gasto)) e.push(`micro-itinerario: "gasto" total estimado: ${GASTOS.join(', ')} (sin montos: regla de precios)`);
    if (new Set(paradas.map((p) => p.barrio)).size > 1) e.push('micro-itinerario: las 3 paradas en el mismo barrio');
  }
  if (id === 'duelo') {
    const n = g ? paradas.length : items.length;
    if (n !== 2) e.push('duelo: exactamente 2 opciones');
    if (g && !g.duelo?.pregunta) e.push('duelo: falta duelo.pregunta');
  }
  if (id === 'zoom' && g && paradas.length !== 1) e.push('zoom: un solo lugar');
  if (id === 'zoom' && g && (g.datos ?? []).length !== 3) e.push('zoom: 3 datos con contexto');
  if (id === 'mapa-barrio') {
    if (post.instagram?.format !== 'carousel' && post.tiktok?.format !== 'photo') e.push('mapa-barrio: es carrusel (instagram.format carousel o tiktok.format photo)');
    if (items.length < 4) e.push('mapa-barrio: al menos 4 paradas');
  }
  if (id === 'clima') {
    const c = post.clima;
    if (!c || !CLIMAS.includes(c.tipo) || typeof c.temp !== 'number') e.push(`clima: falta "clima": { tipo: ${CLIMAS.join('|')}, temp: °C, fuente: "content/social/radar/<fecha>.md" } (dato real del radar)`);
    else if (!/^content\/social\/radar\/\d{4}-\d{2}-\d{2}\.md$/.test(c.fuente ?? '')) e.push('clima.fuente: el radar del día (content/social/radar/<fecha>.md)');
  }
  return e;
}

/** Publicaciones de la cola: { stem, post }, ordenadas por fecha y turno. */
export function colaOrdenada(dir = 'content/social/cola') {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => /^\d{4}-\d{2}-\d{2}(-[2-9])?\.json$/.test(f))
    .map((f) => ({ stem: f.slice(0, -5), post: JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) }))
    .filter((x) => !x.post.borrado)
    .sort((a, b) => `${a.post.date} ${a.post.publishAt}`.localeCompare(`${b.post.date} ${b.post.publishAt}`));
}

const ayer = (d) => new Date(Date.parse(`${d}T12:00:00Z`) - 864e5).toISOString().slice(0, 10);

/** Reglas de rotación de una publicación contra sus vecinas de la cola (el turno anterior y el mismo turno de ayer). */
export function rotacionProblems(post, stem, cola = colaOrdenada()) {
  const id = post.formatoEditorial;
  if (!id) return [];
  const e = [];
  const clave = `${post.date} ${post.publishAt}`;
  const antes = cola.filter((x) => `${x.post.date} ${x.post.publishAt}` < clave && x.stem !== stem && x.post.formatoEditorial);
  const previo = antes.at(-1);
  if (previo && previo.post.formatoEditorial === id) e.push(`mismo formato editorial que el turno anterior (${previo.stem}: ${id})`);
  const mismoTurno = cola.find((x) => x.post.date === ayer(post.date) && x.post.publishAt === post.publishAt);
  if (mismoTurno?.post.formatoEditorial === id) e.push(`mismo formato editorial que ayer en el turno de las ${post.publishAt} (${mismoTurno.stem}: ${id})`);
  return e;
}

/** Reglas del día completo: los 6 formatos si hay 6 turnos o más. */
export function diaProblems(posts) {
  const ids = posts.map((p) => p.formatoEditorial).filter(Boolean);
  if (posts.length >= 6 && ids.length === posts.length) {
    const faltan = ORDEN.filter((f) => !ids.includes(f));
    if (faltan.length) return [`día de ${posts.length} turnos sin ${faltan.join(', ')}: van los 6 formatos`];
  }
  return [];
}

/**
 * Grilla sugerida: rota un lugar por día, así ningún turno repite el formato del día anterior y dos turnos seguidos
 * nunca coinciden.
 */
export function grillaEditorial(date, n = 8, tipoDia = 'lindo') {
  const dia = Math.floor(Date.parse(`${date}T12:00:00Z`) / 864e5);
  const turnos = TURNOS_N[n] ?? TURNOS;
  // Avanza 2 lugares por día: con 8, 6 o 4 turnos, ni el mismo turno de ayer ni el último de ayer (22:00 → 08:00)
  // repiten formato (avanzar 1 haría coincidir el 22:00 de ayer con el 08:00 de hoy cuando hay 8 turnos).
  // tipoDia queda para el texto del radar: el formato "clima" usa el clima real del día en cualquier turno.
  void tipoDia;
  return turnos.map((hora, i) => ({ hora, formato: ORDEN[(2 * dia + i) % ORDEN.length] }));
}

/** Primeras líneas útiles de LEARNINGS.md (lo que el guionista tiene que tener en la cabeza). */
export function resumenAprendizajes(file = 'content/social/datos/LEARNINGS.md', max = 14) {
  if (!existsSync(file)) return ['(todavía no hay LEARNINGS.md: correr node scripts/social/analyze-learnings.mjs)'];
  return readFileSync(file, 'utf8')
    .split('\n')
    .filter((l) => /^[-|]/.test(l) && !/^\|[-\s|]+\|$/.test(l))
    .slice(0, max);
}

if (process.argv[1]?.endsWith('formatos-editoriales.mjs')) {
  const date = process.argv[2] ?? new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
  const i = process.argv.indexOf('--turnos');
  const n = i > 0 ? Number(process.argv[i + 1]) : 8;
  const radar = `content/social/radar/${date}.md`;
  const tipo = existsSync(radar) ? (readFileSync(radar, 'utf8').match(/Tipo de día: \*\*(\w+)\*\*/)?.[1] ?? 'lindo') : 'lindo';
  const { libresHoy } = await import('./visual-history.mjs');
  const lib = libresHoy(date);
  console.log(`# Grilla editorial ${date} (${n} turnos, día ${tipo})\n`);
  for (const p of grillaEditorial(date, n, tipo)) {
    const f = FORMATOS_EDITORIALES[p.formato];
    console.log(`- ${p.hora}  ${p.formato.padEnd(16)} ${f.pieza.padEnd(8)} gancho: ${f.gancho}. ${f.que}`);
  }
  console.log(`\n## Fotos usables hoy (sin repetir en 45 días)\n- Pexels: ${lib.pexels.length} · banco libre: ${lib.libre.length}. Si no alcanza: capa gráfica (parada sin fotos / grafico: true).`);
  console.log(`\n## Leé antes de escribir (content/social/datos/LEARNINGS.md)\n${resumenAprendizajes().join('\n')}`);
}
