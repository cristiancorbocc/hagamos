/**
 * Albus se asoma por el borde de arriba de una tarjeta o de la portada, como un gato detrás de un mueble (dueño,
 * 12/12/2026). Por página hace 2 o 3 cosas (`planDePagina`): mirar, chusmear, jugar con una mariposa, comer, caminar por
 * atrás o levantar el cartel para compartir. Cada vez en otro lugar, solo cuando ese lugar se está viendo.
 *
 * Reglas: no ocupa lugar (va por encima, en el hueco libre de arriba del borde), nunca tapa un botón, un link, un texto
 * ni una foto (`lugarLibre` contra `INTOCABLES`), se va solo a los pocos segundos y deja de existir (cero trabajo
 * mientras no está). Con `prefers-reduced-motion` aparece quieto. "Que Albus descanse" (pie) lo apaga.
 * Se baja aparte y solo en el navegador (Layout lo monta cuando la página ya cargó): no suma peso a la primera visita.
 */
import './companero.css';
import { useEffect, useState, type CSSProperties } from 'react';
import { trackEvent } from '../analytics/analytics';
import { SITE_URL } from '../config/site';
import { AlbusDibujo } from './AlbusDibujo';
import {
  EVENTO_DESCANSA,
  INTOCABLES,
  OBJETIVOS,
  PAUSA_EXTRA,
  PAUSA_MIN,
  TAMANO,
  descansa,
  linkCartel,
  lugarLibre,
  planDePagina,
  posicionesEnBorde,
  type Accion,
  type Rect,
} from './escenas';

type Aparicion = { accion: Accion; x: number; y: number; n: number };
type Festejo = { x: number; y: number };

/** Rectángulos que Albus no puede tapar (sin contar el objetivo, lo que tiene adentro ni lo que lo envuelve). */
function ocupados(objetivo: Element): Rect[] {
  const vh = window.innerHeight;
  const out: Rect[] = [];
  document.querySelectorAll(INTOCABLES).forEach((el) => {
    if (el.closest('.acomp') || el.contains(objetivo) || objetivo.contains(el)) return;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.bottom < 0 || r.top > vh) return;
    if (!TEXTO.has(el.tagName)) {
      out.push(r);
      return;
    }
    // Un título o un párrafo ocupa lo que mide su texto, no todo el ancho: al lado de "¿Con quién salís?" hay lugar.
    const rango = document.createRange();
    rango.selectNodeContents(el);
    for (const q of rango.getClientRects()) if (q.width > 0) out.push(q);
  });
  return out;
}
const TEXTO = new Set(['H1', 'H2', 'H3', 'H4', 'P', 'SMALL', 'FIGCAPTION', 'LABEL', 'LI']);

/** Un lugar libre sobre el borde de arriba de `objetivo` para esta acción, en coordenadas de la página (o null). */
function lugarAsomado(objetivo: Element, accion: Accion): { x: number; y: number } | null {
  const { ancho, alto } = TAMANO[accion];
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const r = objetivo.getBoundingClientRect();
  if (r.left < 0 || r.right > vw || r.top > vh * 0.82) return null;
  const cab = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0;
  const occ = ocupados(objetivo);
  for (const x of posicionesEnBorde(r.left, r.right, ancho)) {
    const c: Rect = { left: x, top: r.top - alto, right: x + ancho, bottom: r.top };
    if (lugarLibre(c, occ, vw, vh, Math.max(0, cab) + 8)) return { x: x + window.scrollX, y: c.top + window.scrollY };
  }
  return null;
}

