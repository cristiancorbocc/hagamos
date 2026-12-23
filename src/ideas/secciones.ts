// Subsecciones de Ideas (dueño, 07/12/2026: "capaz tienen que ser subsección en un desplegable dentro de Ideas").
// Las usan el desplegable del menú en la compu (Layout) y las pestañas de arriba de cada página (IdeasTabs).

export interface SeccionIdeas {
  to: string;
  label: string;
}

export const IDEAS_SECCIONES: readonly SeccionIdeas[] = [
  // La puerta única para que te armemos el plan (UX-12, 22/12/2026; dueño: «Dale, arrancá»). “Elegí por mí” y “¿Qué plan
  // va con vos?” son atajos adentro de esa página. Su dirección no cambia (links compartidos y SEO).
  { to: '/arma-tu-salida', label: 'Armá tu salida' },
  // Antes “A tu medida”: prometía lo mismo que Armá tu salida. Acá se eligen ideas sueltas.
  { to: '/ideas', label: 'Todas las ideas' },
  { to: '/ideas/en-casa', label: 'Planes caseros' },
  { to: '/ideas/equipos', label: 'Planes empresariales' },
  { to: '/familia', label: 'Planes familiares' },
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
  const de = (to: string) => IDEAS_SECCIONES.find((s) => s.to === to) ?? null;
  if (!mejor && clean.startsWith('/idea/')) return de('/ideas');
  // El test es un atajo de Armá tu salida: queda marcada esa pestaña.
  if (clean === '/que-plan-va-con-vos') return de('/arma-tu-salida');
  return mejor;
}
