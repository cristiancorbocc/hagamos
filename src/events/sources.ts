// Registro de fuentes de la agenda. REGLA: solo se importan fuentes con `permission` distinto de 'none',
// y cada una deja asentada la evidencia (licencia abierta o autorización escrita con fecha).
// Para sumar un socio: conseguir su OK por escrito, completar `permission: 'written'` y `evidence`,
// y elegir `reader: 'jsonld'` si publica schema.org Event, o pedir un lector a medida.

export type Permission = 'open-license' | 'written' | 'none';
export type Reader = 'turismo-ba' | 'complejo-teatral' | 'jsonld';

export interface SourceEntry {
  id: string;
  name: string;
  url: string;
  kind: 'oficial' | 'privada';
  covers: string;
  permission: Permission;
  /** Licencia o autorización que habilita el uso (con fecha si es escrita). */
  evidence: string;
  reader: Reader;
  license: string;
  defaultCategory: string;
}

export const SOURCES: SourceEntry[] = [
  {
    id: 'tba',
    name: 'Turismo BA',
    url: 'https://turismo.buenosaires.gob.ar/es/article/que-hacer-esta-semana',
    kind: 'oficial',
    covers: 'Agenda semanal de la Ciudad: música, teatro, ferias, gastronomía, visitas',
    permission: 'open-license',
    evidence: 'Contenidos del GCBA bajo CC BY 2.5 AR (buenosaires.gob.ar/terminos-y-condiciones)',
    reader: 'turismo-ba',
    license: 'CC BY 2.5 AR',
    defaultCategory: 'Evento',
  },
  {
    id: 'ct',
    name: 'Complejo Teatral de Buenos Aires',
    url: 'https://complejoteatral.gob.ar/agenda/',
    kind: 'oficial',
    covers: 'Teatros San Martín, Regio, Sarmiento, Alvear, de la Ribera y El Plata: teatro, música, cine, títeres',
    permission: 'open-license',
    evidence: 'Organismo del GCBA; contenidos bajo CC BY 2.5 AR (a confirmar por abogado para este dominio)',
    reader: 'complejo-teatral',
    license: 'CC BY 2.5 AR (contenido del GCBA)',
    defaultCategory: 'Teatro',
  },
  // ---- Privadas: listas para importar apenas den permiso por escrito ----
  {
    id: 'alt',
    name: 'Alternativa Teatral',
    url: 'https://www.alternativateatral.com',
    kind: 'privada',
    covers: 'Cartelera de teatro independiente y comercial (la más completa de CABA)',
    permission: 'none',
    evidence: '',
    reader: 'jsonld',
    license: '',
    defaultCategory: 'Teatro',
  },
  {
    id: 'micro',
    name: 'Microteatro Buenos Aires',
    url: 'https://www.microteatro.com.ar',
    kind: 'privada',
    covers: 'Microteatro (obras de 15 minutos)',
    permission: 'none',
    evidence: '',
    reader: 'jsonld',
    license: '',
    defaultCategory: 'Teatro',
  },
  {
    id: 'ciego',
    name: 'Teatro Ciego',
    url: 'https://www.teatrociego.org',
    kind: 'privada',
    covers: 'Teatro y cenas a oscuras',
    permission: 'none',
    evidence: '',
    reader: 'jsonld',
    license: '',
    defaultCategory: 'Teatro',
  },
  {
    id: 'passline',
    name: 'Passline',
    url: 'https://www.passline.com',
    kind: 'privada',
    covers: 'Fiestas, boliches, recitales y eventos independientes',
    permission: 'none',
    evidence: '',
    reader: 'jsonld',
    license: '',
    defaultCategory: 'Fiesta',
  },
  {
    id: 'ra',
    name: 'Resident Advisor',
    url: 'https://ra.co',
    kind: 'privada',
    covers: 'Fiestas y música electrónica',
    permission: 'none',
    evidence: '',
    reader: 'jsonld',
    license: '',
    defaultCategory: 'Fiesta',
  },
  {
    id: 'ticketek',
    name: 'Ticketek',
    url: 'https://www.ticketek.com.ar',
    kind: 'privada',
    covers: 'Recitales, teatro comercial, shows grandes',
    permission: 'none',
    evidence: '',
    reader: 'jsonld',
    license: '',
    defaultCategory: 'Música',
  },
  {
    id: 'plateanet',
    name: 'Plateanet',
    url: 'https://www.plateanet.com',
    kind: 'privada',
    covers: 'Teatro comercial de calle Corrientes',
    permission: 'none',
    evidence: '',
    reader: 'jsonld',
    license: '',
    defaultCategory: 'Teatro',
  },
  {
    id: 'eventbrite',
    name: 'Eventbrite',
    url: 'https://www.eventbrite.com.ar',
    kind: 'privada',
    covers: 'Talleres, comedy, eventos sociales y corporativos',
    permission: 'none',
    evidence: '',
    reader: 'jsonld',
    license: '',
    defaultCategory: 'Evento',
  },
];

/** Fuentes habilitadas: las únicas que el importador puede leer. */
export const ENABLED_SOURCES = SOURCES.filter((s) => s.permission !== 'none' && s.evidence.trim().length > 0);
