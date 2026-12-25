/* ---------- Albus: un detalle que reacciona a la escena (dueño 25/12: «con personalidad… pero tiene que ser un detalle») ---------- */
const Albus: React.FC<{ x: number; y: number; S: number; f: number; p?: Record<string, unknown>; rot?: number; espejo?: boolean }> = ({ x, y, S, f, p, rot = 0, espejo }) => (
  <div style={{ position: 'absolute', left: x - S / 2, top: y - S * 0.96, width: S, height: S, transform: `rotate(${rot}deg) scaleX(${espejo ? -1 : 1})`, transformOrigin: '50% 96%' }}>
    <svg viewBox="0 0 400 400" width={S} height={S} style={{ overflow: 'visible', display: 'block' }} dangerouslySetInnerHTML={{ __html: albus2({ viento: 0.55 + 0.4 * Math.sin(f / 4), cola: 14 * Math.sin(f / 6), brazos: 'cruzados', ...p }).replace(/<ellipse cx="200" cy="384" rx="125" ry="16"[^>]*\/>/, '') }} />
  </div>
);
/** Mira la cúpula del Mercado: se asoma desde abajo, levanta la cabeza y señala. */
const AlbusMira: React.FC<{ t: number }> = ({ t }) => {
  const a = en('p2', 'mira') + 0.1, fin = en('p2', 'hierro') - 0.05;
  if (t < a || t > fin) return null;
  const e = res(t, a, 11) - ent(t, fin - 0.25, 0.25), f = t * FPS;
  return <Albus x={1640} y={1120 + 420 * (1 - e)} S={430} f={f} espejo p={{ cara: t < a + 0.7 ? 'ceja' : 'canchero', brazos: 'senala', brazoAng: -55 + 5 * Math.sin(f / 5), cabeza: -16 + 2 * Math.sin(f / 7), mirar: [7, -7], squash: 0.05 * Math.sin(f / 6) }} />;
};

