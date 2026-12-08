import { useEffect, useRef, useState } from 'react';
import { MAP_H, MAP_W, toMap } from '../places/mapGeo';
import { Link } from '../router';
import type { Zone } from '../events/zones';

/** Zona en la dirección de /mapa (?zona=): una sola tabla para el mapa y las fichas. */
export const MAPA_ZONA_SLUG: Record<Zone | 'Escapadas', string> = { Centro: 'centro', 'Palermo y Chacarita': 'palermo', Norte: 'norte', Sur: 'sur', Oeste: 'oeste', Escapadas: 'escapadas' };
export const mapaZonaHref = (zone: string | null | undefined) => (zone && zone in MAPA_ZONA_SLUG ? `/mapa?zona=${MAPA_ZONA_SLUG[zone as Zone]}` : '/mapa');

/** Ventana del recorte, en píxeles del mapa base (zoom 13: ~7 km de ancho, se ven el barrio y sus vecinos). */
const VW = 360;
const VH = 216;
/** Lado de cada mosaico de public/mapa/m/ (scripts/mapa-mosaicos.mjs). */
const T = 300;

/** Qué mosaicos tocan el recorte y dónde va cada uno (solo los 1 a 4 que se ven). */
export function recorte(lat: number, lng: number) {
  const pt = toMap(lat, lng);
  if (!pt) return null;
  const x0 = Math.min(Math.max(0, pt.x - VW / 2), MAP_W - VW);
  const y0 = Math.min(Math.max(0, pt.y - VH / 2), MAP_H - VH);
  const tiles: Array<{ src: string; x: number; y: number; w: number; h: number }> = [];
  for (let c = Math.floor(x0 / T); c <= Math.floor((x0 + VW - 1) / T); c++)
    for (let r = Math.floor(y0 / T); r <= Math.floor((y0 + VH - 1) / T); r++)
      tiles.push({ src: `/mapa/m/${c}-${r}.webp`, x: c * T, y: r * T, w: Math.min(T, MAP_W - c * T), h: Math.min(T, MAP_H - r * T) });
  return { pt, x0, y0, tiles };
}

/**
 * Mini mapa de la ficha (dueño, 07/12/2026): un recorte del mismo mapa base de /mapa con el punto, y "Cómo llegar".
 * Sin servicios de terceros: los mosaicos son del sitio y se bajan solo cuando el mapa está por verse.
 */
export function MiniMapa({ lat, lng, nombre, comoLlegar, mapaHref, evType, evId }: { lat: number; lng: number; nombre: string; comoLlegar: string; mapaHref: string; evType: 'place' | 'event'; evId: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      const id = window.setTimeout(() => setVisible(true));
      return () => window.clearTimeout(id);
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: '300px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const r = recorte(lat, lng);
  if (!r) return null;
  return (
    <figure className="mini-mapa">
      <div ref={ref} className="mini-mapa__marco">
        <a href={comoLlegar} target="_blank" rel="noopener noreferrer" data-ev="directions_click" data-ev-type={evType} data-ev-id={evId} data-ev-label="mini_mapa">
          <svg viewBox={`${r.x0} ${r.y0} ${VW} ${VH}`} role="img" aria-label={`Mapa con la ubicación de ${nombre}. Tocá para ver cómo llegar (se abre en otra pestaña)`}>
            <g className="mini-mapa__base">{visible && r.tiles.map((t) => <image key={t.src} href={t.src} x={t.x} y={t.y} width={t.w} height={t.h} />)}</g>
            <circle className="mini-mapa__halo" cx={r.pt.x} cy={r.pt.y} r="14" />
            <circle className="mini-mapa__punto" cx={r.pt.x} cy={r.pt.y} r="6.5" />
          </svg>
        </a>
      </div>
      <figcaption>
        <Link to={mapaHref}>Ver en el mapa con lo de alrededor</Link>
        <small>© colaboradores de OpenStreetMap</small>
      </figcaption>
    </figure>
  );
}
