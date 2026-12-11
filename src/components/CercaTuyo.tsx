import './Cerca.css';
import { Suspense, lazy, useEffect, useState } from 'react';
import { trackEvent } from '../analytics/analytics';
import { contarVisita, decirAhoraNo, ofrecerCerca } from '../cerca/visitas';
import type { LatLng } from '../places/nearby';
import { Link } from '../router';

const LazyLista = lazy(() => import('./CercaLista').then((m) => ({ default: m.CercaLista })));

type Estado = 'oculto' | 'oferta' | 'buscando' | 'listo' | 'error';

/**
 * Planes cerca tuyo (dueño, 11/12/2026). Nunca en la primera visita: desde la segunda aparece la invitación y el
 * navegador pide permiso recién al tocar "Ver planes cerca". Si el permiso ya estaba dado, muestra la lista directo.
 * La ubicación se usa una sola vez en el navegador: no se guarda ni se manda a ningún lado.
 */
export function CercaTuyo() {
  const [estado, setEstado] = useState<Estado>('oculto');
  const [pos, setPos] = useState<LatLng | null>(null);

  const buscar = () => {
    setEstado('buscando');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPos([coords.latitude, coords.longitude]);
        setEstado('listo');
      },
      (err) => {
        setEstado('error');
        trackEvent('cerca', { label: err.code === err.PERMISSION_DENIED ? 'denegado' : 'error' });
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  };

  useEffect(() => {
    if (!('geolocation' in navigator)) return;
    const visitas = contarVisita();
    if (!ofrecerCerca(visitas)) return;
    let vivo = true;
    // Si ya dio permiso antes, no hace falta preguntar: se muestra la lista. Si lo negó, no insistimos.
    const permisos = navigator.permissions as Permissions | undefined;
    const consulta = permisos?.query ? permisos.query({ name: 'geolocation' }) : Promise.reject(new Error('sin permisos'));
    consulta
      .then((p) => {
        if (!vivo) return;
        if (p.state === 'granted') buscar();
        else if (p.state === 'prompt') {
          setEstado('oferta');
          trackEvent('cerca', { label: 'ofrecido' });
        }
      })
      .catch(() => {
        if (!vivo) return;
        setEstado('oferta');
        trackEvent('cerca', { label: 'ofrecido' });
      });
    return () => {
      vivo = false;
    };
  }, []);

  if (estado === 'oculto') return null;
  return (
    <section className="cerca" aria-labelledby="cerca-title">
      <h2 id="cerca-title" className="section-title">
        Planes a menos de 2 km
      </h2>
      {estado === 'oferta' && (
        <>
          <p className="cerca-lead">¿Querés ver qué hay para hacer cerca de donde estás? Usamos tu ubicación solo para ordenar la lista: no la guardamos ni la mandamos a ningún lado.</p>
          <div className="card-actions">
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => {
                trackEvent('cerca', { label: 'permitido' });
                buscar();
              }}
            >
              Ver planes cerca
            </button>
            <button
              type="button"
              className="btn btn--quiet"
              onClick={() => {
                decirAhoraNo();
                trackEvent('cerca', { label: 'ahora_no' });
                setEstado('oculto');
              }}
            >
              Ahora no
            </button>
          </div>
        </>
      )}
      {estado === 'buscando' && (
        <p className="cerca-lead" role="status">
          Buscando planes cerca…
        </p>
      )}
      {estado === 'error' && (
        <p className="cerca-lead" role="status">
          No pudimos ver dónde estás. Si querés, revisá el permiso de ubicación del navegador o mirá el <Link to="/mapa">mapa por zona</Link>.
        </p>
      )}
      {estado === 'listo' && pos && (
        <Suspense fallback={<p className="cerca-lead">Buscando planes cerca…</p>}>
          <LazyLista pos={pos} />
        </Suspense>
      )}
    </section>
  );
}
