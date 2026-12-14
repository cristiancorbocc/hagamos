// Videos de Che, hagamos (Remotion). Todo sale del guion: remotion/guiones/<nombre>.json o el bloque "remotion" de una
// publicación de la cola. Tres plantillas (lista, versus, foco) y un look que cambia paleta, título y transición, para
// que no salgan todos iguales (dueño, 04/12/2026). Los cortes caen en los golpes de la música.
import React, { useEffect, useState } from 'react';
import { Audio } from '@remotion/media';
import { AbsoluteFill, continueRender, delayRender, interpolate, Sequence, spring, staticFile, useCurrentFrame } from 'remotion';
import { FPS, INK, LOOK_BASE, PALETAS, PAPER, duracion, golpe, inicios, tramos, volumenMusica, vozManda, type Foto, type Guion, type Look, type MapaReal, type Parada } from './marca';
import { Barrio, Corte, FotoViva, Golpe, latido, Logo, Recorrido, Resaltado, Sombra, Titulo, capaAttrs } from './piezas';
import { Antes, BadgeClima, BadgeGasto, BadgeHora, Evitar, Grano, Kicker, MiniMapa, Subtitulos, TARJETA_NUMERO_ALTO, TarjetaEditorial, Tratamiento } from './editorial';
import { ANCHO_TEXTO, altoRenglonTitulo, maquetaCierre, maquetaDato, maquetaParada, maquetaVersus, regionEscena } from './maqueta';
import { ZONA } from './zonas';
import { FotoEditada } from './ediciones';

/** Nombre de revista de cada formato editorial (etiqueta arriba del gancho). */
const FORMATO: Record<string, string> = { 'anti-plan': 'El Anti-Plan', 'micro-itinerario': 'Micro-Itinerario', duelo: 'El Duelo', zoom: 'Zoom', 'mapa-barrio': 'Mapa de barrio', clima: 'Según el clima', ranking: 'El Ranking', historia: 'La historia detrás', 'segun-con-quien': 'Según con quién vas', 'como-hacer': 'Cómo hacerlo bien', 'porteno-vs-turista': 'Porteño vs. turista', 'mito-verdad': '¿Mito o verdad?' };

const FUENTE = 'Archivo, sans-serif';
const sombraTexto = '0 6px 28px rgba(0,0,0,0.55)';
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
/** Tamaño de letra para que un renglón entre en el ancho (sin cortar palabras). */
// Zonas seguras (08/12/2026): el texto va de x=90 a x=ZONA.x2 (790 px, antes 900): los anchos de "entra" se escalan.
const ESCALA = ANCHO_TEXTO / 900;
const entra = (texto: string, max: number, ancho = 1500) => Math.min(max, Math.floor((ancho * ESCALA) / Math.max(1, texto.length)));
/** Centrado dentro de la zona (no del lienzo): a la derecha están los botones de cada red. */
const centroZona = { paddingLeft: ZONA.izq, paddingRight: ZONA.der } as const;
const FACTOR_LOOK = { bloque: 1.08, contorno: 1.14, sticker: 1.3 } as const;

