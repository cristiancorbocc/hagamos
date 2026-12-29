// Entrada de pre-render (build): genera el HTML de cada página pública para buscadores
// y asistentes de IA que no ejecutan JavaScript. La usa scripts/prerender.mjs.

import { renderToString } from 'react-dom/server';
import { openDataFiles } from './seo/openData';
import { photoCoverage } from './photos/coverage';
import { POSTS } from './blog/posts';
import { markdownFiles } from './seo/markdown';
import { App } from './App';
import { BlogRoute } from './pages/BlogPage';
import { PhotoCreditsPage, PlacesRoute } from './pages/PlacesPage';
import { HomeGuides } from './pages/HomeGuides';
import { VisitPage } from './pages/VisitPage';
import { SalidaPage } from './pages/SalidaPage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { SavedPage } from './pages/SavedPage';
import { SearchPage } from './pages/SearchPage';
import { LegalPage } from './pages/LegalPages';
import { PublicaEventoPage } from './pages/PublicaEventoPage';
import { MapPage } from './pages/MapPage';
import { QuizPage } from './pages/QuizPage';
import { FamilyPage } from './pages/FamilyPage';
import { IdeasPage } from './pages/IdeasPage';
import { IdeaDetailPage } from './pages/IdeaDetailPage';
import { EventDetailPage } from './pages/EventDetailPage';
import { JuegosPage } from './pages/JuegosPage';
import { FamosoPorBarrioPage } from './pages/FamosoPorBarrioPage';
import { DesafioPage } from './pages/DesafioPage';
import { PasaporchePage } from './pages/PasaporchePage';
import { RecorridosPage } from './pages/RecorridosPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PlanificarPage } from './pages/PlanificarPage';
import { EscapadasPage } from './pages/EscapadasPage';
import { EnglishRoute } from './pages/EnglishPage';
import { EnWhatsOnPage } from './pages/EnWhatsOnPage';
import { EnDayTripsPage } from './pages/EnDayTripsPage';
import { EnglishFooter } from './components/EnglishFooter';
import { MonthPage } from './pages/MonthPage';
import { AgendaNearby } from './pages/AgendaNearby';
import { EventNearby } from './pages/EventNearby';
import { EventSala } from './pages/EventSala';
import { EventEnlaces } from './pages/EventEnlaces';
import { FichaTerminada } from './pages/FichaTerminada';
import { PlanesPage } from './pages/PlanesPage';
import { EnCasaRuta, EquiposPage } from './pages/ColeccionesPage';
import { VotarPage } from './pages/VotarPage';
import { SalidaArmadaPage } from './pages/SalidaArmadaPage';
import { HoyPage } from './pages/HoyPage';
import { HoyBarriosLinks } from './components/HoyBarriosLinks';
import { FechasQueVienen } from './components/FechasQueVienen';
import { ResumenLanding } from './components/ResumenLanding';
import { ssrComponents } from './ssrComponents';

ssrComponents.Blog = BlogRoute;
ssrComponents.Places = PlacesRoute;
ssrComponents.Guides = HomeGuides;
ssrComponents.Visit = VisitPage;
ssrComponents.Salida = SalidaPage;
ssrComponents.How = HowItWorksPage;
ssrComponents.Saved = SavedPage;
ssrComponents.Search = SearchPage;
ssrComponents.Legal = LegalPage;
ssrComponents.PublicaEvento = PublicaEventoPage;
ssrComponents.English = EnglishRoute;
ssrComponents.EnWhatsOn = EnWhatsOnPage;
ssrComponents.EnDayTrips = EnDayTripsPage;
ssrComponents.EnFooter = EnglishFooter;
ssrComponents.Month = MonthPage;
ssrComponents.Nearby = AgendaNearby;
ssrComponents.EventNearby = EventNearby;
ssrComponents.EventSala = EventSala;
ssrComponents.EventEnlaces = EventEnlaces;
ssrComponents.FichaTerminada = FichaTerminada;
ssrComponents.Planes = PlanesPage;
ssrComponents.EnCasa = EnCasaRuta;
ssrComponents.Equipos = EquiposPage;
ssrComponents.Votar = VotarPage;
ssrComponents.SalidaArmada = SalidaArmadaPage;
ssrComponents.Hoy = HoyPage;
ssrComponents.HoyLinks = HoyBarriosLinks;
ssrComponents.Fechas = FechasQueVienen;
ssrComponents.Resumen = ResumenLanding;
ssrComponents.Credits = PhotoCreditsPage;
ssrComponents.Map = MapPage;
ssrComponents.Quiz = QuizPage;
ssrComponents.Family = FamilyPage;
ssrComponents.Ideas = IdeasPage;
ssrComponents.Idea = IdeaDetailPage;
ssrComponents.Event = EventDetailPage;
ssrComponents.Juegos = JuegosPage;
ssrComponents.FamosoPorBarrio = FamosoPorBarrioPage;
ssrComponents.Desafio = DesafioPage;
ssrComponents.Pasaporche = PasaporchePage;
ssrComponents.Recorridos = RecorridosPage;
ssrComponents.Planificar = PlanificarPage;
ssrComponents.NotFound = NotFoundPage;
ssrComponents.Escapadas = EscapadasPage;
import { AVAILABLE_MISSIONS as BASE_MISSIONS } from './content/catalog';
import { CASA_MISSIONS } from './content/catalogCasa';
import { setCatalogBase, setCatalogExtra } from './content/catalogExtra';
import { AGENDA_EVENTS, vigente, whenRange } from './events/agenda';
import { AGENDA_CRUDA } from './events/agendaData';
import { ENDED_EVENTS } from './events/terminadas';
import { addDays, agendaConPagina, todayInBuenosAires } from './events/importer';
import { AGENDA_REDIRECCIONES_PATH } from '../functions/_middleware';
import aliasAgenda from '../content/curaduria/alias-agenda.json';
import { weekendFeed } from './events/calendar';
import { CALENDARIOS, planesDelDia } from './events/calendarios';
import { elegidosDelFinde } from './events/elegidos';
import { SITE_URL } from './config/site';
import { PLACES } from './places/places';
import { headersFile, llmsTxt, renderDocument, robotsTxt, securityTxt, seoPages, sitemapArchivos, sitemapXml } from './seo/meta';