/* ---------- dónde queda ---------- */
const Ubicacion: React.FC<{ t: number }> = ({ t }) => {
  const a = INICIO.donde - 0.35, z = en('donde', 'sur') - 0.25, pm = en('donde', 'plaza') - 0.1, ch = alPulso(en('donde', 'chico') - 0.1), df = en('donde', 'defensa') - 0.1, fin = en('donde', 'y', 3) - 0.1;
  if (t < a || t > fin) return null;
  const p = interpolate(t, [z, z + 1.3], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const lerp = (q: number, r: number) => q + (r - q) * p;
  const w = 1920 * Math.pow(300 / 1920, p) * 1.0, h = (w * 9) / 16, cx = lerp(180, 688), cy = lerp(505, 528);
  const vb = [cx - w / 2, cy - h / 2, w, h];
  const X = (x: number) => ((x - vb[0]) / w) * 1920, Y = (y: number) => ((y - vb[1]) / h) * 1080;
  const Et: React.FC<{ x: number; y: number; k: string; t0: number; fg?: string; bg?: string; s?: number }> = ({ x, y, k, t0, fg = '#fff', bg = TIN, s = 40 }) => <div style={{ position: 'absolute', left: X(x), top: Y(y), transform: `translate(-50%,-50%) scale(${res(t, t0)})`, fontFamily: F, fontWeight: 900, fontSize: s, color: fg, background: bg, padding: '4px 16px 8px', borderRadius: 10, whiteSpace: 'nowrap' }}>{k}</div>;
  const lineas = [[732, 497], [733, 523], [737, 561]];
  const largo = 66, dib = ent(t, df, 1.2), lat = 1 + 0.02 * Math.max(0, 1 - Math.abs(t - pulso(t)) / 0.12);
  return (
    <AbsoluteFill style={{ background: '#a9d3e8', clipPath: `circle(${ent(t, a, 0.35) * 125 * (1 - interpolate(t, [fin - 0.2, fin], [0, 1], clamp))}% at 50% 50%)`, overflow: 'hidden' }}>
      <svg viewBox={vb.join(' ')} width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {Object.entries(BARRIOS as Record<string, string>).map(([k, d]) => k === 'San Telmo' ? null : <path key={k} d={d} fill={k === 'Monserrat' || k === 'La Boca' ? '#fff' : '#ebe6da'} stroke="#b9b1a0" strokeWidth={2.5} vectorEffect="non-scaling-stroke" />)}
        <path d={(BARRIOS as Record<string, string>)['San Telmo']} fill={NAR} stroke={TIN} strokeWidth={7} vectorEffect="non-scaling-stroke" style={{ transformOrigin: '738px 534px', transform: `scale(${lat})` }} />
        <ellipse cx={744} cy={560} rx={4.6} ry={6.5} fill="#2c6b3f" opacity={res(t, en('donde', 'lezama') - 0.1)} />
        <polyline points={lineas.map((q) => q.join(',')).join(' ')} fill="none" stroke={SOL} strokeWidth={16} strokeLinecap="round" vectorEffect="non-scaling-stroke" strokeDasharray={`${largo * 6.4}`} strokeDashoffset={largo * 6.4 * (1 - dib)} opacity={t >= df ? 1 : 0} />
        {t >= pm && <circle cx={730} cy={455.6} r={2.6 * res(t, pm)} fill={SOL} stroke={TIN} strokeWidth={6} vectorEffect="non-scaling-stroke" />}
      </svg>
      {p < 0.2 && <Et x={738} y={470} k="SAN TELMO" t0={en('donde', 'san') - 0.1} fg={TIN} bg={SOL} s={50} />}
      {p > 0.9 && <>
        <Et x={690} y={482} k="MONSERRAT" t0={en('donde', 'monserrat') - 0.1} />
        <Et x={800} y={562} k="LA BOCA" t0={en('donde', 'boca') - 0.1} />
        <Et x={766} y={455.6} k="PLAZA DE MAYO" t0={pm + 0.1} fg={TIN} bg={SOL} />
        <Et x={771} y={522} k="CALLE DEFENSA" t0={df + 0.3} fg={TIN} bg={SOL} />
        <Et x={694} y={566} k="PARQUE LEZAMA" t0={en('donde', 'lezama')} bg="#2c6b3f" />
      </>}
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 800, background: 'linear-gradient(90deg, rgba(18,18,18,0.82) 70%, rgba(18,18,18,0))' }} />
      <div style={{ position: 'absolute', left: 100, top: 270, width: 640, fontFamily: F, fontWeight: 900, color: '#fff' }}>
        {t < ch ? <><span style={{ fontSize: 44, whiteSpace: 'nowrap', color: TIN, background: SOL, padding: '4px 18px 9px', borderRadius: 10 }}>{t < pm ? '¿DÓNDE QUEDA?' : 'A MENOS DE 1 KM'}</span><div style={{ marginTop: 24, fontSize: 104, lineHeight: 0.96, letterSpacing: -4 }}>{t < z ? <>BUENOS<br />AIRES</> : t < pm ? <>AL SUR<br />DEL<br />CENTRO</> : <>DE LA<br />PLAZA DE<br />MAYO</>}</div></>
          : t < df ? <><span style={{ fontSize: 44, whiteSpace: 'nowrap', color: TIN, background: SOL, padding: '4px 18px 9px', borderRadius: 10 }}>EL BARRIO MÁS CHICO</span><div style={{ marginTop: 20, fontSize: 280, lineHeight: 0.92, letterSpacing: -14, transform: `scale(${1.25 - 0.25 * ent(t, ch, 0.35)})`, transformOrigin: 'left center' }}>1,2</div><div style={{ fontSize: 76 }}>km cuadrados</div></>
          : <><span style={{ fontSize: 44, whiteSpace: 'nowrap', color: TIN, background: SOL, padding: '4px 18px 9px', borderRadius: 10 }}>DE PUNTA A PUNTA</span><div style={{ marginTop: 24, fontSize: 104, lineHeight: 0.96, letterSpacing: -4 }}>LA CALLE<br />DEFENSA</div></>}
      </div>
      <div style={{ position: 'absolute', right: 24, top: 20, fontFamily: F, fontWeight: 700, fontSize: 18, color: TIN, opacity: 0.6 }}>Mapa: datos abiertos de la Ciudad</div>
    </AbsoluteFill>
  );
};

