// Radar del día (skill trend-pulse-scanner, 04/12/2026): paso obligatorio ANTES de armar la grilla de redes.
// Junta lo que se puede medir solo — clima de ahora y de las próximas 12 horas (Open-Meteo, gratis y sin clave, el mismo
// del sitio), la agenda verificada del sitio para hoy y si es feriado — y propone qué formato creativo va en cada turno.
// Las tendencias de redes y la conversación del día las suma el agente con WebSearch en la sección "Tendencias".
//   node scripts/social/radar.mjs [AAAA-MM-DD] [--turnos 8]   → content/social/radar/<fecha>.md
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { COMPLEMENTARIOS, CUPOS, ESTRELLAS } from './formatos-creativos.mjs';
import { EDITORIAL_DESDE, FORMATOS_EDITORIALES, grillaEditorial } from './formatos-editoriales.mjs';
import { contextoMd, contextoTemporal, leerFeriados } from './contexto-temporal.mjs';

export const RADAR_DIR = 'content/social/radar';
export const TURNOS = { 8: ['08:00', '10:30', '12:30', '15:30', '17:30', '18:30', '20:30', '22:00'], 6: ['08:00', '12:30', '15:30', '18:30', '20:30', '22:00'], 4: ['08:00', '12:30', '18:30', '20:30'] };
/** Orden de roles por turno: dos estrellas nunca seguidas y el laboratorio en un horario de mucho público. */
const ROLES = { 8: ['E', 'C', 'E', 'C', 'E', 'L', 'E', 'C'], 6: ['E', 'C', 'E', 'L', 'E', 'C'], 4: ['E', 'C', 'L', 'E'] };

/** Feriados de fecha fija (referencia vieja): el calendario completo, con puentes y no laborables, es content/feriados-ar.json. */
export const FERIADOS_FIJOS = { '12-08': 'Inmaculada Concepción', '12-25': 'Navidad', '01-01': 'Año Nuevo', '03-24': 'Día de la Memoria', '04-02': 'Malvinas', '05-01': 'Día del Trabajador', '05-25': 'Revolución de Mayo', '07-09': 'Independencia' };

export const radarUrl = () =>
  'https://api.open-meteo.com/v1/forecast?latitude=-34.61&longitude=-58.38&current=temperature_2m,weather_code' +
  '&hourly=temperature_2m,precipitation_probability,weather_code&timezone=America%2FArgentina%2FBuenos_Aires&forecast_days=2';

const LLUVIA = (c) => (c >= 51 && c <= 67) || (c >= 80 && c <= 82) || c >= 95;

/** Clima de las próximas 12 horas desde `now` (hora local "AAAA-MM-DDTHH:00"). */
export function resumenClima(data, now) {
  const h = data.hourly;
  const i0 = Math.max(0, h.time.findIndex((t) => t >= now));
  const idx = Array.from({ length: 12 }, (_, k) => i0 + k).filter((i) => i < h.time.length);
  const temps = idx.map((i) => h.temperature_2m[i]);
  const lluvia = idx.filter((i) => h.precipitation_probability[i] >= 50 || LLUVIA(h.weather_code[i]));
  return {
    ahora: { temp: data.current?.temperature_2m, code: data.current?.weather_code },
    min: Math.min(...temps),
    max: Math.max(...temps),
    lluviaDesde: lluvia.length ? h.time[lluvia[0]].slice(11, 16) : null,
    horasLluvia: lluvia.length,
  };
}

/** Clima por hora de un día (lo guarda el radar en <fecha>.clima.json; lo leen contexto-temporal y validate). */
export function climaPorHora(data, date) {
  const h = data.hourly;
  const horas = h.time
    .map((t, i) => ({ t, i }))
    .filter(({ t }) => t.startsWith(date))
    .map(({ t, i }) => ({ hora: t.slice(11, 16), temp: h.temperature_2m[i], lluvia: h.precipitation_probability[i] ?? 0, tormenta: h.weather_code[i] >= 95 }));
  return { fecha: date, fuente: 'Open-Meteo', horas };
}

