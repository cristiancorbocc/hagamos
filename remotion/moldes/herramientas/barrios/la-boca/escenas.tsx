/* ---------- escenas dibujadas de La Boca ---------- */
const Albus: React.FC<{ x: number; y: number; S: number; f: number; p?: Record<string, unknown>; rot?: number; espejo?: boolean }> = ({ x, y, S, f, p, rot = 0, espejo }) => (
  <div style={{ position: 'absolute', left: x - S / 2, top: y - S * 0.96, width: S, height: S, transform: `rotate(${rot}deg) scaleX(${espejo ? -1 : 1})`, transformOrigin: '50% 96%' }}>
    <svg viewBox="0 0 400 400" width={S} height={S} style={{ overflow: 'visible', display: 'block' }} dangerouslySetInnerHTML={{ __html: albus2({ viento: 0.55 + 0.4 * Math.sin(f / 4), cola: 14 * Math.sin(f / 6), brazos: 'cruzados', ...p }).replace(/<ellipse cx="200" cy="384" rx="125" ry="16"[^>]*\/>/, '') }} />
  </div>
);
const SVG: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>{children}</svg>;
const Chip: React.FC<{ children: React.ReactNode; s?: number }> = ({ children, s = 44 }) => <span style={{ fontFamily: F, fontWeight: 900, fontSize: s, whiteSpace: 'nowrap', color: TIN, background: SOL, padding: '4px 18px 9px', borderRadius: 10 }}>{children}</span>;
const Piso: React.FC<{ y?: number; c?: string }> = ({ y = 800, c = '#4a4652' }) => <g><rect y={y} width={1920} height={400} fill={c} /><rect y={y} width={1920} height={22} fill="#b9ab96" /></g>;

/* ---------- dónde queda ---------- */
const RIACHUELO = 'M690.8 730.5L710.1 727L724 723.5L741.5 706L744 694.5L758 685.5L772 678.6L785 668.5L798.5 657L797 645L789 639.5L781 632L786 628.5L798 626.5L809 616.5L816.5 607.5L819.8 596L828 591.5L838 591.5L852 588';
const BOCA = [850, 588];
const PROVINCIA = 'M690.8 730.5L710.1 727L724 723.5L741.5 706L744 694.5L758 685.5L772 678.6L785 668.5L798.5 657L797 645L789 639.5L781 632L786 628.5L798 626.5L809 616.5L816.5 607.5L819.8 596L828 591.5L838 591.5L852 588 L880 596 L940 612 L1100 660 V1200 H560 V740 L640 758 Z';
const Ubicacion: React.FC<{ t: number }> = ({ t }) => {
  const a = INICIO.donde - 0.35, z = en('donde', 'sudeste') - 0.3, r = en('donde', 'mira') - 0.1, bo = alPulso(en('donde', 'es') - 0.1), fin = en('donde', 'por') - 0.1;
  if (t < a || t > fin) return null;
  const p = interpolate(t, [z, z + 1.3], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) }), q = interpolate(t, [r, r + 1], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const w = 1920 * Math.pow(530 / 1920, p) * (1 - 0.3 * q), h = (w * 9) / 16, cx = 180 + (716 - 180) * p + 74 * q, cy = 505 + (590 - 505) * p - 24 * q;
  const vb = [cx - w / 2, cy - h / 2, w, h], X = (x: number) => ((x - vb[0]) / w) * 1920, Y = (y: number) => ((y - vb[1]) / h) * 1080;
  const Et: React.FC<{ x: number; y: number; k: string; t0: number; fg?: string; bg?: string; s?: number }> = ({ x, y, k, t0, fg = '#fff', bg = TIN, s = 40 }) => <div style={{ position: 'absolute', left: X(x), top: Y(y), transform: `translate(-50%,-50%) scale(${res(t, t0)})`, fontFamily: F, fontWeight: 900, fontSize: s, color: fg, background: bg, padding: '4px 16px 8px', borderRadius: 10, whiteSpace: 'nowrap' }}>{k}</div>;
  const lat = 1 + 0.02 * Math.max(0, 1 - Math.abs(t - pulso(t)) / 0.12);
  return (
    <AbsoluteFill style={{ background: '#a9d3e8', clipPath: `circle(${ent(t, a, 0.35) * 125 * (1 - interpolate(t, [fin - 0.2, fin], [0, 1], clamp))}% at 50% 50%)`, overflow: 'hidden' }}>
      <svg viewBox={vb.join(' ')} width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <path d={PROVINCIA} fill="#d9d2c2" opacity={p} />
        {Object.entries(BARRIOS as Record<string, string>).map(([k, d]) => k === 'La Boca' ? null : <path key={k} d={d} fill={['San Telmo', 'Barracas', 'Puerto Madero'].includes(k) ? '#fff' : '#ebe6da'} stroke="#b9b1a0" strokeWidth={2.5} vectorEffect="non-scaling-stroke" />)}
        <path d={(BARRIOS as Record<string, string>)['La Boca']} fill={NAR} stroke={TIN} strokeWidth={7} vectorEffect="non-scaling-stroke" style={{ transformOrigin: '800px 590px', transform: `scale(${q > 0 ? 1 : lat})` }} />
        <path d={RIACHUELO} fill="none" stroke="#4a9bd1" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        <path d={RIACHUELO} fill="none" stroke="#1f6fae" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="420" strokeDashoffset={420 * (1 - ent(t, en('donde', 'riachuelo') - 0.2, 1.3))} />
        {t > bo && [0, 1].map((i) => { const u = ((t - bo) * 0.8 + i * 0.5) % 1; return <circle key={i} cx={BOCA[0]} cy={BOCA[1]} r={6 + 26 * u} fill="none" stroke={SOL} strokeWidth={8 * (1 - u)} vectorEffect="non-scaling-stroke" />; })}
      </svg>
      {p < 0.2 && <Et x={760} y={470} k="LA BOCA" t0={en('donde', 'la') - 0.1} fg={TIN} bg={SOL} s={54} />}
      {p > 0.9 && q < 0.05 && <><Et x={738} y={528} k="SAN TELMO" t0={en('donde', 'san') - 0.1} /><Et x={696} y={632} k="BARRACAS" t0={en('donde', 'barracas') - 0.1} /><Et x={812} y={492} k="PUERTO MADERO" t0={en('donde', 'puerto') - 0.1} /><Et x={822} y={660} k="AVELLANEDA" t0={en('donde', 'avellaneda') - 0.1} bg="#6b6355" /></>}
      {q > 0.9 && <><Et x={846} y={622} k="RIACHUELO" t0={en('donde', 'riachuelo') - 0.1} bg="#1f6fae" /><Et x={908} y={510} k="RÍO DE LA PLATA" t0={en('donde', 'plata') - 0.4} bg="#1f6fae" /><Et x={BOCA[0]} y={BOCA[1] - 24} k="LA BOCA" t0={bo} fg={TIN} bg={SOL} s={60} /></>}
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 760, background: 'linear-gradient(90deg, rgba(18,18,18,0.82) 70%, rgba(18,18,18,0))' }} />
      <div style={{ position: 'absolute', left: 100, top: 300, width: 600 }}><Chip>{t < en('donde', 'y', 3) - 0.1 ? '¿DÓNDE QUEDA?' : '¿Y EL NOMBRE?'}</Chip><div style={{ marginTop: 24, fontFamily: F, fontWeight: 900, fontSize: 90, lineHeight: 0.98, letterSpacing: -4, color: '#fff' }}>{t < z ? <>BUENOS<br />AIRES</> : t < en('donde', 'cruzas') - 0.1 ? <>AL<br />SUDESTE</> : t < en('donde', 'y', 3) - 0.1 ? <>DEL OTRO<br />LADO,<br />AVELLANEDA</> : t < bo ? <>MIRÁ<br />EL MAPA</> : <>LA BOCA<br />DEL RÍO</>}</div></div>
      <div style={{ position: 'absolute', right: 24, top: 20, fontFamily: F, fontWeight: 700, fontSize: 18, color: TIN, opacity: 0.6 }}>Mapa: datos abiertos de la Ciudad</div>
    </AbsoluteFill>
  );
};

