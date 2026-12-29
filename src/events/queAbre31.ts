// Qué abre y qué cierra el 31/12 (SA-01, 23/12/2026). Solo lo que publica cada fuente oficial, leído ese día. Los
// bancos y los museos de la Ciudad se sumaron el 29/12, cuando los publicaron el Banco Central y la Ciudad. Los trenes van
// en «Cómo volver»: las placas de Trenes Argentinos (jueves 31/12 y viernes 1/1/27) se leyeron el 29/12 republicadas por el
// Semanario Actualidad de Moreno, porque su web todavía no las tiene. Shoppings y colectivos, sin fuente oficial: no van acá.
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
    { que: 'Museos de la Ciudad, Planetario y bibliotecas públicas', dato: 'cerrados el 31 de diciembre y el 1 de enero.', fuente: 'Gobierno de la Ciudad', url: 'https://buenosaires.gob.ar/cronograma-fiestas' },
    { que: 'Ecoparque, Jardín Botánico y reservas ecológicas', dato: 'cerrados el 31 de diciembre y el 1 de enero.', fuente: 'Gobierno de la Ciudad', url: 'https://buenosaires.gob.ar/cronograma-fiestas' },
    { que: 'Bancos', dato: 'el Banco Central dio asueto a su personal el 31 de diciembre e invitó a los bancos a hacer lo mismo: no cuentes con las sucursales.', fuente: 'Banco Central', url: 'https://www.bcra.gob.ar/archivos/Pdfs/comytexord/P51247.pdf' },
    { que: 'Oficinas públicas nacionales', dato: 'cerradas por asueto administrativo, salvo los servicios esenciales. No es feriado nacional.', fuente: 'Boletín Oficial', url: 'https://www.boletinoficial.gob.ar/detalleAviso/primera/352083/20261221' },
  ],
  // El 1/1 (M-2712): cada fuente, leída el 27/12/2026; lo de la Ciudad, el 29/12.
  '2027-01-01': [
    { que: 'Subte', dato: 'de 8 a 22 h (el Premetro, hasta las 21 h).', fuente: 'Gobierno de la Ciudad', url: 'https://buenosaires.gob.ar/noticias/asi-funcionara-el-subte-durante-navidad-y-ano-nuevo' },
    { que: 'MALBA', dato: 'cerrado el 1 de enero.', fuente: 'MALBA', url: 'https://malba.org.ar/visitar' },
    { que: 'Museo Nacional de Bellas Artes', dato: 'cerrado el 1 de enero.', fuente: 'Bellas Artes', url: 'https://www.bellasartes.gob.ar/paginas/planea-tu-visita/' },
    { que: 'Teatro Colón', dato: 'sin visitas guiadas el 1 de enero.', fuente: 'Teatro Colón', url: 'https://www.teatrocolon.org.ar/visitas-guiadas' },
    { que: 'Museos de la Ciudad, Planetario y bibliotecas públicas', dato: 'cerrados el 1 de enero.', fuente: 'Gobierno de la Ciudad', url: 'https://buenosaires.gob.ar/cronograma-fiestas' },
    { que: 'Ecoparque, Jardín Botánico y reservas ecológicas', dato: 'cerrados el 1 de enero.', fuente: 'Gobierno de la Ciudad', url: 'https://buenosaires.gob.ar/cronograma-fiestas' },
  ],
};

/**
 * Nombres de los accesos de arriba cuando la fecha no es la noche del 31 (M-2712, 27/12/2026). `planes` baja a la lista.
 */
export const ACCESOS_DEL_DIA: Readonly<Record<string, { abre: string; planes: string }>> = {
  '2027-01-01': { abre: 'Qué abre el 1 de enero', planes: 'Planes del 1 de enero' },
};

/** Los datos verificados de ese día o una lista vacía. */
export const queAbre = (day: string): readonly DatoDelDia[] => DATOS[day] ?? [];

/** En una frase, para la pregunta frecuente y el JSON-LD. */
export const queAbreTexto = (day: string): string => queAbre(day).map((d) => `${d.que}: ${d.dato}`).join(' ');

/**
 * Lo que más se pregunta de esa noche (24/12/2026, dueño: «Hacer y publicar»). Igual que la lista de arriba: solo lo que
 * publica una fuente, con lo que no está confirmado dicho así, y vale para una fecha puntual.
 */
export interface PreguntaDelDia {
  q: string;
  a: string;
  /** Ancla de la respuesta en la página y texto del acceso de arriba (M-2612, 26/12/2026). */
  id: string;
  acceso: string;
}

const PREGUNTAS: Record<string, readonly PreguntaDelDia[]> = {
  '2026-12-31': [
    {
      id: 'fuegos-artificiales',
      acceso: 'Fuegos artificiales',
      q: '¿Dónde ver fuegos artificiales el 31 de diciembre en Buenos Aires?',
      a: 'Al 29 de diciembre de 2026 no encontramos un show público anunciado por la Ciudad. Madero Tango, en Puerto Madero, publica fuegos artificiales como parte de su cena show de fin de año, con reserva.',
    },
    {
      id: 'como-volver',
      acceso: 'Cómo volver',
      q: '¿Cómo volver después del brindis del 31 de diciembre?',
      a: 'El Subte cierra a las 21:30 h y vuelve el 1 de enero a las 8 h, según el Gobierno de la Ciudad: después de medianoche no hay. Los trenes, según Trenes Argentinos: el Roca va con horario de lunes a viernes hasta las 13 h y después como un sábado; el Sarmiento y el Belgrano Sur, como un sábado; el Mitre, el San Martín y el Tren de la Costa, con horario de lunes a viernes. El 1 de enero, todas esas líneas circulan con horario de feriado. El último tren del 31 puede salir más temprano: confirmalo con Trenes Argentinos. De los colectivos no encontramos un cronograma oficial, y Ámbito anticipa menos unidades desde la tarde. Dejá resuelta la vuelta antes de salir.',
    },
  ],
};

/** Las preguntas de esa noche o una lista vacía. */
export const preguntasDelDia = (day: string): readonly PreguntaDelDia[] => PREGUNTAS[day] ?? [];