/** El río llegaba hasta donde hoy pasa Paseo Colón: el agua se retira y aparece la avenida. */
const Rio: React.FC<{ t: number }> = ({ t }) => {
  const a = alPulso(en('donde', 'porque') - 0.1), hoy = en('donde', 'hoy') - 0.1, fin = INICIO.h1 - 1.2;
  const s = interpolate(t, [hoy, hoy + 0.9], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const xb = 1330 + 60 * Math.sin(t * 0.8) + s * 900, yb = 640 + Math.sin(t * 2.4) * 12;
  const ola = (y: number, v: number) => `M${780 + s * 1100},${y} ${Array.from({ length: 16 }, (_, i) => `q40,${-18 * Math.cos(t * v + i)} 80,0`).join(' ')} V1080 H${780 + s * 1100} Z`;
  return (
    <Escena t={t} a={a} fin={fin} bg="#f7d9a6">
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        <circle cx={1730} cy={360} r={110} fill={SOL} />
        <path d="M0,650 H1920 V1080 H0 Z" fill="#8a5a2b" />
        <g opacity={s}><rect x={860} y={650} width={1060} height={62} fill="#444" /><path d="M880,681 H1920" stroke={SOL} strokeWidth={8} strokeDasharray="60 40" />
          {[0, 1, 2].map((i) => { const cx = 900 + ((i * 380 + t * 420) % 1150); return <g key={i} transform={`translate(${cx} 640)`}><path d="M-70,0 V-30 L-42,-34 L-22,-62 H34 L54,-34 L72,-30 V0 Z" fill={[NAR, PAPEL, SOL][i]} stroke={TIN} strokeWidth={8} /><circle cx={-38} r={16} fill={TIN} /><circle cx={42} r={16} fill={TIN} /></g>; })}</g>
        <g transform={`translate(${xb} ${yb}) rotate(${Math.sin(t * 1.9) * 3})`}>
          <path d="M-210,0 H220 L160,96 H-150 Z" fill="#5b3a1c" stroke={TIN} strokeWidth={10} /><path d="M-90,0 V-300 M70,0 V-340" stroke={TIN} strokeWidth={14} />
          <path d="M-84,-290 Q20,-200 -84,-60 Z M76,-326 Q210,-210 76,-60 Z" fill={PAPEL} stroke={TIN} strokeWidth={9} /><path d="M70,-340 l64,16 l-64,18 Z" fill={NAR} />
        </g>
        <path d={ola(690, 3)} fill="#4a9bd1" /><path d={ola(760, 2.2)} fill="#2f7fb5" />
        {[0, 1, 2].map((i) => <g key={i} transform={`translate(${110 + i * 215} 650)`}><rect width={180} height={210 - i * 30} y={-210 + i * 30} fill={i % 2 ? '#fff' : PAPEL} stroke={TIN} strokeWidth={9} /><path d={`M-14,${-210 + i * 30} H194`} stroke={NAR} strokeWidth={18} /><rect x={30} y={-150 + i * 20} width={36} height={56} fill={TIN} /><rect x={110} y={-86} width={44} height={86} fill="#2c6b3f" stroke={TIN} strokeWidth={6} /></g>)}
      </svg>
      <Titulo color={TIN} top={105} size={110}>{t < hoy ? 'EL RÍO LLEGABA HASTA ACÁ' : 'HOY ES PASEO COLÓN'}</Titulo>
      <div style={{ position: 'absolute', left: 120, top: 700, fontFamily: F, fontWeight: 900, fontSize: 44, color: '#fff' }}>SAN TELMO</div>
    </Escena>
  );
};

/** 1985: bajo los escombros aparece el túnel del arroyo, y Albus baja a mirar con una linterna. */
const Tunel: React.FC<{ t: number }> = ({ t }) => {
  const a = alPulso(en('h5', 'saca') - 0.1), tu = en('h5', 'tuneles') - 0.25, ag = en('h5', 'arroyo') - 0.1, fin = en('h5', 'y', 3) - 0.1;
  const f = t * FPS, saca = interpolate(t, [a + 0.2, tu], [0, 1], clamp), abre = ent(t, tu, 0.6);
  const cae = interpolate(t, [tu + 0.25, tu + 0.7], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) }), golpe = t > tu + 0.7 ? Math.max(0, 0.22 * Math.exp(-(t - tu - 0.7) * 7) * Math.cos((t - tu - 0.7) * 22)) : 0;
  const cam = interpolate(t, [tu + 1.1, tu + 2.3], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) }), camina = cam > 0 && cam < 1;
  const xA = 700 + 420 * cam, yA = 905 - 520 * (1 - cae) - (camina ? Math.abs(Math.sin(f * 0.5)) * 18 : 0);
  return (
    <Escena t={t} a={a} fin={fin} bg="#f7d9a6">
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        <g transform="translate(560 400)"><rect y={-290} width={800} height={290} fill={PAPEL} stroke={TIN} strokeWidth={12} /><path d="M-24,-290 H824" stroke={NAR} strokeWidth={26} />{[60, 230, 520, 690].map((x) => <rect key={x} x={x} y={-215} width={76} height={150} fill={TIN} />)}<rect x={365} y={-200} width={100} height={200} fill="#2c6b3f" stroke={TIN} strokeWidth={9} /></g>
        <path d="M0,400 H1920 V1080 H0 Z" fill="#7a4d22" />
        <g opacity={abre}><path d="M330,930 V700 C330,540 1590,540 1590,700 V930 Z" fill="#241710" stroke="#c1603a" strokeWidth={44} strokeDasharray="70 8" /></g>
        <path d="M600,650 V400 H800 V650 Z" fill="#241710" opacity={abre} />
        {t > ag && <path d={`M352,${905 - 34 * ent(t, ag, 0.8)} ${Array.from({ length: 15 }, (_, i) => `q41,${-14 * Math.cos(t * 5 + i)} 81,0`).join(' ')} V930 H352 Z`} fill="#4a9bd1" />}
        {t < tu + 0.2 && Array.from({ length: 34 }, (_, i) => { const q = Math.max(0, saca * 1.25 - (i % 9) / 30), k = q > 0.35 ? (q - 0.35) * 1.6 : 0; return <rect key={i} x={620 + ((i * 83) % 660) + k * (i % 2 ? 1100 : -1100)} y={430 + ((i * 47) % 150) - k * 900 + k * k * 700} width={70 + (i % 3) * 18} height={44} rx={8} fill={['#c1603a', '#a99c86', '#5b3a1c'][i % 3]} stroke={TIN} strokeWidth={7} transform={`rotate(${i * 31 + k * 200} ${650 + ((i * 83) % 660)} ${450 + ((i * 47) % 150)})`} />; })}
      </svg>
      {t > tu + 0.2 && <>
        <div style={{ position: 'absolute', left: xA + 78, top: yA - 330, width: Math.min(620, 1562 - xA - 78), height: 400, background: 'linear-gradient(90deg, rgba(255,222,120,0.75), rgba(255,222,120,0))', clipPath: 'polygon(0 44%, 100% 0, 100% 100%, 0 56%)', opacity: cae >= 1 ? 1 : 0, transform: `rotate(${4 * Math.sin(f / 9)}deg)`, transformOrigin: '0 50%' }} />
        <Albus x={xA} y={yA} S={300} f={f} rot={cae < 1 ? -14 : camina ? 5 : 0} p={{ cara: cae < 1 ? 'gana' : cam >= 1 && t < tu + 3.2 ? 'ceja' : t > ag + 1.2 && t < ag + 1.45 ? 'guino' : 'canchero', brazos: cae < 1 ? 'dosPunos' : 'senala', brazoAng: 4 * Math.sin(f / 9), squash: golpe, viento: cae < 1 ? 1 : 0.4, cabeza: camina ? 3 * Math.sin(f / 3) : -6, mirar: [9, 1] }} />
      </>}
      <div style={{ position: 'absolute', left: 60, top: 440, width: 1800, textAlign: 'left', fontFamily: F, fontWeight: 900, fontSize: 74, letterSpacing: -3, color: '#fff' }}>{t < tu ? 'ESCOMBROS…' : t < ag - 0.7 ? '¡TÚNELES!' : <span style={{ color: SOL }}>¡EL ARROYO!</span>}</div>
    </Escena>
  );
};

