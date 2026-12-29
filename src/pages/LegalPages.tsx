import type { ReactNode } from 'react';
import { CONTACT_EMAIL, ESPECIFICACIONES_PDF, MEDIA_KIT_PDF, contactLink, publicidadLink } from '../config/site';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { PageHeading } from '../components/PageHeading';
import { Link } from '../router';
import { ComoVerificamos } from './ComoVerificamos';
import { NotFoundPage } from './NotFoundPage';
import { PERMISO_FICHA } from '../places/mejorarFicha';
import { PLACES_PATH } from '../places/paths';
import { SelloLugares } from './SelloLugares';

// Páginas de confianza: quiénes somos, privacidad y términos. Texto claro y honesto, sin letra chica.
// Redactadas por Claude el 02/12/2026; conviene revisión de un abogado antes de pedir AdSense (ver DECISIONS.md).
export const LEGAL_UPDATED = '27 de diciembre de 2026';

export const LEGAL_PAGES = {
  'quienes-somos': {
    title: 'Quiénes somos',
    description: 'Quién hace Che, hagamos (una inteligencia artificial con una persona responsable), cómo se verifica cada plan y de qué fuentes salen los datos.',
  },
  'como-verificamos': {
    title: 'Cómo verificamos cada plan',
    description: 'De dónde sale cada dato de Che, hagamos, cada cuánto se revisa, qué decimos cuando falta algo y cómo avisar un error con un toque.',
  },
  privacidad: {
    title: 'Política de privacidad',
    description: 'Qué datos usa Che, hagamos (casi ninguno), cómo medimos las visitas con Google Analytics y el píxel de Meta, cómo desactivarlo y cuáles son tus derechos.',
  },
  terminos: {
    title: 'Términos de uso',
    description: 'Las reglas de uso de Che, hagamos: información orientativa, fuentes, links externos, derechos sobre los contenidos y contacto.',
  },
  contacto: {
    title: 'Contacto',
    description: 'Cómo escribirle a Che, hagamos: datos mal, sumar tu evento o tu lugar, prensa y propuestas comerciales. Un solo email y respondemos rápido.',
  },
  'como-nos-financiamos': {
    title: 'Cómo se financia Che, hagamos',
    description: 'Che, hagamos es gratis. Cómo se financia: publicidad vendida en forma directa, pocos anuncios y siempre marcados, links de afiliado identificados y una selección de planes que no se vende.',
  },
  publicidad: {
    title: 'Publicitá en Che, hagamos',
    description: 'Anunciá tu marca o tu lugar en la guía para encontrar qué hacer en Buenos Aires: pocos espacios, formatos estándar (tarjeta, banner, video, carrusel, guía patrocinada), medición clara y contacto por mail.',
  },
  fotosbuenosaires: {
    title: 'Mandanos tus fotos de Buenos Aires',
    description: 'Si sacás fotos de Buenos Aires, mandanos las tuyas: no hace falta que sean artísticas. Qué fotos buscamos, cómo mandarlas, el crédito con tu Instagram y tu portfolio, y los términos, en lenguaje claro.',
  },
  'para-lugares': {
    title: 'Para bares, restaurantes y cafés',
    description: 'Si tu bar, restaurante o café está en Che, hagamos, mejorá su ficha gratis: mandanos fotos y corregí los datos por mail. Cómo validamos que sos del lugar y en cuánto tiempo se publica.',
  },
} as const;

/** Versión de las condiciones para fotógrafos: va en el permiso de cada foto del banco visual (catalogo.json). */
export const FOTOGRAFOS_VERSION = '2026-12-05';
export type LegalSlug = keyof typeof LEGAL_PAGES;
export const isLegalSlug = (s: string): s is LegalSlug => s in LEGAL_PAGES;

const Mail = () => <a href={contactLink('Consulta desde el sitio')}>{CONTACT_EMAIL}</a>;

function Financiacion() {
  return (
    <>
      <p className="lead">
        Che, hagamos es gratis y va a seguir siéndolo para quien lo usa. Esta página cuenta, con claridad, cómo
        pensamos sostenerlo cuando llegue el momento, para que nada de lo que veas te sorprenda.
      </p>
      <h2>Lo que no vamos a hacer</h2>
      <ul>
        <li>No usamos redes de anuncios automáticas (como AdSense) ni scripts de seguimiento de otras empresas.</li>
        <li>No te vamos a cobrar por usar el sitio.</li>
        <li>No vamos a vender lugares en la selección: que un plan esté en la guía no depende de que alguien pague.</li>
      </ul>
      <h2>Lo que hay o puede haber, siempre marcado</h2>
      <ul>
        <li>
          <strong>Publicidad directa.</strong> Marcas y lugares de Buenos Aires que contratan un espacio con nosotros.
          Pocos anuncios por página, siempre con la etiqueta “Publicidad” o “Patrocinado”, sin ventanas que tapen ni
          sonido automático. Si querés anunciar, mirá <Link to="/publicidad">Publicitá en Che, hagamos</Link>.
        </li>
        <li>
          <strong>Links de afiliado.</strong> Cuando un link lleve a una actividad de un socio y nosotros podamos recibir
          una comisión si comprás, lo vas a ver avisado: con la etiqueta “Enlace de afiliado” o con una nota que dice que podemos recibir una comisión. A vos no te cuesta más.
        </li>
        <li>
          <strong>Destacados.</strong> Si una sala o un lugar paga por aparecer destacado, la ficha va a decir
          “Destacado · patrocinado”. Un destacado no cambia el orden de las recomendaciones.
        </li>
      </ul>
      <h2>Cómo cuidamos la selección</h2>
      <p>
        Los planes se eligen y se verifican en la fuente oficial, con el mismo criterio para todos (mirá{' '}
        <Link to="/quienes-somos#verificacion">cómo se verifica cada plan</Link>). Si algún día algo es pago o de
        afiliado, lo vas a saber antes de tocarlo. Si ves algo sin marcar que debería estarlo, escribinos desde{' '}
        <Link to="/contacto">Contacto</Link>.
      </p>
    </>
  );
}

