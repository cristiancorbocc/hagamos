// Subsecciones de Ideas (dueño, 07/12/2026: "capaz tienen que ser subsección en un desplegable dentro de Ideas").
// Las usan el desplegable del menú en la compu (Layout) y las pestañas de arriba de cada página (IdeasTabs).

export interface SeccionIdeas {
  to: string;
  label: string;
}

export const IDEAS_SECCIONES: readonly SeccionIdeas[] = [
  { to: '/ideas', label: 'A tu medida' },
  // Armá tu salida es subsección de Ideas (dueño, 18/12/2026); su dirección no cambia (links compartidos y SEO).
  { to: '/arma-tu-salida', label: 'Armá tu salida' },
  { to: '/ideas/en-casa', label: 'Planes caseros' },
  { to: '/ideas/equipos', label: 'Planes empresariales' },
  { to: '/familia', label: 'Planes familiares' },
  { to: '/que-plan-va-con-vos', label: '¿Qué plan va con vos?' },
  // Juegos salió de Ideas el 08/12/2026: es sección propia del menú (una sola puerta, recomendación de UX).
];

/** La subsección de Ideas a la que pertenece una ruta (o null si no es de Ideas). La más específica gana. */
export function seccionIdeasDe(path: string): SeccionIdeas | null {
  const clean = path.replace(/\/+$/, '') || '/';
  let mejor: SeccionIdeas | null = null;
  for (const s of IDEAS_SECCIONES) {
    if (clean === s.to || clean.startsWith(`${s.to}/`)) {
      if (!mejor || s.to.length > mejor.to.length) mejor = s;
    }
  }
  if (!mejor && clean.startsWith('/idea/')) return IDEAS_SECCIONES[0] ?? null;
  return mejor;
}