export function tipoDeDia(clima) {
  if (clima.horasLluvia >= 2) return 'lluvia';
  if (clima.max >= 29) return 'calor';
  if (clima.max <= 15) return 'frio';
  return 'lindo';
}

/** Actividades verificadas del sitio que hay ese día. */
export function eventosDelDia(events, date) {
  // redes: false = solo web (dueño, 08/12/2026): no se ofrece a redes.
  return events.filter((e) => e.redes !== false).filter((e) => (e.days?.length ? e.days.includes(date) : e.start <= date && (e.end ?? e.start) >= date));
}

/** Señales del día → formatos complementarios que suben al frente de la fila. */
export function prioridades({ tipo, feriado, dow, gratis }) {
  const p = [];
  if (tipo === 'lluvia' || tipo === 'frio') p.push('F09-plan-b-clima');
  if (tipo === 'calor') p.push('F06-presupuesto-cero', 'F09-plan-b-clima');
  if (feriado || dow === 5 || dow === 6) p.push('F12-checklist-finde', 'F10-itinerario-horas');
  if (gratis >= 3) p.push('F06-presupuesto-cero');
  return [...new Set(p)];
}

/** Grilla propuesta: cupos 50/35/15, sin repetir formato seguido, rotando por día para que no sea siempre igual. */
export function grilla(date, señales, n = 8) {
  const day = Math.floor(Date.parse(date) / 864e5);
  const rot = (arr, k) => arr.map((_, i) => arr[(i + k) % arr.length]);
  const estrellas = rot(Object.keys(ESTRELLAS), day % 4);
  const resto = Object.keys(COMPLEMENTARIOS);
  const comps = [...new Set([...prioridades(señales), ...rot(resto, (day * 3) % resto.length)])];
  const lab = `F${17 + (day % 4)}-lab`;
  let e = 0;
  let c = 0;
  return TURNOS[n].map((hora, i) => {
    const rol = ROLES[n][i];
    const formato = rol === 'E' ? estrellas[e++ % 4] : rol === 'C' ? comps[c++] : lab;
    return { hora, rol: { E: 'estrella', C: 'complementario', L: 'lab' }[rol], formato };
  });
}