/** La misma casa, dos vidas: una familia rica y unas treinta familias. */
const DosVidas: React.FC<{ t: number }> = ({ t }) => {
  const a = alPulso(en('h5', 'familia') - 0.35), b = alPulso(en('h5', 'termino') - 0.05), n = en('h5', '30') - 0.15, fin = en('h5', 'hoy') - 0.1;
  const c = Math.min(30, Math.max(0, Math.floor(interpolate(t, [n, n + 0.8], [0, 30], clamp))));
  const Fam = ({ x, y, k, col }: { x: number; y: number; k: number; col: string }) => <g transform={`translate(${x} ${y}) scale(${k})`}>{[[-50, 116, TIN], [0, 104, col], [44, 66, TIN]].map(([q, h, cc]) => <g key={q} transform={`translate(${q} 0)`}><circle cy={-(h as number)} r={16} fill={cc as string} /><path d={`M-20,0 V${-(h as number) + 40} Q0,${-(h as number) + 10} 20,${-(h as number) + 40} V0 Z`} fill={cc as string} /></g>)}</g>;
  return (
    <Escena t={t} a={a} fin={fin} bg={PAPEL}>
      <div style={{ position: 'absolute', left: 110, top: 120, fontFamily: F, fontWeight: 900, color: TIN }}><span style={{ fontSize: 60, background: SOL, padding: '4px 20px 10px', borderRadius: 10 }}>HACIA 1830</span><div style={{ fontSize: 118, letterSpacing: -5, lineHeight: 1.1, marginTop: 16 }}>1 FAMILIA</div></div>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}><Fam x={450} y={800} k={2.5 * res(t, a + 0.2)} col={NAR} /></svg>
      <div style={{ position: 'absolute', left: 960 + 1000 * (1 - ent(t, b, 0.35)), top: 0, bottom: 0, width: 960, background: TIN }}>
        <div style={{ position: 'absolute', left: 80, top: 120, fontFamily: F, fontWeight: 900, color: '#fff' }}><span style={{ fontSize: 60, color: TIN, background: SOL, padding: '4px 20px 10px', borderRadius: 10 }}>CONVENTILLO</span><div style={{ fontSize: 118, letterSpacing: -5, lineHeight: 1.1, marginTop: 16, whiteSpace: 'nowrap' }}>{c ? <><span style={{ color: NAR }}>{c}</span> FAMILIAS</> : ''}</div></div>
        <svg viewBox="0 0 960 1080" style={{ position: 'absolute', inset: 0 }}>{Array.from({ length: c }, (_, i) => <g key={i} transform={`translate(${115 + (i % 10) * 82} ${570 + Math.floor(i / 10) * 125})`}><rect x={-37} y={-94} width={74} height={104} rx={8} fill="#ffe39a" /><Fam x={2} y={2} k={0.55} col={[NAR, '#2c6b3f', '#2b5f8a'][i % 3]} /></g>)}</svg>
      </div>
    </Escena>
  );
};
