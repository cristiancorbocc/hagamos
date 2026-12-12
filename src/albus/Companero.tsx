/**
 * Albus compañero: pasea, juega con la pelotita, se sube a una tarjeta (a veces a comer), deja huellitas, festeja
 * cuando guardás un plan y se duerme si dejás el sitio quieto. Una escena por página, a un momento al azar.
 *
 * Reglas (dueño, 11/12/2026: "no es el foco, es solamente un detalle"): nunca tapa un botón, un link, un crédito de
 * foto ni un campo (`lugarLibre` contra `INTOCABLES`); lo que cruza la pantalla no recibe toques; con
 * `prefers-reduced-motion` solo aparece quieto arriba de una tarjeta; "Que Albus descanse" (pie) lo apaga.
 * Se baja aparte y solo en el navegador (Layout lo monta cuando la página ya cargó): no suma peso a la primera visita.
 */
import './companero.css';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { trackEvent } from '../analytics/analytics';
import { AlbusDibujo, type BocaAlbus, type OjosAlbus, type PataAlbus } from './AlbusDibujo';
import {
  AREA_ENVOLTORIO,
  EVENTO_DESCANSA,
  INTOCABLES,
  PROB_APARECE,
  SEG_SIESTA,
  descansa,
  elegirEscena,
  lugarLibre,
  type Escena,
  type Rect,
} from './escenas';

const W = 56;
const H = 60;

type Pose = { ojos?: OjosAlbus; boca?: BocaAlbus; pata?: PataAlbus };
type Aparicion =
  | { tipo: 'paseo'; izq: boolean }
  | { tipo: 'pelota'; izq: boolean }
  | { tipo: 'tarjeta' | 'come'; x: number; y: number }
  | { tipo: 'huellas'; x: number; y: number }
  | { tipo: 'siesta'; x: number; y: number }
  | { tipo: 'festeja'; x: number; y: number };

const quieto = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/** Rectángulos que Albus no puede tapar, en coordenadas de la ventana. */
function ocupados(): Rect[] {
  const vh = window.innerHeight;
  const out: Rect[] = [];
  document.querySelectorAll(INTOCABLES).forEach((el) => {
    if (el.closest('.acomp')) return;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.bottom < 0 || r.top > vh) return;
    if (r.width * r.height > AREA_ENVOLTORIO) return;
    out.push(r);
  });
  return out;
}

/** Un rincón libre arriba de la foto de una tarjeta que se esté viendo (o null). */
function lugarEnTarjeta(): { x: number; y: number } | null {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const occ = ocupados();
  const fotos = [...document.querySelectorAll('main .card-photo, main .escapada-card__media')].filter((f) => {
    const r = f.getBoundingClientRect();
    return r.width >= 90 && r.top > vh * 0.12 && r.bottom < vh * 0.85;
  });
  for (const f of fotos.sort(() => Math.random() - 0.5)) {
    const r = f.getBoundingClientRect();
    const candidatos: Rect[] = [
      { left: r.right - W - 10, top: r.top + 8, right: r.right - 10, bottom: r.top + 8 + H },
      { left: r.left + 10, top: r.top + 8, right: r.left + 10 + W, bottom: r.top + 8 + H },
      { left: r.right - W - 10, top: r.bottom - H - 6, right: r.right - 10, bottom: r.bottom - 6 },
    ];
    const libre = candidatos.find((c) => lugarLibre(c, occ, vw, vh));
    if (libre) return { x: libre.left + window.scrollX, y: libre.top + window.scrollY };
  }
  return null;
}

