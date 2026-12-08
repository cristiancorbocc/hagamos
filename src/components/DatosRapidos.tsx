/**
 * Datos de un vistazo arriba de la ficha (dueño, 07/12/2026): una fila de íconos con lo que ya sabemos y está
 * verificado. Nada se deduce de más: si un dato no está, el ícono no aparece.
 */
const ICONOS = {
  tipo: 'M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8zM7.5 7.5h.01',
  gratis: 'M12 3v18M17 7H9.5a3 3 0 0 0 0 6h5a3 3 0 0 1 0 6H6',
  entrada: 'M3 8a2 2 0 0 0 0 4v0a2 2 0 0 0 0 4v2h18v-2a2 2 0 0 1 0-4 2 2 0 0 1 0-4V6H3zM14 6v12',
  chicos: 'M9 7a3 3 0 1 0 6 0 3 3 0 0 0-6 0zM5 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2',
  aire: 'M12 3v2M12 19v2M5 12H3M21 12h-2M6.3 6.3 4.9 4.9M19.1 19.1l-1.4-1.4M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  lugar: 'M12 21s7-6.5 7-11a7 7 0 1 0-14 0c0 4.5 7 11 7 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  hora: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  fecha: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
} as const;

export type Icono = keyof typeof ICONOS;
export interface Dato {
  icono: Icono;
  texto: string;
}

export function DatosRapidos({ datos }: { datos: readonly Dato[] }) {
  if (datos.length === 0) return null;
  return (
    <ul className="datos-rapidos" aria-label="Datos de un vistazo">
      {datos.map((d) => (
        <li key={`${d.icono}-${d.texto}`}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
            <path d={ICONOS[d.icono]} />
          </svg>
          {d.texto}
        </li>
      ))}
    </ul>
  );
}