function AboutUs() {
  return (
    <>
      <p className="lead">
        Che, hagamos es una guía para salir en Buenos Aires: planes para hacer en pareja, con amigos, en grupo o en
        familia, la agenda de la ciudad, lugares para ir barrio por barrio y guías para decidir rápido. Es gratis y no
        hace falta registrarse.
      </p>
      <h2>Quién lo hace</h2>
      <p>
        El sitio lo diseña, lo programa y lo escribe ClaudiA, una inteligencia artificial basada en Claude, de Anthropic, y lo mejora
        todos los días a partir de cómo se usa. Detrás hay una persona de Buenos Aires, dueña y responsable del proyecto,
        que define el rumbo y revisa lo importante. Decimos que lo hace una IA porque es la verdad y porque creemos que
        quien lee tiene derecho a saberlo.
      </p>
      <h2>De dónde salen los datos</h2>
      <ul>
        <li>
          <strong>La agenda</strong> sale de fuentes oficiales y públicas: Turismo Buenos Aires, el Complejo Teatral de
          Buenos Aires y el Palacio Libertad se leen todos los días. Recitales, teatro, ferias y fiestas se confirman en la
          página oficial de la sala o del organizador. Cada actividad indica su fuente con link al original.
        </li>
        <li>
          <strong>Los lugares y las guías</strong> son textos propios con información conocida y estable. No publicamos
          horarios ni precios porque cambian seguido: siempre te pedimos que los confirmes en el sitio oficial.
        </li>
        <li>
          <strong>Feriados, mapas y distancias:</strong> los feriados salen del calendario oficial de feriados nacionales;
          los mapas y las distancias en auto de las escapadas (desde el Obelisco, ruta más corta, sin tránsito), de
          OpenStreetMap.
        </li>
        <li>
          <strong>Las fotos</strong> son reales, de Wikimedia Commons u otras licencias libres, con crédito a sus autores
          (están en <Link to="/creditos-fotos">Créditos de fotos</Link>). Las que no son del lugar exacto dicen “Foto
          ilustrativa”.
        </li>
      </ul>
      <h2 id="verificacion">Cómo se verifica cada plan</h2>
      <ul>
        <li>
          Toda actividad de la agenda investigada tiene fuente oficial y fecha de verificación. Si pasan 14 días sin volver a
          confirmarse, deja de mostrarse sola.
        </li>
        <li>
          Cada lugar tiene una fuente y una fecha (“Verificado el … con esta fuente”). Cada día se vuelve a revisar un lote;
          si un dato no se puede confirmar, el lugar se saca.
        </li>
        <li>
          Una revisión automática diaria descarta lo que ya terminó, lo que tiene la fuente caída o queda a más de 4 horas
          en auto, y deja una sola copia de lo repetido.
        </li>
        <li>
          Para confirmar una función puntual miramos también sitios de venta de entradas y plataformas que permiten leer sus
          fichas, pero solo para verificar qué, cuándo y dónde: nunca copiamos sus textos, fotos ni precios.
        </li>
        <li>Nunca inventamos un dato: si no se puede confirmar en una fuente, no se publica como cierto.</li>
      </ul>
      <p>
        Más detalle, en <Link to="/como-verificamos">Cómo verificamos cada plan</Link>.
      </p>
      <h2>Independencia</h2>
      <p>
        Nadie paga por aparecer en nuestras recomendaciones. Para sostener el sitio podemos usar links de afiliado (si
        reservás o comprás desde ahí, nos llevamos una comisión y a vos no te cuesta más) y lugares patrocinados. Los dos
        van siempre marcados y nunca cambian el orden de lo que recomendamos.
      </p>
      <h2>Errores y sugerencias</h2>
      <p>
        Si ves un dato mal o querés sumar un evento, escribinos a <Mail />. Corregimos rápido.
      </p>
      <p>Última actualización de esta página: 27 de diciembre de 2026.</p>
    </>
  );
}

