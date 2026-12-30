import 'leaflet/dist/leaflet.css';
import type { Map as Mapa } from 'leaflet';
import { useEffect, useRef } from 'react';
import { FORMAS, type Lugar, type Punto } from './lugares';
import { distancia, esDorado, type Sello } from './motor';

/** Más lejos que esto, sumar a la persona achicaría tanto el mapa que no se verían los lugares. */
const ENTRA_METROS = 3000;

/** Dónde queda cada lugar, en el mapa de verdad. Con uno solo, marca su contorno; con varios, se toca un punto para abrirlo. */
export function MapaLugares({ lugares, sellos, yo, alTocar, nombre }: { lugares: readonly Lugar[]; sellos: Record<string, Sello>; /** Dónde está la persona, si lo pidió. */ yo?: Punto | null; alTocar?: (id: string) => void; nombre: string }) {
  const caja = useRef<HTMLDivElement>(null);
  const tocar = useRef(alTocar);
  useEffect(() => {
    tocar.current = alTocar;
  });
  useEffect(() => {
    let vivo = true;
    let m: Mapa | null = null;
    void import('leaflet').then((L) => {
      if (!vivo || !caja.current) return;
      const uno = lugares.length === 1;
      // En el celular, el mapa de un solo lugar no se arrastra: el dedo tiene que poder seguir bajando por la página.
      m = L.map(caja.current, { scrollWheelZoom: false, dragging: !uno || !L.Browser.mobile, zoomControl: true, zoomAnimation: false, fadeAnimation: false });
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">colaboradores de OpenStreetMap</a>' }).addTo(m);
      m.attributionControl.setPrefix(false);
      const puntos = lugares.flatMap((l) => l.contorno.map((p) => [p[0], p[1]] as [number, number]));
      const porCerca = yo ? [...lugares].sort((a, b) => distancia(yo, a.contorno) - distancia(yo, b.contorno)).slice(0, 3) : [];
      const entra = yo && porCerca[0] && distancia(yo, porCerca[0].contorno) <= ENTRA_METROS;
      if (entra)
        L.marker([yo[0], yo[1]], { icon: L.divIcon({ className: 'pas-aca', iconSize: [24, 24] }), interactive: false, keyboard: false, zIndexOffset: 1000, alt: 'Vos' })
          .bindTooltip('Vos', { permanent: true, direction: 'bottom', offset: [0, 10] })
          .addTo(m);
      // Con la persona en el mapa, se encuadra lo que tiene cerca; si no, el barrio entero.
      const encuadre = entra ? [[yo[0], yo[1]] as [number, number], ...porCerca.map((l) => L.latLngBounds(l.contorno.map((p) => [p[0], p[1]] as [number, number])).getCenter())] : puntos;
      m.fitBounds(L.latLngBounds(encuadre), { padding: [44, 44], maxZoom: 16 });
      for (const l of lugares) {
        const borde = l.contorno.map((p) => [p[0], p[1]] as [number, number]);
        if (uno && borde.length > 1) (borde.length > 3 ? L.polygon(borde) : L.polyline(borde)).setStyle({ color: '#ff4a1c', weight: 4, fillOpacity: 0.2 }).addTo(m);
        const s = sellos[l.id];
        // Cada punto lleva el dibujo de su sello: se reconoce sin leer. Son trazos nuestros, fijos en lugares.ts.
        const dibujo = `<svg viewBox="-4 -4 208 208" aria-hidden="true"><path class="pas-pin-borde" d="${FORMAS[l.forma]}"/><g transform="translate(0 24)">${[...l.piezas, l.linea].map((d) => `<path d="${d}"/>`).join('')}</g></svg>`;
        const estado = !s ? 'falta' : esDorado(s) ? 'oro' : 'plata';
        // Nada de texto de afuera: el nombre va en `title` y `alt`, que Leaflet pone como atributos.
        const marca = L.marker(L.latLngBounds(borde).getCenter(), {
          icon: L.divIcon({ className: `pas-pin pas-pin--${estado}`, html: dibujo, iconSize: [44, 44] }),
          title: l.nombre,
          alt: `${l.nombre}${s ? ', sellado' : ''}`,
          interactive: !uno,
          keyboard: !uno,
        }).addTo(m);
        if (!uno) marca.on('click', () => tocar.current?.(l.id)).on('keypress', (e) => (e as unknown as { originalEvent: KeyboardEvent }).originalEvent.key === 'Enter' && tocar.current?.(l.id));
      }
    });
    return () => {
      vivo = false;
      m?.remove();
    };
  }, [lugares, sellos, yo]);
  return <div ref={caja} className={`pas-mapa${lugares.length === 1 ? ' pas-mapa--uno' : ''}`} role="region" aria-label={nombre} />;
}