/** Almacenamiento vacío que no guarda nada: el HTML pre-renderizado nunca tiene datos ni avisos de un visitante. */
const emptyStore = () => ({
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
});

export function renderPage(path: string): string {
  return renderToString(<App initialPath={path} localStore={emptyStore()} sessionStore={emptyStore()} />);
}

/** Solo actividades vigentes el día del build: Google no debe recibir eventos terminados. */
// Y con alguna función por delante: una obra de sábados que termina el martes ya no tiene fecha útil.
export const CURRENT_EVENTS = AGENDA_EVENTS.filter((e) => vigente(e, todayInBuenosAires()));

/**
 * Id sin página → la ficha que se ve del mismo plan (dueño, 09/12/2026): la copia oculta de un plan repetido y los ids
 * viejos de content/curaduria/alias-agenda.json. El build lo publica en AGENDA_REDIRECCIONES_PATH y
 * functions/_middleware.ts redirige con 301 el /agenda/<id> que no tiene página. Sale de `agendaConPagina`, la misma
 * cuenta que usan las redes (leerAgenda), y su test la compara con CURRENT_EVENTS.
 */
export const AGENDA_REDIRECCIONES = agendaConPagina(AGENDA_CRUDA.raw, AGENDA_CRUDA.curated, todayInBuenosAires(), aliasAgenda).redirecciones;
export { AGENDA_REDIRECCIONES_PATH };
export { findesPasados } from './events/fechas';
export { direccionDeHoy } from './events/idsLegibles';

/** Calendarios para suscribirse del próximo finde: gratis, elegidos, chicos y música (ruta → contenido .ics). */
export function weekendFeedFiles(): Record<string, string> {
  const today = todayInBuenosAires();
  const [from, to] = whenRange('weekend', today);
  const days: string[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) days.push(d);
  const gratis = CURRENT_EVENTS.filter((e) => e.free === true);
  const elegidos = elegidosDelFinde(CURRENT_EVENTS, today).map((x) => x.event);
  const temas = {
    gratis: () => gratis,
    finde: () => elegidos,
    chicos: (d: string) => planesDelDia(CURRENT_EVENTS, 'Infantil', d, today),
    musica: (d: string) => planesDelDia(CURRENT_EVENTS, 'Música', d, today),
  };
  return Object.fromEntries(
    (Object.keys(temas) as Array<keyof typeof temas>).map((t) => [CALENDARIOS[t].path, weekendFeed(CALENDARIOS[t].nombre, days.map((d) => [d, temas[t](d)] as const), SITE_URL)]),
  );
}

// Las ideas de casa viajan aparte en el navegador; acá se suman antes de renderizar (mismo catálogo que el cliente).
setCatalogBase(BASE_MISSIONS);
setCatalogExtra(CASA_MISSIONS);
const AVAILABLE_MISSIONS = [...BASE_MISSIONS, ...CASA_MISSIONS];

export { findeOg } from './events/findeOg';
export { hoyOgFiles } from './hoy/og';
export { LANDING_ALIASES } from './events/landings';
export { todayInBuenosAires };
export { LASTMOD_PATH, calcularLastmod, huellaDePagina } from './seo/lastmod';
export { AGENDA_EVENTS, ENDED_EVENTS, AVAILABLE_MISSIONS, PLACES, POSTS, photoCoverage, headersFile, llmsTxt, markdownFiles, openDataFiles, renderDocument, robotsTxt, securityTxt, seoPages, sitemapArchivos, sitemapXml };
// Para scripts/gastronomia-cobertura.mjs (no llega al navegador).
export { RUBROS, SELLOS, coberturaGastro } from './places/gastronomia';
