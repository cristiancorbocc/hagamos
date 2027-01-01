/** Nombre de barrio sin tildes, mayúsculas ni la abreviatura «Gral.»: el mapa oficial dice «Villa Del Parque» y el juego, «Villa del Parque». */
export const llano = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace('general', 'gral').replace(/[^a-z]/g, '');
