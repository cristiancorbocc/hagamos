// Reyes en Buenos Aires (29/12/2026): los planes propios de la fecha son en las vísperas y /agenda/dia-de-reyes solo muestra
// el 6 de enero. Este texto los nombra, cada uno con su fuente, y se apaga solo cuando pasan. Va por fecha: en 2028 hay que
// leer las fuentes de nuevo.
export interface VisperasDeReyes {
  /** Último día en que sirve: después, la página muestra solo el 6. */
  hasta: string;
  texto: string;
  faq: { q: string; a: string }[];
}

// Buzones: buenosaires.gob.ar, noticia del 28/12/2026 (no dice hasta qué día ni si es gratis). Jugueterías:
// linda.buenosaires.gob.ar/eventos/la-ruta-de-las-jugueterias. Las dos, leídas el 29/12/2026.
const VISPERAS: Record<string, VisperasDeReyes> = {
  '2027-01-06': {
    hasta: '2027-01-05',
    texto: 'En las vísperas hay dos planes propios de Reyes: los chicos pueden dejar su deseo en uno de los 15 buzones rojos de la Ciudad, y el martes 5 las jugueterías adheridas abren hasta más tarde, con actividades cerca del Parque Rivadavia.',
    faq: [
      {
        q: '¿Dónde dejar la carta a los Reyes Magos en Buenos Aires?',
        a: 'En 15 buzones rojos históricos, uno por comuna, de 10 a 18 h, según la Ciudad de Buenos Aires. Los chicos retiran una postal y escriben un deseo para los Reyes y otro para su barrio. En El Viejo Buzón (Neuquén 1100, Caballito) la postal y el buzón están en el mismo lugar. La Ciudad no publicó hasta qué día se reciben: conviene ir antes del 5 de enero.',
      },
      {
        q: '¿Qué hay para hacer la noche de Reyes, el 5 de enero?',
        a: 'El martes 5 de enero, desde las 18 h, las jugueterías adheridas a La Ruta de las Jugueterías tienen promociones y horario extendido, y cerca del Parque Rivadavia, en Caballito, hay personajes y actividades para chicos, según la Ciudad de Buenos Aires.',
      },
    ],
  },
};

/** Lo de las vísperas para el Día de Reyes `day`, si `today` todavía llega a tiempo. */
export function visperasDeReyes(day: string, today: string): VisperasDeReyes | null {
  const v = VISPERAS[day];
  return v && today <= v.hasta ? v : null;
}
