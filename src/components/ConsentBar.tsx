import { useEffect, useState } from 'react';
import { analyticsEnabled, esEquipo, esVisitaReal, installClickTracking, loadAnalytics, readConsent, trackPageview } from '../analytics/analytics';
import { loadMetaPixel } from '../analytics/meta';
import { useRouter } from '../router';

export const storage = () => {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
};

/** Señales de una persona: tocar o hacer clic, teclado, mover el mouse, desplazarse (con dedo o rueda). */
const INTERACCIONES = ['pointerdown', 'keydown', 'mousemove', 'scroll'] as const;
/**
 * Quien lee sin tocar nada también cuenta: a los 8 segundos con la página a la vista se mide igual (08/12/2026, dueño:
 * "no perder ningún usuario real"). Los lectores de links de Meta y Lighthouse se van en 3 a 5 segundos. El reloj se
 * frena si la pestaña pasa a segundo plano y vuelve a empezar cuando la persona vuelve.
 */
export const SEGUNDOS_A_LA_VISTA = 8;

/** Carga GA (y el píxel de Meta, salvo en dispositivos del equipo) y los clics medidos. */
export function cargarMedicion(equipo: boolean): void {
  loadAnalytics(undefined, undefined, { equipo });
  if (!equipo) loadMetaPixel();
  installClickTracking();
}

/**
 * Medición de visitas (decisión del dueño, 01/12/2026): Google Analytics se carga sola, sin aviso que interrumpa,
 * salvo que la persona la haya desactivado en Cómo funciona. En la Unión Europea, Reino Unido y Suiza se cuenta sin
 * cookies (modo de consentimiento de Google, ver analytics.ts). No muestra nada en pantalla.
 * Desde el 08/12/2026 (dueño) se mide a las personas, no a los robots: GA y el píxel se cargan con la primera señal de
 * una persona (toque, clic, mouse, rueda, desplazamiento o tecla) o a los 8 segundos con la página a la vista. Los
 * lectores de links de Meta y Lighthouse abren la página y se van en 3 a 5 segundos sin tocar nada.
 */
export function ConsentBar() {
  const { path } = useRouter();
  // Los navegadores del equipo (la marca de equipo) no cargan nada (11/12/2026): la marca se guarda igual con la visita.
  const [equipo] = useState(() => analyticsEnabled() && esEquipo(undefined, storage()));
  const [on] = useState(() => !equipo && analyticsEnabled() && esVisitaReal() && readConsent(storage()) !== 'denied');
  const [activa, setActiva] = useState(false);

  useEffect(() => {
    if (!on) return;
    const opts = { capture: true, passive: true } as const;
    let reloj: ReturnType<typeof setTimeout> | undefined;
    const apagar = () => {
      clearTimeout(reloj);
      document.removeEventListener('visibilitychange', alCambiarVista);
      for (const ev of INTERACCIONES) window.removeEventListener(ev, alInteractuar, opts);
    };
    const alInteractuar = () => {
      apagar();
      cargarMedicion(equipo);
      setActiva(true);
    };
    const alCambiarVista = () => {
      clearTimeout(reloj);
      if (document.visibilityState !== 'hidden') reloj = setTimeout(alInteractuar, SEGUNDOS_A_LA_VISTA * 1000);
    };
    for (const ev of INTERACCIONES) window.addEventListener(ev, alInteractuar, opts);
    document.addEventListener('visibilitychange', alCambiarVista);
    alCambiarVista();
    return apagar;
  }, [on, equipo]);

  useEffect(() => {
    if (!activa) return;
    return conTituloDe(window.location.pathname, () => trackPageview(path, document.title));
  }, [path, activa]);

  return null;
}

/**
 * Corre `enviar` cuando la página de `ruta` ya puso su título (PageHeading deja `data-titulo` en <html>). Las páginas
 * que se bajan aparte lo ponen un momento después del cambio de ruta, y la página vista salía con el título de la
 * anterior (10/12/2026, auditoría PRO-02). Si no llega en `esperaMax`, si la persona se va antes a otra página o si
 * cierra o esconde la pestaña, sale igual con el título que haya: nunca se pierde una página vista. Devuelve la
 * limpieza para el efecto.
 */
export function conTituloDe(ruta: string, enviar: () => void, esperaMax = 3000): () => void {
  const html = document.documentElement;
  let pendiente = true;
  const ir = () => {
    if (!pendiente) return;
    pendiente = false;
    obs.disconnect();
    clearTimeout(reloj);
    document.removeEventListener('visibilitychange', alOcultar);
    enviar();
  };
  const alOcultar = () => {
    if (document.visibilityState === 'hidden') ir();
  };
  const obs = new MutationObserver(() => {
    if (html.dataset.titulo === ruta) ir();
  });
  const reloj = setTimeout(ir, esperaMax);
  if (html.dataset.titulo === ruta) {
    ir();
  } else {
    obs.observe(html, { attributes: true, attributeFilter: ['data-titulo'] });
    document.addEventListener('visibilitychange', alOcultar);
  }
  return ir;
}
