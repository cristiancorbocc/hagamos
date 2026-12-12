import { useEffect, type ReactNode } from 'react';
import { Albus, type PoseAlbus } from './Albus';

/**
 * <title> y h1 del HTML pre-renderizado, leídos antes de hidratar. El <title> lo arma meta.ts para Google ("Navidad
 * 2026", sin marca si no entra) y el cliente no lo pisa (09/12/2026): Google renderiza JS y se quedaba con "h1 · marca".
 */
const prerender =
  typeof document === 'undefined'
    ? undefined
    : { path: location.pathname, title: document.title, h1: document.querySelector('[data-page-heading]')?.textContent };

/** h1 enfocable (tabIndex -1) para mover el foco al cambiar de ruta, y título del documento. */
/** `albus`: la pose de Albus que acompaña la portada de la sección (dueño, 11/12/2026), chico y a la derecha. */
export function PageHeading({ title, children, className, albus }: { title: string; children?: ReactNode; className?: string; albus?: PoseAlbus }) {
  useEffect(() => {
    // Misma página y mismo h1 que el pre-renderizado: su <title>. Si no (otra página, o el h1 cambió porque el build es
    // de ayer o por un filtro), el h1 con la marca.
    const p = prerender;
    document.title = p && p.path === location.pathname && p.h1 === title ? p.title : `${title} · Che, hagamos`;
  }, [title]);
  // El título ya es el de esta ruta: ConsentBar espera esta marca para mandar la página vista con su título, también
  // en las páginas que se bajan aparte y llegan un momento después (10/12/2026). Sin dependencias a propósito: también
  // cuando otra ruta reusa la misma página con el mismo h1.
  useEffect(() => {
    document.documentElement.dataset.titulo = location.pathname;
  });
  return (
    <>
      {albus && <Albus pose={albus} size={64} className="albus-cab" />}
      <h1 tabIndex={-1} className={className} data-page-heading="">
        {children ?? title}
      </h1>
    </>
  );
}