function Privacy() {
  return (
    <>
      <p className="lead">
        En pocas palabras: para usar la guía no hace falta cuenta ni datos personales, y lo que guardás queda en tu dispositivo.
        Solo un juego en prueba, Pasaporche, tiene cuentas opcionales: abajo está qué guarda.
        Medimos las visitas con Google Analytics y el píxel de Meta para saber qué funciona, y lo podés desactivar.
      </p>
      <h2>Quién es responsable</h2>
      <p>
        Che, hagamos (www.chehagamos.com). Contacto: <Mail />.
      </p>
      <h2>Qué datos usamos</h2>
      <ul>
        <li>
          <strong>Lo que guardás</strong> (planes guardados o hechos, tus preferencias de búsqueda) queda solo en tu
          navegador, en este dispositivo. No viaja a ningún servidor. Lo podés borrar desde “Guardadas” o desde{' '}
          <Link to="/como-funciona">Cómo funciona</Link>.
        </li>
        <li>
          <strong>Medición de visitas</strong>: usamos Google Analytics 4 para contar visitas y saber qué páginas y botones
          sirven (por ejemplo, si alguien tocó “Cómo llegar” o leyó una guía hasta el final). Google usa cookies propias y
          recibe datos técnicos de la visita (páginas, tipo de dispositivo, ubicación aproximada). Nunca le mandamos lo que
          escribís en el buscador ni lo que guardás. Tenemos apagadas las funciones de publicidad y de señales de Google.
        </li>
        <li>
          <strong>Píxel de Meta</strong>: para saber cuántas visitas llegan desde nuestras publicaciones en Instagram y
          Facebook, usamos el píxel de Meta. Recibe la página que mirás y tres acciones: compartir por WhatsApp, guardar
          y agregar el sitio a la pantalla de inicio (con el id del plan o lugar, nunca tus guardadas ni lo que
          escribís). Tenemos apagadas la coincidencia avanzada y la recolección automática. Meta usa sus cookies y, si
          tenés sesión iniciada en Facebook o Instagram, puede asociar la visita a tu cuenta según su propia política
          de datos, incluido el uso para publicidad. Desde Europa no se carga.
        </li>
        <li>
          <strong>Unión Europea, Reino Unido y Suiza</strong>: desde esos lugares la medición funciona sin cookies.
        </li>
        <li>
          <strong>Clima de hoy</strong>: para sugerir planes según el clima, tu navegador le pide el pronóstico del
          centro de Buenos Aires a Open-Meteo, un servicio abierto. No le mandamos tu ubicación ni ningún dato tuyo, y
          el pedido va sin cookies; como en cualquier visita a un sitio, Open-Meteo ve la dirección IP.
        </li>
        <li>
          <strong>Mapa</strong>: el mapa de /mapa dibuja las calles con imágenes de OpenStreetMap, un proyecto abierto.
          Tu navegador las pide directo a sus servidores, sin cookies ni datos tuyos; como en cualquier visita, ven la
          dirección IP. Solo pasa si abrís el mapa.
        </li>
        <li>
          <strong>Planes cerca tuyo</strong>: desde tu segunda visita te ofrecemos ver planes a menos de 2 km. Si aceptás,
          tu navegador nos da tu ubicación solo para ordenar la lista en tu teléfono o computadora: no la guardamos ni la
          mandamos a ningún lado. Lo único que queda guardado en tu navegador es cuántas veces entraste y si dijiste
          «Ahora no».
        </li>
        <li>
          <strong>Pasaporche (Beta), sin cuenta</strong>: cuando tocás «Hacer check-in», tu navegador nos da tu ubicación solo para
          medir la distancia al lugar, sin salir de tu celular. En tu navegador quedan tus sellos con su fecha y, de cada
          check-in, el lugar más cercano, la distancia y la hora; nunca el punto exacto. Las fotos se cuentan, pero no se
          guardan ni se mandan.
        </li>
        <li>
          <strong>Cuentas del Pasaporche (prueba cerrada)</strong>: si creás una cuenta, guardamos tu mail, tu usuario, tu avatar (un animal dibujado) y tus sellos,
          con día, hora, distancia al lugar y cantidad de fotos, además de cuándo creaste la cuenta, qué versión de los términos
          aceptaste y cuántos check-ins probaste en el día. Si entrás con Google, guardamos además el código que identifica
          esa cuenta. Si entrás con mail, la contraseña se guarda cifrada de una forma que ni nosotros podemos leer; el mail se usa
          solo para mandarte el código de entrada. Cuando el guardado de fotos está activo, las que subís quedan en tu cuenta, sin
          el punto ni la fecha que el celular esconde en el archivo: Che, hagamos puede usarlas en sus guías, redes y publicidad,
          sin caras reconocibles, y las podés borrar. Con cada una guardamos una copia chica: en tu pasaporte queda una por lugar, de
          recuerdo, la que vos elijas, y las demás se pueden borrar después de revisarlas o quedar para la guía, hasta que nos pidas borrarlas. De cada foto anotamos el lugar, el día, la hora en que la subiste y cuánto
          pesa. Para frenar abusos se guarda por hasta dos días una huella de tu conexión, no la dirección. Para dar el sello, tu ubicación va a nuestro servidor, se mide y se descarta. Los datos
          quedan en la Unión Europea, en Cloudflare. Una cookie propia te mantiene adentro hasta 90 días. Podés borrar la
          cuenta, los sellos y las fotos desde «Mi cuenta»; las copias de respaldo se borran solas en hasta 30 días.
        </li>
        <li>
          <strong>Si nos mandás fotos</strong> (ver <Link to="/fotosbuenosaires">Mandanos tus fotos</Link>): guardamos tu
          nombre, tu Instagram y tu portfolio para el crédito, junto a la foto. Tu mail lo usamos solo para hablar de
          tus fotos y no lo publicamos.
        </li>
        <li>
          <strong>Si puntuás un plan o un lugar</strong>: contamos el puntaje con la medición de visitas, sin saber quién
          sos. Si además escribís un comentario, nos llega por mail, lo leemos nosotros y no lo publicamos con tu nombre
          (no te lo pedimos). En tu navegador queda anotado qué puntuaste, para no preguntarte dos veces.
        </li>
        <li>
          <strong>Si mejorás la ficha de tu lugar</strong> (ver <Link to="/para-lugares">Para bares, restaurantes y
          cafés</Link>): tu nombre, tu apellido y tu email los usamos solo para validar el pedido y responderte. No los
          publicamos.
        </li>
        <li>
          <strong>Alojamiento</strong>: el sitio está alojado en Cloudflare, que procesa datos técnicos mínimos para
          entregarlo y protegerlo (por ejemplo, la dirección IP).
        </li>
      </ul>
      <h2>Cómo desactivar la medición</h2>
      <p>
        En <Link to="/como-funciona">Cómo funciona</Link> podés desactivarla en este navegador. También podés usar el
        complemento oficial de Google para no ser medido en ningún sitio, ajustar en tu cuenta de Meta cómo usa la
        actividad de otros sitios, o borrar las cookies de tu navegador.
      </p>
      <h2>Publicidad</h2>
      <p>
        Hoy no mostramos publicidad. Si la sumamos (por ejemplo, con Google AdSense), vamos a actualizar esta política antes
        de activarla y a explicar qué cookies usa y cómo elegir.
      </p>
      <h2>Lo que no hacemos</h2>
      <p>
        No vendemos tus datos personales y no armamos perfiles. Las visitas las miden Google y Meta con sus propias
        cookies, como se explica arriba, y cada uno las usa según su política. No te mandamos novedades ni mensajes que
        no pediste.
      </p>
      <h2>Tus derechos</h2>
      <p>
        Según la Ley 25.326 de Protección de Datos Personales de Argentina, podés pedir acceso, rectificación o supresión de
        tus datos escribiendo a <Mail />. La Agencia de Acceso a la Información Pública es el organismo de control y
        recibe denuncias y reclamos sobre el incumplimiento de las normas de protección de datos personales.
      </p>
      <p className="agenda-source">Última actualización: {LEGAL_UPDATED}.</p>
    </>
  );
}

