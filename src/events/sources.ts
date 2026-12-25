// Registro de fuentes de la agenda. REGLA: solo se importan fuentes con `permission` distinto de 'none',
// y cada una deja asentada la evidencia (licencia abierta, autorización escrita o decisión del dueño, con fecha).
// Para sumar un socio: conseguir su OK por escrito, completar `permission: 'written'` y `evidence`,
// y elegir `reader: 'jsonld'` si publica schema.org Event, o pedir un lector a medida.

/**
 * - 'public-info': organismo público que publica su agenda para difusión; se toman solo hechos (qué, cuándo, dónde) con cita y link.
 * - 'public-facts': sitio privado que el dueño decidió leer solo para hechos (12/12/2026: "Armalos"): qué, cuándo y dónde,
 *   con link a la ficha de la fuente; nunca textos, fotos ni precios. Solo con un lector de hechos (LECTORES_SOLO_HECHOS)
 *   y solo lo que el robots.txt del sitio deja (el importador lo mira antes de cada pedido, src/events/robots.ts).
 */
export type Permission = 'open-license' | 'public-info' | 'public-facts' | 'written' | 'none';
export type Reader = 'turismo-ba' | 'complejo-teatral' | 'palacio-libertad' | 'jsonld' | 'teatrina' | 'boleteria' | 'salas' | 'venti' | 'agenda-propia';

/** Lectores que toman solo hechos (sin descripción ni precio): los únicos que pueden leer una fuente 'public-facts'. */
export const LECTORES_SOLO_HECHOS: readonly Reader[] = ['teatrina', 'boleteria', 'salas', 'venti', 'agenda-propia'];

