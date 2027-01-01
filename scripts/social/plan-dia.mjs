// Plan del día y pruebas de redes (dueño, 21/12/2026: «Sí, armalo», después de «si ya está óptimo el loop de
// aprendizaje-ejecución/testeo-análisis»). Hasta ese día los pesos eran un consejo que la rutina podía no seguir.
// 1) Plan: para pasado mañana y el día siguiente, qué molde va en cada turno. ~70 % a lo que más rinde
//    (moldes-pesos.json) y ~30 % a probar: primero la prueba abierta, después el molde con menos piezas medidas. Nunca el
//    mismo molde dos veces en el día. El turno rota: cada molde va al horario donde menos salió, así con el tiempo se
//    separa el efecto del molde del efecto del horario.
// 2) Pruebas (content/social/pruebas.json): una hipótesis, un solo cambio, meta y fecha. El robot la mide y la cierra solo.
// Lo corre analyze-learnings.mjs (cada turno y al empezar la rutina). Solo usa archivos del repo. Nunca frena una
// publicación: el control se corre al ESCRIBIR, 48 h antes.
//   node scripts/social/plan-dia.mjs                      → arma los planes que faltan, mide las pruebas y escribe plan.md
//   node scripts/social/plan-dia.mjs --control <fecha>    → sale con 1 si lo escrito no cumple el plan
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fechaBA } from '../../src/lib/fechaBA.ts';
import { SLOT_STEM, slotsFor } from './validate.mjs';
import { MOLDE_CIELO, cieloDelDia, pronosticoGuardado } from './pronostico.mjs';
import { TIPOS_CULTURALES, lugaresDelSitio } from './anti-turista.mjs';

export const PLAN = 'content/social/plan.json';
export const PLAN_MD = 'content/social/plan.md';
export const PRUEBAS = 'content/social/pruebas.json';
/** Los moldes que el robot sabe armar solo (docs/REDES_MOLDES.md, «Conectados al robot»). Al conectar otro, sumarlo acá. */
export const MOLDES_ROBOT = ['gratis-y-bueno', 'se-termina', 'sin-sufrir', 'ciudad-numeros', 'escapada-sin-auto', 'mito-o-verdad', 'a-o-b', 'de-que-barrio', 'barrio-que-no', 'arma-tu-salida', 'historia-detras', MOLDE_CIELO];
/**
 * Moldes que solo van en algunos turnos (dueño, 28/12/2026, «Armá tu salida»: «al plan diario para los turnos de noche»).
 * `desde`: primer día en que entran; lo que ya estaba planeado no cambia (y el 31/12 y el 1/1 muchos lugares cierran).
 * `descanso`: días entre una y otra. Usa tres lugares por video y ninguno se repite en 30 días: todas las noches no alcanza.
 * `fijo`: cuando le toca, va. Compitiendo por rendimiento no salía hasta el 09/01: sin medir pesa 1 y las pruebas abiertas se llevaban
 * el único turno de probar; así no se podía conocer nunca.
 * «La historia detrás»: el tope del dueño es 2 por semana (13/12/2026); va 1 cada 7 días porque el 28/12 pidió menos cultura.
 * «Plan según el cielo»: a la mañana, para el mismo día, y solo si el pronóstico es noticia (pronostico.mjs).
 */
export const SOLO_EN = {
  'arma-tu-salida': { turnoDesde: '20:00', desde: '2027-01-02', descanso: 3, mundo: 'noche', fijo: true },
  'historia-detras': { desde: '2027-01-02', descanso: 7 },
  [MOLDE_CIELO]: { turnoHasta: '12:30', desde: '2027-01-02', descanso: 3 },
};
/**
 * Una pieza por día de Famoso por barrio (dueño, 29/12/2026: «que meta 1 vez por día contenido»). Va dentro de los turnos del día,
 * no suma uno (la regla de 4 h y los 4 por día siguen). La arma sola famoso-del-dia.mjs. Rota entre los turnos del medio: el
 * primero queda para el cielo y el último para la noche. El resto del día se reparte como siempre.
 */