/** Zeneize → xeneize: la primera letra se da vuelta. */
const Zeneize: React.FC<{ t: number }> = ({ t }) => {
  const a = alPulso(en('h1', 'muchos') - 0.1), z = en('h1', 'zeneize') - 0.1, x = en('h1', 'xeneize') - 0.15, fin = en('h1', 'viven') - 0.1, f = t * FPS;
  return (
    <Escena t={t} a={a} fin={fin} bg="#8cc4dd">
      <SVG><Agua x={0} w={1920} y={700} h={400} f={f} /><Vapor x={interpolate(t, [a, fin], [1560, 1180])} y={790} f={f} s={0.95} gente /></SVG>
      <div style={{ position: 'absolute', left: 110, top: 115 }}><Chip s={50}>{t < z ? 'MUCHOS SON' : 'EN SU DIALECTO'}</Chip>
        <div style={{ marginTop: 14, display: 'flex', fontFamily: F, fontWeight: 900, fontSize: 210, letterSpacing: -8, lineHeight: 1.05, color: TIN }}>{t < z ? 'GENOVESES' : <><span style={{ display: 'inline-block', color: t > x + 0.12 ? NAR : TIN, transform: `rotateY(${interpolate(t, [x, x + 0.24], [0, 180], clamp)}deg)` }}>{t > x + 0.12 ? 'X' : 'Z'}</span>ENEIZE</>}</div></div>
    </Escena>
  );
};