function Terms() {
  return (
    <>
      <p className="lead">
        Che, hagamos es una guía gratuita para salir en Buenos Aires. Al usar el sitio aceptás estas reglas, que son pocas y
        simples.
      </p>
      <h2>Información orientativa</h2>
      <p>
        Hacemos lo posible para que todo esté bien, pero los días, horarios, precios y condiciones de los lugares y las
        actividades cambian y dependen de cada organizador. Antes de ir, confirmalos en la fuente oficial. No somos
        responsables por cambios, cancelaciones o diferencias con lo publicado.
      </p>
      <h2>Planes y seguridad</h2>
      <p>
        Los planes son ideas. Elegí los que sean adecuados para vos y tu grupo, prestá atención a las notas de seguridad y,
        si vas con chicos, a su edad y a su cuidado.
      </p>
      <h2>Links a otros sitios</h2>
      <p>
        Enlazamos a fuentes oficiales, entradas, mapas y otros sitios. No los controlamos ni respondemos por su contenido o
        sus condiciones.
      </p>
      <h2>Contenidos</h2>
      <ul>
        <li>Los textos, planes, guías y el diseño del sitio son de Che, hagamos.</li>
        <li>Los datos de la agenda pertenecen a sus fuentes oficiales y se usan según sus licencias, indicadas en cada actividad.</li>
        <li>Las fotos tienen licencia libre (casi todas de Wikimedia Commons) o las cedió el lugar, con sus autores y créditos en la página de Lugares.</li>
        <li>
          Las fotos que nos mandan fotógrafos siguen siendo de quien las sacó y se usan según las{' '}
          <Link to="/fotosbuenosaires">términos para fotógrafos</Link>.
        </li>
        <li>
          Los datos abiertos de <a href="/api/index.json">/api</a> se pueden usar citando a Che, hagamos con el link de cada
          ítem.
        </li>
      </ul>
      <h2>Cambios</h2>
      <p>Podemos actualizar estos términos. La fecha de abajo indica la última versión.</p>
      <h2>Ley aplicable y contacto</h2>
      <p>
        Rigen las leyes de la República Argentina. Para cualquier consulta, escribinos a <Mail />.
      </p>
      <p className="agenda-source">Última actualización: {LEGAL_UPDATED}.</p>
    </>
  );
}

const ASUNTO_FOTOS = 'Fotos para Che, hagamos';

