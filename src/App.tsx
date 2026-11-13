import { useEffect, useRef } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { AgendaPage } from './pages/AgendaPage';
import { categoryFromSlug } from './events/categories';
import { EventDetailPage } from './pages/EventDetailPage';
import { ageFromSlug } from './family/family';
import { FamilyPage } from './pages/FamilyPage';
import { SocialPage } from './pages/SocialPage';
import { HomePage } from './pages/HomePage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { IdeaDetailPage } from './pages/IdeaDetailPage';
import { IdeasPage } from './pages/IdeasPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { SavedPage } from './pages/SavedPage';
import { RouterProvider, matchRoute, useRouter } from './router';
import { AppStateProvider, useAppState, type AppStateProviderProps } from './state/AppState';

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
    window.scrollTo?.(0, 0);
    document.querySelector<HTMLElement>('[data-page-heading]')?.focus();
  }, [path, dismissToast]);

  switch (route.name) {
    case 'home':
      return <HomePage />;
    case 'ideas':
      return <IdeasPage />;
    case 'idea':
      return <IdeaDetailPage key={route.id} id={route.id} />;
    case 'saved':
      return <SavedPage />;
    case 'how':
      return <HowItWorksPage />;
    case 'agenda':
      return <AgendaPage />;
    case 'event':
      return <EventDetailPage key={route.id} id={route.id} />;
    case 'family': {
      if (!route.slug) return <FamilyPage />;
      const age = ageFromSlug(route.slug);
      return age ? <FamilyPage key={age} age={age} /> : <NotFoundPage />;
    }
    case 'social':
      return <SocialPage />;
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