/** ¿Con qué los pintan? Las latas que sobran del astillero, un color por paño. Albus pasa la lata. */
const CASA_P = { x: 760, w: 960, h: 520, c: [SOL, '#1f7fc4', ROJO, VERDE, '#ff7a2f', '#7b4fa0'], n: 6, p: 2, balcon: true };
const Pintan: React.FC<{ t: number }> = ({ t }) => {
  const a = en('h1', 'viven') - 0.1, qu = en('h1', 'y', 3) - 0.1, p0 = en('h1', 'pintura') - 0.1, fin = finBloque('h1') + 0.4, f = t * FPS, ac = en('h1', 'acordate') - 0.1, un = en('h1', 'un') - 0.1;
  const pinta = interpolate(t, [p0, en('h1', 'como'), un, en('h1', 'alla') + 0.3], [0, 0.32, 0.5, 1], clamp), L = [SOL, ROJO, '#1f7fc4', VERDE, '#ff7a2f'];
  return (
    <Escena t={t} a={a} fin={fin} bg="#bfe0ec">
      <SVG><Piso y={820} /><Chapa k={CASA_P} pinta={pinta} base={820} />
        {t > p0 && L.map((c, i) => { const t0 = p0 + i * 0.62, u = t - t0; if (u < 0) return null; const y = Math.min(890, -60 + 1500 * u * u), g = y >= 890 ? Math.max(0, 1 - (u - 0.8) * 6) * 14 : 0; return <g key={c}><Lata x={150 + i * 112} y={y + (i % 2) * 34 - g} c={c} s={1.15} rot={y < 890 ? (1 - u) * 60 : i % 2 ? -5 : 4} /></g>; })}
        {t > ac && t < ac + 1.4 && Array.from({ length: 26 }, (_, i) => { const u = (t - ac) * (0.8 + (i % 5) * 0.12), g = i * 0.72; return <circle key={i} cx={1240 + Math.cos(g) * u * 900} cy={560 + Math.sin(g) * u * 560} r={(10 + (i % 4) * 9) * Math.max(0, 1 - u * 0.75)} fill={L[i % 5]} />; })}</SVG>
      <Albus x={630} y={905} S={250} f={f} p={{ cara: t > ac ? 'guino' : t > un ? 'canchero' : 'ceja', brazos: 'senala', brazoAng: -28 + 6 * Math.sin(f / 5), mirar: [9, -4], squash: 0.04 * Math.sin(f / 6) }} />
      <div style={{ position: 'absolute', left: 90, top: 115, width: 740, fontFamily: F, fontWeight: 900, fontSize: 88, lineHeight: 0.98, letterSpacing: -4, color: TIN }}>{t < qu ? <>CONVENTILLOS<br />DE CHAPA</> : t < p0 ? <>¿CON QUÉ<br />LOS PINTAN?</> : t < en('h1', 'como') - 0.1 ? <>LO QUE<br />SOBRA DEL<br /><span style={{ color: NAR }}>ASTILLERO</span></> : t < un ? <>NO ALCANZA<br />PARA TODA<br />LA CASA</> : t < ac ? <>UN COLOR ACÁ,<br /><span style={{ color: NAR }}>OTRO ALLÁ</span></> : <>ACORDATE<br />DE ESA<br /><span style={{ color: NAR }}>PINTURA</span></>}</div>
    </Escena>
  );
};

