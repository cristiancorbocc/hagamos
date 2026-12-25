/* ---------- sonido ---------- */
const Sfx: React.FC = () => {
  const s = (t: number, src: string, v: number, key: string) => <Sequence key={key} from={Math.max(0, Math.round(t * FPS))}><Audio src={staticFile(src)} volume={v} /></Sequence>;
  const escenas = [INICIO.donde - 0.2, en('h1', 'muchos'), en('h1', 'y', 3), en('h2', 'pero'), en('h2', 'tomas'), en('h3', 'unos'), en('h3', 'dice'), en('h4', 'en'), en('h4', 'lleva'), en('h4', 'a'), en('h4', 'compra'), en('h5', 'ese'), en('remate', 'ataud')];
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
      {[en('donde', 'san'), en('donde', 'barracas'), en('donde', 'puerto'), en('donde', 'avellaneda')].map((x, i) => s(x - 0.08, 'pop.wav', 0.45, 'ub' + i))}
      {s(en('donde', 'riachuelo') - 0.1, 'golpe.wav', 0.6, 'ch')}
      {s(en('h1', 'xeneize') - 0.05, 'golpe.wav', 0.6, 'xe')}
      {Array.from({ length: 6 }, (_, i) => s(en('h1', 'pintura') + i * 0.75, 'pop.wav', 0.4, 'pi' + i))}
      {s(en('h2', 'nadie') - 0.05, 'golpe.wav', 0.7, 'nf')}
      {s(en('h3', 'boca') - 0.05, 'golpe.wav', 0.7, 'bj')}
      {s(en('h3', 'azul') - 0.05, 'pop.wav', 0.6, 'az')}{s(en('h3', 'amarillo') - 0.05, 'pop.wav', 0.6, 'am')}
      {s(en('h4', 'cortado') + 0.1, 'golpe.wav', 0.6, 'co')}
      {[en('h4', 'escuela'), en('h4', 'museo'), en('h4', 'jardin')].map((x, i) => s(x - 0.05, 'pop.wav', 0.55, 're' + i))}
      {OPCIONES.flatMap((o, i) => [s(alPulso(en('remate', o.q) - 0.2), 'pop.wav', 0.45, 'es' + i), s(alPulso(en('remate', o.w) - 0.05), 'golpe.wav', 0.5, 'en' + i)])}
      {s(en('remate', 'dejo') - 0.1, 'golpe.wav', 0.75, 'fin')}
      {s(INICIO.cierre - 0.15, 'barrido.wav', 0.5, 'cz')}
      {s(INICIO.remate - 0.25, 'barrido.wav', 0.5, 'el')}
    </>
  );
};

/* ---------- la película ---------- */
export const DocLaBoca: React.FC = () => {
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
      <Ubicacion t={t} />
      <Zeneize t={t} />
      <Pintan t={t} />
      <Fuego t={t} />
      <Carta t={t} />
      <Banco t={t} />
      <Leyenda t={t} />
      <Orfanato t={t} />
      <Mitad t={t} />
      <Carbon t={t} />
      <Regala t={t} />
      <Comision t={t} /><Mascaron t={t} />
      <Ruta t={t} />
      <Hud t={t} />
      <Viaje t={t} />
      <Elegir t={t} />
      <Final t={t} />
      <Cierre t={t} />
      <Subtitulos t={t} />
      {BLOQUES.map((b) => <Sequence key={b.k} from={Math.round(INICIO[b.k] * FPS)}><Audio src={staticFile(`doc/w-${b.k}.mp3`)} /></Sequence>)}
      {['pix-road-584375.mp3', 'pix-road-584375.mp3', 'pix-afro-house-455843.mp3'].map((m, i) => {
        const a = TR[i] - ANTES[i], fin = i < 2 ? TR[i + 1] : DOC4_FIN;
        return <Sequence key={m + i} from={Math.round(a * FPS)} durationInFrames={Math.round((fin - a) * FPS)}><Cortina musica={m} desde={GOLPE[i] - ANTES[i]} fin={fin - a} /></Sequence>;
      })}
      <Sfx />
    </AbsoluteFill>
  );
};
export const DOC4_INFO = { INICIO, FIN: DOC4_FIN };

/** Miniatura 1280×720. */
export const LaBocaMiniatura: React.FC = () => (
  <AbsoluteFill style={{ background: TIN }}>
    <Img src={staticFile('doc/cm1.jpg')} style={{ position: 'absolute', left: 330, top: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'saturate(1.2) contrast(1.05)' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(18,18,18,1) 26%, rgba(18,18,18,0.72) 46%, rgba(18,18,18,0) 66%)' }} />
    <div style={{ position: 'absolute', left: 52, top: 44, fontFamily: F, fontWeight: 900 }}>
      <div style={{ display: 'inline-block', fontSize: 64, color: TIN, background: SOL, padding: '4px 20px 10px', borderRadius: 10 }}>LA BOCA</div>
      <div style={{ marginTop: 18, fontSize: 176, lineHeight: 0.9, color: '#fff', letterSpacing: -8, textShadow: '0 6px 26px rgba(0,0,0,0.75)' }}>¿QUIÉN<br />PINTÓ<br /><span style={{ color: SOL }}>LA BOCA?</span></div>
    </div>
  </AbsoluteFill>
);
