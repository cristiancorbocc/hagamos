import '@testing-library/jest-dom/vitest';
import '../events/agendaData';
import { AVAILABLE_MISSIONS } from '../content/catalog';
import { setCatalogBase } from '../content/catalogExtra';

setCatalogBase(AVAILABLE_MISSIONS);
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Solo en los tests con DOM (`// @vitest-environment jsdom`); en `node` no hay window.
if (typeof window !== 'undefined') {
  // jsdom no implementa scroll; la app lo usa solo como mejora visual.
  window.scrollTo = () => undefined;

  afterEach(() => {
    cleanup();
    window.localStorage.clear();
    window.sessionStorage.clear();
    window.history.replaceState({}, '', '/');
  });
}

// Páginas que en el navegador se cargan aparte: en los tests se renderizan al toque, como en el pre-render.
import { PlacesRoute } from '../pages/PlacesPage';
import { HomeGuides } from '../pages/HomeGuides';
import { VisitPage } from '../pages/VisitPage';
import { HowItWorksPage } from '../pages/HowItWorksPage';
import { SearchPage } from '../pages/SearchPage';
import { LegalPage } from '../pages/LegalPages';
import { EnglishRoute } from '../pages/EnglishPage';
import { AgendaNearby } from '../pages/AgendaNearby';
import { IdeasPage } from '../pages/IdeasPage';
import { IdeaDetailPage } from '../pages/IdeaDetailPage';
import { ssrComponents } from '../ssrComponents';
ssrComponents.Places = PlacesRoute;
ssrComponents.Guides = HomeGuides;
ssrComponents.Visit = VisitPage;
ssrComponents.How = HowItWorksPage;
ssrComponents.Search = SearchPage;
ssrComponents.Legal = LegalPage;
ssrComponents.English = EnglishRoute;
ssrComponents.Nearby = AgendaNearby;
ssrComponents.Ideas = IdeasPage;
ssrComponents.Idea = IdeaDetailPage;

// jsdom dice que la pantalla mide 0×0, y desde el 20/12/2026 esVisitaReal no mide pantallas sin tamaño (robots y
// navegadores escondidos). Los tests simulan un celular común, como una persona real.
if (typeof screen !== 'undefined' && screen.width === 0) {
  Object.defineProperty(screen, 'width', { configurable: true, value: 390 });
  Object.defineProperty(screen, 'height', { configurable: true, value: 844 });
}