/** Gancho: montaje (una foto por golpe), etiqueta, frase y remate. */
const Gancho: React.FC<{ g: Guion; look: Look; fotos: Foto[] }> = ({ g, look, fotos }) => {
  const frame = useCurrentFrame();
  // Región de la escena según la maqueta: con voz, el gancho no baja a la franja de los subtítulos.
  const region = regionEscena(Boolean(g.voz?.palabras.length), subsAbajo(look) ? 'abajo' : 'arriba', false);
  const padRegion = `${region.top}px ${ZONA.der}px ${1920 - region.bottom}px 90px`;
  const pal = PALETAS[look.paleta];
  const bpm = g.musica.bpm;
  const beat = golpe(1, bpm);
  const n = Math.floor(frame / beat);
  // Con voz respirada la frase del gancho la dice la voz y la muestra el karaoke de arriba: la portada lleva solo la
  // etiqueta del barrio y el momento, para que la misma frase nunca esté dos veces en pantalla (dueño, 06/12/2026).
  const soloEtiqueta = vozManda(g);
  if (soloEtiqueta)
    return (
      <AbsoluteFill>
        {fotos.length ? (
          <Sequence key={n} from={n * beat} durationInFrames={beat} layout="none">
            <Tratamiento>
              {look.edicion && look.edicion !== 'clasica' ? <FotoEditada edicion={look.edicion} foto={fotos[n % fotos.length]} dur={beat} indice={n} /> : <FotoViva foto={fotos[n % fotos.length]} dur={beat} beat={beat} zoom={look.transicion === 'zoom'} />}
            </Tratamiento>
            {n > 0 ? <Corte look={look} /> : null}
          </Sequence>
        ) : (
          <AbsoluteFill style={{ backgroundColor: INK }} />
        )}
        <AbsoluteFill style={{ backgroundColor: pal.velo }} />
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', fontFamily: FUENTE, ...centroZona, paddingTop: region.top, paddingBottom: 1920 - region.bottom }}>
          {/* Golpe gigante desde el cuadro 0 (dueño, 07/12/2026, benchmark de reels): la etiqueta es el golpe que dice la
              voz, en dos renglones si hace falta, y ya está entrando en el primer cuadro (desde -3). */}
          <Golpe desde={-3} capa="etiqueta">
            <div style={{ backgroundColor: pal.acento, color: pal.tintaAcento, fontWeight: 800, fontSize: Math.min(150, Math.floor((1700 * ESCALA) / Math.max(1, Math.ceil(g.gancho.etiqueta.length / 2))), Math.floor((ZONA.ancho - 178) / (0.74 * Math.max(1, ...g.gancho.etiqueta.split(/\s+/).map((w) => w.length))))), lineHeight: 1, letterSpacing: 4, textTransform: 'uppercase', textAlign: 'center', maxWidth: ZONA.ancho - 90, padding: '18px 44px', borderRadius: 22, transform: 'rotate(-4deg)' }}>
              {g.gancho.etiqueta}
            </div>
          </Golpe>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill>
      {fotos.length ? (
        <Sequence key={n} from={n * beat} durationInFrames={beat} layout="none">
          <Tratamiento>
            {look.edicion && look.edicion !== 'clasica' ? <FotoEditada edicion={look.edicion} foto={fotos[n % fotos.length]} dur={beat} indice={n} /> : <FotoViva foto={fotos[n % fotos.length]} dur={beat} beat={beat} zoom={look.transicion === 'zoom'} />}
          </Tratamiento>
          {n > 0 ? <Corte look={look} /> : null}
        </Sequence>
      ) : (
        <AbsoluteFill style={{ backgroundColor: INK }} />
      )}
      <AbsoluteFill style={{ backgroundColor: pal.velo }} />
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'flex-start', padding: padRegion, fontFamily: FUENTE }}>
        {g.formato && (FORMATO[g.formato] ?? g.formatoNombre) ? (
          <div style={{ marginBottom: 30 }}>
            <Kicker texto={FORMATO[g.formato] ?? g.formatoNombre ?? ''} />
          </div>
        ) : null}
        <Golpe desde={0} capa="etiqueta">
          <div style={{ backgroundColor: pal.acento, color: pal.tintaAcento, fontWeight: 800, fontSize: entra(g.gancho.etiqueta, 96, 1300), padding: '6px 34px', borderRadius: 18, transform: 'rotate(-4deg)', marginBottom: 34 }}>
            {g.gancho.etiqueta}
          </div>
        </Golpe>
        {g.gancho.lineas.map((l, k) => (
          <Golpe key={l} desde={golpe(1 + k, bpm)} capa="gancho-linea">
            <div style={{ color: PAPER, fontWeight: 800, fontSize: entra(l, 132), lineHeight: 1.02, letterSpacing: -3, textShadow: sombraTexto, whiteSpace: 'nowrap' }}>{l}</div>
          </Golpe>
        ))}
        <div style={{ marginTop: 30 }}>
          {g.gancho.remate.map((l, k) => (
            <Golpe key={l} desde={golpe(3 + k * 0.5, bpm)} style={{ marginTop: 10 }} capa="remate">
              <Resaltado desde={golpe(3 + k * 0.5, bpm) + 3} color={pal.remate} tinta={pal.tintaRemate} tamaño={entra(l, 92, 1400)}>
                <span style={{ fontWeight: 800 }}>{l}</span>
              </Resaltado>
            </Golpe>
          ))}
        </div>
        <div style={{ marginTop: 40, display: 'flex', gap: 18 }}>
          {/* Solo GRATIS en pantalla (dueño, 13/12/2026): ningún nivel de gasto estimado. */}
          {g.gasto === 'gratis' ? <BadgeGasto gasto={g.gasto} desde={golpe(4, bpm)} /> : null}
          {g.clima ? <BadgeClima tipo={g.clima.tipo} temp={g.clima.temp} desde={golpe(4, bpm)} /> : null}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Fotos de un bloque: una o dos, cortadas a mitad de bloque, con la transición del look. */
