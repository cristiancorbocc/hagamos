import { Suspense, lazy, useState } from "react";

const LazyLista = lazy(() =>
  import("./ShareMenuList").then((m) => ({ default: m.ShareMenuList })),
);

/**
 * Compartir en redes (dueño, 11/12/2026: "compartir los planes por redes sociales, inclusive las guías, en todos los
 * placements"). Un menú (details/summary) al lado del botón de WhatsApp, con Facebook, Threads, Telegram, X y copiar el link;
 * en el celular suma "Instagram y más" (la hoja de compartir del teléfono: Instagram no tiene link para compartir desde
 * la web). Las opciones se cargan al abrirlo, para no sumar peso a cada página. Cada red lleva su UTM para medir qué trae visitas. Solo se comparte lo público: título y link.
 */
export function ShareMenu({
  path,
  text,
  type,
  id,
  campaign = "plan",
  en = false,
  icon = false,
  className = "btn btn--secondary",
  label,
}: {
  /** Ruta del sitio, por ejemplo "/escapadas/tigre". */
  path: string;
  /** Texto corto que acompaña al link (título y gancho). */
  text: string;
  type: string;
  id: string;
  campaign?: string;
  en?: boolean;
  /** Ícono redondo (tarjetas compactas). */
  icon?: boolean;
  className?: string;
  /** Texto del botón, si no es "Compartir". */
  label?: string;
}) {
  const [abierto, setAbierto] = useState(false);
  return (
    <details
      className="cal-menu share-menu"
      onToggle={(ev) => setAbierto(ev.currentTarget.open)}
    >
      <summary className={icon ? "icon-btn" : className}>
        {icon ? (
          <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
          </svg>
        ) : en ? (
          "Share"
        ) : (
          label ?? "Compartir"
        )}
        <span className="visually-hidden">
          {icon ? (en ? "Share" : "Compartir") : ""}: “{text}”
        </span>
      </summary>
      {abierto && (
        <Suspense
          fallback={
            <div className="cal-menu-list">{en ? "Loading…" : "Cargando…"}</div>
          }
        >
          <LazyLista
            path={path}
            text={text}
            type={type}
            id={id}
            campaign={campaign}
            en={en}
          />
        </Suspense>
      )}
    </details>
  );
}
