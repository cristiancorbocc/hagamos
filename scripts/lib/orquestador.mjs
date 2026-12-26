// Lógica del parte del orquestador (COO de Che, hagamos; dueño, 08/12/2026). Funciones puras: el script
// scripts/orquestador.mjs junta los datos (git, archivos, producción) y acá se decide el semáforo de cada área.
// Tests: src/content/orquestador.test.ts.
import { FUENTES, NOMBRE_FUENTE } from './fuentes-trafico.mjs';
import { lineaMinutos } from './minutos-actions.mjs';

export const VERDE = '🟢';
export const AMARILLO = '🟡';
export const ROJO = '🔴';
const PESO = { [VERDE]: 0, [AMARILLO]: 1, [ROJO]: 2 };
export const peor = (...xs) => xs.reduce((a, b) => (PESO[b] > PESO[a] ? b : a), VERDE);

/**
 * Cada robot o agente y dónde deja su huella. `rutas`: un commit reciente en cualquiera = corrió.
 * `todas`: cada ruta tiene que estar fresca (se mide la más vieja).
 * `bitacora`: archivo cuyo primer "## " tiene la fecha de la última corrida (si quedó vieja, corre pero no cuenta).
 * `horas`: edad máxima del último rastro antes de pasar a rojo.
 * `arregla`: quién se ocupa si falla (lo despacha el orquestador).
 */
export const SENALES = [
  { id: 'agenda-robot', area: 'Contenido', nombre: 'Robot de agenda + Quality Gate (03:30)', rutas: ['content/events.json'], horas: 30, arregla: 'guardian-sitio (workflow agenda-diaria.yml)' },
  { id: 'curador-agenda', area: 'Contenido', nombre: 'Curador de la agenda (01:00)', rutas: ['content/curated-events.json'], bitacora: 'content/agenda/bitacora.md', horas: 30, arregla: 'curador-agenda' },
  { id: 'curador-escapadas', area: 'Contenido', nombre: 'Curador de Escapadas (01:00)', rutas: ['src/escapadas/escapadas.ts'], bitacora: 'content/escapadas/bitacora.md', horas: 30, arregla: 'curador-escapadas' },
  { id: 'curador-gastronomico', area: 'Contenido', nombre: 'Curador gastronómico (15:00)', rutas: [], bitacora: 'content/gastronomia/bitacora.md', horas: 30, arregla: 'curador-gastronomico' },
  { id: 'mejora-diaria', area: 'Producto', nombre: 'Mejora diaria (09:00)', rutas: ['context/product-roadmap-log.md', 'content/producto/revision.md'], horas: 30, arregla: 'rutina mejora diaria (/mejora-diaria)' },
  { id: 'guardian-robot', area: 'Salud del sitio', nombre: 'Robot guardián (06:00)', rutas: ['content/guardian/latest.json'], horas: 30, arregla: 'guardian-sitio (workflow guardian.yml)' },
  { id: 'guardian-sitio', area: 'Salud del sitio', nombre: 'Agente guardián (06:30)', rutas: [], bitacora: 'content/guardian/bitacora.md', horas: 30, arregla: 'guardian-sitio' },
  { id: 'ux-robot', area: 'UX/UI', nombre: 'Revisión visual y flujos del robot (06:00)', rutas: ['content/guardian/flujos.json', 'content/guardian/visual.json'], todas: true, horas: 30, arregla: 'guardian-ux (qa:visual y qa:flujos en guardian.yml)' },
  { id: 'guardian-ux', area: 'UX/UI', nombre: 'Guardián de UX/UI (07:15)', rutas: [], bitacora: 'content/ux/bitacora.md', horas: 30, arregla: 'guardian-ux' },
  { id: 'seo', area: 'SEO/GEO', nombre: 'Analista SEO/GEO (10:00)', rutas: [], bitacora: 'content/seo/prioridades.md', horas: 30, arregla: 'analista-seo-geo' },
  { id: 'analytics', area: 'Medición', nombre: 'Reporte de GA4 y Search Console (04:30)', rutas: ['content/analytics/latest.json'], horas: 30, arregla: 'workflow analytics-diario.yml (secretos GA_*)' },
  { id: 'redes-datos', area: 'Redes', nombre: 'Informe de datos de redes (06:00)', rutas: ['content/social/datos/informe.md'], horas: 30, arregla: 'social-media-manager → redes-datos' },
  { id: 'pinterest', area: 'Redes', nombre: 'Robot de Pinterest (5 pines por día, 10:27 a 20:27)', rutas: ['content/social/pinterest-historial.json'], horas: 30, arregla: 'social-media-manager (scripts/social/pinterest.mjs; credenciales: docs/REDES_CONEXION.md § Pinterest)' },
  { id: 'redes-cola', area: 'Redes', nombre: 'Rutina de redes (cola del día siguiente)', rutas: ['content/social/cola'], horas: 30, arregla: 'social-media-manager' },
];