const Fotos: React.FC<{ fotos: Foto[]; dur: number; beat: number; look: Look }> = ({ fotos, dur, beat, look }) => {
  const mitad = Math.round(dur / 2 / beat) * beat;
  return (
    <>
      {fotos.map((f, k) => {
        const desde = fotos.length > 1 ? k * mitad : 0;
        const largo = fotos.length > 1 ? (k === 0 ? mitad : dur - mitad) : dur;
        return (
          <Sequence key={k} from={desde} durationInFrames={largo} layout="none">
            <Tratamiento>
              {look.edicion && look.edicion !== 'clasica' ? <FotoEditada edicion={look.edicion} foto={f} dur={largo} indice={k} /> : <FotoViva foto={f} dur={largo} beat={beat} zoom={look.transicion === 'zoom'} />}
            </Tratamiento>
            {look.edicion === 'collage' || look.edicion === 'persianas' ? null : <Corte look={look} />}
          </Sequence>
        );
      })}
    </>
  );
};

/**
 * Una parada: fotos (o, sin foto libre en 45 días, la tarjeta editorial con mini-mapa), barrio, hora sugerida,
 * "antes", el nombre grande, el porqué y qué evitar. Con voz no va el "Evitá" tachado (dueño, 07/12/2026: se
 * contradecía con la locución, que decía "Llevá mate y una lona" mientras la placa lo tachaba).
 */
/** Subtítulos abajo, estándar desde el 07/12/2026 (dueño); "arriba" queda solo si la pieza lo pide. */
const subsAbajo = (look: Look) => look.subtitulos !== 'arriba';