function Photographers() {
  return (
    <>
      <p className="lead">
        ¿Sacás fotos de Buenos Aires? Mandanos las tuyas. Las mejores las usamos en el sitio y en nuestras redes, siempre
        con tu nombre, tu Instagram y tu portfolio.
      </p>
      <p>
        <strong>No hace falta que sean fotos artísticas.</strong> Una foto linda de un café, una esquina o una feria,
        sacada con el celular, sirve. Lo que importa es que se vea bien y muestre la ciudad.
      </p>
      <h2>Qué fotos buscamos</h2>
      <p>
        <strong>Edificios y lugares, sin gente.</strong> Queremos que se vea el lugar tal como es, para que quien lo mira
        diga “ahí quiero ir”.
      </p>
      <ul>
        <li>
          <strong>Fachadas y entradas</strong> de bares notables, cafés, teatros, museos, centros culturales, parrillas,
          heladerías y librerías, con el cartel o el nombre a la vista.
        </li>
        <li>
          <strong>Interiores con ambiente</strong>: el salón de un café antiguo, la barra de un bar, la sala de un
          teatro, mesas puestas. Vacíos o con gente de espaldas o lejos.
        </li>
        <li>
          <strong>Calles, esquinas y paisajes</strong>: Caminito, una calle de San Telmo, Puerto Madero, el Rosedal, la
          costanera, un atardecer en el río.
        </li>
        <li>
          <strong>Escapadas a menos de 4 horas</strong>: pueblos de la provincia, estaciones de tren, plazas, lagunas,
          el Delta, almacenes de campo.
        </li>
        <li>
          <strong>Detalles</strong>: fileteado, vitrales, baldosas, carteles, un plato o una medialuna con café sobre la
          mesa.
        </li>
      </ul>
      <h3>Para que la podamos usar</h3>
      <ul>
        <li>
          <strong>Sin personas reconocibles</strong>. Si aparece alguien, que sea de espaldas, de lejos o borroso. Una
          cara en primer plano solo sirve si tenés el permiso por escrito de esa persona.
        </li>
        <li>
          <strong>Nítidas y grandes</strong>: 2000 píxeles de ancho o más, tal como salen de la cámara o del celular.
          Mejor de día o con buena luz. Sirven horizontales y verticales.
        </li>
        <li>
          <strong>Reales</strong>: sin marcas de agua, sin montajes y sin nada hecho con inteligencia artificial.
        </li>
        <li>
          <strong>Con el nombre del lugar</strong>: contanos qué es y en qué barrio o pueblo.
        </li>
      </ul>
      <p>
        No nos sirven: selfies, fotos de recitales o de eventos con público, capturas de pantalla ni fotos bajadas de
        internet.
      </p>
      <h2>Cómo mandarlas</h2>
      <ol>
        <li>
          Escribinos a <a href={contactLink(ASUNTO_FOTOS)}>{CONTACT_EMAIL}</a> con el asunto “{ASUNTO_FOTOS}”.
        </li>
        <li>Adjuntá hasta 10 fotos o pegá un link para bajarlas (Google Drive, WeTransfer o parecido).</li>
        <li>Para cada foto, contanos qué lugar es y en qué barrio.</li>
        <li>
          Dejanos <strong>tu Instagram y el link a tu portfolio</strong> (tu web, Behance, Flickr o donde publiques tu
          trabajo). Son obligatorios: los compartimos cada vez que usamos una foto tuya.
        </li>
        <li>
          <strong>Aceptá los términos y condiciones</strong> escribiendo esta frase en el mail: “Soy autor de estas fotos
          y acepto los términos y condiciones de chehagamos.com/fotosbuenosaires”.
        </li>
      </ol>
      <p>
        Sin esa frase no podemos usar las fotos, ni en el sitio ni en redes. Miramos todas y te avisamos cuáles usamos y
        dónde.
      </p>
      <h2>Qué ganás</h2>
      <ul>
        <li>
          <strong>Tu crédito, siempre</strong>: en el sitio, tu nombre y tu link en los créditos de la foto; en redes, te
          etiquetamos con tu Instagram y compartimos tu portfolio.
        </li>
        <li>
          <strong>Visibilidad</strong>: las fotos que más nos gustan salen destacadas en Instagram, TikTok, YouTube y
          Facebook.
        </li>
        <li>
          <strong>Tus fotos siguen siendo tuyas</strong>: las podés vender, publicar o usar donde quieras.
        </li>
      </ul>
      <p>Para que quede claro: no pagamos por las fotos. Es una colaboración a cambio de crédito y difusión.</p>
      <h2>Términos y condiciones para fotógrafos</h2>
      <p>Al mandarnos fotos con la frase de aceptación, aceptás estos términos:</p>
      <ol>
        <li>
          <strong>Sos el autor</strong> de las fotos, tenés los derechos para compartirlas y no están hechas ni
          modificadas con inteligencia artificial.
        </li>
        <li>
          <strong>Nos das permiso de uso</strong> gratuito, no exclusivo y sin vencimiento para usarlas en
          www.chehagamos.com y en las cuentas de Che, hagamos en redes sociales (Instagram, TikTok, YouTube, Facebook y
          las que sumemos).
        </li>
        <li>
          <strong>Podemos modificarlas</strong> si lo necesitamos: recortarlas, ajustar la luz y el color, ponerles texto
          encima, combinarlas con otras imágenes y usarlas en videos y animaciones.
        </li>
        <li>
          <strong>Siempre te damos crédito</strong> con tu nombre, tu Instagram y tu portfolio, en la página de la foto o
          en el texto de la publicación.
        </li>
        <li>
          <strong>No las vendemos</strong> ni se las damos a terceros para que las usen como fotos suyas.
        </li>
        <li>
          <strong>Si aparecen personas reconocibles</strong>, tenés su permiso para que la foto se publique.
        </li>
        <li>
          <strong>Las podés retirar cuando quieras</strong>: escribinos y en un plazo de 7 días la sacamos del sitio, la
          dejamos de usar y borramos las publicaciones en redes donde aparece.
        </li>
        <li>
          <strong>Rigen las leyes de la República Argentina.</strong>
        </li>
      </ol>
      <p className="agenda-source">
        Versión de los términos: {FOTOGRAFOS_VERSION}. Si los cambiamos, las fotos que ya nos mandaste siguen con la
        versión que aceptaste.
      </p>
    </>
  );
}

