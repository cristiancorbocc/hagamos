/* ---------- sonido ---------- */
const Sfx: React.FC = () => {
  const s = (t: number, src: string, v: number, key: string) => <Sequence key={key} from={Math.max(0, Math.round(t * FPS))}><Audio src={staticFile(src)} volume={v} /></Sequence>;
  const escenas = [INICIO.donde - 0.2, en('donde', 'y', 2), en('donde', 'otra'), en('donde', 'discusion'), en('h1', 'juan'), en('h1', 'con'), en('h1', 'y', 4), en('h1', 'entonces'), en('h1', 'ah'), en('h2', 'y'), en('h2', 'tiene'), en('h2', 'como'), en('h2', 'ese'), en('h3', 'y'), en('h3', 'eligen'), en('h3', 'hay'), en('h3', 'muchos'), en('h3', 'y', 4), en('h4', 'en'), en('h4', 'pero'), en('h4', 'y', 3), en('h5', 'escribe'), en('p2', 'tiene'), en('remate', 'y'), en('remate', 'fue')];
  return (
    <>
      {TOMAS.filter((x) => x.t > INICIO.donde - 0.5).map((x, i) => s(x.t - 0.08, 'barrido.wav', 0.2, 'w' + i))}
      {NUMS.map((x, i) => s(x.t, 'golpe.wav', 0.45, 'n' + i))}
      {LISTAS.map((x, i) => s(x.t, 'pop.wav', 0.5, 'l' + i))}
      {SELLOS.map((x, i) => s(x.t, 'sello.wav', 0.55, 's' + i))}
      {escenas.map((x, i) => s(x - 0.15, 'barrido.wav', 0.45, 'e' + i))}
      {VIAJES.map((v, i) => s(v.t + 1.05, 'golpe.wav', 0.7, 'v' + i))}
      {VIAJES.flatMap((v, i) => Array.from({ length: 9 }, (_, j) => s(v.t + 0.08 + j * 0.105, 'tic.wav', 0.32, `t${i}-${j}`)))}
      {CAP.map((c, i) => s(tNombre(c), 'golpe.wav', 0.6, 'k' + i))}
      {CAP.map((c, i) => s(INICIO[c.k] - 0.1, 'pop.wav', 0.5, 'kk' + i))}
      {[en('donde', 'recoleta'), en('donde', 'villa'), en('donde', 'colegiales'), en('donde', 'belgrano')].map((x, i) => s(x - 0.08, 'pop.wav', 0.45, 'ub' + i))}
      {Array.from({ length: 12 }, (_, i) => s(en('donde', 'entran') + i * 0.09, 'pop.wav', 0.3, 'st' + i))}
      {s(en('h1', 'caseron') - 0.1, 'golpe.wav', 0.6, 'cas')}
      {s(en('h1', 'tormenta') - 0.1, 'golpe.wav', 0.5, 'tor')}
      {s(en('h2', 'tres') - 0.05, 'golpe.wav', 0.7, 'tf')}
      {s(en('h3', '3') - 0.05, 'golpe.wav', 0.6, 'd3')}
      {[0, 0.12, 0.26].map((x, i) => s(en('h3', 'dinamita') - 0.1 + x, 'golpe.wav', 0.95, 'boom' + i))}{s(en('intro', 'dinamita') - 0.05, 'golpe.wav', 0.95, 'b1')}{s(en('intro', 'dinamita') + 0.1, 'golpe.wav', 0.8, 'b2')}
      {s(en('h4', 'sarmiento') - 0.05, 'golpe.wav', 0.85, 'est')}
      {s(en('h4', 'cimientos') - 0.05, 'sello.wav', 0.6, 'cim')}
      {OPCIONES.flatMap((o, i) => [s(alPulso(en('remate', o.q) - 0.2), 'pop.wav', 0.45, 'es' + i), s(alPulso(en('remate', o.w) - 0.05), 'golpe.wav', 0.5, 'en' + i)])}
      {s(en('remate', 'hoy') - 0.1, 'golpe.wav', 0.75, 'fin')}
      {s(INICIO.cierre - 0.15, 'barrido.wav', 0.5, 'cz')}
      {s(INICIO.remate - 0.25, 'barrido.wav', 0.5, 'el')}
    </>
  );
};

