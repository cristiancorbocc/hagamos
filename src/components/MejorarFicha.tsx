import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { trackEvent } from '../analytics/analytics';
import { CONTACT_EMAIL } from '../config/site';
import { Link } from '../router';
import { achicarFoto, type FotoLista } from '../places/fotoFormulario';
import {
  AVISO_VALIDACION,
  ERRORES_FICHA,
  ERROR_GENERICO,
  FICHA_API,
  FORMULARIO_FICHA_ACTIVO,
  MAX_FOTOS,
  MIN_FOTOS,
  PARA_LUGARES_PATH,
  PERMISO_FICHA,
  mejorarFichaMailto,
  pareceEmail,
} from '../places/mejorarFicha';
import './MejorarFicha.css';

type Lugar = { id: string; name: string };
type Campo = 'nombre' | 'apellido' | 'email' | 'fotos' | 'permiso';
type Fase = 'cerrado' | 'abierto' | 'enviando' | 'listo';

const ev = (id: string, label: string) => trackEvent('mejorar_ficha', { content_type: 'place', item_id: id, label });

/**
 * "¿Es tu lugar? Mejorar mi ficha" (dueño, 16/12/2026): un solo botón en la ficha que abre, ahí mismo, un formulario
 * corto con las fotos. Se manda sin salir del sitio y nada se publica hasta que el dueño confirma desde el mail del
 * lugar (ver src/places/mejorarFicha.ts e infra/fichas).
 */
type Achicar = (archivo: File) => Promise<FotoLista>;

/** `activo` y `achicar` se cambian solo en los tests (jsdom no tiene canvas). */
export function MejorarFicha({ lugar, activo = FORMULARIO_FICHA_ACTIVO, achicar = achicarFoto }: { lugar: Lugar; activo?: boolean; achicar?: Achicar }) {
  const [fase, setFase] = useState<Fase>('cerrado');
  if (!activo) return <CajaPorMail lugar={lugar} />;
  return (
    <section className="detail-section mejorar-ficha" aria-labelledby="mejorar-ficha-titulo">
      <h2 id="mejorar-ficha-titulo">¿Es tu lugar?</h2>
      {fase === 'cerrado' ? (
        <>
          <p>Sumá tus fotos y corregí los datos de {lugar.name}. La ficha es gratis y queda pública.</p>
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => {
              setFase('abierto');
              ev(lugar.id, 'abrir');
            }}
          >
            Mejorar mi ficha
          </button>
        </>
      ) : (
        <Formulario lugar={lugar} fase={fase} setFase={setFase} achicar={achicar} />
      )}
    </section>
  );
}

/** Mientras el Worker no esté en el aire: una sola forma, simple, de escribir. */
function CajaPorMail({ lugar }: { lugar: Lugar }) {
  return (
    <section className="detail-section mejorar-ficha" aria-labelledby="mejorar-ficha-titulo">
      <h2 id="mejorar-ficha-titulo">¿Es tu lugar?</h2>
      <p>
        Mandanos entre {MIN_FOTOS} y {MAX_FOTOS} fotos y corregí los datos de {lugar.name}. La ficha es gratis y queda
        pública. Escribinos a <strong>{CONTACT_EMAIL}</strong> con las fotos adjuntas.
      </p>
      <a className="btn btn--secondary" href={mejorarFichaMailto(lugar)} data-ev="mejorar_ficha" data-ev-type="place" data-ev-id={lugar.id} data-ev-label="mail">
        Escribir el mail
      </a>
      <p className="mejorar-ficha__nota">
        {AVISO_VALIDACION} <Link to={PARA_LUGARES_PATH}>Cómo cuidamos tu ficha</Link>
      </p>
    </section>
  );
}