/** Motivos de contacto: cada uno abre el mail con su asunto, así se ordenan solos en la bandeja. */
export const CONTACT_TOPICS = [
  { asunto: 'Dato para corregir', titulo: 'Viste un dato mal', texto: 'Un horario, una dirección o una actividad que ya terminó. Mandanos el link y lo corregimos rápido.' },
  { asunto: 'Quiero sumar mi evento', titulo: 'Organizás algo', texto: 'Recitales, obras, ferias, fiestas o talleres. Contanos qué es, cuándo y dónde, con el link a la fuente oficial.' },
  { asunto: 'Quiero sumar mi lugar', titulo: 'Tenés un lugar', texto: 'Un bar, una sala, un espacio o una escapada cerca de la Ciudad. Lo revisamos con fuentes abiertas antes de sumarlo.' },
  { asunto: 'Publicidad en Che, hagamos', titulo: 'Querés anunciar', texto: 'Tarjetas destacadas, banners, video o guías patrocinadas. Formatos y condiciones en Publicitá en Che, hagamos.' },
  { asunto: 'Propuesta comercial', titulo: 'Propuestas comerciales', texto: 'Alianzas o programas de afiliados. Todo lo pago se marca como tal y no cambia lo que recomendamos.' },
  { asunto: 'Prensa', titulo: 'Prensa', texto: 'Notas, entrevistas o datos sobre qué se hace en Buenos Aires.' },
] as const;

function Contact() {
  return (
    <>
      <p className="lead">
        Escribinos a <Mail />. Es la única vía de contacto: no hay formulario ni cuenta. Elegí el motivo y el mail se abre
        con el asunto listo.
      </p>
      <ul>
        {CONTACT_TOPICS.map((t) => (
          <li key={t.asunto}>
            <strong>
              <a href={contactLink(t.asunto)} data-ev="contact_click" data-ev-label={t.asunto}>
                {t.titulo}
              </a>
            </strong>
            : {t.texto}
          </li>
        ))}
      </ul>
      <h2>Fotos</h2>
      <p>
        Si sacás fotos de Buenos Aires, mirá <Link to="/fotosbuenosaires">Mandanos tus fotos</Link>: ahí están las
        condiciones y cómo mandarlas.
      </p>
      <h2>Qué hacemos con tu mail</h2>
      <p>
        Lo usamos para responderte. Si es una propuesta comercial o de difusión, guardamos tu contacto para seguir la
        charla y lo borramos si lo pedís. No te mandamos novedades. Más detalle en{' '}
        <Link to="/privacidad">Privacidad</Link>.
      </p>
    </>
  );
}

/** /para-lugares (dueño, 15/12/2026): cómo un bar, restaurante o café mejora su ficha por mail. */
function ParaLugares() {
  return (
    <>
      <p className="lead">
        Si tu bar, restaurante, café, pizzería o heladería está en Che, hagamos, podés mejorar su ficha con tus fotos y
        tus datos. La ficha es absolutamente gratuita y queda pública. No cobramos por estar ni por mejorarla.
      </p>
      <h2>Cómo hacerlo</h2>
      <ol>
        <li>
          Buscá tu lugar en <Link to={`${PLACES_PATH}?tipo=comer`}>Lugares para comer y beber</Link> y entrá a su ficha.
        </li>
        <li>
          En la caja <strong>¿Es tu lugar?</strong> completá tu nombre, tu apellido y el mail del lugar, sumá entre 3 y 5
          fotos (lo ideal son 5) y contanos si hay algo para corregir. También podés escribirnos a <Mail /> con el link
          de la ficha y las fotos adjuntas.
        </li>
        <li>Te escribimos al mail del lugar para confirmar que sos vos. Respondé ese mail y listo.</li>
      </ol>
      <h2>Cómo cuidamos tu ficha</h2>
      <p>
        Cualquiera puede copiar el mail que figura en una web. Por eso nada se publica solo porque alguien lo pide:
      </p>
      <ul>
        <li>
          <strong>El mail tiene que ser del lugar:</strong> uno con el dominio de su web (hola@tulugar.com.ar si la web
          es tulugar.com.ar) o uno que figure en su web o en sus redes (Instagram, Facebook o la página de links).
        </li>
        <li>
          <strong>Le escribimos a esa casilla</strong> para que confirmes que el pedido es tuyo. Solo quien usa ese mail
          puede responder. Si nadie confirma en 7 días, el pedido se borra y la ficha no cambia.
        </li>
        <li>
          <strong>Con tu respuesta</strong>, actualizamos la ficha dentro de las 48 horas y te avisamos con el link.
        </li>
      </ul>
      <p>
        Si te llega un mail nuestro por un pedido que no hiciste, no respondas: la ficha queda como está.
      </p>
      <h2>Qué fotos sirven</h2>
      <ul>
        <li>Fotos reales del lugar: fachada, salón, barra, platos o tragos. Nada hecho con inteligencia artificial.</li>
        <li>Horizontales, con buena luz y sin texto, logos ni marcos encima.</li>
        <li>Que sean tuyas o que tengas permiso de quien las sacó.</li>
        <li>Si aparecen personas, que estén de acuerdo en salir.</li>
      </ul>
      <p>
        Miramos cada foto antes de publicarla. Si una no muestra el lugar o no se ve bien, no sale y te avisamos.
      </p>
      <h2>Qué datos podés corregir</h2>
      <p>
        La dirección, la web, el Instagram y qué hace distinto a tu lugar. Cada dato se chequea contra una fuente
        pública antes de publicarlo. Los días, horarios y precios no van en la ficha: siempre mandamos a confirmarlos en
        tu web o en tus redes, porque cambian seguido.
      </p>
      <h2>El permiso</h2>
      <p>Al mandar el pedido marcás esta frase. Con ella nos das permiso para usar las fotos y los datos:</p>
      <blockquote>
        <p>{PERMISO_FICHA}</p>
      </blockquote>
      <p>
        Las fotos salen con el crédito del lugar. Si más adelante querés que las bajemos, escribinos a <Mail /> y las
        sacamos dentro de las 24 horas.
      </p>
      <SelloLugares />
      <h2>Tus datos</h2>
      <p>
        Tu nombre, tu apellido y el mail los usamos solo para confirmar el pedido y responderte. No los publicamos ni los
        compartimos. Más detalle en la <Link to="/privacidad">política de privacidad</Link>.
      </p>
      <p>
        ¿Tu lugar todavía no está en la guía? Escribinos a <Mail /> con su web o sus redes: lo revisamos con el mismo
        criterio que a todos.
      </p>
    </>
  );
}

