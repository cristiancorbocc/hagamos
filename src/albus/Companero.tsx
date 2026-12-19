/**
 * Albus se asoma por el borde de arriba de una tarjeta o de la portada, como un gato detrás de un mueble (dueño,
 * 12/12/2026). Por página hace 2 o 3 cosas (`planDePagina`): mirar, chusmear, jugar con una mariposa, comer, caminar por
 * atrás o levantar el cartel para compartir. Cada vez en otro lugar, solo cuando ese lugar se está viendo.
 *
 * Reglas: no ocupa lugar (va por encima, en el hueco libre de arriba del borde), nunca tapa un botón, un link, un texto
 * ni una foto (`lugarLibre` contra `INTOCABLES`), se va solo a los pocos segundos y deja de existir (cero trabajo
 * mientras no está). Con `prefers-reduced-motion` aparece quieto.
 * Se baja aparte y solo en el navegador (Layout lo monta cuando la página ya cargó): no suma peso a la primera visita.
 */
import './companero.css';
import { useEffect, useState, type CSSProperties } from 'react';
import { trackEvent } from '../analytics/analytics';
import { SITE_URL } from '../config/site';
import { AlbusDibujo } from './AlbusDibujo';
import {
  INTOCABLES,
  OBJETIVOS,
  OBJETIVOS_EXTRA,
  PAUSA_EXTRA,
  PAUSA_MIN,
  PLANES,
  TAMANO,
  hayAlbusALaVista,
  linkCartel,
  lugarLibre,
  planDePagina,
  posicionesEnBorde,
  type Accion,
  type Rect,
} from './escenas';

/** Detrás de esto se puede asomar: que no se mueva con la pantalla y que su borde de arriba se vea. */
function sirve(el: Element): boolean {
  for (let p: Element | null = el; p && p !== document.body; p = p.parentElement) {
    const pos = getComputedStyle(p).position;
    if (pos === 'fixed' || pos === 'sticky') return false;
  }
  // Siempre sobre un borde que se vea (dueño, 12/12: "está en el aire en algunos casos"): fotos y filas de botones
  // pasan; el resto, solo con línea o fondo propio.
  if (el.tagName === 'IMG' || el.matches(`${FILAS}, .hero-art, figure`)) return true;
  const cs = getComputedStyle(el);
  if (parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== 'none') return true;
  const vacio = (c: string) => c === 'transparent' || c === 'rgba(0, 0, 0, 0)';
  if (vacio(cs.backgroundColor)) return false;
  for (let p = el.parentElement; p; p = p.parentElement) {
    const f = getComputedStyle(p).backgroundColor;
    if (!vacio(f)) return f !== cs.backgroundColor;
  }
  return true;
}

type Aparicion = { accion: Accion; x: number; y: number; n: number; plan?: { path: string; titulo: string } };
type Festejo = { x: number; y: number };

type Obstaculo = { el: Element; r: Rect };

/**
 * Lo que Albus no puede tapar en la pantalla: botones, links, fotos, la cabecera y cada línea de texto (lo que miden
 * las letras, no la caja: al lado de un título corto o en el aire vacío de una tarjeta hay lugar). Se calcula una vez
 * por intento.
 */
function obstaculos(): Obstaculo[] {
  const vh = window.innerHeight;
  const out: Obstaculo[] = [];
  document.querySelectorAll(INTOCABLES).forEach((el) => {
    if (el.closest('.acomp')) return;
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.bottom > 0 && r.top < vh) out.push({ el, r });
  });
  const raiz = document.querySelector('main') ?? document.body;
  const textos = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  const rango = document.createRange();
  for (let n = textos.nextNode(); n; n = textos.nextNode()) {
    const el = n.parentElement;
    if (!el || !n.textContent?.trim()) continue;
    const caja = el.getBoundingClientRect();
    if (caja.bottom < 0 || caja.top > vh) continue;
    rango.selectNodeContents(n);
    for (const r of rango.getClientRects()) if (r.width > 0) out.push({ el, r });
  }
  return out;
}

/** Un lugar libre sobre el borde de arriba de `objetivo` para esta acción, en coordenadas de la página (o null). */
/** En la compu Albus es más grande: 64 px se pierden en una pantalla ancha. */
function escala(): number {
  const w = window.innerWidth;
  return w >= 1024 ? 1.5 : w >= 768 ? 1.25 : 1;
}

/** Filas de botones: el borde que se ve es el de los botones de la primera fila, no el de la caja que los junta. */
const FILAS = '.who-options, .choice-options, .hero-stats';

function bordeVisible(objetivo: Element, abajo: boolean): Rect | null {
  const r = objetivo.getBoundingClientRect();
  if (!objetivo.matches(FILAS)) return r;
  if (abajo) return null;
  const fila = [...objetivo.querySelectorAll(':scope > *')].map((h) => h.getBoundingClientRect()).filter((h) => h.width > 0 && Math.abs(h.top - r.top) < 6);
  if (!fila.length) return null;
  return { left: Math.min(...fila.map((h) => h.left)), right: Math.max(...fila.map((h) => h.right)), top: r.top, bottom: r.bottom };
}

