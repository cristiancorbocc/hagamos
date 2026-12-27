import { Suspense, lazy, useEffect, useRef } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { AgendaPage } from './pages/AgendaPage';
import { categoryFromSlug } from './events/categories';
import { landingFromPath } from './events/landings';
import { ageFromSlug } from './family/family';
import { HomePage } from './pages/HomePage';
import { RouterProvider, matchRoute, takeRestoreY, useRouter } from './router';
import { PhotoScope } from './components/PhotoScope';
import { ssrComponents } from './ssrComponents';
import { AppStateProvider, useAppState, type AppStateProviderProps } from './state/AppState';

// Herramienta interna (placas para redes): no viaja en el paquete que baja todo el mundo.
const SocialPage = lazy(() => import('./pages/SocialPage').then((m) => ({ default: m.SocialPage })));
// Blog: se baja solo al abrirlo.
// Lugares (con los créditos de las fotos): se baja solo al abrirlo.
const LazyPlaces = lazy(() => import('./pages/PlacesPage').then((m) => ({ default: m.PlacesRoute })));
// Páginas que casi nunca son la primera que se abre: se bajan aparte.
const LazySalida = lazy(() => import('./pages/SalidaPage').then((m) => ({ default: m.SalidaPage })));
const LazyVisit = lazy(() => import('./pages/VisitPage').then((m) => ({ default: m.VisitPage })));
// Guardadas y "Mi finde": no es página de entrada; se baja al abrirla.
const LazySaved = lazy(() => import('./pages/SavedPage').then((m) => ({ default: m.SavedPage })));
const LazyHow = lazy(() => import('./pages/HowItWorksPage').then((m) => ({ default: m.HowItWorksPage })));
const LazySearch = lazy(() => import('./pages/SearchPage').then((m) => ({ default: m.SearchPage })));
const LazyPublicaEvento = lazy(() => import('./pages/PublicaEventoPage').then((m) => ({ default: m.PublicaEventoPage })));
const LazyLegal = lazy(() => import('./pages/LegalPages').then((m) => ({ default: m.LegalPage })));
// Qué hacer en un mes (/agenda/<mes>-<año>): aparte desde el 08/12/2026, para dejar lugar en el presupuesto de 150 kB.
const LazyMonth = lazy(() => import('./pages/MonthPage').then((m) => ({ default: m.MonthPage })));
const LazyEnglish = lazy(() => import('./pages/EnglishPage').then((m) => ({ default: m.EnglishRoute })));
const LazyEnWhatsOn = lazy(() => import('./pages/EnWhatsOnPage').then((m) => ({ default: m.EnWhatsOnPage })));
const LazyEnDayTrips = lazy(() => import('./pages/EnDayTripsPage').then((m) => ({ default: m.EnDayTripsPage })));
// Mapa (con la lista de lugares y sus coordenadas): se baja solo al abrirlo.
const LazyMap = lazy(() => import('./pages/MapPage').then((m) => ({ default: m.MapPage })));
const LazyNotFound = lazy(() => import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));
/** Se baja aparte (27/12/2026): casi nadie la ve y ocupaba lugar en la primera visita de todos. */
function NotFoundPage() {
  const P = ssrComponents.NotFound ?? LazyNotFound;
  return (
    <Suspense fallback={<p role="status">Cargando…</p>}>
      <P />
    </Suspense>
  );
}
const LazyPlanificar = lazy(() => import('./pages/PlanificarPage').then((m) => ({ default: m.PlanificarPage })));
const LazyRecorridos = lazy(() => import('./pages/RecorridosPage').then((m) => ({ default: m.RecorridosPage })));
const LazyEscapadas = lazy(() => import('./pages/EscapadasPage').then((m) => ({ default: m.EscapadasPage })));
const LazyEnCasa = lazy(() => import('./pages/ColeccionesPage').then((m) => ({ default: m.EnCasaRuta })));
const LazyEquipos = lazy(() => import('./pages/ColeccionesPage').then((m) => ({ default: m.EquiposPage })));
const LazyPlanes = lazy(() => import('./pages/PlanesPage').then((m) => ({ default: m.PlanesPage })));
const LazyQuiz = lazy(() => import('./pages/QuizPage').then((m) => ({ default: m.QuizPage })));
// Juegos (08/12/2026, escondidos hasta el lanzamiento): se bajan solo al abrirlos.
const LazyJuegos = lazy(() => import('./pages/JuegosPage').then((m) => ({ default: m.JuegosPage })));
const LazyFamoso = lazy(() => import('./pages/FamosoPorBarrioPage').then((m) => ({ default: m.FamosoPorBarrioPage })));
const LazyPasaporche = lazy(() => import('./pages/PasaporchePage').then((m) => ({ default: m.PasaporchePage })));
const LazyDesafio = lazy(() => import('./pages/DesafioPage').then((m) => ({ default: m.DesafioPage })));
const LazyCredits = lazy(() => import('./pages/PlacesPage').then((m) => ({ default: m.PhotoCreditsPage })));
const LazyVotar = lazy(() => import('./pages/VotarPage').then((m) => ({ default: m.VotarPage })));
const LazySalidaArmada = lazy(() => import('./pages/SalidaArmadaPage').then((m) => ({ default: m.SalidaArmadaPage })));
const LazyHoy = lazy(() => import('./pages/HoyPage').then((m) => ({ default: m.HoyPage })));
const LazyFamily = lazy(() => import('./pages/FamilyPage').then((m) => ({ default: m.FamilyPage })));
const LazyBlog = lazy(() => import('./pages/BlogPage').then((m) => ({ default: m.BlogRoute })));
// Ideas y su detalle (10/12/2026, auditoría ING-05): casi nunca son la primera página. Aparte, para dejar lugar en
// los 150 kB de la primera visita (la portada hacia planes reales y el menú medido, PRO-01 y PRO-02).
const LazyIdeas = lazy(() => import('./pages/IdeasPage').then((m) => ({ default: m.IdeasPage })));
const LazyIdea = lazy(() => import('./pages/IdeaDetailPage').then((m) => ({ default: m.IdeaDetailPage })));
// Ficha de un evento (22/12/2026): aparte, para volver a los 150 kB de la primera visita. Quien entra directo a una
// ficha la recibe antes de montar (preloadRoute), así que no ve "Cargando…".
const LazyEvent = lazy(() => import('./pages/EventDetailPage').then((m) => ({ default: m.EventDetailPage })));