/** Una chispa y la cuadra entera: el fuego corre de casa en casa. */
const FILA_F = fila(-40, 6, 'fuego', { p: 2, h: 400 });
const Fuego: React.FC<{ t: number }> = ({ t }) => {
  const a = alPulso(INICIO.h2 - 0.25), ch = en('h2', 'chispa') - 0.15, fin = en('h2', '1884') - 0.15, f = t * FPS;
  const p = interpolate(t, [ch + 0.25, fin - 0.2], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const Llama = ({ x, y, s, i }: { x: number; y: number; s: number; i: number }) => { const m = 1 + 0.16 * Math.sin(f / 2.3 + i * 1.7), k = 12 * Math.sin(f / 3 + i); return <g transform={`translate(${x} ${y}) scale(${s} ${s * m})`}><path d={`M-54,0 Q-72,-70 -20,-120 Q${-14 + k},-160 ${8 + k},-206 Q34,-150 50,-104 Q74,-46 50,0 Z`} fill={NAR} /><path d={`M-28,0 Q-36,-44 -6,-76 Q${2 + k / 2},-100 ${8 + k / 2},-124 Q34,-70 28,0 Z`} fill={SOL} /></g>; };
  return (
    <Escena t={t} a={a} fin={fin} bg={t > ch + 0.25 ? '#3a1722' : '#23243f'}>
      <SVG><rect width={1920} height={1080} fill={NAR} opacity={0.25 * p} /><Piso y={840} c="#2c2833" />{FILA_F.map((k) => <Chapa key={k.x} k={k} base={840} luz={0.8} />)}<rect width={1920} height={1080} fill="#1a1024" opacity={0.42} />
        {FILA_F.flatMap((k, i) => [0, 1, 2].map((j) => { const X = k.x + k.w * (0.2 + 0.3 * j), e = interpolate(p * 2100 - 80, [X, X + 260], [0, 1], clamp); return e > 0 ? <Llama key={`${i}${j}`} x={X} y={440 + (j % 2) * 210} s={1.25 * e} i={i * 3 + j} /> : null; }))}
        {t > ch && t < ch + 0.5 && <g transform={`translate(${60 + (t - ch) * 260} ${330 + (t - ch) * 260})`}><circle r={22} fill={SOL} /><circle r={52} fill={SOL} opacity={0.3} /></g>}
        {p > 0 && Array.from({ length: 40 }, (_, i) => { const u = (f / 46 + i * 0.137) % 1; return <circle key={i} cx={(i * 197) % 1920 * p + 30 * Math.sin(f / 9 + i)} cy={700 - u * 700} r={5} fill={SOL} opacity={1 - u} />; })}</SVG>
      <Titulo top={110} size={104}>{t < ch ? 'CASAS DE MADERA Y CHAPA' : p < 0.45 ? 'UNA CHISPA…' : 'Y ARDÍA LA CUADRA'}</Titulo>
    </Escena>
  );
};

/** El manifiesto de Liberti: la hoja se escribe y el final cae de golpe. */
const Carta: React.FC<{ t: number }> = ({ t }) => {
  const a = alPulso(en('h2', 'tomas') - 0.1), g = en('h2', 'que') - 0.05, fin = en('h2', 'de', 2) - 0.1, e = res(t, a + 0.05, 14), n = interpolate(t, [en('h2', 'escriben') - 0.6, en('h2', 'termina') + 0.2], [0, 7], clamp);
  return (
    <Escena t={t} a={a} fin={fin} bg="#7a2f22">
      <div style={{ position: 'absolute', left: 110, top: 270, width: 760, fontFamily: F, fontWeight: 900, color: '#fff' }}><Chip>1884 · LA BOCA</Chip><div style={{ fontSize: 124, lineHeight: 0.96, letterSpacing: -5, marginTop: 24 }}>{t < en('h2', 'escriben') - 0.1 ? <>TOMÁS<br />LIBERTI<br />Y VECINOS</> : t < en('h2', 'termina') - 0.1 ? <>UN LLAMADO<br /><span style={{ color: SOL }}>EN ITALIANO</span></> : <>Y TERMINA<br />ASÍ…</>}</div></div>
      <div style={{ position: 'absolute', left: 1000, top: 90, width: 700, height: 800, background: '#f3e6c8', boxShadow: '0 40px 90px rgba(0,0,0,0.45)', transform: `translateY(${(1 - e) * 1100}px) rotate(${3 - 2 * e}deg)`, padding: 60, boxSizing: 'border-box' }}>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 64, color: TIN, letterSpacing: -1 }}>CIUDADANOS:</div>
        {Array.from({ length: 7 }, (_, i) => <div key={i} style={{ marginTop: 27, height: 13, borderRadius: 7, background: '#8d7a58', width: `${Math.max(0, Math.min(1, n - i)) * [96, 100, 88, 97, 92, 100, 54][i]}%` }} />)}
        {t > g && <div style={{ position: 'absolute', left: -60, right: -60, bottom: 80, textAlign: 'center', transform: `rotate(-5deg) scale(${2 - ent(t, g, 0.3)})` }}><span style={{ fontFamily: F, fontWeight: 900, fontSize: 92, letterSpacing: -4, whiteSpace: 'nowrap', color: '#fff', background: NAR, padding: '10px 34px 20px', borderRadius: 16 }}>¡QUE NADIE FALTE!</span></div>}
      </div>
    </Escena>
  );
};

/** 1905: unos chicos en un banco de la Plaza Solís. */
const Banco: React.FC<{ t: number }> = ({ t }) => {
  const a = INICIO.h3 + 0.3, b = alPulso(en('h3', 'boca') - 0.1), fin = en('h3', 'dice') - 0.1, f = t * FPS;
  if (t < a || t > fin) return null;
  const salta = t > b ? Math.abs(Math.sin((t - b) * 8)) * 34 : 0;
  return (
    <Escena t={t} a={a} fin={fin} bg="#a9d8e6">
      <SVG><g transform="translate(0 40)">{fila(-30, 6, 'solis', { p: 2, h: 330 }).map((k) => <Chapa key={k.x} k={k} base={760} />)}</g><rect y={796} width={1920} height={300} fill="#c9a36c" /><g transform="translate(0 20)"><Arbol x={250} s={1.2} v="#3a7a4e" seed="s1" /><Arbol x={1700} s={1.3} v="#2c6242" seed="s2" /></g>
        <g transform="translate(960 870)"><rect x={-430} y={-96} width={860} height={26} fill="#6b4022" stroke={TIN} strokeWidth={6} /><path d="M-400,-70 V10 M400,-70 V10 M0,-70 V10" stroke={TIN} strokeWidth={18} /><rect x={-430} y={-190} width={860} height={20} fill="#6b4022" stroke={TIN} strokeWidth={6} /></g>
        {[-340, -170, 0, 170, 340].map((q, i) => <Nene key={q} x={960 + q} y={884 - salta * (i % 2 ? 1 : 0.7)} s={0.92 + (i % 2) * 0.08} f={f + i * 9} brazo={t > b ? 1 : i === 2 ? 0.5 + 0.4 * Math.sin(f / 6) : 0} espejo={i > 2} />)}
        {t > b && <g transform={`translate(${960 + 40 * Math.sin(f / 14)} ${560 - 170 * Math.abs(Math.sin((t - b) * 3))}) rotate(${f * 5})`}><circle r={34} fill="#8d5330" stroke={TIN} strokeWidth={6} /><path d="M-34,0 Q0,-14 34,0 M0,-34 Q14,0 0,34" stroke={TIN} strokeWidth={4} fill="none" /></g>}</SVG>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center' }}>{t < b ? <Chip s={76}>{t < en('h3', 'juntan') - 0.1 ? 'HIJOS DE ITALIANOS' : 'UN BANCO DE LA PLAZA SOLÍS'}</Chip> : <span style={{ display: 'inline-block', fontFamily: F, fontWeight: 900, fontSize: 200, lineHeight: 1, letterSpacing: -9, color: '#17408c', textShadow: '0 8px 0 #ffc21a', transform: `scale(${1.5 - 0.5 * ent(t, b, 0.3)})` }}>BOCA JUNIORS</span>}</div>
    </Escena>
  );
};