export function radarMd({ date, clima, tipo, feriado, eventos, plan, climaHoras = null }) {
  const ev = eventos.slice(0, 10).map((e) => `- ${e.title} — ${e.barrio ?? e.venue}${e.free ? ' (gratis)' : ''} · fuente: ${e.sourceUrl}`);
  return `# Radar del ${date}

> Lo generó \`node scripts/social/radar.mjs\`. El agente completa **Tendencias** con WebSearch y ajusta la grilla.
> Skill: \`.claude/skills/trend-pulse-scanner/SKILL.md\`. Cupos: ${JSON.stringify(CUPOS[plan.length])}.

## Clima (Open-Meteo, próximas 12 horas)
- Ahora: ${clima.ahora.temp ?? '?'} °C. Entre ${clima.min} y ${clima.max} °C.
- Lluvia: ${clima.lluviaDesde ? `probable desde las ${clima.lluviaDesde} (${clima.horasLluvia} h con 50 % o más)` : 'no se espera'}.
- Tipo de día: **${tipo}**.

## Contexto calendario (obligatorio antes de elegir tema, lugares o escribir: content/feriados-ar.json)
${feriado ? `- Hoy es feriado o no laborable: ${feriado}.` : '- Hoy no es feriado ni día no laborable.'}
${contextoMd(contextoTemporal({ fecha: date, hora: '12:00', clima: climaHoras }))}

| Turno | Franja | Mood | After office | Clima a esa hora |
|---|---|---|---|---|
${plan.map((p) => contextoTemporal({ fecha: date, hora: p.hora, clima: climaHoras })).map((c) => `| ${c.hora} | ${c.franja} | ${c.mood_calendario} | ${c.after_office_ok ? 'sí' : 'no'} | ${c.clima_caba ? `${c.clima_caba.temp} °C, lluvia ${c.clima_caba.lluvia} %${c.clima_caba.tormenta ? ', tormenta' : ''}` : 'sin dato'} |`).join('\n')}
> Puentes o trasladables con confirmado=false: verificalos con WebSearch en argentina.gob.ar antes de afirmarlos.

## Agenda verificada del sitio para hoy (${eventos.length})
${ev.join('\n') || '- Nada cargado para hoy.'}

## Tendencias (completar con WebSearch, con fuente y fecha)
- Eventos masivos y cortes de calles en CABA:
- Tema de conversación del día en Argentina:
- Audio o formato que está creciendo en TikTok/Reels Argentina:

## Grilla editorial (manda desde el ${EDITORIAL_DESDE}: motor evolutivo 70/20/10, content/social/formatos_activos.json)
> Antes de escribir: \`node scripts/social/analyze-learnings.mjs\` y leer \`content/social/datos/LEARNINGS.md\`.

| Turno | Modo | Formato editorial | Pieza | Gancho por defecto | Variante |
|---|---|---|---|---|---|
${grillaEditorial(date, plan.length).map((p) => `| ${p.hora} | ${p.modo} | ${p.formato} | ${FORMATOS_EDITORIALES[p.formato].pieza} | ${FORMATOS_EDITORIALES[p.formato].gancho} | ${p.iteracion ? `${p.iteracion.parametro}: ${p.iteracion.valor}` : ''} |`).join('\n')}

Grilla vieja F01–F20 (solo referencia): ${plan.map((p) => `${p.hora} ${p.formato}`).join(' · ')}
`;
}

if (process.argv[1]?.endsWith('radar.mjs')) {
  const arg = process.argv[2];
  const nowBA = new Date(Date.now() - 3 * 3600e3);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(arg ?? '') ? arg : nowBA.toISOString().slice(0, 10);
  const i = process.argv.indexOf('--turnos');
  // Por defecto, los turnos de esa fecha según la cadencia (6 por día desde el 10/12/2026, dueño 09/12).
  const n = i > 0 ? Number(process.argv[i + 1]) : (await import('./validate.mjs')).slotsFor(date).length;
  const res = await fetch(radarUrl());
  if (!res.ok) throw new Error(`Open-Meteo respondió ${res.status}`);
  const now = date === nowBA.toISOString().slice(0, 10) ? `${date}T${nowBA.toISOString().slice(11, 13)}:00` : `${date}T06:00`;
  const data = await res.json();
  const clima = resumenClima(data, now);
  const climaHoras = climaPorHora(data, date);
  const tipo = tipoDeDia(clima);
  const feriado = leerFeriados()[date]?.nombre ?? null;
  const events = existsSync('content/curated-events.json') ? JSON.parse(readFileSync('content/curated-events.json', 'utf8')) : [];
  const eventos = eventosDelDia(events, date);
  const dow = new Date(`${date}T12:00:00Z`).getUTCDay();
  const plan = grilla(date, { tipo, feriado, dow, gratis: eventos.filter((e) => e.free).length }, n);
  mkdirSync(RADAR_DIR, { recursive: true });
  const out = `${RADAR_DIR}/${date}.md`;
  if (climaHoras.horas.length) writeFileSync(`${RADAR_DIR}/${date}.clima.json`, `${JSON.stringify(climaHoras, null, 2)}\n`);
  writeFileSync(out, radarMd({ date, clima, tipo, feriado, eventos, plan, climaHoras }));
  console.log(`${out}: ${tipo}, ${eventos.length} actividades, ${plan.map((p) => p.formato).join(' · ')}`);
}
