// Qué abre y qué cierra el 31/12 (SA-01, 23/12/2026). Solo lo que publica cada fuente oficial, leído ese día. Lo que
// no está confirmado (bancos, shoppings, trenes, colectivos, museos de la Ciudad) no se escribe ni se copia del 24/12.
// La lista vale para una fecha puntual: el año que viene no sale hasta volver a verificarla.
export interface DatoDelDia {
  que: string;
  dato: string;
  fuente: string;
  url: string;
}

const DATOS: Record<string, readonly DatoDelDia[]> = {
  '2026-12-31': [
    { que: 'Subte', dato: 'de 6 a 21:30 h (el Premetro, hasta las 21 h). El 1 de enero, de 8 a 22 h.', fuente: 'Gobierno de la Ciudad', url: 'https://buenosaires.gob.ar/noticias/asi-funcionara-el-subte-durante-navidad-y-ano-nuevo' },
    { que: 'MALBA', dato: 'abre y cierra más temprano, a las 18 h. El 1 de enero está cerrado.', fuente: 'MALBA', url: 'https://malba.org.ar/visitar' },
    { que: 'Museo Nacional de Bellas Artes', dato: 'cerrado el 31 de diciembre y el 1 de enero.', fuente: 'Bellas Artes', url: 'https://www.bellasartes.gob.ar/paginas/planea-tu-visita/' },
    { que: 'Teatro Colón', dato: 'sin visitas guiadas el 31 de diciembre ni el 1 de enero.', fuente: 'Teatro Colón', url: 'https://www.teatrocolon.org.ar/visitas-guiadas' },
    { que: 'Oficinas públicas nacionales', dato: 'cerradas por asueto administrativo, salvo los servicios esenciales. No es feriado nacional.', fuente: 'Boletín Oficial', url: 'https://www.boletinoficial.gob.ar/detalleAviso/primera/352083/20261221' },
  ],
};

/** Los datos verificados de ese día o una lista vacía. */
export const queAbre = (day: string): readonly DatoDelDia[] => DATOS[day] ?? [];

/** En una frase, para la pregunta frecuente y el JSON-LD. */
export const queAbreTexto = (day: string): string => queAbre(day).map((d) => `${d.que}: ${d.dato}`).join(' ');
