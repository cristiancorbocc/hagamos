import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { trackEvent } from '../analytics/analytics';
import { CONTACT_EMAIL } from '../config/site';
import { achicarFoto, type FotoLista } from '../places/fotoFormulario';
import {
  ERRORES_EVENTO,
  ERROR_GENERICO_EVENTO,
  EVENTO_API,
  FORMULARIO_EVENTO_ACTIVO,
  PERMISO_EVENTO,
  pareceEmailEvento,
  pareceLinkPublico,
} from '../events/publicaEvento';
import './MejorarFicha.css';

type Campo = 'nombre' | 'cuando' | 'lugar' | 'direccion' | 'barrio' | 'caba' | 'link' | 'quien' | 'email' | 'permiso';
type Fase = 'abierto' | 'enviando' | 'listo';
type Achicar = (archivo: File) => Promise<FotoLista>;

const ORDEN: readonly Campo[] = ['nombre', 'cuando', 'lugar', 'direccion', 'barrio', 'caba', 'link', 'quien', 'email', 'permiso'];
const ev = (label: string) => trackEvent('publica_evento', { content_type: 'form', label });

/** Formulario "Publicá tu evento gratis". `activo` y `achicar` se cambian solo en los tests (jsdom no tiene canvas). */
export function PublicaEvento({ activo = FORMULARIO_EVENTO_ACTIVO, achicar = achicarFoto }: { activo?: boolean; achicar?: Achicar }) {
  const uid = useId();
  const abiertoEn = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);
  const listoRef = useRef<HTMLHeadingElement>(null);
  const [fase, setFase] = useState<Fase>('abierto');
  const [imagen, setImagen] = useState<FotoLista | null>(null);
  const [leyendo, setLeyendo] = useState(false);
  const [errores, setErrores] = useState<Partial<Record<Campo | 'imagen', string>>>({});
  const [errorGeneral, setErrorGeneral] = useState('');

  useEffect(() => {
    abiertoEn.current = Date.now();
  }, []);
  useEffect(() => {
    if (fase === 'listo') listoRef.current?.focus();
  }, [fase]);

  const limpiar = (c: Campo | 'imagen') => setErrores((e) => (e[c] ? { ...e, [c]: undefined } : e));

  if (!activo) {
    return (
      <section className="detail-section mejorar-ficha" aria-labelledby={`${uid}-titulo`}>
        <h2 id={`${uid}-titulo`}>Mandanos tu evento</h2>
        <p>
          Escribinos a <strong>{CONTACT_EMAIL}</strong> con el nombre, el día y la hora, el lugar con la dirección, un link público y, si
          tenés, el flyer.
        </p>
      </section>
    );
  }

  async function elegirImagen(archivo: File | undefined) {
    if (!archivo) return;
    limpiar('imagen');
    setLeyendo(true);
    try {
      setImagen(await achicar(archivo));
    } catch {
      setErrores((e) => ({ ...e, imagen: ERRORES_EVENTO.foto }));
    }
    setLeyendo(false);
  }

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    const texto = (k: string) => String(datos.get(k) ?? '').trim();
    const nuevos: Partial<Record<Campo, string>> = {};
    if (texto('nombre').length < 3) nuevos.nombre = ERRORES_EVENTO.nombre;
    if (texto('cuando').length < 4) nuevos.cuando = ERRORES_EVENTO.cuando;
    if (texto('lugar').length < 2) nuevos.lugar = ERRORES_EVENTO.lugar;
    if (texto('direccion').length < 4) nuevos.direccion = ERRORES_EVENTO.direccion;
    if (texto('barrio').length < 3) nuevos.barrio = ERRORES_EVENTO.barrio;
    if (datos.get('caba') !== 'si') nuevos.caba = ERRORES_EVENTO.caba;
    if (!pareceLinkPublico(texto('link'))) nuevos.link = ERRORES_EVENTO.link;
    if (texto('quien').length < 2) nuevos.quien = ERRORES_EVENTO.quien;
    if (!pareceEmailEvento(texto('email'))) nuevos.email = ERRORES_EVENTO.email;
    if (datos.get('autorizo') !== 'si') nuevos.permiso = ERRORES_EVENTO.permiso;
    setErrores(nuevos);
    setErrorGeneral('');
    const primero = ORDEN.find((c) => nuevos[c]);
    if (primero) {
      formRef.current?.querySelector<HTMLElement>(`[data-campo="${primero}"]`)?.focus();
      return;
    }
    const cuerpo = new FormData();
    for (const k of ['nombre', 'cuando', 'lugar', 'direccion', 'barrio', 'caba', 'link', 'quien', 'email', 'comentario', 'autorizo', 'web']) cuerpo.set(k, texto(k));
    cuerpo.set('t', String(Date.now() - abiertoEn.current));
    if (imagen) cuerpo.append('imagen', imagen.blob, 'evento.jpg');
    setFase('enviando');
    try {
      const r = await fetch(EVENTO_API, { method: 'POST', body: cuerpo });
      const j = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!r.ok || !j.ok) throw new Error(j.error ?? 'envio');
      setFase('listo');
      ev('enviado');
    } catch (err) {
      const codigo = err instanceof Error ? err.message : 'envio';
      setErrorGeneral(ERRORES_EVENTO[codigo] ?? ERROR_GENERICO_EVENTO);
      setFase('abierto');
      ev(`error_${codigo}`.slice(0, 40));
    }
  }

  if (fase === 'listo') {
    return (
      <section className="detail-section mejorar-ficha mejorar-ficha__listo" aria-labelledby={`${uid}-listo`}>
        <h2 id={`${uid}-listo`} ref={listoRef} tabIndex={-1}>
          Recibimos tu evento
        </h2>
        <p>
          Lo revisamos y lo confirmamos en una fuente pública. Si lo podemos publicar, te escribimos con el link. Si falta algún dato, te lo
          pedimos por mail. Si no lo ves, buscalo en Spam o en Promociones.
        </p>
      </section>
    );
  }

  const enviando = fase === 'enviando';
  const idError = (c: Campo | 'imagen') => `${uid}-${c}-error`;
  const describe = (c: Campo, ayuda?: string) => [ayuda, errores[c] ? idError(c) : undefined].filter(Boolean).join(' ') || undefined;
  const error = (c: Campo | 'imagen') =>
    errores[c] ? (
      <p className="mejorar-ficha__error" id={idError(c)}>
        {errores[c]}
      </p>
    ) : null;
  const texto = (c: Exclude<Campo, 'caba' | 'permiso'>, etiqueta: string, extra: { max: number; ayuda?: string; ejemplo?: string; auto?: string; tipo?: string; modo?: 'email' | 'url' }) => (
    <div className="mejorar-ficha__campo">
      <label htmlFor={`${uid}-${c}`}>{etiqueta}</label>
      <input
        id={`${uid}-${c}`}
        name={c}
        type={extra.tipo ?? 'text'}
        inputMode={extra.modo}
        data-campo={c}
        maxLength={extra.max}
        placeholder={extra.ejemplo}
        autoComplete={extra.auto ?? 'off'}
        aria-invalid={!!errores[c]}
        aria-describedby={describe(c, extra.ayuda ? `${uid}-${c}-ayuda` : undefined)}
        onInput={() => limpiar(c)}
      />
      {extra.ayuda && (
        <p className="mejorar-ficha__ayuda" id={`${uid}-${c}-ayuda`}>
          {extra.ayuda}
        </p>
      )}
      {error(c)}
    </div>
  );

  return (
    <section className="detail-section mejorar-ficha" aria-labelledby={`${uid}-titulo`}>
      <h2 id={`${uid}-titulo`}>Contanos tu evento</h2>
      <form ref={formRef} className="mejorar-ficha__form" onSubmit={enviar} noValidate aria-busy={enviando}>
        {texto('nombre', 'Nombre del evento', { max: 120 })}
        {texto('cuando', 'Día y hora', { max: 200, ayuda: 'Si hay más de una fecha, ponelas todas.', ejemplo: 'Sábado 20/12, 21 h' })}
        {texto('lugar', 'Sala o lugar', { max: 120 })}
        <div className="mejorar-ficha__fila">
          {texto('direccion', 'Dirección', { max: 150, auto: 'street-address', ejemplo: 'Calle y altura' })}
          {texto('barrio', 'Barrio', { max: 60 })}
        </div>
        <div className="mejorar-ficha__campo">
          <label className="mejorar-ficha__permiso">
            <input type="checkbox" name="caba" value="si" data-campo="caba" aria-invalid={!!errores.caba} aria-describedby={describe('caba')} onChange={() => limpiar('caba')} />
            <span>El evento es en la Ciudad de Buenos Aires (CABA).</span>
          </label>
          {error('caba')}
        </div>
        {texto('link', 'Link público', {
          max: 300,
          modo: 'url',
          ejemplo: 'https://… o instagram.com/…',
          ayuda: 'La web, la boletería o el Instagram del lugar o de quien organiza: ahí confirmamos el evento.',
        })}
        <div className="mejorar-ficha__fila">
          {texto('quien', 'Tu nombre', { max: 80, auto: 'name' })}
          {texto('email', 'Tu mail', { max: 120, tipo: 'email', modo: 'email', auto: 'email', ejemplo: 'hola@tusala.com.ar' })}
        </div>

        <fieldset className="mejorar-ficha__campo" aria-describedby={describe('imagen' as Campo, `${uid}-imagen-ayuda`)}>
          <legend>
            Imagen o flyer <span className="mejorar-ficha__opcional">(opcional)</span>
          </legend>
          <p className="mejorar-ficha__ayuda" id={`${uid}-imagen-ayuda`}>
            Una sola, en JPG o PNG. Si no la tenés, la buscamos en la web oficial.
          </p>
          <ul className="mejorar-ficha__miniaturas">
            {imagen ? (
              <li>
                <img src={imagen.vista} alt="Imagen del evento" width={96} height={96} />
                <button type="button" className="mejorar-ficha__quitar" aria-label="Quitar la imagen" disabled={enviando} onClick={() => setImagen(null)}>
                  ×
                </button>
              </li>
            ) : (
              <li>
                <label className="mejorar-ficha__sumar">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
                    className="visually-hidden"
                    data-campo="imagen"
                    disabled={enviando || leyendo}
                    onChange={(e) => {
                      const archivo = e.currentTarget.files?.[0];
                      e.currentTarget.value = '';
                      void elegirImagen(archivo);
                    }}
                  />
                  <span className="mejorar-ficha__mas" aria-hidden="true">
                    +
                  </span>
                  <span>{leyendo ? 'Preparando…' : 'Elegir imagen'}</span>
                </label>
              </li>
            )}
          </ul>
          {error('imagen')}
        </fieldset>

        <div className="mejorar-ficha__campo">
          <label htmlFor={`${uid}-comentario`}>
            Algo más <span className="mejorar-ficha__opcional">(opcional)</span>
          </label>
          <textarea id={`${uid}-comentario`} name="comentario" rows={3} maxLength={800} placeholder="De qué trata, para quién es, si es gratis o con entrada" />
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
            <span>{PERMISO_EVENTO}</span>
          </label>
          {error('permiso')}
        </div>

        {errorGeneral && (
          <p className="mejorar-ficha__error" role="alert">
            {errorGeneral} Si sigue fallando, escribinos a {CONTACT_EMAIL} con los datos del evento.
          </p>
        )}

        <div className="mejorar-ficha__acciones">
          <button type="submit" className="btn btn--primary" disabled={enviando || leyendo}>
            {enviando ? 'Enviando…' : 'Enviar mi evento'}
          </button>
        </div>
        <p className="visually-hidden" role="status">
          {enviando ? 'Enviando el evento' : ''}
        </p>
      </form>
    </section>
  );
}
