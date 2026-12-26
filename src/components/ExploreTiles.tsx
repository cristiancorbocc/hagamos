import type { ReactNode } from 'react';
import { addDays } from '../events/importer';
import { MESES_CON_ELEGIDOS, monthName, monthPath } from '../events/month';
import { placePhotoSrc } from '../places/paths';
import { Link } from '../router';

/**
 * “Explorá Buenos Aires”: las herramientas (Juegos desde el 08/12/2026; desde el 05/12/2026, Escapadas en lugar del test, que sigue arriba en la portada) que nadie más tiene, a la vista (dueño, 03/12/2026: “están como
 * escondidas, el mapa sigo sin encontrarlo”). El mes rota solo: la última semana ya muestra el mes que viene.
 */
export function ExploreTiles({ today, where, title = 'Explorá Buenos Aires', children }: { today: string; where: string; title?: string; children?: ReactNode }) {
  const ym = Number(today.slice(8, 10)) >= 25 ? addDays(`${today.slice(0, 7)}-28`, 7).slice(0, 7) : today.slice(0, 7);
  const month = monthName(ym).split(' ')[0];
  const tiles = [
    // Juegos, primero mientras es lo nuevo (dueño, 08/12/2026: "no veo la sección juegos en la home").
    { id: 'juegos', to: '/juegos', img: '/juegos/juegos-baldosa.webp', title: 'Juegos porteños', text: 'Nuevo: Famoso por barrio, para jugar en grupo.' },
    { id: 'mapa', to: '/mapa', img: '/mapa/tarjeta.webp', title: 'Todo en el mapa', text: 'Lugares y lo que pasa esta semana, por zona. Tocá un punto y listo.' },
    { id: 'recorridos', to: '/recorridos', img: placePhotoSrc('caminito'), title: 'Recorridos a pie', text: 'Días armados por barrio, parada por parada, para mandar al grupo.' },
    { id: 'escapadas', to: '/escapadas', img: placePhotoSrc('tigre'), title: 'Escapadas', text: 'Pueblos, lagunas y el Delta a menos de 4 horas en auto, y destinos en avión para 2 a 4 días.' },
    { id: 'mes', to: monthPath(ym), img: placePhotoSrc('puerto-madero'), title: `Qué hacer en ${month}`, text: MESES_CON_ELEGIDOS.includes(ym) ? `Los elegidos de ${month}, con el porqué, y toda la agenda.` : `Lo más destacado de ${month} en Buenos Aires, en una página.` },
  ];
  return (
    <section className="explore" aria-labelledby={`explore-${where}`}>
      <h2 id={`explore-${where}`} className="section-title">
        {title}
      </h2>
      <ul className="explore-grid">
        {tiles.map((t) => (
          <li key={t.id}>
            <Link to={t.to} className="family-banner photo-tile" data-ev="explore" data-ev-id={t.id} data-ev-label={where}>
              <img src={t.img} alt="" width={640} height={360} loading="lazy" decoding="async" />
              <span className="photo-tile-text">
                <strong>{t.title}</strong>
                <span>{t.text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {children}
    </section>
  );
}
