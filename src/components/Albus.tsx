/**
 * Albus, la mascota de Che, hagamos (dueño, 11/12/2026: "presencia de Albus en todo el sitio web como así también en los
 * juegos con diferentes animaciones […] Son detalles, no es parte del foco del sitio web").
 *
 * Reglas: siempre decorativo (`aria-hidden`, alt vacío), chico, nunca tapa contenido ni botones y nunca recibe toques
 * (`pointer-events: none` en el CSS). Las animaciones viven en `Albus.css`, que se baja aparte (app.css está al
 * límite de 11 kB) y se apagan con `prefers-reduced-motion`. Las poses son los dibujos del dueño (WebP de 200 px en `public/marca/albus/`).
 */
import { useEffect, useSyncExternalStore } from 'react';
import { CLAVE_DESCANSA, EVENTO_DESCANSA, descansa, ponerADescansar } from '../albus/escenas';

export type PoseAlbus = 'saluda' | 'feliz' | 'festeja' | 'sorpresa' | 'guino' | 'senala' | 'aburrido' | 'duerme';

export const albusSrc = (pose: PoseAlbus) => `/marca/albus/albus-${pose}.webp`;

/** Pide el CSS de Albus una sola vez (el import dinámico queda en caché). */
function useAlbusCss() {
  useEffect(() => {
    void import('./Albus.css');
  }, []);
}

export function Albus({ pose, className = '', size = 72, hidden }: { pose: PoseAlbus; className?: string; size?: number; hidden?: boolean }) {
  useAlbusCss();
  return (
    <img
      className={`albus ${className}`.trim()}
      src={albusSrc(pose)}
      width={size}
      height={size}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      draggable={false}
      hidden={hidden}
    />
  );
}

/** Huellitas de Albus que cruzan de a una (estados vacíos y pie). Puro CSS: cada `<i>` es una huella. */
export function Huellitas({ n = 5, className = '' }: { n?: number; className?: string }) {
  useAlbusCss();
  return (
    <span className={`albus-huellas ${className}`.trim()} aria-hidden="true">
      {Array.from({ length: n }, (_, k) => (
        <i key={k} className={`albus-huella albus-huella--${k}`} />
      ))}
    </span>
  );
}

/** Albus en el pie: respira, deja sus huellitas y cada tanto saluda (o saluda cuando le pasás el mouse). Va primero
 * para que nada se corra cuando llega su CSS. */
export function AlbusPie() {
  const duerme = useDescansa();
  return (
    <div className="albus-pie" aria-hidden="true">
      <span className="albus-pie__gato">
        <Albus pose={duerme ? 'duerme' : 'feliz'} size={64} />
        {/* `hidden` hasta que llega Albus.css: así el pie no muestra dos gatos mientras tanto. */}
        <Albus pose="saluda" size={64} className="albus-pie__saluda" hidden />
      </span>
      <Huellitas n={4} />
    </div>
  );
}

function suscribir(f: () => void) {
  const g = (e: Event) => (e.type !== 'storage' || (e as StorageEvent).key === CLAVE_DESCANSA) && f();
  window.addEventListener(EVENTO_DESCANSA, g);
  window.addEventListener('storage', g);
  return () => {
    window.removeEventListener(EVENTO_DESCANSA, g);
    window.removeEventListener('storage', g);
  };
}

/** Si la persona mandó a Albus a descansar (queda en este dispositivo). En el pre-render, despierto. */
export function useDescansa(): boolean {
  return useSyncExternalStore(suscribir, descansa, () => false);
}

/** Botón del pie para apagar o prender a Albus compañero (que no moleste a quien no lo quiere). */
export function AlbusInterruptor({ en }: { en: boolean }) {
  const duerme = useDescansa();
  const texto = duerme ? (en ? 'Wake Albus up' : 'Despertar a Albus') : en ? 'Let Albus rest' : 'Que Albus descanse';
  return (
    <p>
      <button type="button" className="btn btn--quiet btn--small" aria-pressed={duerme} onClick={() => ponerADescansar(!duerme)}>
        {texto}
      </button>
    </p>
  );
}
