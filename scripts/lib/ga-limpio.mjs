// Una sola definición de "visita" para todo lo que lee GA4 (dueño, 08/12/2026: contar solo personas; auditoría
// total MED-02, 09/12/2026). La usan el reporte de las 04:30 (ga-report.mjs, que deja la meta del mes en
// latest.json) y los reportes diario y semanal, así la meta y lo que se compara contra ella son el mismo número.
//
// Personas, no robots (auditoría del 08/12/2026, docs/AUDITORIA_ANALYTICS.md). GA4 no deja filtrar por dominio,
// pantalla ni ciudad en su configuración, así que el filtro va en cada consulta y vale también hacia atrás:
// - solo el dominio publicado (las pruebas en localhost sumaron 213 sesiones el 04/12);
// - sin las pantallas de robots: 2000×2000 (lector de links de Meta), 412×823 (Lighthouse), 800×600, 1024×1024 y
//   1920×10000 (capturas automáticas) y 0×0 (navegador automático o escondido, 20/12/2026);
// - sin las ciudades de centros de datos de Meta, Microsoft (GitHub Actions), Amazon y Google, donde no vive nuestro
//   público y desde donde entran los lectores de links con pantallas comunes.
export const PANTALLAS_ROBOT = ['2000x2000', '412x823', '800x600', '1024x1024', '1920x10000', '0x0'];
export const CIUDADES_CENTRO_DE_DATOS = [
  'Prineville', 'Forest City', 'Altoona', 'Lulea', 'Dublin', 'Fort Worth', 'Springfield', // Meta
  'Des Moines', 'Boydton', 'San Antonio', 'Phoenix', 'Flint Hill', 'Cheyenne', // Microsoft
  'Boardman', 'Ashburn', 'Moses Lake', // Amazon
  'Council Bluffs', 'The Dalles', // Google
];
export const LIMPIO = [
  { filter: { fieldName: 'hostName', stringFilter: { value: 'www.chehagamos.com' } } },
  { notExpression: { filter: { fieldName: 'screenResolution', inListFilter: { values: PANTALLAS_ROBOT } } } },
  { notExpression: { filter: { fieldName: 'city', inListFilter: { values: CIUDADES_CENTRO_DE_DATOS } } } },
];
/** El mismo filtro como una sola expresión, para `dimensionFilter` o para sumarle condiciones con `andGroup`. */
export const SOLO_PERSONAS = { andGroup: { expressions: LIMPIO } };

/**
 * Detector de robots nuevos (dueño, 20/12/2026: "seguir limpiando analytics de bots y de pruebas de Claude").
 * Recibe filas ya filtradas con SOLO_PERSONAS (país, ciudad, pantalla, idioma, sesiones, con interacción, duración) y
 * devuelve las firmas que parecen robots y todavía se cuelan: ≥ 3 sesiones en la semana, casi sin interacción
 * (< 20 %) y de menos de 5 s en promedio, o con pantalla sin tamaño. La gente real de un grupo así casi no existe:
 * es lo que hizo el lector de Meta cada vez que cambió de pantalla (2000×2000, 412×915, 440×956). No borra nada:
 * solo avisa para sumar la firma al filtro del sitio (esVisitaReal) y de los reportes (este archivo).
 */
export function firmasSospechosas(filas, { minSesiones = 3, maxInteraccion = 0.2, maxSegundos = 5 } = {}) {
  const grupos = new Map();
  for (const f of filas ?? []) {
    const clave = `${f.screenResolution ?? '?'}|${f.language ?? '?'}|${f.country ?? '?'}`;
    const g = grupos.get(clave) ?? { pantalla: f.screenResolution, idioma: f.language, pais: f.country, ciudades: new Set(), sesiones: 0, conInteraccion: 0, segundos: 0 };
    const s = Number(f.sessions) || 0;
    g.sesiones += s;
    g.conInteraccion += Number(f.engagedSessions) || 0;
    g.segundos += (Number(f.averageSessionDuration) || 0) * s;
    if (f.city) g.ciudades.add(f.city);
    grupos.set(clave, g);
  }
  return [...grupos.values()]
    .map((g) => ({ ...g, ciudades: [...g.ciudades].slice(0, 6), segundosPromedio: g.sesiones ? Math.round(g.segundos / g.sesiones) : 0, interaccion: g.sesiones ? g.conInteraccion / g.sesiones : 0 }))
    .filter((g) => g.sesiones >= minSesiones && ((g.interaccion < maxInteraccion && g.segundosPromedio < maxSegundos) || /^0x|x0$/.test(g.pantalla ?? '')))
    .map((g) => ({ pantalla: g.pantalla, idioma: g.idioma, pais: g.pais, ciudades: g.ciudades, sesiones: g.sesiones, segundosPromedio: g.segundosPromedio, interaccion: Math.round(g.interaccion * 100) }))
    .sort((a, b) => b.sesiones - a.sesiones);
}