/* ---------- la película ---------- */
export const DocPalermo: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  return (
    <AbsoluteFill style={{ background: TIN }}>
      <Tomas t={t} />
      <Apertura t={t} />
      <Numero t={t} />
      <Lista t={t} />
      <Credito t={t} />
      <Sello t={t} />
      <Ubicacion t={t} /><Nombre t={t} />
      <Bajos t={t} /><Quinta t={t} /><Estanque t={t} /><Barco t={t} /><Dormitorio t={t} />
      <Exilio t={t} /><ParqueE t={t} /><Calendario t={t} /><Magnolia t={t} />
      <Seguia t={t} /><Eligen t={t} /><Dinamita t={t} /><Ladrillo t={t} /><Asado t={t} />
      <DormitorioB t={t} /><Monumento t={t} /><Excavan t={t} /><Vuelve t={t} />
      <ArrabalE t={t} /><Libro t={t} /><Carpas t={t} />
      <Ruta t={t} />
      <Hud t={t} />
      <Viaje t={t} />
      <Elegir t={t} />
      <Final t={t} />
      <Cierre t={t} />
      <Subtitulos t={t} />
      {BLOQUES.map((b) => <Sequence key={b.k} from={Math.round(INICIO[b.k] * FPS)}><Audio src={staticFile(`doc/w-${b.k}.mp3`)} /></Sequence>)}
      {['pix-road-584375.mp3', 'pix-road-584375.mp3', 'pix-afro-house-455843.mp3'].map((m, i) => {
        const a = TR[i] - ANTES[i], fin = i < 2 ? TR[i + 1] : DOC5_FIN;
        return <Sequence key={m + i} from={Math.round(a * FPS)} durationInFrames={Math.round((fin - a) * FPS)}><Cortina musica={m} desde={GOLPE[i] - ANTES[i]} fin={fin - a} /></Sequence>;
      })}
      <Sfx />
    </AbsoluteFill>
  );
};
export const DOC5_INFO = { INICIO, FIN: DOC5_FIN };

/** Miniatura 1280×720: la noche de la dinamita. */
export const PalermoMiniatura: React.FC = () => (
  <AbsoluteFill style={{ background: 'linear-gradient(180deg,#0d1030 0%,#7a3a4a 75%)', overflow: 'hidden' }}>
    <svg viewBox="0 0 1280 720" width={1280} height={720} style={{ position: 'absolute', inset: 0 }}><rect y={560} width={1280} height={200} fill="#3b5532" /><g transform="translate(850 130) scale(0.6)"><Arboleda seed="no" n={12} s={0.6} y={-20} /><Pasto c="#4a673d" c2="#3b5532" /><Caseron luz={0.9} cae={0.1} s={1.05} /><Explosion t={0.15} k={0} s={0.72} /><Gente seed="mi" n={9} x0={-560} x1={640} f={3} y={G + 150} brazo={0.9} s={1.05} /></g></svg>
    <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(18,18,18,0.96) 24%, rgba(18,18,18,0.6) 46%, rgba(18,18,18,0) 64%)' }} />
    <div style={{ position: 'absolute', left: 52, top: 44, fontFamily: F, fontWeight: 900 }}>
      <div style={{ display: 'inline-block', fontSize: 64, color: TIN, background: SOL, padding: '4px 20px 10px', borderRadius: 10 }}>PALERMO</div>
      <div style={{ marginTop: 16, fontSize: 138, lineHeight: 0.9, color: '#fff', letterSpacing: -7, textShadow: '0 6px 26px rgba(0,0,0,0.85)' }}>¿QUIÉN<br />VOLÓ<br />ESTA<br /><span style={{ color: SOL }}>CASA?</span></div>
    </div>
  </AbsoluteFill>
);