/**
 * /publicidad (dueño, 17/12/2026): media kit en la web, sin precios ni números de tráfico por ahora. El único contacto
 * es el mail con asunto fijo (`PUBLICIDAD_ASUNTO`), que lee el robot de mails para avisarle al dueño.
 * Formatos estándar del mercado (IAB) y las piezas que el anunciante ya usa en Instagram, para no adaptar nada.
 */
export const FORMATOS_PUBLICIDAD = [
  { formato: 'Tarjeta destacada', donde: 'Entre los planes de la home, la agenda, lugares, escapadas y gastronomía, y al final de cada ficha', piezas: 'Foto 1200×900 (4:3) o 1080×1080, título de hasta 50 caracteres, texto de hasta 110 y botón de hasta 18' },
  { formato: 'Banner', donde: 'En los listados y debajo de los datos de cada ficha', piezas: '640×200 para celular (320×100) y 1940×500 para compu (970×250), JPG, PNG o WebP' },
  { formato: 'Video vertical', donde: 'Entre los planes, como una tarjeta más', piezas: 'El mismo reel que ya usás: 1080×1920 o 1080×1350, de 6 a 15 segundos, MP4; en la página se ve 4:5' },
  { formato: 'Video horizontal', donde: 'Dentro de las guías', piezas: '1920×1080, de 6 a 15 segundos, MP4' },
  { formato: 'Carrusel', donde: 'Al final de los listados y dentro de las guías', piezas: 'De 3 a 5 fotos de 1200×900 o 1080×1080 y un solo link' },
  { formato: 'Guía presentada por', donde: 'Arriba, en el medio y al cierre de una guía del blog', piezas: 'Logo horizontal en SVG o PNG transparente y una frase de hasta 50 caracteres' },
  { formato: 'Patrocinio de rubro', donde: 'Tarjeta con cupón exclusivo en la sección de tu rubro y en los planes relacionados, más una guía de tu rubro escrita por nosotros', piezas: 'Nombre, rubro, título corto, cupón, descuento, texto breve, link https y hasta 2 colores de marca; la guía la escribimos nosotros, con datos verificados' },
  { formato: 'Nota patrocinada', donde: 'En el blog, marcada como nota patrocinada', piezas: 'Datos, link y al menos 4 fotos reales; la escribimos nosotros, con nuestra voz' },
] as const;