function lugarAsomado(objetivo: Element, accion: Accion, todos: Obstaculo[]): { x: number; y: number } | null {
  const k = escala();
  const ancho = TAMANO[accion].ancho * k;
  const alto = TAMANO[accion].alto * k;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const abajo = accion === 'cuelga';
  const r = bordeVisible(objetivo, abajo);
  if (!r) return null;
  if (r.left < 0 || r.right > vw || (abajo ? r.bottom > vh * 0.8 : r.top > vh * 0.82)) return null;
  const cab = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0;
  // Sin contar el objetivo, lo que tiene adentro ni lo que lo envuelve.
  const occ = todos.filter((o) => !o.el.contains(objetivo) && !objetivo.contains(o.el)).map((o) => o.r);
  for (const x of posicionesEnBorde(r.left, r.right, ancho)) {
    const c: Rect = abajo
      ? { left: x, top: r.bottom, right: x + ancho, bottom: r.bottom + alto }
      : { left: x, top: r.top - alto, right: x + ancho, bottom: r.top };
    if (lugarLibre(c, occ, vw, vh, Math.max(0, cab) + 8)) return { x: x + window.scrollX, y: (abajo ? r.bottom : r.top - TAMANO[accion].alto) + window.scrollY };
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
  cuelga: { ojos: 'abierto', boca: 'abierta' },
} as const;

/** El plan de la tarjeta: su link propio y su título. */
function planDe(v: Element): { path: string; titulo: string } | undefined {
  const a = v.querySelector<HTMLAnchorElement>('a[href^="/"]');
  const titulo = (v.querySelector('h2, h3, h4')?.textContent ?? a?.textContent ?? '').trim();
  return a && titulo ? { path: a.getAttribute('href')!, titulo } : undefined;
}

function Asomada({ ap }: { ap: Aparicion }) {
  const [mimos, setMimos] = useState(0);
  const { ancho, alto } = TAMANO[ap.accion];
  // Más grande en pantallas grandes: se agranda desde el borde (abajo a la izquierda, o arriba si cuelga).
  const caja = { left: ap.x, top: ap.y, width: ancho, height: alto, '--k': escala() } as CSSProperties;
  const pose = mimos ? { ojos: 'feliz', boca: 'abierta' } as const : POSE[ap.accion];
  const titulo = typeof document === 'undefined' ? '' : (document.title.split(' | ')[0] ?? '');
  return (
    <div className={`acomp ap ap--${ap.accion}`} style={caja}>
      <div className="ap-ventana" aria-hidden="true">
        <span className="ap-gato">
          {ap.accion === 'cartel' && (
            <a
              className="ap-cartel"
              href={linkCartel(SITE_URL, ap.plan?.path ?? window.location.pathname, ap.plan?.titulo ?? titulo)}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={-1}
              data-ev="share"
              data-ev-type="albus"
              data-ev-id={ap.plan?.path ?? window.location.pathname}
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
          {/* Las patitas apoyadas en el borde. La cola es solo la del dibujo (Albus 2.0 la lleva en alto, 15/12/2026). */}
          <span className="ap-patas">
            <i />
            <i />
          </span>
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
  // Las apariciones de esta página (Layout lo vuelve a montar en cada una): cuando algo se ve, se asoma ahí.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const plan = planDePagina();
    const visibles = new Set<Element>();
    const usados = new Set<Element>();
    let i = 0;
    let ocupado = false;
    let fallos = 0;
    const hechas = new Set<Accion>();
    let proximo = performance.now() + 250 + Math.random() * 500;
    let reloj = 0;

    const intentar = () => {
      window.clearTimeout(reloj);
      if (ocupado || i >= plan.length) return;
      const falta = proximo - performance.now();
      // Un solo Albus a la vista: si hay uno fijo en pantalla, espera (19/12/2026).
      if (falta > 0 || document.hidden || hayAlbusALaVista(document, window.innerHeight, window.innerWidth)) {
        reloj = window.setTimeout(intentar, Math.max(falta, 150));
        return;
      }
      const pensada = plan[i];
      if (!pensada) return;
      // Si lo pensado no entra en lo que se ve (la mariposa y el cartel piden más lugar), después de un intento se
      // asoma igual con lo más chico: así aparece al menos 2 veces por página.
      // Lo que todavía no hizo en esta página va primero: que no repita.
      const chicas = (['cuelga', 'come', 'chusmea', 'asoma'] as Accion[])
        .filter((a) => a !== pensada)
        .sort(() => Math.random() - 0.5)
        .sort((a, b) => Number(hechas.has(a)) - Number(hechas.has(b)));
      const opciones: Accion[] = fallos > 0 ? [pensada, ...chicas] : [pensada];
      const nuevos = [...visibles].filter((v) => !usados.has(v));
      const lista = (nuevos.length ? nuevos : [...visibles]).sort(() => Math.random() - 0.5);
      let todos: Obstaculo[] | undefined;
      for (const accion of opciones) for (const v of lista) {
        // El cartel, solo sobre un plan; comparte ese plan.
        if (accion === 'cartel' && !v.matches(PLANES)) continue;
        const lugar = lugarAsomado(v, accion, (todos ??= obstaculos()));
        if (!lugar) continue;
        fallos = 0;
        usados.add(v);
        ocupado = true;
        hechas.add(accion);
        setAp({ accion, ...lugar, n: i, plan: accion === 'cartel' ? planDe(v) : undefined });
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
      vigilar();
      reloj = window.setTimeout(intentar, 800);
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
    // Lo que aparece después (resultados, más tarjetas) se suma cuando no encuentra lugar.
    const revisados = new WeakSet<Element>();
    function vigilar() {
      document.querySelectorAll(`${OBJETIVOS}, ${OBJETIVOS_EXTRA}`).forEach((o) => {
        if (revisados.has(o)) return;
        revisados.add(o);
        // Nunca en un anuncio (17/12/2026): que la mascota no parezca recomendar una marca.
        if (!o.closest('.anuncio') && sirve(o)) io.observe(o);
      });
    }
    vigilar();
    intentar();
    return () => {
      io.disconnect();
      window.clearTimeout(reloj);
    };
  }, []);

  // Festeja cuando guardás algo: salta arriba del aviso de "Guardado" y se va.
  useEffect(() => {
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
  }, []);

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