/** La leyenda: esperan el primer barco; entra uno sueco y los colores pasan a la camiseta. */
const Leyenda: React.FC<{ t: number }> = ({ t }) => {
  const a = alPulso(en('h3', 'dice') - 0.1), e = en('h3', 'entro') - 0.5, az = alPulso(en('h3', 'azul') - 0.05), am = alPulso(en('h3', 'amarillo') - 0.05), fin = en('h3', 'hay') - 0.1, f = t * FPS;
  const x = interpolate(t, [e, e + 1.5], [2700, 1330], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <Escena t={t} a={a} fin={fin} bg="#ffd9a0">
      <SVG><circle cx={1500} cy={330} r={120} fill="#fff0bd" /><Agua x={0} w={1920} y={660} h={420} f={f} c1="#4a86a8" c2="#3a7290" /><Vapor x={x} y={770} f={f} s={0.92} casco="#2c4a44" bandera={<Bandera f={f} />} /><rect y={850} width={1920} height={260} fill="#6b4a30" /><rect y={850} width={1920} height={14} fill="#a37a50" />
        {[0, 1, 2].map((i) => <Nene key={i} x={140 + i * 130} y={916 + (i % 2) * 16} s={0.92} f={f + i * 7} brazo={t > e + 0.8 ? 1 : 0} />)}
        {t > az - 0.05 && <g transform={`translate(800 440) scale(${res(t, az, 11)})`}><path d="M-110,-170 L-50,-190 Q0,-150 50,-190 L110,-170 L210,-80 L150,-10 L112,-44 V190 H-112 V-44 L-150,-10 L-210,-80 Z" fill="#1c4fa0" stroke={TIN} strokeWidth={12} strokeLinejoin="round" />{t > am && <rect x={-108} y={-20} width={216 * ent(t, am, 0.25)} height={82} fill={SOL} />}</g>}</SVG>
      <Albus x={560} y={930} S={230} f={f} p={{ cara: t < e + 0.6 ? 'ceja' : 'canchero', brazos: t > e + 0.4 ? 'senala' : 'cruzados', brazoAng: -18 + 4 * Math.sin(f / 6), mirar: [9, -1] }} />
      <div style={{ position: 'absolute', left: 100, top: 112 }}><Chip s={48}>{'LA LEYENDA'}</Chip><div style={{ marginTop: 14, fontFamily: F, fontWeight: 900, fontSize: 104, lineHeight: 0.98, letterSpacing: -4, color: TIN }}>{t < en('h3', 'eligieron') - 0.1 ? '¿QUÉ COLORES?' : t < e + 0.4 ? 'LOS DEL PRIMER BARCO' : t < az ? 'ENTRÓ UNO SUECO' : <span style={{ color: '#1c4fa0' }}>AZUL{t > am ? <span style={{ color: TIN }}> Y AMARILLO</span> : ''}</span>}</div></div>
    </Escena>
  );
};

/** 1890: el bebé en la puerta del orfanato, de noche. */
const Orfanato: React.FC<{ t: number }> = ({ t }) => {
  const a = INICIO.h4 + 0.3, fin = en('h4', 'lleva') - 0.1, f = t * FPS;
  const z = 1 + 0.5 * interpolate(t, [en('h4', 'en'), fin], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <Escena t={t} a={a} fin={fin} bg="#141a38">
      <SVG><g transform={`translate(960 860) scale(${z}) translate(-960 -860)`}>
        {Array.from({ length: 50 }, (_, i) => <circle key={i} cx={(i * 211) % 1920} cy={(i * 97) % 420} r={2.4} fill="#fff" opacity={0.3 + 0.5 * Math.abs(Math.sin(f / 20 + i))} />)}
        <rect x={480} y={150} width={960} height={700} fill="#3c456e" /><path d="M440,160 H1480 L1400,90 H520 Z" fill="#2a3154" />{[560, 1250].map((x) => [250, 520].map((y) => <g key={`${x}${y}`}><rect x={x} y={y} width={110} height={170} fill="#1a2040" stroke="#6d78a8" strokeWidth={8} /><path d={`M${x + 55},${y} v170 M${x},${y + 70} h110`} stroke="#6d78a8" strokeWidth={5} /></g>))}
        <path d="M820,850 V480 Q960,350 1100,480 V850 Z" fill="#5a2d1a" stroke="#6d78a8" strokeWidth={14} /><path d="M960,420 V850" stroke="#2c140b" strokeWidth={6} /><circle cx={985} cy={660} r={9} fill={SOL} /><path d="M930,250 h60 v90 h-60 Z" fill="#ffe2a0" /><ellipse cx={960} cy={300} rx={280} ry={230} fill={SOL} opacity={0.13} />
        <rect y={850} width={1920} height={400} fill="#262b45" /><rect x={760} y={850} width={400} height={26} fill="#5a6390" />
        <g transform={`translate(960 846) rotate(${1.6 * Math.sin(f / 10)})`}><path d="M-100,-64 H100 L78,4 H-78 Z" fill="#a5713f" stroke={TIN} strokeWidth={7} /><path d="M-92,-44 H92 M-86,-22 H86 M-50,-64 L-40,4 M0,-64 V4 M50,-64 L40,4" stroke="#6b4022" strokeWidth={5} /><path d="M-86,-64 Q-60,-120 0,-108 Q70,-120 88,-64 Z" fill="#fbf3e4" stroke="#cdbb9a" strokeWidth={5} /><circle cx={-38} cy={-88} r={27} fill="#e0ab84" /><path d={`M-50,-90 q6,${t % 2.4 < 0.15 ? 0 : 5} 12,0 M-32,-90 q6,${t % 2.4 < 0.15 ? 0 : 5} 12,0`} stroke={TIN} strokeWidth={4} fill="none" strokeLinecap="round" /><path d="M-42,-76 q5,4 10,0" stroke={TIN} strokeWidth={3} fill="none" /></g>
      </g></SVG>
      {t > en('h4', 'orfanato') - 0.1 && <div style={{ position: 'absolute', left: 90, top: 120 }}><Chip s={60}>CASA DE NIÑOS EXPÓSITOS</Chip></div>}
    </Escena>
  );
};

