// El sitio se monta de cero sobre el HTML pre-renderizado (createRoot, no hidratación). Si la página de la ruta se baja
// aparte (React.lazy), el primer render mostraba "Cargando…" un instante: el contenido desaparecía, el pie subía y
// volvía a bajar (CLS 0,6 en /lugares, medido con Lighthouse el 06/12/2026) y el celular hacía dos renders.
// Solución: antes de montar, se baja el trozo de la ruta actual (en paralelo con la agenda) y se registra en
// `ssrComponents`, que App ya usa antes que el lazy. Así el primer render es la página completa.

import { matchRoute } from './router';
import { ssrComponents } from './ssrComponents';

export async function preloadRoute(path: string): Promise<void> {
  const route = matchRoute(path);
  switch (route.name) {
    case 'home': {
      const [g, d] = await Promise.all([import('./pages/HomeGuides'), import('./components/ElegiPorMi')]);
      ssrComponents.Guides = g.HomeGuides;
      ssrComponents.ElegiPorMi = d.ElegiPorMi;
      return;
    }
    case 'places':
      ssrComponents.Places = (await import('./pages/PlacesPage')).PlacesRoute;
      return;
    case 'blog':
      ssrComponents.Blog = (await import('./pages/BlogPage')).BlogRoute;
      return;
    case 'escapadas':
      ssrComponents.Escapadas = (await import('./pages/EscapadasPage')).EscapadasPage;
      return;
    case 'coleccion': {
      const c = await import('./pages/ColeccionesPage');
      ssrComponents.EnCasa = c.EnCasaPage;
      ssrComponents.Equipos = c.EquiposPage;
      return;
    }
    case 'planes':
      ssrComponents.Planes = (await import('./pages/PlanesPage')).PlanesPage;
      return;
    case 'recorridos':
      ssrComponents.Recorridos = (await import('./pages/RecorridosPage')).RecorridosPage;
      return;
    case 'event':
      ssrComponents.EventNearby = (await import('./pages/EventNearby')).EventNearby;
      return;
    case 'salida':
      ssrComponents.Salida = (await import('./pages/SalidaPage')).SalidaPage;
      return;
    case 'visit':
      ssrComponents.Visit = (await import('./pages/VisitPage')).VisitPage;
      return;
    case 'en':
      ssrComponents.English = (await import('./pages/EnglishPage')).EnglishRoute;
      return;
    case 'creditos':
      ssrComponents.Credits = (await import('./pages/PlacesPage')).PhotoCreditsPage;
      return;
    case 'votar':
      ssrComponents.Votar = (await import('./pages/VotarPage')).VotarPage;
      return;
    case 'salida-armada':
      ssrComponents.SalidaArmada = (await import('./pages/SalidaArmadaPage')).SalidaArmadaPage;
      return;
    case 'hoy':
      ssrComponents.Hoy = (await import('./pages/HoyPage')).HoyPage;
      return;
    case 'landing':
      // La agenda de hoy lleva además los links a "Qué hacer hoy" por barrio.
      if (route.path === '/agenda/hoy' || route.path === '/hoy') ssrComponents.HoyLinks = (await import('./components/HoyBarriosLinks')).HoyBarriosLinks;
      ssrComponents.Nearby = (await import('./pages/AgendaNearby')).AgendaNearby;
      return;
    case 'agenda':
    case 'category':
      ssrComponents.Nearby = (await import('./pages/AgendaNearby')).AgendaNearby;
      return;
    case 'map':
      ssrComponents.Map = (await import('./pages/MapPage')).MapPage;
      return;
    case 'quiz':
      ssrComponents.Quiz = (await import('./pages/QuizPage')).QuizPage;
      return;
    case 'juegos':
      if (route.juego) ssrComponents.FamosoPorBarrio = (await import('./pages/FamosoPorBarrioPage')).FamosoPorBarrioPage;
      else ssrComponents.Juegos = (await import('./pages/JuegosPage')).JuegosPage;
      return;
    case 'saved':
      ssrComponents.Saved = (await import('./pages/SavedPage')).SavedPage;
      return;
    case 'how':
      ssrComponents.How = (await import('./pages/HowItWorksPage')).HowItWorksPage;
      return;
    case 'search':
      ssrComponents.Search = (await import('./pages/SearchPage')).SearchPage;
      return;
    case 'legal':
      ssrComponents.Legal = (await import('./pages/LegalPages')).LegalPage;
      return;
    default:
      return;
  }
}
