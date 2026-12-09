// Una sola definición de "visita" para todo lo que lee GA4 (dueño, 08/12/2026: contar solo personas; auditoría
// total MED-02, 09/12/2026). La usan el reporte de las 04:30 (ga-report.mjs, que deja la meta del mes en
// latest.json) y los reportes diario y semanal, así la meta y lo que se compara contra ella son el mismo número.
//
// Personas, no robots (auditoría del 08/12/2026, docs/AUDITORIA_ANALYTICS.md). GA4 no deja filtrar por dominio,
// pantalla ni ciudad en su configuración, así que el filtro va en cada consulta y vale también hacia atrás:
// - solo el dominio publicado (las pruebas en localhost sumaron 213 sesiones el 04/12);
// - sin las pantallas de robots: 2000×2000 (lector de links de Meta), 412×823 (Lighthouse), 800×600, 1024×1024 y
//   1920×10000 (capturas automáticas);
// - sin las ciudades de centros de datos de Meta, Microsoft (GitHub Actions), Amazon y Google, donde no vive nuestro
//   público y desde donde entran los lectores de links con pantallas comunes.
export const PANTALLAS_ROBOT = ['2000x2000', '412x823', '800x600', '1024x1024', '1920x10000'];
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
