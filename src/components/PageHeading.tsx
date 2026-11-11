import { useEffect, type ReactNode } from 'react';

/** h1 enfocable (tabIndex -1) para mover el foco al cambiar de ruta, y título del documento. */
export function PageHeading({ title, children, className }: { title: string; children?: ReactNode; className?: string }) {
  useEffect(() => {
    document.title = `${title} · Che, hagamos`;
  }, [title]);
  return (
    <h1 tabIndex={-1} className={className} data-page-heading="">
      {children ?? title}
    </h1>
  );
}