/** Un rincón libre abajo de la pantalla para la siesta (fijo a la ventana). */
function rinconLibre(): { x: number; y: number } | null {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const abajo = vw < 768 ? 64 + 12 : 16; // la barra de abajo del celular
  const occ = ocupados();
  const candidatos: Rect[] = [
    { left: vw - W - 16, top: vh - abajo - H, right: vw - 16, bottom: vh - abajo },
    { left: 16, top: vh - abajo - H, right: 16 + W, bottom: vh - abajo },
  ];
  const c = candidatos.find((k) => lugarLibre(k, occ, vw, vh));
  return c ? { x: c.left, y: c.top } : null;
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

/** El gato tocable: si lo tocás, ronronea (corazoncitos) y festeja un ratito. */
function Gato({ pose, clase, escena }: { pose: Pose; clase?: string; escena: string }) {
  const [mimos, setMimos] = useState(0);
  const p: Pose = mimos ? { ojos: 'feliz', boca: 'abierta', pata: 'saluda' } : pose;
  return (
    <button
      type="button"
      className={`acomp-gato${mimos ? ' acomp-gato--mimos' : ''}${clase ? ` ${clase}` : ''}`}
      tabIndex={-1}
      aria-hidden="true"
      onClick={() => {
        setMimos((n) => n + 1);
        trackEvent('albus', { label: 'toque', item_id: escena });
        window.setTimeout(() => setMimos(0), 1600);
      }}
    >
      <AlbusDibujo {...p} />
      {mimos > 0 && <Corazones key={mimos} />}
    </button>
  );
}

function Huellas({ n, izq, dur }: { n: number; izq: boolean; dur: number }) {
  return (
    <>
      {Array.from({ length: n }, (_, k) => {
        const frac = (k + 0.5) / n;
        const st: CSSProperties = { left: `${frac * 100}%`, animationDelay: `${(izq ? 1 - frac : frac) * dur}s` };
        return <i key={k} className={`acomp-huella${k % 2 ? ' acomp-huella--b' : ''}`} style={st} />;
      })}
    </>
  );
}

export default function Companero() {
  const [ap, setAp] = useState<Aparicion | null>(null);
  const [sale, setSale] = useState(false);
  const [apagado, setApagado] = useState(descansa);
  const siestaUsada = useRef(false);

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

  // Una escena por página, entre 3 y 8 segundos después de llegar (Layout lo vuelve a montar en cada página).
  useEffect(() => {
    if (apagado || Math.random() > PROB_APARECE) return;
    const t = window.setTimeout(
      () => {
        if (document.hidden) return;
        const enTarjeta = lugarEnTarjeta();
        const escena: Escena = quieto() ? 'tarjeta' : elegirEscena(Math.random(), enTarjeta !== null);
        if ((escena === 'tarjeta' || escena === 'come') && enTarjeta) setAp({ tipo: escena, ...enTarjeta });
        else if (escena === 'huellas') {
          // Por el margen de la página (izquierdo o derecho), donde no hay texto ni botones.
          const main = document.querySelector('main');
          const r = main?.getBoundingClientRect();
          const pad = main ? parseFloat(getComputedStyle(main).paddingLeft) || 0 : 16;
          const margen = Math.max(14, (r?.left ?? 0) + pad);
          const derecha = Math.random() < 0.5;
          const x = derecha ? window.innerWidth - margen / 2 - 7 : margen / 2 - 7;
          setAp({ tipo: 'huellas', x: Math.max(1, x), y: window.scrollY + window.innerHeight * 0.18 });
        } else if (escena === 'paseo' || escena === 'pelota') setAp({ tipo: escena, izq: Math.random() < 0.5 });
        else return;
        trackEvent('albus', { label: 'aparece', item_id: escena });
      },
      3000 + Math.random() * 5000,
    );
    return () => window.clearTimeout(t);
  }, [apagado]);

  // Cuánto dura cada escena; después se va.
  useEffect(() => {
    if (!ap || ap.tipo === 'siesta') return;
    const dura = { paseo: 12000, pelota: 11000, tarjeta: 14000, come: 12000, huellas: 26000, festeja: 2600 }[ap.tipo];
    const t1 = window.setTimeout(() => setSale(true), dura - 600);
    const t2 = window.setTimeout(() => {
      setAp(null);
      setSale(false);
    }, dura);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [ap]);

  // Siesta: si la persona deja el sitio quieto un rato, Albus se acurruca en un rincón libre; cualquier movimiento lo despierta.
  useEffect(() => {
    if (apagado || quieto()) return;
    let t = 0;
    let ultimo = performance.now();
    const armar = () => {
      ultimo = performance.now();
      window.clearTimeout(t);
      t = window.setTimeout(() => {
        // Seguro: solo si de verdad pasó el rato quieto (un reloj que dispara antes no lo duerme).
        if (performance.now() - ultimo < SEG_SIESTA * 1000 - 100) return armar();
        if (siestaUsada.current || document.hidden) return;
        const r = rinconLibre();
        if (!r) return;
        siestaUsada.current = true;
        setSale(false);
        setAp((prev) => prev ?? { tipo: 'siesta', ...r });
      }, SEG_SIESTA * 1000);
    };
    const despierta = () => {
      setAp((prev) => (prev?.tipo === 'siesta' ? null : prev));
      armar();
    };
    armar();
    const evs = ['scroll', 'pointerdown', 'keydown'] as const;
    evs.forEach((e) => window.addEventListener(e, despierta, { passive: true }));
    return () => {
      window.clearTimeout(t);
      evs.forEach((e) => window.removeEventListener(e, despierta));
    };
  }, [apagado]);

  // Festeja cuando guardás algo: se sube al aviso de "Guardado".
  useEffect(() => {
    if (apagado) return;
    const alTocar = (ev: MouseEvent) => {
      const b = (ev.target as Element | null)?.closest?.('button[aria-pressed]');
      if (!b) return;
      window.setTimeout(() => {
        if (b.getAttribute('aria-pressed') !== 'true') return;
        const toast = document.querySelector('.toast--visible');
        if (!toast) return;
        const r = toast.getBoundingClientRect();
        setSale(false);
        setAp({ tipo: 'festeja', x: Math.max(8, r.left + 12), y: r.top - H + 6 });
        trackEvent('albus', { label: 'festeja', item_id: 'guardar' });
      }, 80);
    };
    document.addEventListener('click', alTocar, true);
    return () => document.removeEventListener('click', alTocar, true);
  }, [apagado]);

  if (!ap || apagado) return null;
  const fuera = sale ? ' acomp-sale' : '';

  if (ap.tipo === 'paseo') {
    return (
      <div className={`acomp acomp--fijo acomp--banda${ap.izq ? ' acomp--izq' : ''}`} aria-hidden="true">
        <Huellas n={9} izq={ap.izq} dur={11} />
        <span className="acomp-camina">
          <AlbusDibujo ojos="abierto" />
        </span>
      </div>
    );
  }
  if (ap.tipo === 'pelota') {
    return (
      <div className={`acomp acomp--fijo acomp--banda acomp--juega${ap.izq ? ' acomp--izq' : ''}`} aria-hidden="true">
        <span className="acomp-pelota">
          <i />
        </span>
        <span className="acomp-camina">
          <AlbusDibujo ojos="abierto" pata="senala" boca="abierta" />
        </span>
      </div>
    );
  }
  if (ap.tipo === 'huellas') {
    return (
      <div className={`acomp acomp--fondo${fuera}`} style={{ left: ap.x, top: ap.y }} aria-hidden="true">
        {Array.from({ length: 14 }, (_, k) => (
          <i key={k} className={`acomp-huella${k % 2 ? ' acomp-huella--b' : ''}`} style={{ top: k * 34, animationDelay: `${k * 0.3}s` }} />
        ))}
      </div>
    );
  }
  if (ap.tipo === 'siesta') {
    return (
      <div className="acomp acomp--fijo acomp--siesta" style={{ left: ap.x, top: ap.y }}>
        <span className="acomp-zzz" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <Gato pose={{ ojos: 'cerrado' }} escena="siesta" />
      </div>
    );
  }
  if (ap.tipo === 'festeja') {
    return (
      <div className={`acomp acomp--fijo acomp--festeja${fuera}`} style={{ left: ap.x, top: ap.y }} aria-hidden="true">
        <AlbusDibujo ojos="feliz" boca="abierta" pata="saluda" />
        <Corazones />
      </div>
    );
  }
  // Arriba de una tarjeta: mira para los costados, parpadea y mueve la cola; o come de su platito.
  return (
    <div className={`acomp acomp--${ap.tipo} acomp-entra${fuera}`} style={{ left: ap.x, top: ap.y }}>
      {ap.tipo === 'come' && <span className="acomp-plato" aria-hidden="true" />}
      <Gato pose={ap.tipo === 'come' ? { ojos: 'feliz' } : { ojos: 'abierto' }} escena={ap.tipo} />
    </div>
  );
}