/** El pañuelo entero se corta en diagonal y una mitad se va. */
const Mitad: React.FC<{ t: number }> = ({ t }) => {
  const a = alPulso(en('h4', 'lleva') - 0.1), co = alPulso(en('h4', 'cortado') - 0.05), v = en('h4', 'otra') - 0.1, fin = en('h4', 'a') - 0.1, f = t * FPS;
  const ido = interpolate(t, [v, v + 1.6], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) }), sep = 24 * ent(t, co + 0.1, 0.3);
  return (
    <Escena t={t} a={a} fin={fin} bg="#17151b">
      <SVG><g transform={`translate(1400 440) scale(${1.95 * ent(t, a, 0.5)})`}>
        <g transform={`translate(${sep + ido * 420} ${-sep - ido * 330}) rotate(${ido * 50})`} opacity={1 - ido}><path d="M-150,-150 H150 V150 L118,126 L96,92 L62,70 L40,34 L6,12 L-16,-24 L-50,-46 L-72,-82 L-108,-104 Z" fill="#fbf3e4" stroke="#cdbb9a" strokeWidth={7} strokeLinejoin="round" /><path d="M-96,-128 H128 V96" fill="none" stroke={ROJO} strokeWidth={5} strokeDasharray="12 9" /></g>
        {ido >= 1 && <g opacity={ent(t, v + 1.6, 0.4)}><path d="M-126,-174 H174 V126 Z" fill="rgba(255,255,255,0.05)" stroke="#fff" strokeWidth={6} strokeDasharray="20 15" /><text x={92} y={-40} fontFamily={F} fontWeight={900} fontSize={120} fill="#fff" textAnchor="middle">?</text></g>}
        <Panuelo f={f} flor={ent(t, en('h4', 'flor') - 0.2, 0.4)} />
        {t > co - 0.12 && t < co + 0.25 && <path d="M-190,-190 L190,190" stroke={SOL} strokeWidth={16} strokeDasharray="540" strokeDashoffset={540 * (1 - interpolate(t, [co - 0.12, co + 0.08], [0, 1], clamp))} />}
      </g></SVG>
      <div style={{ position: 'absolute', left: 110, top: 270, fontFamily: F, fontWeight: 900, fontSize: 118, lineHeight: 0.98, letterSpacing: -5, color: '#fff' }}>{t < co ? <>UN PAÑUELO<br />CON UNA FLOR</> : t < v ? <>CORTADO<br />POR LA <span style={{ color: SOL }}>MITAD</span></> : <>LA OTRA<br />MITAD<br /><span style={{ color: SOL }}>NUNCA<br />APARECIÓ</span></>}</div>
    </Escena>
  );
};

