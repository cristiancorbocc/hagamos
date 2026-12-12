import './ShareMenuList.css';
import { useSyncExternalStore } from "react";
import { useAnnounce } from "../state/AppState";
import {
  shareLinks,
  withShareUtm,
  type ShareNetwork,
} from "../domain/shareLinks";

const sinCambios = () => () => {};
const hayHojaNativa = () => typeof navigator.share === "function";

/** Las opciones del menú Compartir: se cargan recién al abrirlo (así no pesan en la primera carga de cada página). */
export function ShareMenuList({
  path,
  text,
  type,
  id,
  campaign,
  en,
}: {
  path: string;
  text: string;
  type: string;
  id: string;
  campaign: string;
  en: boolean;
}) {
  const announce = useAnnounce();
  // La hoja del teléfono solo existe en algunos navegadores (sobre todo en el celular).
  const nativo = useSyncExternalStore(sinCambios, hayHojaNativa, () => false);
  const links = shareLinks(path, text, campaign);
  const external = en ? " (opens in a new tab)" : " (se abre en otra pestaña)";
  const ev = (label: ShareNetwork) => ({
    "data-ev": "share",
    "data-ev-type": type,
    "data-ev-id": id,
    "data-ev-label": label,
  });

  const copiar = async () => {
    const url = withShareUtm(path, "copy", campaign);
    try {
      await navigator.clipboard.writeText(url);
      announce(en ? "Link copied." : "Link copiado. Pegalo donde quieras.");
    } catch {
      window.prompt(en ? "Copy the link:" : "Copiá el link:", url);
    }
  };
  const compartirNativo = async () => {
    try {
      await navigator.share({
        title: text,
        text,
        url: withShareUtm(path, "nativo", campaign),
      });
    } catch {
      // Cancelado: no pasa nada.
    }
  };

  return (
    <div className="cal-menu-list share-menu-list">
      {nativo && (
        <button
          type="button"
          className="btn btn--quiet"
          onClick={() => void compartirNativo()}
          {...ev("nativo")}
        >
          {en ? "Instagram and more" : "Instagram y más"}
        </button>
      )}
      {links.map((l) => (
        <a
          key={l.network}
          className="btn btn--quiet"
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          {...ev(l.network)}
        >
          {l.label}
          <span className="visually-hidden">{external}</span>
        </a>
      ))}
      <button
        type="button"
        className="btn btn--quiet"
        onClick={() => void copiar()}
        {...ev("copy")}
      >
        {en ? "Copy link" : "Copiar link"}
      </button>
    </div>
  );
}
