// Visitas para "Planes cerca tuyo" (dueño, 11/12/2026): se ofrece desde la segunda visita. Solo se guarda cuántas
// visitas hubo y si dijo "ahora no"; la ubicación nunca. Módulo chico: la portada lo carga sin traer la agenda.

const VISITAS_KEY = 'hagamos.visitas';
const SESION_KEY = 'hagamos.visita-contada';
const NO_KEY = 'hagamos.cerca-no';
/** Si dijo "ahora no", se vuelve a ofrecer recién 14 días después. */
const NO_DIAS = 14;

interface Stores {
  local: Pick<Storage, 'getItem' | 'setItem'> | null;
  session: Pick<Storage, 'getItem' | 'setItem'> | null;
}

function stores(): Stores {
  const probe = (get: () => Storage) => {
    try {
      return get();
    } catch {
      return null;
    }
  };
  if (typeof window === 'undefined') return { local: null, session: null };
  return { local: probe(() => window.localStorage), session: probe(() => window.sessionStorage) };
}

/** Cuenta una visita por sesión del navegador (abrir el sitio otro día = otra visita) y devuelve el total. */
export function contarVisita(s: Stores = stores()): number {
  try {
    const n = Number(s.local?.getItem(VISITAS_KEY) ?? '0') || 0;
    if (s.session?.getItem(SESION_KEY)) return n;
    s.session?.setItem(SESION_KEY, '1');
    s.local?.setItem(VISITAS_KEY, String(n + 1));
    return n + 1;
  } catch {
    return 0;
  }
}

/** Se ofrece desde la segunda visita, salvo que haya dicho "ahora no" hace menos de 14 días. */
export function ofrecerCerca(visitas: number, ahora = Date.now(), s: Stores = stores()): boolean {
  if (visitas < 2) return false;
  try {
    const no = Number(s.local?.getItem(NO_KEY) ?? '0') || 0;
    return !no || ahora - no > NO_DIAS * 86_400_000;
  } catch {
    return false;
  }
}

export function decirAhoraNo(ahora = Date.now(), s: Stores = stores()): void {
  try {
    s.local?.setItem(NO_KEY, String(ahora));
  } catch {
    // Sin almacenamiento: se vuelve a ofrecer la próxima vez.
  }
}