export const JUEGO_DIARIO = { molde: 'famoso-por-barrio', desde: '2027-01-01' };
/**
 * Mundos de entretenimiento (dueño, 28/12/2026: «nos estamos yendo muy para el lado cultural… nuestra propuesta de valor
 * debe ser un poquito más total»). El plan elegía el molde pero no el tema, y sin eso todo caía en museos, parques y
 * datos históricos. La mitad de los turnos de cada día lleva un mundo de estos; la otra mitad sigue libre (gratis,
 * cultura, escapadas). Rige para los días que se escriban desde ahora: lo ya escrito no se toca.
 */
export const MUNDOS = {
  adrenalina: 'Adrenalina y juegos: karting, láser, paintball, escape rooms, trampolines, simuladores, bowling, kayak',
  noche: 'La noche: speakeasies y bares escondidos, coctelerías, cervecerías, terrazas, boliches, música en vivo, stand-up',
  comer: 'Comer y brindar: parrillas, asado, bodegones, pizzerías, ferias y festivales de comida, catas',
  distinto: 'Algo que no esperabas: experiencias nuevas o raras (cena a ciegas, bar de magia, clases, simulador de vuelo, ferias con fuegos)',
};
/** Qué mundos entran bien en cada molde. Los que no están (gratis, rincones, escapadas) quedan siempre libres. */
export const MUNDOS_POR_MOLDE = {
  'a-o-b': ['adrenalina', 'noche', 'comer', 'distinto'],
  'sin-sufrir': ['adrenalina', 'noche', 'comer', 'distinto'],
  'de-que-barrio': ['adrenalina', 'noche', 'comer'],
  'ciudad-numeros': ['adrenalina', 'noche', 'comer'],
  'mito-o-verdad': ['noche', 'comer'],
  'se-termina': ['noche', 'distinto'],
  'arma-tu-salida': ['noche'],
  [MOLDE_CIELO]: ['adrenalina', 'comer', 'distinto'],
};
/** La noche no va a la mañana ni al mediodía. */
const NOCHE_DESDE = '15:30';
export const cupoMundos = (turnos) => Math.ceil(turnos / 2);

export const EXPLOTAR = 0.7;
export const MAX_PRUEBAS = 2;
const DIAS_GUARDADOS = 45;
const COLA = 'content/social/cola';