const BloqueParada: React.FC<{ p: Parada; bpm: number; dur: number; look: Look; n?: number; paradas?: Parada[]; ruta?: boolean; conRecorrido?: boolean; conVoz?: boolean; vozTexto?: string; nivel?: number; mapa?: MapaReal | null }> = ({ p, bpm, dur, look, n = 1, paradas, ruta = false, conRecorrido = false, conVoz = false, vozTexto = '', nivel = 0, mapa }) => {
  const beat = golpe(1, bpm);
  const pal = PALETAS[look.paleta];
  const tarjeta = !p.fotos.length;
  // Todo lo que va en esta escena se ubica UNA vez, en la maqueta (maqueta.ts): chips, "antes", título, porqué, mapa y la
  // franja de subtítulos no se pisan (dueño, 11/12/2026). Si no entra todo, se recorta en orden: mapa, porqué, título.
  const hayMapa = Boolean(mapa && (tarjeta ? p.coords : ruta && paradas?.some((x) => x.coords)));
  const m = maquetaParada({
    conVoz,
    vozTexto,
    subs: subsAbajo(look) ? 'abajo' : 'arriba',
    chip: Boolean(p.hora || p.barrio),
    chipHora: Boolean(p.hora),
    antes: p.antes,
    nombre: p.nombre,
    porque: p.porque,
    evitar: p.evitar,
    factorTitulo: FACTOR_LOOK[look.titulo],
    mapa: hayMapa ? (tarjeta ? 340 : 300) : 0,
    recorrido: conRecorrido,
    alturaFija: tarjeta ? TARJETA_NUMERO_ALTO : 0,
    nivel,
  });
  return (
    <AbsoluteFill data-escena={p.nombre} style={{ fontFamily: FUENTE }}>
      {!tarjeta ? (
        <>
          <Fotos fotos={p.fotos.slice(0, 2)} dur={dur} beat={beat} look={look} />
          <Sombra />
        </>
      ) : (
        <>
          <TarjetaEditorial p={{ ...p, porque: undefined }} n={n} pal={pal} paradas={paradas} oscuro={look.paleta === 'noche'} mapa={mapa} caja={m.mapa} arriba={m.region.top} regla={m.pilaTop - 22} />
          <Sombra fuerza={0.75} />
          <Corte look={look} />
        </>
      )}
      {!tarjeta && m.mapa && paradas ? (
        <div style={{ position: 'absolute', left: m.mapa.left, top: m.mapa.top }}>
          <MiniMapa mapa={mapa} paradas={paradas} actual={paradas.indexOf(p)} tamaño={m.mapa.width} />
        </div>
      ) : null}
      {/* La pila de texto se apoya sobre la franja de los subtítulos (con voz) o sobre el borde de la zona segura. */}
      <AbsoluteFill style={{ justifyContent: 'flex-end', padding: `0 ${ZONA.der}px ${m.pilaAbajo}px 90px` }}>
        {m.chips ? (
          <div style={{ marginBottom: m.chips.margen, display: 'flex', gap: 18, alignItems: 'center' }}>
            {p.hora ? <BadgeHora hora={p.hora} desde={golpe(1, bpm)} /> : null}
            <Barrio desde={golpe(1.5, bpm)} nombre={p.barrio} paleta={pal} />
          </div>
        ) : null}
        {m.kicker ? (
          <Golpe desde={golpe(0.5, bpm)} capa="kicker">
            <Antes lineas={m.kicker.lineas} tamaño={m.kicker.tamaño} />
          </Golpe>
        ) : null}
        <Golpe desde={golpe(1, bpm)} capa="titulo">
          {m.titulo.lineas.map((l) => (
            <div key={l} style={{ fontWeight: 800, letterSpacing: -4, lineHeight: 1.08, whiteSpace: 'nowrap', marginBottom: 8 }}>
              <Titulo desde={golpe(1, bpm)} beat={beat} texto={l} tamaño={m.titulo.tamaño} look={look} />
            </div>
          ))}
        </Golpe>
        {m.porque && p.porque ? (
          <Golpe desde={golpe(2.5, bpm)} style={{ marginTop: 18 }} capa="porque">
            <div style={{ color: PAPER, fontWeight: 700, fontSize: m.porque.tamaño, lineHeight: 1.18, textShadow: sombraTexto, maxWidth: ANCHO_TEXTO, display: '-webkit-box', WebkitLineClamp: m.porque.renglones, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{p.porque}</div>
          </Golpe>
        ) : null}
        {m.evitar && p.evitar ? (
          <div style={{ marginTop: 22 }}>
            <Evitar texto={p.evitar} desde={golpe(3.5, bpm)} />
          </div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Tamaño más grande (hasta `max`) cuyo renglón de título entra en `alto` px. */
const tamañoQueEntra = (max: number, alto: number, factor: number) => {
  let t = max;
  while (t > 24 && altoRenglonTitulo(t, factor) > alto) t -= 2;
  return t;
};

/** Versus, apertura: pantalla partida (A arriba, B abajo), "VS" al medio y la pregunta. */
const GanchoVersus: React.FC<{ g: Guion; look: Look }> = ({ g, look }) => {
  const frame = useCurrentFrame();
  const pal = PALETAS[look.paleta];
  const bpm = g.musica.bpm;
  const beat = golpe(1, bpm);
  const [a, b] = g.paradas;
  const vs = spring({ frame: frame - golpe(2, bpm), fps: FPS, config: { damping: 9, stiffness: 220 } });
  // Un solo plano vertical (maqueta.ts): el corte sube lo justo para que el nombre de B quepa entre el VS y los subtítulos.
  const mv = maquetaVersus(Boolean(g.voz?.palabras.length), subsAbajo(look) ? 'abajo' : 'arriba');
  const factor = FACTOR_LOOK[look.titulo];
  const mitad = (p: Parada, k: number) => {
    const region = k === 0 ? mv.nombreA : mv.nombreB;
    const tam = tamañoQueEntra(Math.min(entra(p.nombre, k === 0 ? 140 : 100, 1250), k === 0 ? 140 : 100), region.bottom - region.top, factor);
    const alto = altoRenglonTitulo(tam, factor);
    // A se apoya abajo de su región (justo encima del VS) y B arriba de la suya (justo debajo).
    const top = (k === 0 ? region.bottom - alto : region.top) - (k === 0 ? 0 : mv.corte);
    return (
      <Sequence from={golpe(k, bpm)} layout="none">
        <div style={{ position: 'absolute', left: 0, right: 0, top: k === 0 ? 0 : mv.corte, height: k === 0 ? mv.corte : 1920 - mv.corte, overflow: 'hidden' }}>
          {p.fotos[0] ? (
            <Tratamiento>
              <FotoViva foto={p.fotos[0]} dur={golpe(6, bpm)} beat={beat} zoom={look.transicion === 'zoom'} />
            </Tratamiento>
          ) : (
            <AbsoluteFill style={{ backgroundColor: k === 0 ? INK : '#2a1a14' }} />
          )}
          <Corte look={look} />
          <AbsoluteFill style={{ backgroundColor: pal.velo }} />
          <div style={{ position: 'absolute', left: 90, top, fontFamily: FUENTE }}>
            <Golpe desde={0} capa="titulo">
              <Titulo desde={0} beat={beat} texto={p.nombre} tamaño={tam} look={look} />
            </Golpe>
          </div>
        </div>
      </Sequence>
    );
  };
  return (
    <AbsoluteFill style={{ backgroundColor: INK, fontFamily: FUENTE }}>
      {mitad(a, 0)}
      {mitad(b, 1)}
      <div style={{ position: 'absolute', left: 0, right: 0, top: mv.corte - 8, height: 16, backgroundColor: pal.acento === INK ? PAPER : pal.acento, opacity: frame >= golpe(1, bpm) ? 1 : 0 }} />
      {frame >= golpe(2, bpm) ? (
        <div
          {...capaAttrs('vs', Math.abs(1 - vs) < 0.03)}
          style={{
            position: 'absolute',
            left: mv.vs.left,
            top: mv.vs.top,
            width: mv.vs.width,
            height: mv.vs.height,
            borderRadius: mv.vs.width / 2,
            backgroundColor: pal.remate,
            color: pal.tintaRemate,
            fontSize: 110,
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `scale(${vs * (1 + 0.06 * latido(frame, beat))}) rotate(${(1 - vs) * 90}deg)`,
            boxShadow: '0 12px 40px rgba(0,0,0,0.45)',
          }}
        >
          VS
        </div>
      ) : null}
      {vozManda(g) ? (
        // Con voz, la frase del gancho la dice la voz y la muestra el karaoke: acá va solo la etiqueta barrio · momento,
        // arriba del A y lejos de los subtítulos (dueño, 06/12/2026: nada dos veces en pantalla).
        g.gancho.etiqueta ? (
          <div style={{ position: 'absolute', left: ZONA.izq, right: ZONA.der, top: mv.etiqueta.top, display: 'flex', justifyContent: 'center' }}>
            <Golpe desde={0} capa="etiqueta">
              <div style={{ backgroundColor: pal.acento, color: pal.tintaAcento, fontWeight: 800, fontSize: Math.min(entra(g.gancho.etiqueta, 72, 900), 72), letterSpacing: 5, textTransform: 'uppercase', padding: '8px 32px', borderRadius: 16, transform: 'rotate(-3deg)', whiteSpace: 'nowrap' }}>
                {g.gancho.etiqueta}
              </div>
            </Golpe>
          </div>
        ) : null
      ) : (
        <div style={{ position: 'absolute', left: ZONA.izq, right: ZONA.der, top: mv.etiqueta.top, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {g.gancho.lineas.map((l, k) => (
            <Golpe key={l} desde={golpe(3 + k, bpm)} capa="gancho-linea">
              <div style={{ color: PAPER, fontWeight: 800, fontSize: Math.min(entra(l, 110), 110), letterSpacing: -2, textShadow: sombraTexto, whiteSpace: 'nowrap' }}>{l}</div>
            </Golpe>
          ))}
        </div>
      )}
    </AbsoluteFill>
  );
};

/** Versus, final: las dos mitades otra vez, con A y B latiendo por turnos, y la pregunta. */
const Duelo: React.FC<{ g: Guion; look: Look; golpes: number }> = ({ g, look, golpes }) => {
  const frame = useCurrentFrame();
  const pal = PALETAS[look.paleta];
  const bpm = g.musica.bpm;
  const beat = golpe(1, bpm);
  const turno = Math.floor(frame / beat) % 2;
  const mv = maquetaVersus(Boolean(g.voz?.palabras.length), subsAbajo(look) ? 'abajo' : 'arriba');
  return (
    <AbsoluteFill style={{ backgroundColor: INK, fontFamily: FUENTE }}>
      {g.paradas.slice(0, 2).map((p, k) => {
        const fila = k === 0 ? mv.filaA : mv.filaB;
        const top = k === 0 ? 0 : mv.corte;
        return (
          <div key={p.nombre} style={{ position: 'absolute', left: 0, right: 0, top, height: k === 0 ? mv.corte : 1920 - mv.corte, overflow: 'hidden' }}>
            {p.fotos.length ? <FotoViva foto={p.fotos.at(-1)!} dur={golpe(golpes, bpm)} beat={beat} /> : <AbsoluteFill style={{ backgroundColor: k === 0 ? INK : '#2a1a14' }} />}
            <AbsoluteFill style={{ backgroundColor: turno === k ? 'rgba(0,0,0,0.15)' : 'rgba(0,0,0,0.55)' }} />
            {/* La fila de A queda justo arriba de la pregunta y la de B justo debajo, ambas dentro de la zona y lejos de los subtítulos. */}
            <div {...capaAttrs('fila-duelo')} style={{ position: 'absolute', left: 90, top: fila.top - top, display: 'flex', alignItems: 'center', gap: 28 }}>
              <div
                style={{
                  width: fila.alto,
                  height: fila.alto,
                  borderRadius: fila.alto / 2,
                  backgroundColor: k === 0 ? pal.acento : pal.remate,
                  color: k === 0 ? pal.tintaAcento : pal.tintaRemate,
                  border: `6px solid ${PAPER}`,
                  boxSizing: 'border-box',
                  fontSize: k === 0 ? 110 : 90,
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: `scale(${turno === k ? 1 + 0.12 * latido(frame, beat) : 0.9})`,
                }}
              >
                {k === 0 ? 'A' : 'B'}
              </div>
              <div style={{ color: PAPER, fontSize: Math.min(entra(p.nombre, k === 0 ? 96 : 80, 1100), k === 0 ? 96 : 80), fontWeight: 800, letterSpacing: -2, textShadow: sombraTexto, whiteSpace: 'nowrap' }}>{p.nombre}</div>
            </div>
          </div>
        );
      })}
      <Corte look={look} />
      <div style={{ position: 'absolute', left: ZONA.izq, right: ZONA.der, top: mv.pregunta.top, height: mv.pregunta.height, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <Golpe desde={golpe(0.5, bpm)} capa="pregunta">
          <div style={{ backgroundColor: PAPER, color: INK, fontWeight: 800, fontSize: Math.min(entra(g.duelo?.pregunta ?? '', 120, 1300), 96), padding: '14px 40px', borderRadius: 20, transform: 'rotate(-2deg)', boxShadow: '0 12px 40px rgba(0,0,0,0.45)', whiteSpace: 'nowrap' }}>
            {g.duelo?.pregunta}
          </div>
        </Golpe>
      </div>
    </AbsoluteFill>
  );
};

/** Foco, un dato: foto a sangre, número grande y el dato. */
const Dato: React.FC<{ g: Guion; look: Look; i: number; dur: number }> = ({ g, look, i, dur }) => {
  const frame = useCurrentFrame();
  const pal = PALETAS[look.paleta];
  const bpm = g.musica.bpm;
  const beat = golpe(1, bpm);
  const p = g.paradas[0];
  const foto = p.fotos.length ? p.fotos[(i + 1) % p.fotos.length] : null;
  const texto = g.datos?.[i] ?? '';
  const sube = interpolate(frame, [golpe(0.5, bpm), golpe(0.5, bpm) + 8], [60, 0], clamp);
  const conVoz = Boolean(g.voz?.palabras.length);
  const m = maquetaDato({ conVoz, subs: subsAbajo(look) ? 'abajo' : 'arriba', texto, mapa: !foto && g.mapa && p.coords ? 340 : 0, alturaFija: foto ? 0 : TARJETA_NUMERO_ALTO, nivel: g.maqueta?.niveles?.[`dato${i}`] ?? 0 });
  return (
    <AbsoluteFill data-escena={`dato${i}`} style={{ fontFamily: FUENTE }}>
      {foto ? <Fotos fotos={[foto]} dur={dur} beat={beat} look={look} /> : <TarjetaEditorial p={{ ...p, porque: undefined }} n={i + 1} pal={pal} oscuro mapa={g.mapa} paradas={g.paradas} caja={m.mapa} arriba={m.chip.top + m.chip.height + 18} />}
      <Sombra fuerza={0.9} />
      <div style={{ position: 'absolute', top: m.chip.top, left: 90 }}>
        <Barrio desde={0} nombre={p.nombre} paleta={pal} />
      </div>
      {/* Con subtítulos abajo, el dato sube para dejarles su franja. */}
      <AbsoluteFill style={{ justifyContent: 'flex-end', padding: `0 ${ZONA.der}px ${m.pilaAbajo}px 90px` }}>
        <Golpe desde={0} style={{ marginBottom: 24 }} capa="numero-dato">
          <Titulo desde={0} beat={beat} texto={String(i + 1).padStart(2, '0')} tamaño={m.numero.tamaño} look={look} />
        </Golpe>
        <div {...capaAttrs('dato', frame >= golpe(0.5, bpm) + 8)} style={{ alignSelf: 'flex-start', color: PAPER, fontSize: m.texto.tamaño, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2, textShadow: sombraTexto, transform: `translateY(${sube}px)`, opacity: frame >= golpe(0.5, bpm) ? 1 : 0, maxWidth: ANCHO_TEXTO }}>
          {texto}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Cierre: la pantalla se pinta del color de la paleta, la frase entra de a golpes y aparece el sitio. */
const Cierre: React.FC<{ g: Guion; look: Look }> = ({ g, look }) => {
  const frame = useCurrentFrame();
  // Con voz respirada, la placa de marca aparece junto con "chehagamos punto com" (la escena arranca con esa frase).
  const marca = vozManda(g) ? 4 : golpe(3, g.musica.bpm);
  const pal = PALETAS[look.paleta];
  const bpm = g.musica.bpm;
  const sube = spring({ frame, fps: FPS, config: { damping: 18, stiffness: 140 } });
  const flecha = interpolate(frame, [golpe(2, bpm), golpe(3, bpm)], [-200, 0], clamp);
  // Después de entrar, todo late con la música para que la última pantalla no quede quieta.
  const pulso = 1 + 0.035 * latido(frame, golpe(1, bpm));
  const vaiven = Math.sin(frame / 9) * 14;
  const mc = maquetaCierre();
  return (
    <AbsoluteFill style={{ fontFamily: FUENTE }}>
      <AbsoluteFill style={{ backgroundColor: pal.cierre, transform: `translateY(${(1 - sube) * 100}%)` }} />
      <AbsoluteFill style={{ justifyContent: 'center', padding: `${mc.frase.top}px ${ZONA.der}px ${1920 - mc.frase.bottom}px 90px`, transform: `scale(${pulso})`, transformOrigin: '20% 50%' }}>
        {g.cierre.lineas.map((l, k) => (
          <Golpe key={l} desde={golpe(0.5 + k, bpm)} capa="cierre-linea">
            <div style={{ color: k === 0 ? pal.cierre1 : pal.cierre2, fontWeight: 800, fontSize: entra(l, 140, 1600), lineHeight: 1.02, letterSpacing: -4, whiteSpace: 'nowrap' }}>{l}</div>
          </Golpe>
        ))}
        <div style={{ marginTop: 40, opacity: frame >= golpe(2, bpm) ? 1 : 0, transform: `translateX(${flecha + (frame > golpe(3, bpm) ? vaiven : 0)}px)` }}>
          <svg width="150" height="90" viewBox="0 0 150 90" aria-hidden>
            <path d="M5 45h120M95 12l35 33-35 33" stroke={pal.cierre2} strokeWidth="14" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 1920 - mc.logo.bottom, ...centroZona }}>
        <Golpe desde={marca} style={{ scale: String(pulso), alignSelf: 'center' }} capa="logo">
          <Logo sitio={g.cierre.sitio} tinta={pal.logo} globo={pal.globo} puntos={pal.puntos} />
        </Golpe>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * Medidor del chequeo de choques (remotion/scripts/choques.mjs): solo con la prop `medir`. Espera la fuente, lee el
 * rectángulo de cada capa con data-capa y lo escribe en la consola del navegador, que el chequeo recoge.
 */
const Medidor: React.FC = () => {
  const frame = useCurrentFrame();
  const [h] = useState(() => delayRender('medir capas'));
  useEffect(() => {
    let vivo = true;
    const medir = () => {
      const capas = [...document.querySelectorAll('[data-capa]')].map((el) => {
        const r = el.getBoundingClientRect();
        return { c: el.getAttribute('data-capa'), e: el.closest('[data-escena]')?.getAttribute('data-escena') ?? null, listo: el.getAttribute('data-listo') !== '0', x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) };
      });
      console.log(`@@CAPAS@@${JSON.stringify({ frame, capas })}`);
      continueRender(h);
    };
    const esperar = (n: number) => {
      if (!vivo) return;
      if (document.fonts.check('800 40px Archivo') || n > 60) requestAnimationFrame(() => requestAnimationFrame(medir));
      else setTimeout(() => esperar(n + 1), 50);
    };
    esperar(0);
    return () => {
      vivo = false;
    };
  }, [frame, h]);
  return null;
};

export const Video: React.FC<{ g: Guion; medir?: boolean }> = ({ g, medir = false }) => {
  const frame = useCurrentFrame();
  const look = { ...LOOK_BASE, ...g.look };
  const plantilla = g.plantilla ?? 'lista';
  const bpm = g.musica.bpm;
  const total = duracion(g);
  const ps = inicios(g);
  // Cada parte en cuadros. Con voz respirada, la escena cambia justo cuando termina la pausa de la voz anterior;
  // sin voz, al compás. Largo = dónde empieza la siguiente menos dónde empieza esta (sin cuadros negros).
  const tr = tramos(g);
  const desde = (parte: string) => tr.find((x) => x.parte === parte)!.desde;
  const largo = (parte: string) => tr.find((x) => x.parte === parte)!.largo;
  // Cortes (para el whoosh): cada parte y la mitad de los bloques con dos fotos.
  const cortes = tr.slice(1).map((x) => x.desde);
  const esLista = plantilla === 'lista' || plantilla === 'ruta';
  if (esLista) g.paradas.forEach((p, i) => p.fotos.length > 1 && cortes.push(tr[i + 1].desde + Math.round(tr[i + 1].largo / 2 / golpe(1, bpm)) * golpe(1, bpm)));
  // Voz en off: la música baja mientras habla (ducking simple con las marcas por palabra).
  const voz = g.voz?.palabras.length ? g.voz : null;
  const vozTexto = voz ? voz.palabras.map((w) => w.w).join(' ') : '';
  const niveles = g.maqueta?.niveles ?? {};
  const habla = voz ? [Math.round((voz.palabras[0].t0 - 0.25) * FPS), Math.round((voz.palabras[voz.palabras.length - 1].t1 + 0.3) * FPS)] : null;
  const paradas = tr.filter((x) => x.parte.startsWith('parada'));
  const actual = paradas.filter((x) => frame >= x.desde).length - 1;
  const progreso = actual >= 0 ? (frame - paradas[actual].desde) / paradas[actual].largo : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: INK }}>
      <Sequence durationInFrames={largo('gancho')} name="Gancho">
        {plantilla === 'versus' ? <GanchoVersus g={g} look={look} /> : <Gancho g={g} look={look} fotos={g.gancho.fotos?.length ? g.gancho.fotos : plantilla === 'foco' ? g.paradas[0].fotos : g.paradas.flatMap((p) => p.fotos.slice(0, 1))} />}
      </Sequence>
      {esLista
        ? g.paradas.map((p, i) => (
            <Sequence key={p.nombre} from={desde(`parada${i}`)} durationInFrames={largo(`parada${i}`)} name={p.nombre}>
              <BloqueParada p={p} bpm={bpm} dur={largo(`parada${i}`)} look={look} n={i + 1} paradas={g.paradas} ruta={plantilla === 'ruta'} conRecorrido conVoz={Boolean(voz)} vozTexto={vozTexto} nivel={niveles[p.nombre] ?? 0} mapa={g.mapa} />
            </Sequence>
          ))
        : null}
      {esLista && actual >= 0 && frame < desde('cierre') ? <Recorrido total={g.paradas.length} actual={actual} progreso={progreso} /> : null}
      {plantilla === 'versus' ? (
        <>
          {(['a', 'b'] as const).map((k, i) => (
            <Sequence key={k} from={desde(k)} durationInFrames={largo(k)} name={g.paradas[i].nombre}>
              <BloqueParada p={g.paradas[i]} bpm={bpm} dur={largo(k)} look={look} conVoz={Boolean(voz)} vozTexto={vozTexto} nivel={niveles[g.paradas[i]!.nombre] ?? 0} mapa={g.mapa} />
            </Sequence>
          ))}
          <Sequence from={desde('duelo')} durationInFrames={largo('duelo')} name="Duelo">
            <Duelo g={g} look={look} golpes={ps.find((x) => x.parte === 'duelo')!.golpes} />
          </Sequence>
        </>
      ) : null}
      {plantilla === 'foco'
        ? (g.datos ?? []).map((_, i) => (
            <Sequence key={i} from={desde(`dato${i}`)} durationInFrames={largo(`dato${i}`)} name={`Dato ${i + 1}`}>
              <Dato g={g} look={look} i={i} dur={largo(`dato${i}`)} />
            </Sequence>
          ))
        : null}
      <Sequence from={desde('cierre')} name="Cierre">
        <Cierre g={g} look={look} />
      </Sequence>
      <Grano />
      {/* Abajo, en el cierre se ocultan: tapaban "chehagamos.com" y la placa ya lo dice (nada dos veces en pantalla). */}
      {voz && !(subsAbajo(look) && frame >= desde('cierre')) ? <Subtitulos palabras={voz.palabras} abajo={subsAbajo(look)} conRecorrido={esLista && frame >= tr[1]!.desde && frame < desde('cierre')} /> : null}
      {medir ? <Medidor /> : null}
      {medir ? null : (
        <>
      <Audio
        src={staticFile(`musica/${g.musica.id}.mp3`)}
        trimBefore={Math.round(g.musica.desde * FPS)}
        volume={(f) =>
          g.voz?.bloques?.length
            ? // Con voz: la música entra de golpe en el primer golpe del tema (sin fundido) y se apaga con la placa final.
              interpolate(f, [0, 1, total - 24, total], [0.85, 1, 1, 0], clamp) * volumenMusica(g, f / FPS)
            : interpolate(f, [0, 3, total - 20, total], [0, 0.9, 0.9, 0], clamp) * (habla && f >= habla[0] && f <= habla[1] ? 0.32 : 1)
        }
      />
      {voz ? <Audio src={staticFile(voz.archivo)} volume={1} /> : null}
      {vozManda(g) ? (
        // Boom de arranque (dueño, 06/12/2026): acento y whoosh sutil en el cuadro 0, junto con la voz y el golpe del tema.
        <Sequence durationInFrames={24} layout="none">
          <Audio src={staticFile('sfx/pop.wav')} volume={0.6} />
          <Audio src={staticFile('sfx/whoosh.wav')} volume={0.35} />
        </Sequence>
      ) : null}
      {vozManda(g) ? (
        // Cierre marcado: un golpe seco cuando entra la placa final con "Para innovar en tus planes…".
        <Sequence from={desde('cierre')} durationInFrames={20} layout="none">
          <Audio src={staticFile('sfx/pop.wav')} volume={0.55} />
        </Sequence>
      ) : null}
      {cortes.map((c) => (
        <Sequence key={`w${c}`} from={Math.max(0, c - 6)} durationInFrames={20} layout="none">
          <Audio src={staticFile('sfx/whoosh.wav')} volume={0.45} />
        </Sequence>
      ))}
        </>
      )}
    </AbsoluteFill>
  );
};