const fechaDe = (linea) => {
  const iso = /(\d{4})-(\d{2})-(\d{2})/.exec(linea);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const dmy = /(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(linea);
  return dmy ? `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}` : null;
};

/**
 * Entrada más reciente de una bitácora: el encabezado "## " con la fecha más nueva (dd/mm/aaaa o aaaa-mm-dd), esté
 * arriba o abajo (los curadores agregan al final; el resto, arriba). → { fecha, lineas } o null.
 */
export function ultimaEntrada(texto = '') {
  const lineas = texto.split('\n');
  let mejor = null;
  lineas.forEach((l, i) => {
    if (!/^##\s/.test(l)) return;
    const fecha = fechaDe(l);
    if (fecha && (!mejor || fecha > mejor.fecha)) mejor = { fecha, desde: i };
  });
  if (!mejor) return null;
  const hasta = lineas.findIndex((l, i) => i > mejor.desde && /^##\s/.test(l));
  return { fecha: mejor.fecha, lineas: lineas.slice(mejor.desde + 1, hasta < 0 ? undefined : hasta) };
}

/** Fecha de la entrada más reciente de una bitácora → 'aaaa-mm-dd'. */
export const fechaBitacora = (texto = '') => ultimaEntrada(texto)?.fecha ?? null;

const diasEntre = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 864e5);

/**
 * Semáforo de una señal. `edadHoras`: horas desde el último commit en sus rutas (null = nunca o sin rutas).
 * `fechaBit`: fecha de su bitácora; `hoy`: fecha de Buenos Aires.
 */
/**
 * La rutina de redes (06:00) arma la cola de MAÑANA. Que la carpeta se haya tocado no alcanza (16/12/2026: un arreglo
 * de los videos de hoy a las 00:29 la dejaba "al día" y la cola del 17/12 no existía). Desde las 10:00 de Buenos Aires,
 * sin ningún archivo de mañana en la cola, la señal va a rojo.
 */
export function evaluarColaManana(senal, { archivosManana, hora, manana }) {
  if (senal.id !== 'redes-cola' || hora < 10 || archivosManana > 0) return senal;
  const nota = `la cola de mañana (${manana}) no existe`;
  return { ...senal, estado: ROJO, nota: senal.nota === 'al día' ? nota : `${senal.nota} · ${nota}` };
}

export function evaluarSenal(senal, { edadHoras = null, fechaBit = null, hoy }) {
  const notas = [];
  let estado = VERDE;
  if (senal.rutas.length) {
    if (edadHoras == null) {
      estado = ROJO;
      notas.push('nunca dejó rastro');
    } else if (edadHoras > senal.horas) {
      estado = ROJO;
      notas.push(`sin correr hace ${Math.round(edadHoras)} h`);
    }
  }
  if (senal.bitacora) {
    const dias = fechaBit ? diasEntre(fechaBit, hoy) : null;
    if (dias == null) {
      estado = peor(estado, senal.rutas.length ? AMARILLO : ROJO);
      notas.push('bitácora sin fecha');
    } else if (dias > 1) {
      // Sin rutas propias, la bitácora es la única prueba de que corrió.
      estado = peor(estado, senal.rutas.length ? AMARILLO : ROJO);
      notas.push(senal.rutas.length ? `corre, pero la bitácora quedó en ${fechaBit}` : `última corrida ${fechaBit}`);
    }
  }
  return { id: senal.id, area: senal.area, nombre: senal.nombre, arregla: senal.arregla, estado, nota: notas.join(' · ') || 'al día' };
}

export const REDES = ['instagram', 'facebook', 'tiktok', 'youtube', 'threads'];

/** Minutos de atraso tolerados para la primera red de un turno (el robot publica desde 10 min antes). */
export const TOLERANCIA_TARDE_MIN = 5;

/**
 * Turnos de hoy que ya debían salir (con 20 min de margen) y en qué redes faltan.
 * `turnos`: [{ fecha, hora, stem }]; `publicado(stem)` → objeto de content/social/publicado o null; `ahora`: 'HH:MM' de BA.
 */
export function evaluarTurnos(turnos, publicado, ahora) {
  const [h, m] = ahora.split(':').map(Number);
  const limite = h * 60 + m - 20;
  const vencidos = turnos.filter((t) => {
    const [th, tm] = t.hora.split(':').map(Number);
    return th * 60 + tm <= limite;
  });
  const problemas = [];
  for (const t of vencidos) {
    const p = publicado(t.stem);
    if (!p) {
      problemas.push({ ...t, grave: true, falta: 'no salió en ninguna red' });
      continue;
    }
    const conError = (k) => !p[k] || p[k].error;
    const faltan = REDES.filter(conError);
    if (faltan.length) problemas.push({ ...t, grave: faltan.length >= 3, falta: `falta en ${faltan.join(', ')}` });
    // En hora (dueño, 08/12/2026: "en tiempo y en forma, sin ningún retraso"): la primera red sale dentro de
    // TOLERANCIA_TARDE_MIN del turno; más de 30 minutos es grave.
    // Cada red con el mismo umbral (auditoría RED-21, 12/12/2026): antes se miraba solo la primera que salió (Math.min)
    // y una red atrasada con otra puntual quedaba en verde.
    if (t.fecha) {
      const turnoMs = Date.parse(`${t.fecha}T${t.hora}:00-03:00`);
      const conSalida = REDES.map((k) => ({ k, ms: Date.parse(p[k]?.at ?? '') })).filter((x) => Number.isFinite(x.ms) && !p[x.k]?.error);
      const tardes = conSalida.map((x) => ({ k: x.k, min: Math.round((x.ms - turnoMs) / 60e3) })).filter((x) => x.min > TOLERANCIA_TARDE_MIN);
      if (tardes.length) {
        const peor = Math.max(...tardes.map((x) => x.min));
        const quienes = tardes.length < conSalida.length ? ` (${tardes.map((x) => x.k).join(', ')})` : '';
        problemas.push({ ...t, grave: peor > 30, falta: `salió ${peor} min tarde${quienes}` });
      }
    }
  }
  const estado = problemas.some((x) => x.grave) ? ROJO : problemas.length ? AMARILLO : VERDE;
  return { estado, vencidos: vencidos.length, problemas };
}

const NOMBRE_RED = { instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok (bandeja)', youtube: 'YouTube', threads: 'Threads' };

/**
 * Semana de puntualidad (auditoría RED-01 y RED-02, 10/12/2026): `porRed` y `perdidos` de scripts/social/puntualidad.mjs
 * (resumir y medir). Rojo: alguna red por debajo del 70 % en hora o la misma pieza dos veces a la vista (YouTube o
 * Instagram); amarillo: alguna red por debajo del 90 %; verde, lo demás. Lo que está en la red sin registro se cuenta
 * pero no cambia el color: también lo deja una copia borrada a mano.
 */
export function evaluarPuntualidad(porRed, perdidos = {}, { desde = '', hasta = '' } = {}) {
  const redes = Object.entries(porRed ?? {}).filter(([, g]) => g?.esperadas);
  const rango = desde && hasta ? `${desde.slice(8, 10)}/${desde.slice(5, 7)} al ${hasta.slice(8, 10)}/${hasta.slice(5, 7)}` : 'la semana';
  if (!redes.length) return { estado: AMARILLO, nota: `${rango}: sin piezas para medir.` };
  const enHora = (g) => Math.round((g.en_hora / g.esperadas) * 100);
  const total = redes.reduce((s, [, g]) => s + g.esperadas, 0);
  const bien = redes.reduce((s, [, g]) => s + g.en_hora, 0);
  const peor = Math.min(...redes.map(([, g]) => enHora(g)));
  const repetidos = (perdidos.repetidos?.length ?? 0) + (perdidos.instagramRepetidos?.length ?? 0);
  const sinRegistro = (perdidos.youtubeSinRegistro?.length ?? 0) + (perdidos.instagramSinRegistro?.length ?? 0);
  const estado = repetidos || peor < 70 ? ROJO : peor < 90 ? AMARILLO : VERDE;
  const detalle = redes.map(([r, g]) => `${NOMBRE_RED[r] ?? r} ${enHora(g)} %`).join(', ');
  return {
    estado,
    nota: `${rango}: ${Math.round((bien / total) * 100)} % en hora (${bien} de ${total}; ${detalle}). Misma pieza dos veces a la vista: ${repetidos}. En la red sin registro: ${sinRegistro}. Detalle: \`node scripts/social/puntualidad.mjs\`.`,
  };
}

/** Horas que un video puede esperar en la bandeja de TikTok antes de contarse como perdido. */
export const TIKTOK_ESPERA_H = 24;

/**
 * TikTok contado de verdad (dueño, 13/12/2026, CTR-02 opción A): el robot solo deja el video en la bandeja y el dueño lo
 * publica desde la notificación, así que "salió del robot" no es "está publicado". `enviados`: [{ stem, atMs }] de
 * content/social/publicado (modo bandeja, sin error); `tt`: content/social/datos/tiktok.json ({ fetchedAt, videos }).
 * Cada envío se empareja, en orden, con el primer video de la cuenta creado después (sin repetir). Sin pareja: "en
 * bandeja" hasta TIKTOK_ESPERA_H horas, después "perdido". La lista de la cuenta trae los últimos 20: lo anterior a su
 * video más viejo no se juzga.
 */
export function evaluarTikTok(enviados, tt) {
  const videos = (tt?.videos ?? []).map((v) => v.create_time * 1000).filter(Number.isFinite).sort((a, b) => a - b);
  const leidoMs = Date.parse(tt?.fetchedAt ?? '');
  if (!Number.isFinite(leidoMs)) return { estado: AMARILLO, publicados: 0, enBandeja: 0, perdidos: [], nota: 'sin datos de la cuenta (content/social/datos/tiktok.json): no se puede saber qué se publicó.' };
  const desdeMs = videos.length >= 20 ? videos[0] : -Infinity;
  const juzgables = enviados.filter((e) => e.atMs >= desdeMs && e.atMs <= leidoMs).sort((a, b) => a.atMs - b.atMs);
  const usados = new Set();
  let publicados = 0;
  let enBandeja = 0;
  const perdidos = [];
  for (const e of juzgables) {
    const i = videos.findIndex((ms, k) => !usados.has(k) && ms >= e.atMs - 5 * 60e3);
    if (i >= 0) {
      usados.add(i);
      publicados++;
    } else if (leidoMs - e.atMs < TIKTOK_ESPERA_H * 3600e3) enBandeja++;
    else perdidos.push(e.stem);
  }
  const estado = perdidos.length ? AMARILLO : VERDE;
  const nota = juzgables.length
    ? `${publicados} publicados, ${enBandeja} en bandeja, ${perdidos.length} perdidos (más de ${TIKTOK_ESPERA_H} h sin publicar${perdidos.length ? `: ${perdidos.join(', ')}` : ''}) de ${juzgables.length} enviados. Se publican desde la notificación de TikTok.`
    : 'ningún envío en la ventana que muestra la cuenta.';
  return { estado, publicados, enBandeja, perdidos, nota };
}

const pct = (a, b) => (b ? Math.round(((a - b) / b) * 100) : null);
const flecha = (d) => (d == null ? '' : d > 0 ? ` (▲ ${d} %)` : d < 0 ? ` (▼ ${Math.abs(d)} %)` : ' (=)');

/**
 * Indicadores que el dueño pidió mirar siempre: sesiones, interacción (≈ 1 − rebote), permanencia, meta del mes y
 * tráfico por fuente (Google, Bing, IAs, redes). `antes` = latest.json de hace 7 días (para la tendencia).
 */
export function kpis(latest, antes = null) {
  if (!latest) return { estado: ROJO, filas: [], alertas: ['No hay content/analytics/latest.json: la medición está ciega.'] };
  const l7 = latest.last7 ?? {};
  const a7 = antes?.last7 ?? {};
  const filas = [];
  const alertas = [];
  let rojo = false;
  filas.push(['Sesiones (7 días)', `${l7.sessions ?? '—'}${flecha(pct(l7.sessions, a7.sessions))}`]);
  filas.push(['Sesiones con interacción (7 días)', `${l7.engagedSessions ?? '—'}${flecha(pct(l7.engagedSessions, a7.engagedSessions))}`]);
  if (l7.engagementRate != null) filas.push(['Tasa de interacción (1 − rebote)', `${Math.round(l7.engagementRate * 100)} %`]);
  if (l7.averageSessionDuration != null) filas.push(['Permanencia promedio', `${Math.round(l7.averageSessionDuration)} s${flecha(pct(l7.averageSessionDuration, a7.averageSessionDuration))}`]);
  const g = latest.goal;
  if (g?.target == null && g) {
    // Desde enero 2027 la meta sale del mes anterior + 20 %: sin ese dato de GA4, no se inventa.
    filas.push(['Meta del mes', `${g.sessions} sesiones · ritmo 7 d ${g.pace7}/día · sin meta: falta el dato del mes anterior en GA4`]);
  } else if (g) {
    filas.push(['Meta del mes', `${g.sessions} de ${g.target} (${g.pct} %) · ritmo 7 d ${g.pace7}/día · hace falta ${g.neededPerDay}/día`]);
    if (!g.onTrack) alertas.push(`Meta del mes fuera de ritmo: proyección ${g.projection} contra ${g.target}.`);
  }
  const t = latest.traffic;
  if (t?.last7) {
    for (const f of FUENTES) {
      const x = t.last7[f];
      if (!x || (!x.sessions && !t.prev7?.[f]?.sessions)) continue;
      const d = pct(x.sessions, t.prev7?.[f]?.sessions);
      filas.push([`↳ ${NOMBRE_FUENTE[f]}`, `${x.sessions} sesiones${flecha(d)} · ${x.secondsPerSession} s · rebote ${x.bouncePct ?? '—'} %`]);
      if (d != null && d <= -25 && (t.prev7[f].sessions ?? 0) >= 20) alertas.push(`${NOMBRE_FUENTE[f]} cayó ${Math.abs(d)} % contra la semana anterior.`);
    }
    const ia = t.ias?.last7;
    if (ia?.sesiones) {
      filas.push(['↳ Las IAs mandan a', `${ia.paginas.slice(0, 5).map((p) => `${p.pagina} (${p.sesiones})`).join(' · ')} · ${ia.deFechaPct} % a páginas de fecha`]);
      filas.push(['↳ Qué hace esa gente', `${ia.personas.entradas} fueron a entradas o a la fuente · ${ia.personas.compartieron} compartieron · ${ia.personas.guardaron} guardaron`]);
    }
  } else alertas.push('Falta el tráfico por fuente (Google, Bing, IAs, redes): llega con el próximo reporte de GA4.');
  const horas = latest.generatedAt ? (Date.now() - Date.parse(latest.generatedAt)) / 3600e3 : null;
  if (horas != null && horas > 30) {
    rojo = true;
    alertas.push(`El reporte de GA4 tiene ${Math.round(horas)} h: la medición no está al día.`);
  }
  if (l7.engagementRate != null && l7.engagementRate < 0.6) alertas.push(`Interacción baja: ${Math.round(l7.engagementRate * 100)} % (meta ≥ 60 %).`);
  if (!latest.searchConsole) alertas.push('Search Console no respondió: sin datos de búsquedas de Google.');
  // Robots nuevos que pasan el filtro (20/12/2026): amarillo hasta sumar la firma a esVisitaReal y a ga-limpio.mjs.
  for (const r of (latest.robotsSospechosos ?? []).slice(0, 3)) {
    alertas.push(`Posible robot en Analytics: pantalla ${r.pantalla}, ${r.idioma}, ${r.pais} (${r.ciudades?.join(', ') || 'sin ciudad'}): ${r.sesiones} sesiones, ${r.interaccion} % con interacción, ${r.segundosPromedio} s. Sumar la firma al filtro (docs/AUDITORIA_ANALYTICS.md).`);
  }
  return { estado: rojo ? ROJO : alertas.length ? AMARILLO : VERDE, filas, alertas };
}

/** Problemas del recorrido de producción del robot guardián (content/guardian/latest.json). */
export function evaluarGuardian(g) {
  if (!g) return { estado: ROJO, nota: 'sin reporte del robot' };
  const n = (k) => (Array.isArray(g[k]) ? g[k].length : 0);
  const partes = [
    ['páginas con problemas', n('pageProblems')],
    ['links rotos', n('brokenLinks')],
    ['imágenes rotas', n('brokenImages')],
    ['fuentes caídas', n('deadSources')],
    ['páginas lentas', n('slow')],
  ].filter(([, c]) => c > 0);
  const graves = n('brokenLinks') + n('brokenImages') + n('pageProblems');
  return {
    estado: graves > 0 ? ROJO : partes.length ? AMARILLO : VERDE,
    nota: partes.length ? partes.map(([k, c]) => `${c} ${k}`).join(' · ') : `${g.pages ?? '?'} páginas sin problemas`,
  };
}

/**
 * Cobertura de la agenda (dueño, 08/12/2026: "no me siento cómodo viendo actividades que no están en nuestra guía").
 * Mínimos de planes vigentes por rubro, y que el curador haya barrido las boleterías (Fever, Ticketek…) en su última corrida.
 */
export const MINIMOS_AGENDA = { total: 300, Fiesta: 15, Feria: 10, 'Gastronomía': 10, 'stand-up': 10 };
export function evaluarAgenda(eventos, hoy, bitacora = '') {
  const vig = eventos.filter((e) => String(e.end ?? e.start ?? '').slice(0, 10) >= hoy);
  const cuenta = { total: vig.length, 'stand-up': vig.filter((e) => /stand.?up/i.test(`${e.title ?? ''} ${e.description ?? ''}`)).length };
  for (const e of vig) cuenta[e.category] = (cuenta[e.category] ?? 0) + 1;
  const flojos = Object.entries(MINIMOS_AGENDA).filter(([k, min]) => (cuenta[k] ?? 0) < min).map(([k, min]) => `${k} ${cuenta[k] ?? 0}/${min}`);
  const ultima = ultimaEntrada(bitacora);
  const barrio = Boolean(ultima?.lineas?.some((l) => /(boleter[ií]as|ticketeras)\b/i.test(l)));
  const partes = [`${cuenta.total} planes vigentes`];
  if (flojos.length) partes.push(`por debajo del mínimo: ${flojos.join(', ')}`);
  if (!barrio) partes.push('la última corrida del curador no barrió las boleterías (Fever, Ticketek, AllAccess…)');
  return { estado: flojos.length || !barrio ? AMARILLO : VERDE, nota: partes.join(' · '), cuenta };
}

/**
 * Lo que una persona necesita para decidir (auditoría de producto, 26/12/2026): de los planes con función en los próximos
 * 14 días, cuántos dicen la hora y cuántos si se paga. Las metas son de la auditoría; amarillo si la hora no llega o el costo cae de su piso.
 */
export const METAS_DATOS = { hora: 90, costo: 80 };
/** El costo tiene techo: las milongas y muchos museos no lo publican. Amarillo solo si cae de este piso (56 % el 26/12/2026). */
export const PISO_COSTO = 50;
export function evaluarDatosAgenda(eventos, hoy, { sinHora, costoDe }) {
  const hasta = new Date(Date.parse(`${hoy}T12:00:00Z`) + 14 * 864e5).toISOString().slice(0, 10);
  const prox = eventos.filter((e) => e.end >= hoy && e.start <= hasta);
  if (prox.length === 0) return { estado: VERDE, nota: '' };
  const pct = (ok) => Math.round((prox.filter(ok).length / prox.length) * 100);
  const hora = pct((e) => !sinHora(e));
  const costo = pct((e) => costoDe(e) !== 'sin-confirmar');
  return {
    estado: hora < METAS_DATOS.hora || costo < PISO_COSTO ? AMARILLO : VERDE,
    nota: `próximos 14 días: ${hora} % con hora (meta ${METAS_DATOS.hora}) y ${costo} % con costo confirmado (meta ${METAS_DATOS.costo})`,
  };
}

/**
 * Saldo de Firecrawl contra la cobertura (orquestador, 20/12/2026). Desde el 19/12 el lector propio (navegador sin
 * cabeza, gratis) va primero y Firecrawl es el respaldo: sin créditos, si el navegador sí leyó en el período la agenda
 * sigue entrando y es amarillo (quedan afuera solo las boleterías que el navegador no abre); rojo si tampoco lee.
 */
export function estadoSaldoFirecrawl(restante, ritmoOk, lecturasNavegador) {
  if (restante < 50) return lecturasNavegador > 0 ? AMARILLO : ROJO;
  return ritmoOk ? VERDE : AMARILLO;
}

/**
 * Piso de planes (dueño, 14/12/2026: "la web no puede tener menos de 1000 planes"). Lee el contador "en la guía" de
 * la portada publicada (agenda vigente + lugares + escapadas). Rojo debajo de 1000; amarillo debajo de 1100 (colchón:
 * la agenda vence sola todos los días). Los curadores suman hasta volver a pasar el colchón.
 */
export const PISO_PLANES = 1000;
export const COLCHON_PLANES = 1100;
export function evaluarPisoPlanes(htmlPortada) {
  const m = /([\d.]+)<\/strong>(?:\s|<!--\s*-->)*en la guía/.exec(String(htmlPortada ?? ''));
  if (!m) return { estado: AMARILLO, nota: 'no encontré el contador "en la guía" en la portada', total: null };
  const total = Number(m[1].replace(/\./g, ''));
  if (total < PISO_PLANES) return { estado: ROJO, nota: `${total} planes en la guía, debajo del piso de ${PISO_PLANES}: los curadores suman ya`, total };
  if (total < COLCHON_PLANES) return { estado: AMARILLO, nota: `${total} planes en la guía (piso ${PISO_PLANES}, colchón ${COLCHON_PLANES}): sumar lugares o agenda`, total };
  return { estado: VERDE, nota: `${total} planes en la guía (piso ${PISO_PLANES})`, total };
}

/**
 * Fuentes abiertas de la agenda (content/events.json) que el robot de las 03:30 no pudo leer (09/12/2026: Palacio
 * Libertad y Complejo Teatral responden 403 al robot desde el 07/12 y el parte seguía en verde porque el commit diario
 * salía igual). Cada actividad lleva `fetchedAt`: si la lectura más nueva de una fuente es anterior a hoy, no se leyó.
 * Amarillo desde 1 día; rojo desde 3 (ya no entran actividades nuevas de esa fuente).
 */
export function evaluarFuentesAgenda(eventos, hoy, lecturas = {}, bloqueadas = []) {
  // `bloqueadas` (estado "bloquea" en content/fuentes-curaduria.json): fuentes que le dan 403 al robot de GitHub y ya
  // están documentadas como aviso (AllAccess, Teatrina: el curador trae sus funciones desde las fichas). Siguen en la
  // nota como informativas pero no pintan el parte: marcarlas todos los días era ruido, no una novedad.
  // `lecturas` (content/curaduria/lectura-fuentes.json, 17/12/2026): el día en que el robot leyó bien cada fuente. Las
  // boleterías (Livepass, AllAccess) solo estampan `fetchedAt` cuando leen una ficha NUEVA (una vez cada 7 días): sin
  // esto, con todas las fichas ya leídas el parte las marcaba "sin leer" aunque se abrieran todos los días.
  const ultima = {};
  for (const e of eventos) {
    const f = e.sourceName;
    const d = String(e.fetchedAt ?? '').slice(0, 10);
    if (f && d && (!ultima[f] || d > ultima[f])) ultima[f] = d;
  }
  for (const [f, d] of Object.entries(lecturas ?? {})) {
    if (f in ultima && typeof d === 'string' && d > ultima[f]) ultima[f] = d;
  }
  const dias = (d) => Math.round((Date.parse(`${hoy}T12:00:00Z`) - Date.parse(`${d}T12:00:00Z`)) / 864e5);
  const conocida = (f) => bloqueadas.some((b) => b === f || b.startsWith(f) || f.startsWith(b));
  const todas = Object.entries(ultima)
    .map(([fuente, d]) => ({ fuente, desde: d, dias: dias(d) }))
    .filter((x) => x.dias >= 1)
    .sort((a, b) => b.dias - a.dias);
  const viejas = todas.filter((x) => !conocida(x.fuente));
  const bloq = todas.filter((x) => conocida(x.fuente));
  const infoBloq = bloq.length ? `bloqueadas conocidas (403 al robot, las cubre el curador): ${bloq.map((x) => x.fuente).join(', ')}` : '';
  if (!viejas.length) return { estado: VERDE, nota: infoBloq, viejas };
  const estado = viejas.some((x) => x.dias >= 3) ? ROJO : AMARILLO;
  const nota = `fuentes abiertas sin leer: ${viejas.map((x) => `${x.fuente} (desde ${x.desde}, ${x.dias} d)`).join(', ')}; ver el resumen de agenda-diaria.yml${infoBloq ? `; ${infoBloq}` : ''}`;
  return { estado, nota, viejas };
}

/**
 * Líneas "👤" de la entrada más reciente de cada bitácora: lo que hoy necesita al dueño.
 * Las entradas viejas ya las vio el parte de su día; las explicaciones de la convención (con comillas) no cuentan.
 */
export function pedidosAlDueno(textos) {
  const out = [];
  for (const [archivo, texto] of Object.entries(textos))
    for (const l of ultimaEntrada(texto)?.lineas ?? [])
      if (l.includes('👤') && !/["“]👤/.test(l)) out.push(`${l.replace(/^[\s>*-]+/, '').trim()} _(${archivo})_`);
  return [...new Set(out)];
}

/** Arma content/orquestador/parte.md. */
export function armarParte({ fecha, hora, senales, turnos, cobertura, feriados, guardian, kpi, produccion, pedidos, avisos = [], agenda = null, puntualidad = null, tiktok = null, relojes = [], experimentos = null, minutos = null, fallosRedes = null, seguidores = null, pinterest = null, mediciones = null, vencimientos = null, estadoMd = null, indexacion = null }) {
  const general = peor(...senales.map((s) => s.estado), turnos.estado, pinterest?.estado ?? VERDE, fallosRedes?.estado ?? VERDE, cobertura.estado, guardian.estado, kpi.estado, produccion.estado, agenda?.estado ?? VERDE, puntualidad?.estado ?? VERDE, tiktok?.estado ?? VERDE, mediciones?.estado ?? VERDE, vencimientos?.estado ?? VERDE, estadoMd?.estado ?? VERDE, indexacion?.estado ?? VERDE, ...relojes.map((r) => r.estado));
  const L = [
    `# Parte del orquestador · ${fecha} ${hora} (Buenos Aires)`,
    '',
    '> Lo escribe `node scripts/orquestador.mjs`. Lo lee el orquestador (`.claude/agents/orquestador.md`), que despacha a',
    '> cada responsable, verifica y le deja al dueño solo lo que necesita una charla o una decisión.',
    '',
    `**Estado general: ${general}**`,
    '',
    '## Redes (relojito)',
    '',
    `- ${turnos.estado} Turnos de hoy ya vencidos: ${turnos.vencidos}${turnos.problemas.length ? '' : ', todos salieron en las 5 redes del robot (TikTok, a la bandeja)'}.`,
    ...turnos.problemas.map((p) => `  - ${p.hora} (\`publicado/${p.stem}.json\`): ${p.falta}`),
    ...(fallosRedes ? [`- ${fallosRedes.estado} Fallos de ayer y hoy (\`content/social/turnos/\`): ${fallosRedes.nota}`] : []),
    ...(puntualidad ? [`- ${puntualidad.estado} Puntualidad de la semana: ${puntualidad.nota}`] : []),
    ...(pinterest ? [`- ${pinterest.estado} Pinterest (5 pines por día): ${pinterest.nota}`] : []),
    ...(seguidores ? [`- Seguidores (la meta de las redes): ${seguidores}`] : []),
    ...(tiktok ? [`- ${tiktok.estado} TikTok (lo publica el dueño desde la bandeja): ${tiktok.nota}`] : []),
    `- ${cobertura.estado} Cola de las próximas 24 h: ${cobertura.nota}`,
    ...(feriados.length ? feriados.map((f) => `  - ${f}`) : []),
    '',
    '## Robots y agentes',
    '',
    '| | Quién | Área | Estado | Si falla, lo arregla |',
    '|---|---|---|---|---|',
    ...senales.map((s) => `| ${s.estado} | ${s.nombre} | ${s.area} | ${s.nota} | ${s.arregla} |`),
    '',
    '## Puntualidad de los robots de Actions',
    '',
    ...(relojes.length
      ? [
          '> Horario del cron contra la hora en que el robot guardó en main (descontando lo que tarda). 🟢 hasta 30 min, 🟡 hasta 2 h, 🔴 más o no llegó. GitHub atrasa los crons hasta 2 h.',
          '',
          '| | Robot | Detalle |',
          '|---|---|---|',
          ...relojes.map((r) => `| ${r.estado} | ${r.nombre} | ${r.nota} |`),
        ]
      : ['- Sin medir.']),
    ...(lineaMinutos(minutos) ? ['', `- ${lineaMinutos(minutos)}`] : []),
    '',
    ...(indexacion ? ['## Páginas clave en Google', '', `- ${indexacion.estado} ${indexacion.nota}`, ''] : []),
    ...(experimentos ? ['## Experimentos (registro único)', '', `- ${experimentos}`, ''] : []),
    '## Sitio en producción',
    '',
    `- ${produccion.estado} ${produccion.nota}`,
    `- ${guardian.estado} Recorrido del robot guardián: ${guardian.nota}`,
    ...(agenda ? [`- ${agenda.estado} Cobertura de la agenda: ${agenda.nota}`] : []),
    '',
    '## Números (medición)',
    '',
    `${kpi.estado} Últimos 7 días contra los 7 anteriores.`,
    '',
    '| Indicador | Valor |',
    '|---|---|',
    ...kpi.filas.map(([k, v]) => `| ${k} | ${v} |`),
    ...(kpi.alertas.length ? ['', ...kpi.alertas.map((a) => `- ${AMARILLO} ${a}`)] : []),
    '',
    ...(mediciones ? ['## Mediciones de hoy y vencidas', '', `- ${mediciones.estado} ${mediciones.nota}`, ...mediciones.filas.map((f) => `  - ${f}`), ''] : []),
    ...(vencimientos || estadoMd
      ? ['## Vencimientos y orden', '', ...(vencimientos ? [`- ${vencimientos.estado} Vencimiento de tokens: ${vencimientos.nota}`, ...vencimientos.filas.map((f) => `  - ${f}`)] : []), ...(estadoMd ? [`- ${estadoMd.estado} ESTADO.md: ${estadoMd.nota}`] : []), '']
      : []),
    '## 👤 Para charlar con el dueño',
    '',
    ...(pedidos.length ? pedidos.map((p) => `- ${p}`) : ['- Nada pendiente que dependa del dueño.']),
    ...(avisos.length ? ['', '## Avisos del parte', '', ...avisos.map((a) => `- ${a}`)] : []),
    '',
  ];
  return { general, md: L.join('\n') };
}

// Mediciones con fecha (content/orquestador/mediciones.json): lo que hay que mirar un día puntual y no se debe
// olvidar. Ámbar el día que toca (y hasta 3 días después); rojo si lleva más de 3 días vencida.
const sumarDiasISO = (f, n) => new Date(Date.parse(`${f}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
export const MEDICION_ROJO_DIAS = 3;

export function evaluarMediciones(lista, hoy) {
  const items = Array.isArray(lista) ? lista : (lista?.mediciones ?? []);
  const toca = items.filter((m) => m && !m.hecha && m.fecha <= hoy);
  const filas = toca.map((m) => {
    const atraso = diasEntre(m.fecha, hoy);
    const marca = atraso > MEDICION_ROJO_DIAS ? ROJO : AMARILLO;
    return { marca, atraso, txt: `${marca} \`${m.id}\` (${m.fecha.slice(8, 10)}/${m.fecha.slice(5, 7)}${atraso > 0 ? `, vencida hace ${atraso} d` : ', es hoy'}): ${m.que} → ${m.como}` };
  });
  const estado = filas.length ? peor(...filas.map((f) => f.marca)) : VERDE;
  return {
    estado,
    nota: filas.length ? `${filas.length} para mirar hoy o vencidas.` : 'ninguna para hoy ni vencida.',
    filas: filas.map((f) => f.txt),
  };
}

/** Cierra una medición: hecha + resultado. Si tiene cadaDias, no se cierra: la fecha avanza y vuelve a quedar pendiente. */
export function cerrarMedicion(m, resultado) {
  if (m.cadaDias) return { ...m, fecha: sumarDiasISO(m.fecha, m.cadaDias), hecha: false, resultado: null, ultimoResultado: resultado };
  return { ...m, hecha: true, resultado };
}

// Vencimiento de tokens (content/orquestador/vencimientos.json): solo nombres y fechas, nunca valores.
export const TOKEN_AMARILLO_DIAS = 30;
export const TOKEN_ROJO_DIAS = 7;

export function evaluarVencimientos(obj, hoy) {
  const entradas = Object.entries(obj ?? {}).filter(([k, v]) => !k.startsWith('_') && typeof v === 'string');
  const evaluadas = entradas.map(([nombre, fecha]) => {
    const dias = diasEntre(hoy, fecha);
    const marca = dias <= TOKEN_ROJO_DIAS ? ROJO : dias <= TOKEN_AMARILLO_DIAS ? AMARILLO : VERDE;
    const cuando = dias < 0 ? `venció hace ${-dias} d` : dias === 0 ? 'vence hoy' : `vence en ${dias} d`;
    return { marca, nombre, txt: `${marca} ${nombre}: ${cuando} (${fecha.slice(8, 10)}/${fecha.slice(5, 7)}/${fecha.slice(0, 4)})${marca === VERDE ? '' : ' → avisar al dueño para renovarlo (paso a paso en docs/RUTINAS_NUBE.md o con el skill security-audit)'}` };
  });
  const estado = evaluadas.length ? peor(...evaluadas.map((e) => e.marca)) : VERDE;
  const aviso = evaluadas.filter((e) => e.marca !== VERDE);
  return {
    estado,
    nota: aviso.length ? `${aviso.length} por renovar.` : `${evaluadas.length} al día.`,
    filas: aviso.map((e) => e.txt),
  };
}

// ESTADO.md tiene que quedar en ~120 líneas (regla de CLAUDE.md): ámbar si pasa de 130.
export const ESTADO_MAX_LINEAS = 130;
export function evaluarEstadoMd(texto) {
  const n = texto ? texto.replace(/\n$/, '').split('\n').length : 0;
  return n > ESTADO_MAX_LINEAS
    ? { estado: AMARILLO, lineas: n, nota: `${n} líneas (la regla es ~120): condensar ESTADO.md.` }
    : { estado: VERDE, lineas: n, nota: `${n} líneas, dentro de la regla.` };
}