const leer = (f, d) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : d);
export const sumarDias = (d, n) => new Date(Date.parse(`${d}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const stemDe = (fecha, hora) => `${fecha}${SLOT_STEM[hora] ?? ''}`;

/** Arma el plan de un día (puro). `historia`: [{ stem, fecha, hora, molde, prueba }] de la cola, sin ese día. */
export function armarPlan({ fecha, turnos = slotsFor(fecha), pesos = {}, historia = [], pruebas = [], moldes: todos = MOLDES_ROBOT, cielo = null }) {
  if (fecha >= JUEGO_DIARIO.desde && turnos.length > 3 && !turnos.juegoPuesto) {
    const m = JUEGO_DIARIO.molde, deJuego = (h) => historia.filter((x) => x.molde === m && x.hora === h);
    const hora = turnos.slice(1, -1).sort((a, b) => deJuego(a).length - deJuego(b).length || a.localeCompare(b))[0];
    const resto = Object.assign(turnos.filter((h) => h !== hora), { juegoPuesto: true });
    return [...armarPlan({ fecha, turnos: resto, pesos, historia, pruebas, moldes: todos, cielo }), { hora, stem: stemDe(fecha, hora), molde: m, rol: 'fijo', motivo: 'una por día (dueño, 29/12/2026): la arma `famoso-del-dia.mjs`' }]
      .sort((a, b) => a.hora.localeCompare(b.hora));
  }
  const entra = (m, hora) => !SOLO_EN[m] || (hora >= (SOLO_EN[m].turnoDesde ?? '') && hora <= (SOLO_EN[m].turnoHasta ?? '24:00'));
  const moldes = todos.filter((m) => (m !== MOLDE_CIELO || cielo) && (!SOLO_EN[m] || (fecha >= SOLO_EN[m].desde && !historia.some((h) => h.molde === m && h.fecha > sumarDias(fecha, -SOLO_EN[m].descanso) && h.fecha < fecha) && turnos.some((h) => entra(m, h)))));
  const deMolde = (m) => pesos.moldes?.[m] ?? {};
  const indice = (m) => deMolde(m).indice ?? 1;
  const medidas = (m) => deMolde(m).n ?? 0;
  const total = Math.min(turnos.length, moldes.length);
  const cupoProbar = total - Math.round(total * EXPLOTAR);
  const elegidos = [];
  const usado = (m) => elegidos.some((e) => e.molde === m);

  for (const p of pruebas) {
    if (elegidos.length >= cupoProbar || !estaActiva(p, fecha) || usado(p.aplica.molde) || !moldes.includes(p.aplica.molde)) continue;
    if (historia.filter((h) => h.prueba === p.id).length >= p.piezas) continue;
    elegidos.push({ molde: p.aplica.molde, rol: 'prueba', prueba: p.id, motivo: p.cambio });
  }
  // El cielo no espera su turno: si hay tormenta o calor fuerte, ese día va (ocupa uno de los que rinden, no el de probar).
  if (moldes.includes(MOLDE_CIELO)) elegidos.push({ molde: MOLDE_CIELO, rol: 'rinde', motivo: `el pronóstico da ${cielo}: "cielo": "${cielo}"`, cielo });
  for (const m of moldes) if (SOLO_EN[m]?.fijo) elegidos.push({ molde: m, rol: 'rinde', motivo: `le toca (cada ${SOLO_EN[m].descanso} noches como mínimo; ${medidas(m)} piezas medidas)` });
  const porRendir = [...moldes].sort((a, b) => indice(b) - indice(a) || medidas(b) - medidas(a) || moldes.indexOf(a) - moldes.indexOf(b));
  for (const m of porRendir) {
    if (elegidos.filter((e) => e.rol === 'rinde').length >= total - cupoProbar) break;
    if (!usado(m)) elegidos.push({ molde: m, rol: 'rinde', motivo: deMolde(m).indice == null ? 'sin medir todavía' : `rinde ${indice(m)} (1 = promedio; ${medidas(m)} piezas)` });
  }
  const porProbar = [...moldes].sort((a, b) => medidas(a) - medidas(b) || moldes.indexOf(a) - moldes.indexOf(b));
  for (const m of porProbar) {
    if (elegidos.length >= total) break;
    if (!usado(m)) elegidos.push({ molde: m, rol: 'probar', motivo: `falta conocerlo (${medidas(m)} piezas medidas)` });
  }

  // Si los elegidos no alcanzan para la mitad de entretenimiento, el molde libre que menos rinde le deja el lugar a uno que sí sirve.
  const sirve = (e) => !e.prueba && MUNDOS_POR_MOLDE[e.molde];
  while (elegidos.filter(sirve).length < cupoMundos(total)) {
    const suma = porRendir.find((m) => MUNDOS_POR_MOLDE[m] && !usado(m));
    const sale = elegidos.findLastIndex((e) => e.rol === 'rinde' && !MUNDOS_POR_MOLDE[e.molde]);
    if (!suma || sale < 0) break;
    elegidos[sale] = { molde: suma, rol: 'rinde', motivo: `entra por la mitad de entretenimiento (rinde ${indice(suma)}; ${medidas(suma)} piezas)` };
  }

  const libres = [...turnos];
  const veces = (m, hora) => historia.filter((h) => h.molde === m && h.hora === hora).length;
  const ultima = (m, hora) => historia.filter((h) => h.molde === m && h.hora === hora).map((h) => h.fecha).sort().at(-1) ?? '';
  // Primero eligen horario los moldes con turno fijo (la salida, de noche; el cielo, a la mañana): si no, otro se los saca.
  const libertad = (m) => turnos.filter((h) => entra(m, h)).length;
  const filas = [...elegidos].sort((a, b) => libertad(a.molde) - libertad(b.molde)).map((e) => {
    libres.sort((a, b) => Number(entra(e.molde, b)) - Number(entra(e.molde, a)) || veces(e.molde, a) - veces(e.molde, b) || ultima(e.molde, a).localeCompare(ultima(e.molde, b)) || a.localeCompare(b));
    const hora = libres.shift();
    return { hora, stem: stemDe(fecha, hora), ...e };
  });
  return repartirMundos(filas.sort((a, b) => a.hora.localeCompare(b.hora)), historia);
}

/**
 * Le pone mundo a la mitad de los turnos (puro): el que menos salió primero, sin repetir en el día y nunca en el turno de
 * una prueba (cambia una sola cosa). Empieza por los moldes que aceptan menos mundos, para que no se queden sin lugar.
 */
export function repartirMundos(filas, historia = []) {
  const cupo = cupoMundos(filas.length);
  const veces = (m) => historia.filter((h) => h.mundo === m).length;
  const ultima = (m) => historia.filter((h) => h.mundo === m).map((h) => h.fecha).sort().at(-1) ?? '';
  const orden = Object.keys(MUNDOS).sort((a, b) => veces(a) - veces(b) || ultima(a).localeCompare(ultima(b)));
  const entran = (t, m) => !t.prueba && MUNDOS_POR_MOLDE[t.molde]?.includes(m) && (m !== 'noche' || t.hora >= NOCHE_DESDE);
  // Un molde de un solo mundo (la salida de noche) lo lleva siempre: sin él la pieza quedaría como libre.
  const puesto = new Map(filas.filter((t) => SOLO_EN[t.molde]?.mundo && !t.prueba).map((t) => [t.stem, SOLO_EN[t.molde].mundo]));
  for (const m of orden) {
    if (puesto.size >= cupo) break;
    if ([...puesto.values()].includes(m)) continue;
    const t = filas.filter((x) => !puesto.has(x.stem) && entran(x, m)).sort((a, b) => MUNDOS_POR_MOLDE[a.molde].length - MUNDOS_POR_MOLDE[b.molde].length || b.hora.localeCompare(a.hora))[0];
    if (t) puesto.set(t.stem, m);
  }
  return filas.map((t) => (puesto.has(t.stem) ? { ...t, mundo: puesto.get(t.stem) } : t));
}

/* ---------- Pruebas ---------- */
export const estaActiva = (p, fecha) => p.estado === 'abierta' && p.inicio <= fecha && fecha <= p.lectura;

/** Problemas del registro de pruebas (vacío = bien). */
export function problemasDePruebas(pruebas = []) {
  const out = [], ids = new Set();
  const fechaOk = (x) => /^\d{4}-\d{2}-\d{2}$/.test(x ?? '');
  for (const p of pruebas) {
    const id = p.id || '(sin id)';
    if (!p.id || ids.has(p.id)) out.push(`${id}: id vacío o repetido`);
    ids.add(p.id);
    if (!p.hipotesis || !p.cambio) out.push(`${id}: falta la hipótesis o el único cambio`);
    if (!MOLDES_ROBOT.includes(p.aplica?.molde)) out.push(`${id}: "aplica.molde" tiene que ser un molde del robot`);
    if (!['instagram', 'tiktok', 'youtube'].includes(p.red) || !['alcance', 'vistas'].includes(p.campo)) out.push(`${id}: red o campo inválido`);
    if (p.campo === 'alcance' && p.red !== 'instagram') out.push(`${id}: el alcance solo lo da Instagram; usá "vistas"`);
    if (!(p.umbral > 0) || !(p.piezas >= 4) || !(p.aciertos >= 1 && p.aciertos <= p.piezas)) out.push(`${id}: umbral, piezas (mínimo 4) o aciertos inválidos`);
    if (!fechaOk(p.inicio) || !fechaOk(p.lectura) || p.lectura <= p.inicio) out.push(`${id}: fechas inválidas`);
    if (!['abierta', 'gano', 'perdio', 'sin_datos'].includes(p.estado)) out.push(`${id}: estado inválido`);
    if (p.estado !== 'abierta' && !p.decision) out.push(`${id}: cerrada sin decisión`);
  }
  const abiertas = pruebas.filter((p) => p.estado === 'abierta');
  if (abiertas.length > MAX_PRUEBAS) out.push(`hay ${abiertas.length} pruebas abiertas: máximo ${MAX_PRUEBAS} a la vez`);
  return out;
}

/**
 * Mide una prueba y la cierra si ya se sabe el resultado (puro). `piezas`: [{ stem, valor }] ya medidas a las `horas`.
 * Gana apenas junta los aciertos; pierde apenas no los puede juntar. Si llega la fecha sin definirse, sigue 7 días una
 * sola vez y después queda "sin datos".
 */
export function evaluarPrueba(p, piezas = [], hoy) {
  if (p.estado !== 'abierta') return p;
  const xs = piezas.slice(0, p.piezas);
  const ok = xs.filter((x) => x.valor > p.umbral).length;
  const resultado = { medidas: xs.length, aciertos: ok, valores: Object.fromEntries(xs.map((x) => [x.stem, x.valor])) };
  const dato = `${ok} de ${xs.length} piezas pasaron ${p.umbral} de ${p.campo} (meta: ${p.aciertos} de ${p.piezas})`;
  const cerrar = (estado, que) => ({ ...p, resultado, estado, cerrada: hoy, decision: `${dato}. ${que}` });
  if (ok >= p.aciertos) return cerrar('gano', 'Se queda: es la forma de hacer este molde y entra según su peso.');
  if (xs.length - ok > p.piezas - p.aciertos) return cerrar('perdio', 'Se descarta: el molde vuelve a su forma y a su peso normales.');
  if (hoy <= p.lectura) return { ...p, resultado };
  if (!p.prorrogada) return { ...p, resultado, prorrogada: true, lectura: sumarDias(hoy, 7) };
  return cerrar('sin_datos', 'No juntó las piezas necesarias ni con una semana más: no se concluye nada.');
}

/** Piezas publicadas de una prueba con su número, en orden (de observacionesPorRed, que ya trae solo lo medible). */
export const medidasDe = (p, filas) =>
  filas.filter((f) => f.prueba === p.id && f.red === p.red && f.edad >= (p.horas ?? 24))
    .map((f) => ({ stem: f.stem, valor: Number(f[p.campo] ?? 0), edad: f.edad }))
    .sort((a, b) => b.edad - a.edad);

/** La prueba como fila del registro único (content/experimentos.md, lunes y parte del orquestador). */
export const medicionComoExperimento = (p) => ({
  id: p.id, area: 'redes', titulo: p.cambio, hipotesis: p.hipotesis, metrica: { tipo: 'prueba_redes', resultado: p.resultado ?? null }, fuente: PRUEBAS,
  linea_base: { valor: null, nota: 'cada pieza contra el umbral' }, umbral: { texto: `${p.aciertos} de ${p.piezas} piezas con más de ${p.umbral} de ${p.campo}` },
  inicio: p.inicio, lectura: p.lectura, estado: p.estado === 'abierta' ? 'abierto' : p.estado, decision: p.decision ?? null, origen: PRUEBAS,
});

/* ---------- Control ---------- */
/** Qué no cumple lo escrito de un día contra su plan (puro). Un cambio vale si dice por qué en "cambioDePlan". */
export function controlar(plan, piezas = {}, tipoDe = () => undefined) {
  const out = [];
  for (const t of plan?.turnos ?? []) {
    const p = piezas[t.stem];
    if (!p || p.borrado) continue; // el turno sin pieza lo reclama cobertura.mjs
    if (t.molde === JUEGO_DIARIO.molde && p.molde !== t.molde) { out.push(`${t.stem} (${t.hora}): es el turno diario de Famoso por barrio y no se cambia: node scripts/social/famoso-del-dia.mjs`); continue; }
    // El mundo no se negocia con "cambioDePlan": se puede cambiar por otro de entretenimiento, no por un museo.
    if (t.mundo) {
      const tipo = tipoDe(/\/lugares\/([\w-]+)\/?$/.exec(p.link ?? '')?.[1]);
      if (!MUNDOS[p.mundo]) out.push(`${t.stem} (${t.hora}): el turno es de entretenimiento («${t.mundo}») y falta "mundo" en la cola (${Object.keys(MUNDOS).join(', ')})`);
      else if (TIPOS_CULTURALES.has(tipo)) out.push(`${t.stem} (${t.hora}): dice «${p.mundo}» pero habla de un lugar de tipo «${tipo}»: elegí uno de entretenimiento`);
    }
    if (String(p.cambioDePlan ?? '').trim().length >= 20) continue;
    if (p.molde !== t.molde) out.push(`${t.stem} (${t.hora}): el plan pide «${t.molde}» y la pieza es «${p.molde ?? 'sin molde'}». Cambiala o explicá por qué en "cambioDePlan" (20 letras o más)`);
    else if (t.cielo && p.cielo !== t.cielo) out.push(`${t.stem} (${t.hora}): el pronóstico da ${t.cielo}: falta "cielo": "${t.cielo}" en la cola`);
    else if (t.prueba && p.prueba !== t.prueba) out.push(`${t.stem} (${t.hora}): es de la prueba «${t.prueba}»: falta "prueba": "${t.prueba}"`);
  }
  return out;
}

/** Cuántos turnos ya escritos siguieron el plan. */
export function cumplimiento(dias, piezas) {
  let escritos = 0, siguen = 0;
  for (const plan of Object.values(dias)) for (const t of plan.turnos) {
    const p = piezas[t.stem];
    if (!p || p.borrado) continue;
    escritos++;
    if (p.molde === t.molde && (!t.prueba || p.prueba === t.prueba)) siguen++;
  }
  return { escritos, siguen };
}

/* ---------- Archivos ---------- */
export function leerCola(dir = COLA) {
  const out = {};
  for (const f of existsSync(dir) ? readdirSync(dir) : []) {
    if (!/^\d{4}-\d{2}-\d{2}(-\d)?\.json$/.test(f)) continue;
    try { out[f.slice(0, -5)] = JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')); } catch { /* una pieza rota la frena validate.mjs */ }
  }
  return out;
}

/**
 * Qué días hay que (re)armar: el que se escribe hoy (pasado mañana) una sola vez por día y el siguiente siempre. Un día
 * con alguna pieza ya escrita no se toca: el plan no cambia a mitad de camino.
 */
export function diasPorArmar(dias, piezas, hoy) {
  // Solo cuentan los turnos del día: un extra (sufijo -9: serie de barrios, fiestas) dejaba el día entero sin plan (28/12/2026).
  const deTurno = new Set(Object.values(SLOT_STEM));
  const escrito = (f) => Object.keys(piezas).some((s) => s.slice(0, 10) === f && deTurno.has(s.slice(10)));
  const [d2, d3] = [sumarDias(hoy, 2), sumarDias(hoy, 3)];
  return [d2, d3].filter((f) => !escrito(f) && (f === d3 || dias[f]?.generado !== hoy));
}

export function planMd({ dias, pruebas, piezas, hoy, problemas = [] }) {
  const { escritos, siguen } = cumplimiento(dias, piezas);
  const L = [`# Plan de redes (${hoy})`, '', '> Lo escribe `scripts/social/plan-dia.mjs`. La rutina escribe exactamente esto. Si un turno no se puede cumplir, va otro molde que no esté ese día, con el porqué en `"cambioDePlan"`: ningún turno queda vacío por el plan.', ''];
  L.push(escritos ? `Turnos escritos que siguieron el plan: **${siguen} de ${escritos}**.` : 'Todavía no hay turnos escritos con plan.');
  for (const [f, plan] of Object.entries(dias).filter(([x]) => x >= sumarDias(hoy, 1)).sort()) {
    L.push('', `## ${f}`, '', '| Turno | Archivo | Molde | Mundo | Para qué | Por qué |', '|---|---|---|---|---|---|');
    for (const t of plan.turnos) L.push(`| ${t.hora} | ${t.stem} | ${t.molde} | ${t.mundo ? `**${t.mundo}** \`"mundo": "${t.mundo}"\`` : 'libre'} | ${t.rol}${t.prueba ? ` \`"prueba": "${t.prueba}"\`` : ''} | ${t.motivo.replace(/\|/g, '/')} |`);
  }
  L.push('', '## Mundos (la mitad de cada día es entretenimiento, aunque se pague)', '');
  for (const [m, que] of Object.entries(MUNDOS)) L.push(`- **${m}**: ${que}.`);
  L.push('', '## Pruebas', '');
  for (const p of pruebas) {
    const r = p.resultado;
    L.push(`- **${p.id}** (${p.estado}${p.estado === 'abierta' ? `, del ${p.inicio} al ${p.lectura}` : ''}): ${p.hipotesis} Cambio: ${p.cambio} ${p.decision ?? (r?.medidas ? `Va ${r.aciertos} de ${r.medidas} (meta ${p.aciertos} de ${p.piezas}).` : 'Sin piezas medidas todavía.')}`);
  }
  if (!pruebas.some((p) => p.estado === 'abierta')) L.push('- **No hay ninguna prueba abierta: abrí una hoy** en `content/social/pruebas.json` (una hipótesis, un solo cambio, meta y fecha).');
  for (const x of problemas) L.push(`- **Corregir:** ${x}`);
  return `${L.join('\n')}\n`;
}

/** Mide las pruebas, arma los planes que faltan y escribe los tres archivos. `filas`: observacionesPorRed. */
export function actualizarPlan({ hoy = fechaBA(), pronostico = pronosticoGuardado(), filas = [], pesos = leer('content/social/datos/moldes-pesos.json', {}), ahora = new Date().toISOString() } = {}) {
  const piezas = leerCola();
  const reg = leer(PRUEBAS, { pruebas: [] });
  const problemas = problemasDePruebas(reg.pruebas);
  const pruebas = problemas.length ? reg.pruebas : reg.pruebas.map((p) => evaluarPrueba(p, medidasDe(p, filas), hoy));
  if (JSON.stringify(pruebas) !== JSON.stringify(reg.pruebas)) writeFileSync(PRUEBAS, `${JSON.stringify({ ...reg, pruebas }, null, 2)}\n`);

  const antes = leer(PLAN, { dias: {} });
  const dias = Object.fromEntries(Object.entries(antes.dias).filter(([f]) => f >= sumarDias(hoy, -DIAS_GUARDADOS)));
  for (const fecha of diasPorArmar(dias, piezas, hoy)) {
    const escrita = Object.entries(piezas).filter(([, p]) => !p.borrado && p.molde).map(([stem, p]) => ({ stem, fecha: stem.slice(0, 10), hora: p.publishAt, molde: p.molde, prueba: p.prueba, mundo: p.mundo }));
    const planeada = Object.entries(dias).filter(([f]) => f < fecha).flatMap(([f, d]) => d.turnos.map((t) => ({ ...t, fecha: f }))).filter((t) => !piezas[t.stem]);
    dias[fecha] = { generado: hoy, turnos: armarPlan({ fecha, pesos, historia: [...escrita, ...planeada], cielo: cieloDelDia(pronostico[fecha]), pruebas: problemas.length ? [] : pruebas }) };
  }
  // "fetchedAt": en un choque de dos turnos guardar.mjs se queda con el más nuevo. Sin cambios no se toca.
  if (JSON.stringify(dias) !== JSON.stringify(antes.dias)) writeFileSync(PLAN, `${JSON.stringify({ fetchedAt: ahora, dias }, null, 1)}\n`);
  writeFileSync(PLAN_MD, planMd({ dias, pruebas, piezas, hoy, problemas }));
  return { dias, pruebas, problemas };
}

if (process.argv[1]?.endsWith('plan-dia.mjs')) {
  const i = process.argv.indexOf('--control');
  if (i > 0) {
    const fecha = process.argv[i + 1];
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha ?? '')) { console.error('Uso: plan-dia.mjs --control AAAA-MM-DD'); process.exit(2); }
    const plan = leer(PLAN, { dias: {} }).dias[fecha];
    // Lo que el robot de moldes no va a poder armar se ve acá, antes de subir (revisar-piezas.mjs, 27/12/2026).
    const { revisarPiezas } = await import('./revisar-piezas.mjs');
    const piezas = revisarPiezas((s) => s.slice(0, 10) === fecha);
    const noSeArman = piezas.flatMap((x) => x.frena.map((m) => `${x.stem}: ${m}`));
    const tipos = new Map(lugaresDelSitio().map((l) => [l.id, l.kind]));
    const delPlan = [...controlar(plan, leerCola(), (id) => tipos.get(id)), ...problemasDePruebas(leer(PRUEBAS, { pruebas: [] }).pruebas)];
    const mal = [...delPlan, ...noSeArman];
    for (const m of mal) console.log(`✗ ${m}`);
    for (const x of piezas) for (const m of x.justo) console.log(`⚠ ${x.stem}: ${m}`);
    if (noSeArman.length) console.log(`El robot no puede armar bien ${piezas.filter((x) => x.frena.length).length} piezas del ${fecha}: corregilas antes de subir.`);
    console.log(plan ? (delPlan.length ? `El ${fecha} no cumple el plan.` : `✓ ${fecha} cumple el plan.`) : `${fecha}: sin plan (se escribió antes del plan o falta correr analyze-learnings.mjs).`);
    process.exit(mal.length ? 1 : 0);
  }
  // Sin await arriba de todo: analyze-learnings.mjs importa este archivo y se quedaban esperando uno al otro.
  import('./analyze-learnings.mjs').then(({ observacionesPorRed }) => {
    const { dias, problemas } = actualizarPlan({ filas: observacionesPorRed({ hoy: new Date() }) });
    console.log(`${PLAN_MD}: ${Object.keys(dias).length} días con plan${problemas.length ? ` · ${problemas.length} problemas en pruebas.json` : ''}`);
  });
}