/** La carbonería: con un pedazo de carbón dibuja un barco en la pared. */
const Carbon: React.FC<{ t: number }> = ({ t }) => {
  const a = alPulso(en('h4', 'a') - 0.1), d = en('h4', 'y', 2) - 0.1, fin = en('h4', 'despues') - 0.1, f = t * FPS, k = interpolate(t, [d, fin - 0.35], [0, 1], clamp);
  const barco = 'M60,250 H560 L500,350 H130 Z M200,250 V60 M400,250 V30 M205,70 Q330,140 205,220 M405,40 Q540,130 405,220 M20,380 q40,-26 80,0 t80,0 t80,0 t80,0 t80,0 t80,0';
  return (
    <Escena t={t} a={a} fin={fin} bg="#d8c7a6">
      <SVG><path d={Array.from({ length: 13 }, (_, i) => `M0,${60 + i * 62} H1920`).join(' ')} stroke="#c2ae88" strokeWidth={6} /><rect y={820} width={1920} height={300} fill="#5a4a3c" />
        <g transform="translate(1130 250)"><path d={barco} fill="none" stroke="#2a2524" strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="4200" strokeDashoffset={4200 * (1 - k)} /></g>
        <path d="M-20,860 Q120,560 330,600 Q520,640 640,870 Z" fill="#26222a" />{Array.from({ length: 34 }, (_, i) => <path key={i} transform={`translate(${30 + (i * 137) % 560} ${700 + (i * 61) % 160}) rotate(${i * 40}) scale(${0.7 + (i % 3) * 0.25})`} d="M-30,6 L-14,-22 L18,-20 L32,4 L10,24 L-18,20 Z" fill={i % 2 ? '#3a3540' : '#1a171d'} />)}
        <g transform="translate(470 560)"><rect x={-130} y={-70} width={260} height={84} rx={8} fill="#5a2d1a" stroke={TIN} strokeWidth={8} /><text y={-10} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={54} fill={CREMA}>CARBÓN</text></g>
        <Nene x={1000} y={880} s={1.75} f={f} hollin brazo={t > d ? 0.75 + 0.2 * Math.sin(f / 3) : 0.1} /></SVG>
      {t < d && <Titulo top={112} size={104} color={TIN}>LO ADOPTAN EN LA BOCA</Titulo>}
      {t >= d && <Titulo top={112} size={104} color={TIN}>Y CON ESE CARBÓN, <span style={{ color: NAR }}>DIBUJA</span></Titulo>}
    </Escena>
  );
};

/** Compra terrenos y los regala: tres lotes, tres edificios. */
const Regala: React.FC<{ t: number }> = ({ t }) => {
  const a = alPulso(en('h4', 'compra') - 0.1), fin = finBloque('h4') + 0.55, L: [string, string, string][] = [['escuela', 'ESCUELA', SOL], ['museo', 'MUSEO', '#3fa7d6'], ['jardin', 'JARDÍN DE INFANTES', '#e24a5c']];
  return (
    <Escena t={t} a={a} fin={fin} bg="#8fc9a0">
      <Titulo top={112} size={120} color={TIN}>{t < en('h4', 'regala') - 0.1 ? 'COMPRA TERRENOS…' : <>Y LOS <span style={{ color: '#fff', background: NAR, padding: '0 26px 12px', borderRadius: 18 }}>REGALA</span></>}</Titulo>
      <SVG>{L.map(([w, n, c], i) => { const x = 330 + i * 630, l = res(t, a + 0.25 + i * 0.16, 12), e = res(t, en('h4', w) - 0.1, 11); return <g key={w} transform={`translate(${x} 800)`}><path d="M-250,0 L-200,-70 H200 L250,0 Z" fill="#6f9e5c" stroke={TIN} strokeWidth={8} transform={`scale(${l})`} />{e < 0.5 && l > 0.5 && <g><path d="M0,-30 V-150" stroke={TIN} strokeWidth={12} /><rect x={-90} y={-230} width={180} height={84} fill="#fff" stroke={TIN} strokeWidth={8} /><path d="M-60,-188 H60" stroke={NAR} strokeWidth={12} /></g>}
        <g transform={`translate(0 -34) scale(1 ${e})`}><rect x={-180} y={-270} width={360} height={270} fill={c} stroke={TIN} strokeWidth={10} /><path d={i === 1 ? 'M-210,-270 H210 L180,-330 H-180 Z' : 'M-210,-270 L0,-380 L210,-270 Z'} fill={i === 1 ? NAR : '#6d3b2c'} stroke={TIN} strokeWidth={10} strokeLinejoin="round" />{[-130, 70].map((q) => <rect key={q} x={q} y={-210} width={64} height={84} fill="#1f2740" stroke="#fff" strokeWidth={9} />)}<rect x={-38} y={-120} width={76} height={120} fill="#5a2d1a" stroke={TIN} strokeWidth={8} /></g>
        <g opacity={e} transform={`translate(0 76)`}><text textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={i === 2 ? 46 : 60} fill={TIN}>{n}</text></g></g>; })}</SVG>
    </Escena>
  );
};