function Formulario({ lugar, fase, setFase, achicar }: { lugar: Lugar; fase: Fase; setFase: (f: Fase) => void; achicar: Achicar }) {
  const uid = useId();
  const abiertoEn = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);
  const listoRef = useRef<HTMLHeadingElement>(null);
  const [fotos, setFotos] = useState<FotoLista[]>([]);
  const [leyendo, setLeyendo] = useState(false);
  const [errores, setErrores] = useState<Partial<Record<Campo, string>>>({});
  const [errorGeneral, setErrorGeneral] = useState('');
  const [enviado, setEnviado] = useState({ email: '', fotos: 0 });

  useEffect(() => {
    abiertoEn.current = Date.now();
    formRef.current?.querySelector<HTMLInputElement>('input[name="nombre"]')?.focus();
  }, []);
  useEffect(() => {
    if (fase === 'listo') listoRef.current?.focus();
  }, [fase]);

  const limpiar = (c: Campo) => setErrores((e) => (e[c] ? { ...e, [c]: undefined } : e));

  async function sumarFotos(archivos: File[]) {
    if (!archivos.length) return;
    limpiar('fotos');
    setLeyendo(true);
    const libres = MAX_FOTOS - fotos.length;
    const nuevas: FotoLista[] = [];
    let fallo = false;
    for (const a of archivos.slice(0, Math.max(0, libres))) {
      try {
        nuevas.push(await achicar(a));
      } catch {
        fallo = true;
      }
    }
    setFotos((fs) => [...fs, ...nuevas].slice(0, MAX_FOTOS));
    setLeyendo(false);
    if (fallo) setErrores((e) => ({ ...e, fotos: ERRORES_FICHA.foto }));
    else if (archivos.length > libres) setErrores((e) => ({ ...e, fotos: `Entran hasta ${MAX_FOTOS} fotos: sumamos las primeras.` }));
  }

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    const texto = (k: string) => String(datos.get(k) ?? '').trim();
    const nuevos: Partial<Record<Campo, string>> = {};
    if (!texto('nombre')) nuevos.nombre = 'Completá tu nombre.';
    if (!texto('apellido')) nuevos.apellido = 'Completá tu apellido.';
    if (!pareceEmail(texto('email'))) nuevos.email = ERRORES_FICHA.email;
    if (fotos.length < MIN_FOTOS) nuevos.fotos = `Sumá al menos ${MIN_FOTOS} fotos (te faltan ${MIN_FOTOS - fotos.length}).`;
    if (datos.get('autorizo') !== 'si') nuevos.permiso = ERRORES_FICHA.permiso;
    setErrores(nuevos);
    setErrorGeneral('');
    const primero = (['nombre', 'apellido', 'email', 'fotos', 'permiso'] as const).find((c) => nuevos[c]);
    if (primero) {
      formRef.current?.querySelector<HTMLElement>(`[data-campo="${primero}"]`)?.focus();
      return;
    }
    const cuerpo = new FormData();
    for (const k of ['nombre', 'apellido', 'email', 'datos', 'autorizo', 'web']) cuerpo.set(k, texto(k));
    cuerpo.set('id', lugar.id);
    cuerpo.set('t', String(Date.now() - abiertoEn.current));
    fotos.forEach((f, i) => cuerpo.append('fotos', f.blob, `foto-${i + 1}.jpg`));
    setFase('enviando');
    try {
      const r = await fetch(FICHA_API, { method: 'POST', body: cuerpo });
      const j = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!r.ok || !j.ok) throw new Error(j.error ?? 'envio');
      setEnviado({ email: texto('email'), fotos: fotos.length });
      setFase('listo');
      ev(lugar.id, 'enviado');
    } catch (err) {
      const codigo = err instanceof Error ? err.message : 'envio';
      setErrorGeneral(ERRORES_FICHA[codigo] ?? ERROR_GENERICO);
      setFase('abierto');
      ev(lugar.id, `error_${codigo}`.slice(0, 40));
    }
  }

  if (fase === 'listo') {
    return (
      <div className="mejorar-ficha__listo">
        <h3 ref={listoRef} tabIndex={-1}>
          Recibimos tus {enviado.fotos} fotos
        </h3>
        <p>
          Dentro de las próximas 24 horas te escribimos a <strong>{enviado.email}</strong> para confirmar que sos del
          lugar. Cuando respondas, tu ficha queda actualizada dentro de las 48 horas.
        </p>
        <p className="mejorar-ficha__nota">Si no lo ves, buscalo en Spam o en Promociones.</p>
      </div>
    );
  }

  const enviando = fase === 'enviando';
  const idError = (c: Campo) => `${uid}-${c}-error`;
  const describe = (c: Campo, ayuda?: string) => [ayuda, errores[c] ? idError(c) : undefined].filter(Boolean).join(' ') || undefined;
  const error = (c: Campo) =>
    errores[c] ? (
      <p className="mejorar-ficha__error" id={idError(c)}>
        {errores[c]}
      </p>
    ) : null;

  return (
    <form ref={formRef} className="mejorar-ficha__form" onSubmit={enviar} noValidate aria-busy={enviando}>
      <div className="mejorar-ficha__fila">
        <div className="mejorar-ficha__campo">
          <label htmlFor={`${uid}-nombre`}>Nombre</label>
          <input id={`${uid}-nombre`} name="nombre" data-campo="nombre" autoComplete="given-name" maxLength={60} aria-invalid={!!errores.nombre} aria-describedby={describe('nombre')} onInput={() => limpiar('nombre')} />
          {error('nombre')}
        </div>
        <div className="mejorar-ficha__campo">
          <label htmlFor={`${uid}-apellido`}>Apellido</label>
          <input id={`${uid}-apellido`} name="apellido" data-campo="apellido" autoComplete="family-name" maxLength={60} aria-invalid={!!errores.apellido} aria-describedby={describe('apellido')} onInput={() => limpiar('apellido')} />
          {error('apellido')}
        </div>
      </div>

      <div className="mejorar-ficha__campo">
        <label htmlFor={`${uid}-email`}>Mail del lugar</label>
        <input
          id={`${uid}-email`}
          name="email"
          type="email"
          inputMode="email"
          data-campo="email"
          autoComplete="email"
          maxLength={120}
          placeholder="hola@tulugar.com.ar"
          aria-invalid={!!errores.email}
          aria-describedby={describe('email', `${uid}-email-ayuda`)}
          onInput={() => limpiar('email')}
        />
        <p className="mejorar-ficha__ayuda" id={`${uid}-email-ayuda`}>
          El que figura en la web o en las redes del lugar: ahí te escribimos para confirmar que sos vos.
        </p>
        {error('email')}
      </div>

      <fieldset className="mejorar-ficha__campo" aria-describedby={describe('fotos', `${uid}-fotos-ayuda`)}>
        <legend>
          Fotos <span className="mejorar-ficha__cuenta">{fotos.length} de {MAX_FOTOS}</span>
        </legend>
        <p className="mejorar-ficha__ayuda" id={`${uid}-fotos-ayuda`}>
          Entre {MIN_FOTOS} y {MAX_FOTOS}: fachada, salón, platos o tragos. Horizontales y sin texto encima.
        </p>
        <ul className="mejorar-ficha__miniaturas">
          {fotos.map((f, i) => (
            <li key={f.vista}>
              <img src={f.vista} alt={`Foto ${i + 1}`} width={96} height={96} />
              <button type="button" className="mejorar-ficha__quitar" aria-label={`Quitar la foto ${i + 1}`} disabled={enviando} onClick={() => setFotos((fs) => fs.filter((_, j) => j !== i))}>
                ×
              </button>
            </li>
          ))}
          {fotos.length < MAX_FOTOS && (
            <li>
              <label className="mejorar-ficha__sumar">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
                  multiple
                  className="visually-hidden"
                  data-campo="fotos"
                  disabled={enviando || leyendo}
                  onChange={(e) => {
                    const archivos = [...(e.currentTarget.files ?? [])];
                    e.currentTarget.value = '';
                    void sumarFotos(archivos);
                  }}
                />
                <span className="mejorar-ficha__mas" aria-hidden="true">
                  +
                </span>
                <span>{leyendo ? 'Preparando…' : fotos.length ? 'Sumar más' : 'Elegir fotos'}</span>
              </label>
            </li>
          )}
        </ul>
        {error('fotos')}
      </fieldset>

      <div className="mejorar-ficha__campo">
        <label htmlFor={`${uid}-datos`}>
          Algo para corregir o sumar <span className="mejorar-ficha__opcional">(opcional)</span>
        </label>
        <textarea id={`${uid}-datos`} name="datos" rows={3} maxLength={1500} placeholder="Dirección, web, Instagram o qué hace distinto al lugar" />
      </div>

      {/* Trampa para robots: una persona no la ve ni la completa. */}
      <div className="visually-hidden" aria-hidden="true">
        <label>
          No completar
          <input name="web" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="mejorar-ficha__campo">
        <label className="mejorar-ficha__permiso">
          <input type="checkbox" name="autorizo" value="si" data-campo="permiso" aria-invalid={!!errores.permiso} aria-describedby={describe('permiso')} onChange={() => limpiar('permiso')} />
          <span>{PERMISO_FICHA}</span>
        </label>
        {error('permiso')}
      </div>

      {errorGeneral && (
        <p className="mejorar-ficha__error" role="alert">
          {errorGeneral} Si sigue fallando, escribinos a {CONTACT_EMAIL} con el link de esta ficha y las fotos.
        </p>
      )}

      <div className="mejorar-ficha__acciones">
        <button type="submit" className="btn btn--primary" disabled={enviando || leyendo}>
          {enviando ? 'Enviando…' : 'Enviar'}
        </button>
        <button type="button" className="btn btn--quiet" disabled={enviando} onClick={() => setFase('cerrado')}>
          Cancelar
        </button>
      </div>
      <p className="mejorar-ficha__nota">
        {AVISO_VALIDACION} <Link to={PARA_LUGARES_PATH}>Cómo cuidamos tu ficha</Link>
      </p>
      <p className="visually-hidden" role="status">
        {enviando ? 'Enviando el pedido' : ''}
      </p>
    </form>
  );
}