function Routes() {
  const { path } = useRouter();
  const { dismissToast } = useAppState();
  const route = matchRoute(path);
  const first = useRef(true);

  // Al cambiar de ruta: arriba de todo y foco en el h1 (anuncia la página nueva).
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    // Un aviso de otra pantalla (“Guardada”, “Deshacer”) ya no aplica: se cierra al navegar.
    dismissToast();
    // Volviendo atrás: al mismo lugar de la lista (los filtros vienen en la dirección).
    const y = takeRestoreY();
    if (y !== null) {
      window.requestAnimationFrame?.(() => window.scrollTo?.(0, y));
      return;
    }
    window.scrollTo?.(0, 0);
    document.querySelector<HTMLElement>('[data-page-heading]')?.focus();
  }, [path, dismissToast]);

  // Cada ruta es una pantalla con su propio reparto de fotos de referencia (sin repetir dentro de la vista).
  return (
    <PhotoScope key={path}>
      <RoutePage route={route} />
    </PhotoScope>
  );
}

function RoutePage({ route }: { route: ReturnType<typeof matchRoute> }) {
  switch (route.name) {
    case 'home':
      return <HomePage />;
    case 'ideas': {
      const P = ssrComponents.Ideas ?? LazyIdeas;
      return (
        <Suspense fallback={<p role="status">Cargando…</p>}>
          <P />
        </Suspense>
      );
    }
    case 'idea': {
      const P = ssrComponents.Idea ?? LazyIdea;
      return (
        <Suspense fallback={<p role="status">Cargando…</p>}>
          <P key={route.id} id={route.id} />
        </Suspense>
      );
    }
    case 'saved': {
      const P = ssrComponents.Saved ?? LazySaved;
      return (
        <Suspense fallback={<p role="status">Cargando…</p>}>
          <P />
        </Suspense>
      );
    }
    case 'how': {
      const P = ssrComponents.How ?? LazyHow;
      return (
        <Suspense fallback={<p role="status">Cargando…</p>}>
          <P />
        </Suspense>
      );
    }
    case 'agenda':
      return <AgendaPage />;
    case 'event': {
      const P = ssrComponents.Event ?? LazyEvent;
      return (
        <Suspense fallback={<p role="status">Cargando…</p>}>
          <P key={route.id} id={route.id} />
        </Suspense>
      );
    }
    case 'family': {
      // Diferida (09/12/2026): el JS de la primera visita estaba justo en el límite de 150 kB.
      const P = ssrComponents.Family ?? LazyFamily;
      const age = route.slug ? ageFromSlug(route.slug) : undefined;
      if (route.slug && !age) return <NotFoundPage />;
      return (
        <Suspense fallback={<p role="status">Cargando…</p>}>
          <P key={age ?? ''} age={age ?? undefined} />
        </Suspense>
      );
    }
    case 'landing': {
      const landing = landingFromPath(route.path);
      return landing ? <AgendaPage key={landing.path} landing={landing} /> : <NotFoundPage />;
    }
    case 'map': {
      const P = ssrComponents.Map ?? LazyMap;
      return (
        <Suspense fallback={<p role="status">Cargando…</p>}>
          <P />
        </Suspense>
      );
    }
    case 'planificar': {
      const P = ssrComponents.Planificar ?? LazyPlanificar;
      return (
        <Suspense fallback={<p role="status">Cargando…</p>}>
          <P key={route.page} page={route.page} />
        </Suspense>
      );
    }
    case 'recorridos': {
      const P = ssrComponents.Recorridos ?? LazyRecorridos;
      return (
        <Suspense fallback={<p role="status">Cargando…</p>}>
          <P key={route.slug ?? ''} slug={route.slug} />
        </Suspense>
      );
    }
    case 'escapadas': {
      const P = ssrComponents.Escapadas ?? LazyEscapadas;
      return (
        <Suspense fallback={<p role="status">Cargando…</p>}>
          <P key={`${route.avion ? 'avion:' : ''}${route.slug ?? ''}`} slug={route.slug} avion={route.avion} />
        </Suspense>
      );
    }
    case 'coleccion': {
      if (route.kind === 'equipos') {
        const E = ssrComponents.Equipos ?? LazyEquipos;
        return (
          <Suspense fallback={null}>
            <E />
          </Suspense>
        );
      }
      const C = ssrComponents.EnCasa ?? LazyEnCasa;
      return (
        <Suspense fallback={null}>
          <C key={route.slug ?? 'todos'} slug={route.slug} />
        </Suspense>
      );
    }
    case 'planes': {
      const P = ssrComponents.Planes ?? LazyPlanes;
      return (
        <Suspense fallback={<p role="status">Cargando…</p>}>
          <P key={route.slug ?? ''} slug={route.slug} />
        </Suspense>
      );
    }
    case 'quiz': {
      const P = ssrComponents.Quiz ?? LazyQuiz;
      return (
        <Suspense fallback={<p role="status">Cargando…</p>}>
          <P />
        </Suspense>
      );
    }
    case 'juegos': {
      const P =
        route.juego === 'desafio'
          ? (ssrComponents.Desafio ?? LazyDesafio)
          : route.juego === 'pasaporche'
            ? (ssrComponents.Pasaporche ?? LazyPasaporche)
          : route.juego
            ? (ssrComponents.FamosoPorBarrio ?? LazyFamoso)
            : (ssrComponents.Juegos ?? LazyJuegos);
      return (
        <Suspense fallback={<p role="status">Cargando…</p>}>
          <P />
        </Suspense>
      );
    }
    case 'month': {
      const P = ssrComponents.Month ?? LazyMonth;
      return (
        <Suspense fallback={<p role="status">Cargando…</p>}>
          <P key={route.ym} ym={route.ym} />
        </Suspense>
      );
    }
    case 'blog': {
      const Blog = ssrComponents.Blog ?? LazyBlog;
      return (
        <Suspense fallback={<p role="status">Cargando…</p>}>
          <Blog key={route.slug ?? route.tag ?? (route.en ? 'en' : 'index')} slug={route.slug} tag={route.tag} en={route.en} />
        </Suspense>
      );
    }
    case 'publica-evento': {
      const P = ssrComponents.PublicaEvento ?? LazyPublicaEvento;
      return (
        <Suspense fallback={<p role="status">Cargando…</p>}>
          <P />
        </Suspense>
      );
    }
    case 'legal': {
      const P = ssrComponents.Legal ?? LazyLegal;
      return (
        <Suspense fallback={<p role="status">Cargando…</p>}>
          <P key={route.page} page={route.page} />
        </Suspense>
      );
    }
    case 'en-whats-on': {
      const P = ssrComponents.EnWhatsOn ?? LazyEnWhatsOn;
      return (
        <Suspense fallback={<p role="status">Loading…</p>}>
          <P />
        </Suspense>
      );
    }
    case 'en-day-trips': {
      const P = ssrComponents.EnDayTrips ?? LazyEnDayTrips;
      return (
        <Suspense fallback={<p role="status">Loading…</p>}>
          <P />
        </Suspense>
      );
    }
    case 'en': {
      const P = ssrComponents.English ?? LazyEnglish;
      return (
        <Suspense fallback={<p role="status">Loading…</p>}>
          <P key={route.walk ?? route.place ?? `${route.list ?? false}-${route.walks ?? false}`} place={route.place} list={route.list} walks={route.walks} walk={route.walk} />
        </Suspense>
      );
    }
    case 'search': {
      const P = ssrComponents.Search ?? LazySearch;
      return (
        <Suspense fallback={<p role="status">Cargando…</p>}>
          <P />
        </Suspense>
      );
    }
    case 'places': {
      const Places = ssrComponents.Places ?? LazyPlaces;
      return (
        <Suspense fallback={<p role="status">Cargando…</p>}>
          <Places key={route.id ?? route.barrio ?? route.tipo ?? 'all'} id={route.id} barrio={route.barrio} tipo={route.tipo} />
        </Suspense>
      );
    }
    case 'salida': {
      const P = ssrComponents.Salida ?? LazySalida;
      return (
        <Suspense fallback={<p role="status">Cargando…</p>}>
          <P />
        </Suspense>
      );
    }
    case 'creditos': {
      const P = ssrComponents.Credits ?? LazyCredits;
      return (
        <Suspense fallback={<p role="status">Cargando…</p>}>
          <P />
        </Suspense>
      );
    }
    case 'votar': {
      const P = ssrComponents.Votar ?? LazyVotar;
      return (
        <Suspense fallback={<p role="status">Cargando…</p>}>
          <P />
        </Suspense>
      );
    }
    case 'salida-armada': {
      const P = ssrComponents.SalidaArmada ?? LazySalidaArmada;
      return (
        <Suspense fallback={<p role="status">Cargando…</p>}>
          <P />
        </Suspense>
      );
    }
    case 'hoy': {
      const P = ssrComponents.Hoy ?? LazyHoy;
      return (
        <Suspense fallback={<p role="status">Cargando…</p>}>
          <P key={route.slug} slug={route.slug} />
        </Suspense>
      );
    }
    case 'visit': {
      const P = ssrComponents.Visit ?? LazyVisit;
      return (
        <Suspense fallback={<p role="status">Cargando…</p>}>
          <P />
        </Suspense>
      );
    }
    case 'social':
      return (
        <Suspense fallback={<p role="status">Cargando…</p>}>
          <SocialPage />
        </Suspense>
      );
    case 'category': {
      const category = categoryFromSlug(route.slug);
      return category ? <AgendaPage key={route.slug} fixedCategory={category} /> : <NotFoundPage />;
    }
    case 'not-found':
      return <NotFoundPage />;
  }
}

export function App({ initialPath, ...props }: Omit<AppStateProviderProps, 'children'> & { initialPath?: string }) {
  return (
    <ErrorBoundary>
      <RouterProvider initialPath={initialPath}>
        <AppStateProvider {...props}>
          <Layout>
            <Routes />
          </Layout>
        </AppStateProvider>
      </RouterProvider>
    </ErrorBoundary>
  );
}
