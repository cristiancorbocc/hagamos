import './SelloLugares.css';
import { useState } from 'react';
import { trackEvent } from '../analytics/analytics';
import { AGENDA_EVENTS, agendaPath, displayTitle } from '../events/agenda';
import { placePath } from '../places/paths';

const SITE = 'https://www.chehagamos.com';
export const SELLO_CLARO = '/marca/sello-recomendado.svg';
export const SELLO_OSCURO = '/marca/sello-recomendado-oscuro.svg';

type Lugar = { id: string; name: string; barrio: string };

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plano = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** HTML del sello para pegar en la web de un lugar o de un evento (`ruta`). Es solo texto: nunca se inyecta en la página. */
export function codigoSello(slug: string, oscuro = false, ruta = placePath(slug)): string {
  const src = `${SITE}${oscuro ? SELLO_OSCURO : SELLO_CLARO}`;
  return `<a href="${SITE}${esc(ruta)}" target="_blank" rel="noopener"><img src="${src}" alt="Recomendado en Che, hagamos" width="240" height="96"></a>`;
}

/** Hasta `max` lugares cuyo nombre contiene lo escrito (sin tildes ni mayúsculas). */
export function buscarLugares<T extends { name: string }>(lista: readonly T[], texto: string, max = 8): T[] {
  const q = plano(texto.trim());
  if (q.length < 2) return [];
  return lista.filter((p) => plano(p.name).includes(q)).slice(0, max);
}

const TEXTOS = {
  lugar: {
    titulo: 'El sello para tu web',
    buscar: 'Buscá tu lugar',
    ejemplo: 'Escribí el nombre de tu lugar',
    nada: 'No lo encontramos en la guía. Escribinos a nuestro mail y lo revisamos.',
    lista: 'Lugares encontrados',
  },
  evento: {
    titulo: '¿Tu evento ya está en la agenda?',
    buscar: 'Buscá tu evento',
    ejemplo: 'Escribí el nombre del evento',
    nada: 'Ese evento todavía no está en la agenda. Si recién lo mandaste, probá de nuevo cuando te confirmemos que salió.',
    lista: 'Eventos encontrados',
  },
};

/** El sello con el link a la ficha: para lugares (/para-lugares) o para eventos (/agenda/publica-tu-evento). */
export function SelloLugares({ de = 'lugar' }: { de?: keyof typeof TEXTOS }) {
  const t = TEXTOS[de];
  const ruta = de === 'evento' ? agendaPath : placePath;
  const [lista, setLista] = useState<readonly Lugar[] | null>(null);
  const [texto, setTexto] = useState('');
  const [elegido, setElegido] = useState<Lugar | null>(null);
  const [oscuro, setOscuro] = useState(false);
  const [copiado, setCopiado] = useState(false);

  const cargar = () => {
    if (lista) return;
    if (de === 'evento') setLista(AGENDA_EVENTS.map((e) => ({ id: e.id, name: displayTitle(e.title), barrio: e.venue || e.barrio })));
    else void import('../places/places').then((m) => setLista(m.PLACES));
  };
  const resultados = lista ? buscarLugares(lista, texto) : [];
  const codigo = elegido ? codigoSello(elegido.id, oscuro, ruta(elegido.id)) : '';

  const copiar = async () => {
    if (!elegido) return;
    try {
      await navigator.clipboard.writeText(codigo);
      setCopiado(true);
      trackEvent('sello_copiado', { item_id: elegido.id, label: oscuro ? 'oscuro' : 'claro' });
      window.setTimeout(() => setCopiado(false), 2500);
    } catch {
      setCopiado(false);
    }
  };

  return (
    <section id="sello" aria-labelledby="sello-titulo">
      <h2 id="sello-titulo">{t.titulo}</h2>
      {de === 'lugar' ? (
        <p>
          Si tu lugar tiene ficha en Che, hagamos, podés poner el sello <strong>Recomendado en Che, hagamos</strong> en tu
          web. Es gratis y es solo para lugares que ya están en la guía. El sello lleva a la ficha de tu lugar.
        </p>
      ) : (
        <p>
          Poné el sello <strong>Recomendado en Che, hagamos</strong> en la web de tu sala o de tu evento. Es gratis, optativo
          y lleva a la ficha, donde la gente ve el día, cómo llegar y el link a tus entradas.
        </p>
      )}
      <div className="sello-vistas" aria-label="Vista previa del sello">
        <img src={SELLO_CLARO} alt="Sello Recomendado en Che, hagamos, versión clara" width={240} height={96} loading="lazy" />
        <img src={SELLO_OSCURO} alt="Sello Recomendado en Che, hagamos, versión oscura" width={240} height={96} loading="lazy" />
      </div>
      <h3>Armá tu código</h3>
      <div className="sello-campo">
        <label htmlFor="sello-buscar">{t.buscar}</label>
        <input
          id="sello-buscar"
          type="search"
          autoComplete="off"
          placeholder={t.ejemplo}
          value={texto}
          onFocus={cargar}
          onChange={(e) => {
            cargar();
            setTexto(e.target.value);
            setElegido(null);
          }}
        />
      </div>
      {texto.trim().length >= 2 && lista && resultados.length === 0 && (
        <p role="status">{t.nada}</p>
      )}
      {resultados.length > 0 && !elegido && (
        <ul className="sello-resultados" aria-label={t.lista}>
          {resultados.map((p) => (
            <li key={p.id}>
              <button type="button" className="btn btn--secondary" onClick={() => { setElegido(p); setTexto(p.name); }}>
                {p.name}
                {p.barrio && ` · ${p.barrio}`}
              </button>
            </li>
          ))}
        </ul>
      )}
      {elegido && (
        <div>
          <p>
            <label className="sello-check">
              <input type="checkbox" checked={oscuro} onChange={(e) => setOscuro(e.target.checked)} /> Versión oscura (para webs con fondo negro)
            </label>
          </p>
          <pre className="sello-codigo"><code>{codigo}</code></pre>
          <p className="legal-acciones">
            <button type="button" className="btn btn--primary" onClick={copiar}>
              Copiar código
            </button>
            <span role="status">{copiado ? 'Copiado' : ''}</span>
          </p>
          <p>Pegalo en el HTML de tu web, en el pie o en la página de contacto.</p>
        </div>
      )}
    </section>
  );
}