/** La comisión de colores: el chico del carbón, ahora pintor, y las fachadas que cambian. */
const FILA_C = fila(720, 4, 'comi', { p: 2, h: 440 });
const Comision: React.FC<{ t: number }> = ({ t }) => {
  const a = alPulso(en('h5', 'ese') - 0.1), ch = alPulso(en('h5', 'el', 2) - 0.1), el = en('h5', 'eligiendo') - 0.2, fin = en('h5', 'y', 3) - 0.15, f = t * FPS;
  const pinta = t < ch ? interpolate(t, [en('h5', 'elige') - 0.1, en('h5', 'fachadas') + 0.3], [0, 1], clamp) : interpolate(t, [el, el + 1.1], [0, 1], clamp), g = ent(t, el, 0.5);
  return (
    <Escena t={t} a={a} fin={fin} bg={t < ch || t > el ? '#a9dbea' : '#a5a29c'}>
      <SVG><Piso y={830} />{FILA_C.map((k, i) => <Chapa key={k.x} k={k} base={830} pinta={Math.max(0, Math.min(1, pinta * 2.2 - i * 0.4))} />)}
        {t < ch || t > el ? <g transform={`translate(400 905) scale(${t > el ? 0.8 + 0.2 * g : 1})`}><Pintor x={0} y={0} s={1.35} f={f} brazo={0.65 + 0.25 * Math.sin(f / 8)} /></g> : <Nene x={400} y={905} s={1.6} f={f} hollin brazo={0.6 + 0.3 * Math.sin(f / 4)} />}
        {t > el && t < el + 1 && Array.from({ length: 24 }, (_, i) => { const u = (t - el) * (1 + (i % 4) * 0.15); return <circle key={i} cx={520 + u * (300 + (i * 83) % 900)} cy={470 - Math.sin(Math.min(1, u) * 3.1) * (90 + (i * 47) % 260)} r={10 + (i % 4) * 7} fill={[SOL, ROJO, AZUL, VERDE, NAR][i % 5]} opacity={1 - Math.max(0, u - 0.7) * 3} />; })}</SVG>
      <div style={{ position: 'absolute', left: 90, top: 108 }}><Chip s={48}>{t < ch ? '1959 · UNA ORDENANZA' : 'BENITO QUINQUELA MARTÍN'}</Chip><div style={{ marginTop: 14, fontFamily: F, fontWeight: 900, fontSize: 108, lineHeight: 0.98, letterSpacing: -5, color: TIN }}>{t < en('h5', 'elige') - 0.1 ? 'QUINQUELA, A LA COMISIÓN' : t < ch ? 'QUE ELIGE LOS COLORES' : t < el ? 'EL CHICO DEL CARBÓN…' : <>ELIGE LOS COLORES <span style={{ color: NAR }}>DEL BARRIO</span></>}</div></div>
    </Escena>
  );
};

/** Los mascarones de proa: la figura tallada que el barco lleva adelante. */
const Mascaron: React.FC<{ t: number }> = ({ t }) => {
  const a = alPulso(en('p2', 'mascarones') - 0.1), fin = finBloque('p2') + 0.3, f = t * FPS, e = ent(t, a, 0.9), r = 2.2 * Math.sin(f / 22);
  return (
    <Escena t={t} a={a} fin={fin} bg="#8cc4dd">
      <SVG><circle cx={1560} cy={300} r={110} fill="#fff0bd" />
        <g transform={`translate(${-420 * (1 - e)} ${10 * Math.sin(f / 18)}) rotate(${r} 500 800)`}>
          <path d="M700,380 L1560,150 L1566,176 L720,430 Z" fill="#8a5a2b" stroke={TIN} strokeWidth={9} strokeLinejoin="round" /><path d="M1500,170 L420,-160 M1330,214 L360,-60" stroke={TIN} strokeWidth={6} />
          <path d="M-100,330 H760 Q900,350 930,420 Q830,560 740,900 H-100 Z" fill="#2c3b52" stroke={TIN} strokeWidth={12} strokeLinejoin="round" /><path d="M-100,330 H760 Q860,346 902,390 L890,440 Q820,400 740,396 H-100 Z" fill={SOL} stroke={TIN} strokeWidth={8} /><path d="M-100,690 H800 L768,790 H-100 Z" fill={ROJO} />{[120, 300, 480].map((x) => <circle key={x} cx={x} cy={540} r={36} fill="#ffe2a0" stroke={TIN} strokeWidth={10} />)}
          <g transform="translate(925 455) rotate(24)" stroke={TIN} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round">
            <path d="M-96,300 Q-70,120 -44,40 Q0,10 58,34 Q84,120 60,190 Q30,270 -96,300 Z" fill={ROJO} /><path d="M-70,250 Q-20,170 0,60 M-20,240 Q30,170 34,60" fill="none" strokeWidth={6} opacity={0.5} />
            <path d="M-46,50 Q-54,-20 6,-34 Q66,-24 62,44 Q10,74 -46,50 Z" fill="#f3e6c8" /><path d="M50,-4 Q110,20 60,70 Q30,86 8,70" fill="none" stroke="#c98d66" strokeWidth={24} /><path d="M50,-4 Q110,20 60,70 Q30,86 8,70" fill="none" strokeWidth={0} />
            <path d="M-50,-60 Q-84,-20 -70,60 Q-40,30 -24,-20 Z" fill="#7a3f1c" /><rect x={-10} y={-56} width={34} height={36} fill="#c98d66" /><circle cx={14} cy={-92} r={50} fill="#d9a07a" /><path d="M-40,-86 Q-50,-156 14,-156 Q66,-154 62,-112 Q20,-128 -4,-104 Q-14,-76 -40,-56 Z" fill="#7a3f1c" />
            <path d="M22,-98 q9,-7 18,0" fill="none" strokeWidth={5} /><path d="M26,-68 q10,8 20,0" fill="none" stroke={ROJO} strokeWidth={6} /><path d="M58,-96 l12,12 l-12,5" fill="#d9a07a" strokeWidth={5} /><path d="M-34,-130 Q14,-176 60,-128" fill="none" stroke={SOL} strokeWidth={13} />
          </g>
        </g>
        <Agua x={0} w={1920} y={800} h={300} f={f} /></SVG>
      <div style={{ position: 'absolute', left: 1170, top: 480, fontFamily: F, fontWeight: 900, fontSize: 86, lineHeight: 0.98, letterSpacing: -4, color: TIN, opacity: ent(t, a + 0.3, 0.3) }}>MASCARONES<br />DE PROA</div>
    </Escena>
  );
};