const SOLO_HECHOS_DUENO =
  'Dueño, 12/12/2026 ("Armalos", tarea "Duplicar los planes de la agenda"): leer sitios privados solo para hechos (qué, cuándo, dónde) con link a la ficha de la fuente, sin textos, fotos ni precios, a 1 pedido cada 2 s o más.';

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
  {
    id: 'pl',
    name: 'Palacio Libertad',
    url: 'https://palaciolibertad.gob.ar/agenda/',
    kind: 'oficial',
    covers: 'Centro cultural del Estado nacional (ex CCK): música, danza, teatro, cine, artes visuales y actividades para chicos',
    permission: 'public-info',
    evidence:
      'Organismo del Estado nacional (Secretaría de Cultura). Ley 27.275, art. 1, principio de apertura: la información pública debe poder reutilizarse y redistribuirse. robots.txt permite la lectura. Solo se toman título, fecha, hora, sala y categoría, con cita y link a la fuente; no se copian descripciones ni imágenes. Relevado el 2026-11-14; a confirmar por abogado antes del lanzamiento comercial.',
    reader: 'palacio-libertad',
    license: 'información pública, Ley 27.275',
    defaultCategory: 'Otros',
  },
  // ---- Privadas leídas solo para hechos (dueño, 12/12/2026) ----
  {
    id: 'teatrina',
    name: 'Teatrina',
    url: 'https://teatrina.com/obras/todas',
    kind: 'privada',
    covers: 'Cartelera de teatro independiente (más de 300 obras): obra, sala de la Ciudad y próxima función',
    permission: 'public-facts',
    evidence: `${SOLO_HECHOS_DUENO} robots.txt de teatrina.com deja /obras/ y /salas/ a robots que no son de entrenamiento de IA (relevado el 12/12/2026). A confirmar por abogado antes del lanzamiento comercial.`,
    reader: 'teatrina',
    license: 'Datos de hecho con link a la fuente',
    defaultCategory: 'Teatro',
  },
  {
    id: 'livepass',
    name: 'Livepass',
    url: 'https://livepass.com.ar/',
    kind: 'privada',
    covers: 'Boletería: recitales, teatro y fiestas (Café Berlín, Teatro Ópera, salas de la Ciudad)',
    permission: 'public-facts',
    evidence: `${SOLO_HECHOS_DUENO} robots.txt de livepass.com.ar deja /events/<ficha> y /t/<rubro> (no carritos ni /api; relevado el 12/12/2026). A confirmar por abogado antes del lanzamiento comercial.`,
    reader: 'boleteria',
    license: 'Datos de hecho con link a la ficha de venta',
    defaultCategory: 'Música',
  },
  {
    id: 'allaccess',
    name: 'AllAccess',
    url: 'https://www.allaccess.com.ar/',
    kind: 'privada',
    covers: 'Boletería: recitales, fiestas y teatro (Vorterix, The Roxy, Gran Rex, Ópera, estadios)',
    permission: 'public-facts',
    evidence: `${SOLO_HECHOS_DUENO} robots.txt de allaccess.com.ar solo pone reglas a Google y deja todo lo demás (relevado el 12/12/2026). A confirmar por abogado antes del lanzamiento comercial.`,
    reader: 'boleteria',
    license: 'Datos de hecho con link a la ficha de venta',
    defaultCategory: 'Música',
  },
  {
    id: 'alpogo',
    name: 'Alpogo',
    url: 'https://alpogo.com/',
    kind: 'privada',
    covers: 'Boletería: fiestas, recitales y eventos (fichas del sitemap, solo las de la Ciudad)',
    // Apagada (17/12/2026, noche): sus fichas no traen dirección y se colaban eventos de Morón, La Plata, San Justo y
    // Monte Grande (la agenda es solo CABA). Se vuelve a prender con un lector que confirme la dirección en la Ciudad.
    permission: 'none',
    evidence: `${SOLO_HECHOS_DUENO} robots.txt de alpogo.com deja todo a los robots comunes y declara sus sitemaps; cada ficha trae schema.org Event (relevado el 17/12/2026). Pedido del dueño, 17/12/2026: salas y boleterías por datos propios, sin Firecrawl. A confirmar por abogado antes del lanzamiento comercial.`,
    reader: 'boleteria',
    license: 'Datos de hecho con link a la ficha de la fuente',
    defaultCategory: 'Fiesta',
  },
  {
    id: 'eventbrite',
    name: 'Eventbrite Argentina',
    url: 'https://www.eventbrite.com.ar/',
    kind: 'privada',
    covers: 'Plataforma de eventos: talleres, música, gastronomía (fichas del sitemap de eventos, solo las de la Ciudad)',
    // Apagada (17/12/2026, noche): traía cursos (primeros auxilios) y catas para pocas personas; el dueño no quiere
    // eventos chicos ni de poco movimiento. Se vuelve a prender solo con un filtro de convocatoria.
    permission: 'none',
    evidence: `${SOLO_HECHOS_DUENO} robots.txt de eventbrite.com.ar declara el sitemap de eventos y no veda las fichas /e/ (relevado el 17/12/2026); no se leen listados ni calendarios. A confirmar por abogado antes del lanzamiento comercial.`,
    reader: 'boleteria',
    license: 'Datos de hecho con link a la ficha de la fuente',
    defaultCategory: 'Otros',
  },
  {
    id: 'venti',
    name: 'Venti',
    url: 'https://venti.live/',
    kind: 'privada',
    covers: 'Boletería de fiestas y shows (Niceto y otras salas): API pública de la portada',
    permission: 'public-facts',
    evidence: `${SOLO_HECHOS_DUENO} robots.txt de venti.live deja /api/home/*, /evento/* y /sitemap.xml, con 10 s entre pedidos (relevado el 17/12/2026). A confirmar por abogado antes del lanzamiento comercial.`,
    reader: 'venti',
    license: 'Datos de hecho con link a la ficha de la fuente',
    defaultCategory: 'Fiesta',
  },
  {
    id: 'salas-abiertas',
    name: 'Salas con datos propios',
    url: 'https://bebopclub.com.ar/',
    kind: 'privada',
    covers: 'Salas de la Ciudad que publican su cartelera ordenada (JSON-LD, The Events Calendar o .ics); lista en SALAS_ABIERTAS',
    permission: 'public-facts',
    evidence: `${SOLO_HECHOS_DUENO} El robots.txt de cada sala deja leer su cartelera y el importador lo vuelve a mirar antes de cada pedido (relevado el 17/12/2026). Sala por sala en src/events/salas.ts.`,
    reader: 'salas',
    license: 'Datos de hecho con link a la ficha de la fuente',
    defaultCategory: 'Música',
  },
  // ---- Sumadas el 21/12/2026 (dueño: "volver a evaluar las fuentes para encontrar más planes") ----
  {
    id: 'flashpass',
    name: 'Flashpass',
    url: 'https://events.flashpass.com.ar/',
    kind: 'privada',
    covers: 'Boletería de fiestas (Moscu, Yerra y otros boliches): fichas del sitemap, solo las que tienen coordenadas en la Ciudad',
    permission: 'public-facts',
    evidence: `${SOLO_HECHOS_DUENO} robots.txt de events.flashpass.com.ar deja /eventos/<ficha> (relevado el 21/12/2026). A confirmar por abogado antes del lanzamiento comercial.`,
    reader: 'boleteria',
    license: 'Datos de hecho con link a la ficha de venta',
    defaultCategory: 'Fiesta',
  },
  {
    id: 'hoy-milonga',
    name: 'Hoy Milonga',
    url: 'https://www.hoy-milonga.com/buenos-aires/es/milongas',
    kind: 'privada',
    covers: 'Todas las milongas y prácticas de tango de los próximos 8 días; solo las de la Ciudad y sin las suspendidas',
    permission: 'public-facts',
    evidence: `${SOLO_HECHOS_DUENO} robots.txt de hoy-milonga.com solo le pone reglas a Baidu (relevado el 21/12/2026); una sola página por día. A confirmar por abogado antes del lanzamiento comercial.`,
    reader: 'agenda-propia',
    license: 'Datos de hecho con link a la fuente',
    defaultCategory: 'Música',
  },
  {
    id: 'konex',
    name: 'Ciudad Cultural Konex',
    url: 'https://www.cckonex.org/agenda/',
    kind: 'privada',
    covers: 'Calendario de shows de la sala: música, danza, festivales y charlas',
    permission: 'public-facts',
    evidence: `${SOLO_HECHOS_DUENO} robots.txt de cckonex.org deja /agenda/ (relevado el 21/12/2026); tres páginas por día. A confirmar por abogado antes del lanzamiento comercial.`,
    reader: 'agenda-propia',
    license: 'Datos de hecho con link a la fuente',
    defaultCategory: 'Música',
  },
  {
    id: 'bn',
    name: 'Biblioteca Nacional',
    url: 'https://www.bn.gov.ar/agenda-cultural',
    kind: 'oficial',
    covers: 'Muestras, música, cine y charlas de la Biblioteca Nacional y del Museo del libro y de la lengua',
    permission: 'public-info',
    evidence:
      'Organismo del Estado nacional. Ley 27.275, art. 1, principio de apertura: la información pública debe poder reutilizarse y redistribuirse. robots.txt permite la lectura (relevado el 21/12/2026). Solo hechos con link a la fuente. A confirmar por abogado antes del lanzamiento comercial.',
    reader: 'agenda-propia',
    license: 'información pública, Ley 27.275',
    defaultCategory: 'Exposición',
  },
  {
    id: 'entradas-ba',
    name: 'Entradas BA',
    url: 'https://entradasba.buenosaires.gob.ar/eventos',
    kind: 'oficial',
    covers: 'Boletería oficial de la Ciudad: Teatro Colón, museos, cementerios y visitas guiadas',
    permission: 'open-license',
    evidence: 'Contenidos del GCBA bajo CC BY 2.5 AR (el propio sitio lo dice al pie). robots.txt deja /evento/ y declara el sitemap (relevado el 21/12/2026).',
    reader: 'agenda-propia',
    license: 'CC BY 2.5 AR',
    defaultCategory: 'Paseo',
  },
  // Al final a propósito: suma solo lo que ninguna otra fuente trajo ese día (soloLoQueFalta en src/events/linda.ts).
  {
    id: 'linda',
    name: 'LINDA, agenda de la Ciudad',
    url: 'https://linda.buenosaires.gob.ar/agenda',
    kind: 'oficial',
    covers: 'Agenda completa de la Ciudad: muestras de los museos con su cierre, centros culturales, ferias, visitas y shows grandes',
    permission: 'open-license',
    evidence: 'Contenidos del GCBA bajo CC BY 2.5 AR (buenosaires.gob.ar/terminos-y-condiciones). Un pedido por día al listado público que usa su propia página; no publica robots.txt (relevado el 25/12/2026).',
    reader: 'agenda-propia',
    license: 'CC BY 2.5 AR',
    defaultCategory: 'Otros',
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
];

/** Fuentes habilitadas: las únicas que el importador puede leer. Una 'public-facts' solo con un lector de hechos. */
export const ENABLED_SOURCES = SOURCES.filter(
  (s) => s.permission !== 'none' && s.evidence.trim().length > 0 && (s.permission !== 'public-facts' || LECTORES_SOLO_HECHOS.includes(s.reader)),
);
