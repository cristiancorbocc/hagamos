import type { Category } from '../events/importer';

/** Un trazo por categoría (24×24, línea de 1.75): se reconoce de un vistazo sin depender de fotos ajenas. */
const PATHS: Record<Category | 'Todas' | 'Stand-up', string> = {
  Todas: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  Teatro: 'M4 5h16v6a8 8 0 0 1-16 0zM9 9h.01M15 9h.01M9 13c1 1.5 5 1.5 6 0',
  'Stand-up': 'M12 15a4 4 0 0 0 4-4V7a4 4 0 0 0-8 0v4a4 4 0 0 0 4 4zM5 11a7 7 0 0 0 14 0M12 18v3M8.5 21h7',
  Música: 'M9 18V5l10-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM19 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  Cine: 'M4 8h16v11H4zM4 8l2-4M9 8l2-4M14 8l2-4M10.5 11.5l4 2-4 2z',
  Danza: 'M12 5.5a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5zM6 10l6-2.5 6 3M12 7.5V14l-4 7M12 14l4 3 1 4',
  Fiesta: 'M4 21l4-12 8 8zM14 4l1 2M19.5 4.5l-2 2M20.5 10l-2.5-.5M9.5 13.5l3 3',
  Infantil: 'M12 14a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM11 16l1-2 1 2zM12 16c0 3-2.5 3-2 6',
  Exposición: 'M4 5h16v14H4zM4 16l4-4 4 4 3-3 5 5M15.5 9.5h.01',
  Feria: 'M3 10l2-5h14l2 5M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M5 12.5V20h14v-7.5M10 20v-4h4v4',
  Gastronomía: 'M7 3v8a2 2 0 0 0 4 0V3M9 3v18M17 3c-2.5 2-2.5 6 0 9v9',
  Deporte: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3.5 9c4.5 2 12.5 2 17 0M12 3c-3 5-3 13 0 18',
  Paseo: 'M12 21s7-6.5 7-11a7 7 0 1 0-14 0c0 4.5 7 11 7 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  Otros: 'M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8z',
};

/** Decorativo: la categoría ya está escrita al lado. */
export function CategoryIcon({ category, bare = false }: { category: string; /** Solo el trazo, sin el cuadrado de fondo. */ bare?: boolean }) {
  const d = PATHS[category as Category] ?? PATHS.Otros;
  return (
    <span className={bare ? 'category-glyph' : 'category-tile'} aria-hidden="true">
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" focusable="false">
        <path d={d} />
      </svg>
    </span>
  );
}
