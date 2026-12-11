import type { Post } from '../posts';

// Fuentes: calendario de feriados 2026 (Chequeado) y agenda de Turismo BA / sitios oficiales de cada actividad
// (content/events.json: tba-1m7whpj, tba-qhcs1v, tba-1c9n07h, tba-11hvkvz, tba-qjggum, tba-43ahb, tba-g7jrd2, tba-brjr4g).
const post: Post = {
  slug: 'que-hacer-el-fin-de-semana-largo-de-diciembre-en-buenos-aires',
  title: 'Fin de semana largo del 8 de diciembre en Buenos Aires',
  description:
    'Qué se podía hacer en el finde largo del 5 al 8 de diciembre de 2026 en Buenos Aires, día por día. Para el finde del 12 al 14, mirá la agenda de este finde.',
  published: '2026-12-02',
  verified: '2026-12-02',
  sources: [
    { name: 'Argentina.gob.ar: feriados nacionales 2026', url: 'https://www.argentina.gob.ar/jefatura/feriados-nacionales-2026' },
    { name: 'Turismo BA: Festival de Cocina Italiana', url: 'https://turismo.buenosaires.gob.ar/es/article/festival-de-cocina-italiana' },
    { name: 'Usina del Arte: Luthería en Buenos Aires', url: 'https://usinadelarte.ar/actividad/lutheria-en-buenos-aires-25o-edicion-en-la-usina-del-arte/' },
    { name: 'Facultad de Derecho (UBA): conciertos', url: 'https://www.derecho.uba.ar/extension/conciertos.php' },
    { name: 'Centro Cultural Borges: Bergman y Liv', url: 'https://centroculturalborges.gob.ar/evento/538' },
    { name: 'Planetario Galileo Galilei: observación por telescopio', url: 'https://planetario.buenosaires.gob.ar/telescopios' },
    { name: 'Turismo BA: Feria de Mataderos', url: 'https://turismo.buenosaires.gob.ar/es/otros-establecimientos/feria-de-mataderos' },
    { name: 'Teatro Colón: Die Walküre', url: 'https://teatrocolon.org.ar/produccion/die-walkure/' },
    { name: 'Ciudad Cultural Konex: La Bomba de Tiempo', url: 'https://www.cckonex.org/espectaculo/la-bomba-de-tiempo/' },
  ],
  status: 'published',
  query: 'qué hacer el fin de semana largo de diciembre en buenos aires',
  cover: 'usina-del-arte',
  tags: ['temporada'],
  blocks: [
    {
      type: 'p',
      text: 'El fin de semana largo de diciembre de 2026 va del sábado 5 al martes 8: el lunes 7 es día no laborable con fines turísticos y el martes 8 es feriado nacional. Son cuatro días con planes gratis en Palermo, La Boca y Mataderos, y acá están ordenados día por día.',
    },
    { type: 'h2', text: 'Qué días son y quién descansa' },
    {
      type: 'p',
      text: 'El martes 8 de diciembre, Día de la Inmaculada Concepción, es feriado nacional inamovible: descansa todo el mundo. El lunes 7 es distinto, porque es día no laborable con fines turísticos. La administración pública no trabaja, pero en el sector privado lo decide cada empleador. Si tu trabajo no lo da, igual te quedan el sábado, el domingo y el martes.',
    },
    {
      type: 'p',
      text: 'En los días no laborables y feriados, museos, centros culturales y transporte pueden cambiar horarios. Las actividades de esta guía tienen el horario que publicó cada organizador; antes de salir, confirmalo en el enlace oficial que está en la agenda.',
    },
    { type: 'h2', text: 'Día por día: lo que ya está confirmado' },
    {
      type: 'table',
      caption: 'Agenda del fin de semana largo, 5 al 8 de diciembre de 2026',
      head: ['Día', 'Plan', 'Dónde', 'Horario', 'Entrada'],
      rows: [
        ['Sábado 5', 'Festival de Cocina Italiana', 'Hipódromo de Palermo', '12 a 23 h', 'Gratis (se paga lo que se come)'],
        ['Sábado 5', 'Luthería en Buenos Aires', 'Usina del Arte, La Boca', '14 a 20 h', 'Gratis'],
        ['Sábado 5', 'Conciertos en la Facultad de Derecho (UBA)', 'Av. Figueroa Alcorta 2263', '16 y 18 h', 'Gratis'],
        ['Sábado 5', 'Bergman y Liv (teatro)', 'Centro Cultural Borges', '17 h', 'Gratis'],
        ['Sábado 5', 'Observación por telescopio', 'Planetario Galileo Galilei', '20 h', 'Gratis'],
        ['Domingo 6', 'Festival de Cocina Italiana', 'Hipódromo de Palermo', '12 a 23 h', 'Gratis (se paga lo que se come)'],
        ['Domingo 6', 'Feria de Mataderos', 'Av. Lisandro de la Torre y Av. de los Corrales', '11 a 19 h', 'Gratis'],
        ['Domingo 6', 'Luthería en Buenos Aires', 'Usina del Arte, La Boca', '14 a 20 h', 'Gratis'],
        ['Domingo 6', 'Die Walküre, cierre de la temporada lírica', 'Teatro Colón', '17 h', 'Con entrada'],
        ['Domingo 6', 'Observación por telescopio', 'Planetario Galileo Galilei', '20 h', 'Gratis'],
        ['Lunes 7', 'Luthería en Buenos Aires (último día)', 'Usina del Arte, La Boca', '14 a 20 h', 'Gratis'],
        ['Lunes 7', 'La Bomba de Tiempo', 'Ciudad Cultural Konex', '20 h', 'Con entrada'],
      ],
    },
    { type: 'h2', text: 'Los tres planes que más valen la pena' },
    {
      type: 'p',
      text: 'El Festival de Cocina Italiana, en el Hipódromo de Palermo, es el plan del fin de semana para ir con amigos o en familia: dos días al aire libre con pizza, pasta, risotto, focaccia y aperitivos. La entrada es libre y cada puesto cobra lo suyo.',
    },
    {
      type: 'p',
      text: 'Luthería en Buenos Aires cumple 25 ediciones en la Usina del Arte. Reúne a constructores de instrumentos de todo el país, con músicos que los prueban en vivo y la posibilidad de charlar con quienes los hacen. Es gratis y es de los pocos planes que también sigue el lunes 7.',
    },
    {
      type: 'p',
      text: 'La observación por telescopio del Planetario es la mejor salida gratis para cerrar el día, el sábado y el domingo a las 20 h. Depende del cielo: si está nublado, no se hace. Queda cerca del Rosedal, así que se puede combinar con una caminata al atardecer.',
    },
    { type: 'places', ids: ['planetario', 'usina-del-arte', 'feria-mataderos', 'rosedal'] },
    { type: 'h2', text: 'Planes al aire libre para los cuatro días' },
    {
      type: 'p',
      text: 'Con días largos y calor, los espacios abiertos sirven cualquier día del feriado y no dependen de horarios especiales: la Reserva Ecológica Costanera Sur para caminar o andar en bici, los diques de Puerto Madero al atardecer y los Bosques de Palermo para un picnic. Llevá agua, gorra y protector solar.',
    },
    { type: 'places', ids: ['reserva-costanera-sur', 'puerto-madero', 'jardin-japones'] },
    { type: 'h2', text: 'Si te quedás en casa o viene lluvia' },
    {
      type: 'p',
      text: 'Cuatro días dan para un día tranquilo. Estos planes ya armados funcionan en casa o con poca plata, para una juntada con amigos o una tarde en familia.',
    },
    { type: 'plans', audience: 'friends', setting: 'home', limit: 3 },
    { type: 'cta', to: '/agenda', label: 'Ver toda la agenda del fin de semana' },
    { type: 'cta', to: '/blog/piletas-en-buenos-aires-para-pasar-el-dia', label: 'Ver las piletas para pasar el día' },
    {
      type: 'faq',
      items: [
        {
          q: '¿Cuándo es el fin de semana largo de diciembre de 2026?',
          a: 'Del sábado 5 al martes 8 de diciembre. El lunes 7 es día no laborable con fines turísticos y el martes 8, Día de la Inmaculada Concepción, es feriado nacional inamovible.',
        },
        {
          q: '¿El lunes 7 de diciembre se trabaja?',
          a: 'Depende. Es día no laborable: la administración pública no trabaja, pero en el sector privado lo decide cada empleador. El martes 8 es feriado para todos.',
        },
        {
          q: '¿Qué hay gratis el fin de semana largo en Buenos Aires?',
          a: 'El Festival de Cocina Italiana en el Hipódromo de Palermo (sábado 5 y domingo 6), Luthería en Buenos Aires en la Usina del Arte (5, 6 y 7), la Feria de Mataderos (domingo 6), los conciertos de la Facultad de Derecho (sábado 5) y la observación por telescopio del Planetario (sábado y domingo a las 20 h).',
        },
        {
          q: '¿Los museos abren el 8 de diciembre?',
          a: 'Varía según cada museo. En feriados muchos cambian el horario o cierran, así que conviene confirmarlo en el sitio oficial de cada uno antes de ir.',
        },
      ],
    },
  ],
};

export default post;