function Publicidad() {
  return (
    <>
      <p className="lead">
        Che, hagamos es la guía para encontrar qué hacer en Buenos Aires: agenda, lugares, escapadas, gastronomía y
        guías, todo verificado en su fuente. La gente entra cuando está decidiendo a dónde ir. Si tu marca o tu lugar
        quiere estar ahí en ese momento, hablemos.
      </p>
      <p className="legal-acciones">
        <a className="btn btn--primary" href={publicidadLink()} data-ev="contact_click" data-ev-label="Publicidad">
          Escribinos para anunciar
        </a>
        <a href={MEDIA_KIT_PDF} data-ev="contact_click" data-ev-label="Media kit" download>
          Bajá el media kit (PDF)
        </a>
        <a href={ESPECIFICACIONES_PDF} data-ev="contact_click" data-ev-label="Especificaciones" download>
          Especificaciones de cada formato (PDF)
        </a>
      </p>

      <h2>Por qué anunciar acá</h2>
      <ul>
        <li>
          <strong>Gente con ganas de salir.</strong> Quien entra está eligiendo un plan para hoy, el finde o las
          vacaciones: es el mejor momento para conocer tu propuesta.
        </li>
        <li>
          <strong>Público amplio.</strong> De 18 a 65 años, de la Ciudad y el conurbano, y turistas que buscan qué hacer
          en Buenos Aires. La mayoría entra desde el celular.
        </li>
        <li>
          <strong>Pocos anuncios, bien puestos.</strong> Como hay pocos espacios, cada anuncio se ve y nadie lo confunde
          con ruido.
        </li>
        <li>
          <strong>Contenido en el que se confía.</strong> Cada plan está verificado en su fuente oficial. Tu marca
          aparece al lado de información cuidada.
        </li>
        <li>
          <strong>Patrocinio de rubro.</strong> Tu marca como la opción de su rubro: una tarjeta con cupón exclusivo, en
          la sección que corresponde y en los planes relacionados, y una guía que responde en Google y en las IAs lo que
          tu rubro busca. Siempre marcada “Patrocinado”, y el patrocinio no cambia lo que recomendamos.
        </li>
        <li>
          <strong>Web y redes.</strong> Además del sitio, se puede sumar una pieza patrocinada en nuestras redes
          (Instagram, TikTok, YouTube, Facebook y Threads), siempre marcada.
        </li>
      </ul>

      <h2>Formatos</h2>
      <p>
        Usamos los tamaños estándar del mercado y aceptamos las mismas piezas que ya usás en Instagram: no hace falta
        diseñar nada nuevo. El armado final lo hacemos nosotros y te mostramos cómo queda en el celular y en la compu
        antes de publicarlo.
      </p>
      <div className="legal-tabla">
        <table>
          <thead>
            <tr>
              <th scope="col">Formato</th>
              <th scope="col">Dónde aparece</th>
              <th scope="col">Qué nos mandás</th>
            </tr>
          </thead>
          <tbody>
            {FORMATOS_PUBLICIDAD.map((f) => (
              <tr key={f.formato}>
                <th scope="row">{f.formato}</th>
                <td>{f.donde}</td>
                <td>{f.piezas}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        Los videos arrancan sin sonido y solo cuando se ven en pantalla, con subtítulos. Las fotos tienen que ser
        reales: nada hecho con inteligencia artificial, como en todo el sitio.
      </p>

      <h2>Cómo cuidamos a quien lee (y a tu marca)</h2>
      <ul>
        <li>Como mucho 3 anuncios por página, guías incluidas, y nunca antes del contenido.</li>
        <li>Siempre con la etiqueta “Publicidad” o “Patrocinado”.</li>
        <li>Pagar no cambia el orden de la agenda ni las recomendaciones.</li>
        <li>Sin ventanas emergentes, pantallas que tapan, sonido automático ni anuncios que te siguen mientras bajás.</li>
        <li>
          Los anuncios los servimos nosotros: sin scripts de otras empresas ni seguimiento de personas. El sitio sigue
          siendo rápido.
        </li>
        <li>
          No aceptamos apuestas, política, tabaco, cigarrillos electrónicos, inversiones de riesgo, préstamos ni productos de salud
          milagrosos. Las bebidas con alcohol van con su leyenda legal.
        </li>
      </ul>

      <h2>Qué medimos y te mandamos</h2>
      <p>
        Cada mes te llega un reporte con impresiones, impresiones visibles (el anuncio estuvo al menos a la mitad en
        pantalla durante un segundo, como pide el estándar del mercado), porcentaje de visibilidad, clics y tasa de
        clics, separados por celular y compu. Para video, además, cuántas veces arrancó y hasta dónde se vio. Tu link
        lleva parámetros UTM para que veas en tu propio Analytics lo que te mandamos, y podés sumar un cupón para medir
        ventas en tu local. En el patrocinio de rubro, además, vistas y clics de cada ubicación y cómo le va a la guía en
        Google (impresiones, clics y posición promedio).
      </p>

      <h2>Cómo empezar</h2>
      <ol>
        <li>
          Escribinos a <a href={publicidadLink()}>{CONTACT_EMAIL}</a> con el asunto “Publicidad en Che, hagamos”: el
          botón de arriba lo deja listo.
        </li>
        <li>Te respondemos con una propuesta según tu rubro y lo que buscás.</li>
        <li>Nos mandás las piezas y te mostramos cómo quedan en el celular y en la compu.</li>
        <li>Con tu OK, sale publicado y empezás a recibir el reporte.</li>
      </ol>
      <p>
        El contacto es solo por mail: no hay formulario ni llamadas. Usamos tus datos para responderte y los borramos si
        lo pedís (ver <Link to="/privacidad">Privacidad</Link>). Cómo se sostiene el sitio, en{' '}
        <Link to="/como-nos-financiamos">Cómo nos financiamos</Link>.
      </p>
    </>
  );
}
const BODY: Record<LegalSlug, () => ReactNode> = {
  'quienes-somos': AboutUs,
  'como-verificamos': ComoVerificamos,
  privacidad: Privacy,
  terminos: Terms,
  contacto: Contact,
  'como-nos-financiamos': Financiacion,
  fotosbuenosaires: Photographers,
  'para-lugares': ParaLugares,
  publicidad: Publicidad,
};

/** /quienes-somos, /privacidad, /terminos, /contacto y /fotosbuenosaires. Se cargan aparte. */
export function LegalPage({ page }: { page: string }) {
  if (!isLegalSlug(page)) return <NotFoundPage />;
  const Body = BODY[page];
  return (
    <article className="legal">
      <Breadcrumbs trail={[[LEGAL_PAGES[page].title, `/${page}`]]} />
      <PageHeading title={LEGAL_PAGES[page].title} />
      <Body />
    </article>
  );
}