function Corazones() {
  return (
    <span className="acomp-corazones" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}

const POSE = {
  asoma: { ojos: 'abierto' },
  chusmea: { ojos: 'abierto' },
  mariposa: { ojos: 'abierto', boca: 'o', pata: 'saluda' },
  come: { ojos: 'feliz' },
  camina: { ojos: 'abierto' },
  cartel: { ojos: 'feliz', boca: 'abierta' },
} as const;

function Asomada({ ap }: { ap: Aparicion }) {
  const [mimos, setMimos] = useState(0);
  const { ancho, alto } = TAMANO[ap.accion];
  const caja: CSSProperties = { left: ap.x, top: ap.y, width: ancho, height: alto };
  const pose = mimos ? { ojos: 'feliz', boca: 'abierta' } as const : POSE[ap.accion];
  const titulo = typeof document === 'undefined' ? '' : (document.title.split(' | ')[0] ?? '');
  return (
    <div className={`acomp ap ap--${ap.accion}`} style={caja}>
      <div className="ap-ventana" aria-hidden="true">
        <span className="ap-gato">
          {ap.accion === 'cartel' && (
            <a
              className="ap-cartel"
              href={linkCartel(SITE_URL, window.location.pathname, titulo)}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={-1}
              data-ev="share"
              data-ev-type="albus"
              data-ev-id={window.location.pathname}
              data-ev-label="whatsapp-albus"
            >
              ¡Compartila!
            </a>
          )}
          <button
            type="button"
            className="acomp-gato"
            tabIndex={-1}
            onClick={() => {
              setMimos((k) => k + 1);
              trackEvent('albus', { label: 'toque', item_id: ap.accion });
            }}
          >
            <AlbusDibujo {...pose} />
          </button>
          {/* Las patitas apoyadas en el borde y la punta de la cola asomando del otro lado. */}
          <span className="ap-patas">
            <i />
            <i />
          </span>
          {ap.accion !== 'chusmea' && ap.accion !== 'camina' && <span className="ap-cola" />}
        </span>
        {ap.accion === 'come' && <span className="ap-plato" />}
      </div>
      {ap.accion === 'mariposa' && (
        <span className="ap-mariposa" aria-hidden="true">
          <i />
          <i />
        </span>
      )}
      {mimos > 0 && <Corazones key={mimos} />}
    </div>
  );
}

export default function Companero() {
  const [ap, setAp] = useState<Aparicion | null>(null);
  const [festejo, setFestejo] = useState<Festejo | null>(null);
  const [apagado, setApagado] = useState(descansa);

  // "Que Albus descanse" / "Despertar a Albus" desde el pie.
  useEffect(() => {
    const f = () => setApagado(descansa());
    window.addEventListener(EVENTO_DESCANSA, f);
    window.addEventListener('storage', f);
    return () => {
      window.removeEventListener(EVENTO_DESCANSA, f);
      window.removeEventListener('storage', f);
    };
  }, []);

  // Las apariciones de esta página (Layout lo vuelve a montar en cada una): cuando algo se ve, se asoma ahí.
  useEffect(() => {
    if (apagado || typeof IntersectionObserver === 'undefined') return;
    const plan = planDePagina();
    const visibles = new Set<Element>();
    const usados = new Set<Element>();
    let i = 0;
    let ocupado = false;
    let fallos = 0;
    let proximo = performance.now() + 1200 + Math.random() * 2500;
    let reloj = 0;

    const intentar = () => {
      window.clearTimeout(reloj);
      if (ocupado || i >= plan.length) return;
      const falta = proximo - performance.now();
      if (falta > 0 || document.hidden) {
        reloj = window.setTimeout(intentar, Math.max(falta, 1500));
        return;
      }
      const pensada = plan[i];
      if (!pensada) return;
      // Si lo pensado no entra en lo que se ve (la mariposa y el cartel piden más lugar), después de un intento se
      // asoma igual con lo más chico: así aparece al menos 2 veces por página.
      const chicas = (['come', 'chusmea', 'asoma'] as Accion[]).filter((a) => a !== pensada).sort(() => Math.random() - 0.5);
      const opciones: Accion[] = fallos > 0 ? [pensada, ...chicas] : [pensada];
      const nuevos = [...visibles].filter((v) => !usados.has(v));
      const lista = (nuevos.length ? nuevos : [...visibles]).sort(() => Math.random() - 0.5);
      for (const accion of opciones) for (const v of lista) {
        const lugar = lugarAsomado(v, accion);
        if (!lugar) continue;
        fallos = 0;
        usados.add(v);
        ocupado = true;
        setAp({ accion, ...lugar, n: i });
        trackEvent('albus', { label: 'aparece', item_id: accion });
        reloj = window.setTimeout(() => {
          setAp(null);
          ocupado = false;
          i += 1;
          proximo = performance.now() + PAUSA_MIN + Math.random() * PAUSA_EXTRA;
          intentar();
        }, TAMANO[accion].dura);
        return;
      }
      // Nada libre a la vista: prueba de nuevo cuando la persona se mueva (lo avisa el observador) o en un rato.
      fallos += 1;
      reloj = window.setTimeout(intentar, 3000);
    };

    const io = new IntersectionObserver(
      (ents) => {
        for (const e of ents) {
          if (e.isIntersecting) visibles.add(e.target);
          else visibles.delete(e.target);
        }
        if (!ocupado) intentar();
      },
      { rootMargin: '-10% 0px -15% 0px' },
    );
    document.querySelectorAll(OBJETIVOS).forEach((o) => io.observe(o));
    intentar();
    return () => {
      io.disconnect();
      window.clearTimeout(reloj);
    };
  }, [apagado]);

  // Festeja cuando guardás algo: salta arriba del aviso de "Guardado" y se va.
  useEffect(() => {
    if (apagado) return;
    let t = 0;
    const alTocar = (ev: MouseEvent) => {
      const b = (ev.target as Element | null)?.closest?.('button[aria-pressed]');
      if (!b || b.closest('.acomp')) return;
      window.setTimeout(() => {
        if (b.getAttribute('aria-pressed') !== 'true') return;
        const toast = document.querySelector('.toast--visible');
        if (!toast) return;
        const r = toast.getBoundingClientRect();
        setFestejo({ x: Math.max(8, r.left + 12), y: r.top - 62 });
        trackEvent('albus', { label: 'festeja', item_id: 'guardar' });
        window.clearTimeout(t);
        t = window.setTimeout(() => setFestejo(null), 2600);
      }, 80);
    };
    document.addEventListener('click', alTocar, true);
    return () => {
      document.removeEventListener('click', alTocar, true);
      window.clearTimeout(t);
    };
  }, [apagado]);

  if (apagado) return null;
  return (
    <>
      {ap && <Asomada key={ap.n} ap={ap} />}
      {festejo && (
        <div className="acomp acomp--fijo acomp--festeja" style={{ left: festejo.x, top: festejo.y }} aria-hidden="true">
          <AlbusDibujo ojos="feliz" boca="abierta" pata="saluda" />
          <Corazones />
        </div>
      )}
    </>
  );
}
