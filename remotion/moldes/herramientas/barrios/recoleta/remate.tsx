/** Remate: qué plan es para vos y la respuesta a la pregunta del principio. */
const OPCIONES = [
  { cond: '¿LLUEVE?', q: 'llueve', w: 'bellas', nombre: 'BELLAS ARTES', src: 'mb2' },
  { cond: '¿CON CHICOS?', q: 'chicos', w: 'floralis', nombre: 'FLORALIS', src: '' },
  { cond: '¿EN PAREJA?', q: 'pareja', w: 'ateneo', nombre: 'EL ATENEO', src: 'ai11' },
  { cond: '¿CON AMIGOS?', q: 'amigos', w: 'biela', nombre: 'LA BIELA', src: 'bi11' },
];
const Elegir: React.FC<{ t: number }> = ({ t }) => {
  const t0 = INICIO.remate - 0.25, fin = en('remate', 'unos') - 0.35;
  if (t < t0 || t > fin + 0.4) return null;
  return (
    <AbsoluteFill style={{ background: TIN, clipPath: `inset(${ent(t, fin, 0.35) * 100}% 0 ${(1 - ent(t, t0)) * 100}% 0)` }}>
      <div style={{ position: 'absolute', left: 110, top: 60, fontFamily: F, fontWeight: 900, fontSize: 92, color: '#fff', letterSpacing: -3 }}>¿Cuál es para vos<span style={{ color: NAR }}>?</span></div>
      {OPCIONES.map((o, i) => {
        const ts = alPulso(en('remate', o.q) - 0.2), tn = alPulso(en('remate', o.w) - 0.05);
        if (t < ts) return null;
        const e = ent(t, ts, 0.28), n = res(t, tn);
        return (
          <div key={o.w} style={{ position: 'absolute', left: 110, right: 110, top: 200 + i * 178, height: 160, borderRadius: 18, overflow: 'hidden', transform: `translateX(${(1 - e) * -1900}px)`, background: '#1f1f1f' }}>
            {t >= tn && (o.src ? <Img src={staticFile(`doc/${o.src}.jpg`)} style={{ position: 'absolute', left: 560, top: 0, height: '100%', width: 1140, objectFit: 'cover', opacity: Math.min(1, n), filter: 'saturate(1.15) brightness(0.8)', transform: `scale(${1.2 - 0.2 * n})` }} />
              : <svg viewBox="-570 380 1140 160" style={{ position: 'absolute', left: 560, top: 0, width: 1140, height: 160, background: '#4aa8dc', opacity: Math.min(1, n) * 0.92 }}><g transform="translate(330 0)"><Arboleda seed="fl1" n={12} s={0.5} y={-250} /><Flor y={560} s={0.42} f={t * FPS} /></g></svg>)}
            <div style={{ position: 'absolute', left: 560, top: 0, bottom: 0, width: 700, background: 'linear-gradient(90deg, #1f1f1f, rgba(31,31,31,0))' }} />
            <div style={{ position: 'absolute', left: 34, top: 0, bottom: 0, display: 'flex', alignItems: 'center', fontFamily: F, fontWeight: 900, fontSize: 60, color: SOL }}>{o.cond}</div>
            {t >= tn && <div style={{ position: 'absolute', left: 600, top: 0, bottom: 0, display: 'flex', alignItems: 'center', transform: `scale(${1.4 - 0.4 * n})`, transformOrigin: 'left center', fontFamily: F, fontWeight: 900, fontSize: 88, color: '#fff', letterSpacing: -3, textShadow: '0 4px 24px rgba(0,0,0,0.8)' }}>{o.nombre}</div>}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
/** Remate, como San Telmo y La Boca: la imagen del principio, dada vuelta. Buscaban silencio y plantaron una huerta → floreció un barrio entero.
 * Un solo plano: la huerta crece, los años corren como en la apertura y detrás se levantan los palacios y se abre la flor. Después, la pieza que sigue. */
const Final: React.FC<{ t: number }> = ({ t }) => {
  const a = en('remate', 'unos') - 0.35, s0 = en('remate', 'silencio') - 0.1, h = en('remate', 'plantaron') - 0.1, c = en('remate', 'casi') - 0.1, b = en('remate', 'florecio') - 0.12, k = en('remate', 'en', 2) - 0.45, ch = en('remate', 'chacarita') - 0.1, f = t * FPS;
  if (t < a || t > INICIO.cierre + 0.2) return null;
  const Y: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: SOL }}>{children}</span>;
  const txt = (top: number, s: number, x: React.ReactNode, t0: number, sh = '0 5px 0 rgba(18,18,18,0.35), 0 8px 40px rgba(0,0,0,0.6)') => <div style={{ position: 'absolute', left: 0, right: 0, top, textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: s, lineHeight: 0.98, letterSpacing: -s * 0.045, wordSpacing: s * 0.08, color: '#fff', textShadow: sh, transform: `scale(${1.25 - 0.25 * ent(t, t0, 0.35)})` }}>{x}</div>;
  const u = interpolate(t, [c, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) }), noche = t > c && t < b ? 0.5 - 0.5 * Math.cos(u * Math.PI * 4) : 0, flo = ent(t, b, 0.5), fl = res(t, b + 0.15, 13);
  const crece = 0.12 + 0.88 * ent(t, h, 0.9), va = interpolate(t, [c, c + 1.1], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  return (
    <AbsoluteFill style={{ clipPath: `circle(${ent(t, a, 0.35) * 150}% at 50% 50%)`, overflow: 'hidden', background: 'linear-gradient(180deg,#5fb0dc,#fff0c8 78%)' }}>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg,#141a44,#6a4078 78%)', opacity: noche }} />
      <AbsoluteFill style={{ background: 'linear-gradient(180deg,#ff8a3c,#ffdc7c 72%)', opacity: flo }} />
      {t < k + 0.4 && <SVG cy={900} dy={95} z={0.96 + 0.006 * (t - a)}>
        <defs><radialGradient id="solf"><stop offset="0" stopColor="#fff3c4" stopOpacity={0.9} /><stop offset="1" stopColor="#ffd36b" stopOpacity={0} /></radialGradient></defs>
        {t >= b && <g transform={`translate(0 ${560 - 170 * flo})`} opacity={flo}><circle r={620} fill="url(#solf)" /><circle r={250} fill="#ffe59a" /></g>}
        {t < b + 0.6 && <g opacity={1 - ent(t, b, 0.5)}><path d="M-1165,790 Q-900,700 -600,716 T300,712 T1165,760 V900 H-1165 Z" fill="#8aa860" /><Arboleda seed="fr" n={6} s={0.5} y={-40} hueco={640} /><Convento x={150} n={6} /></g>}
        {t >= b && [-960, -560, 560, 960].map((q, i) => { const e = ent(t, b + 0.12 + i * 0.12, 0.9); return <g key={q} transform={`translate(0 ${560 * (1 - e)})`}><Palacio x={q} w={400} h={[400, 330, 340, 410][i]} n={4} p={3} id={i} cupula={i % 3 === 0} c={['#e9dcc2', '#f3e9d4', '#e6dac0'][i % 3]} /></g>; })}
        <Pilar x={-180} s={0.86} />
        <rect x={-1300} y={G - 2} width={2600} height={90} fill="#7f9f56" />
        {t >= b && <Flor x={230} y={G + 62} s={0.62 * fl} f={f} />}
        <Huerta crece={crece} />
        {t < c + 1.2 && <g opacity={1 - va}><Fraile x={-560} y={G + 128} f={f} id={1} modo="cava" s={0.92} /><Fraile x={40} y={G + 120} f={f} id={0} modo={t < h ? 'reza' : 'cava'} s={0.92} /><Fraile x={420} y={G + 150} f={f} id={2} modo={t < h ? 'reza' : 'riega'} s={0.96} /></g>}
        {t >= b && <g transform={`translate(0 ${260 * (1 - ent(t, b + 0.35, 0.7))})`}><Gente seed="fl" n={4} x0={-960} x1={-330} y={G + 175} f={f} hoy brazo={0.8} s={1.15} /><Gente seed="fm" n={3} x0={620} x1={980} y={G + 175} f={f} hoy brazo={0.8} s={1.15} /></g>}
      </SVG>}
      {t >= s0 && t < h && txt(64, 120, <>BUSCABAN <Y>SILENCIO</Y></>, s0)}
      {t >= h && t < c && txt(64, 120, <>PLANTARON <Y>UNA HUERTA</Y></>, h)}
      {t >= c && t < b && <div style={{ position: 'absolute', left: 0, right: 0, top: 40, textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: 250, letterSpacing: -8, lineHeight: 1, color: '#fff', textShadow: '0 12px 44px rgba(0,0,0,0.45)', fontVariantNumeric: 'tabular-nums' }}>{Math.round(1732 + u * (2026 - 1732))}</div>}
      {t >= b && t < k + 0.4 && txt(26, 126, <>FLORECIÓ<br />UN BARRIO ENTERO</>, b, `0 7px 0 ${NAR}, 0 20px 50px rgba(0,0,0,0.35)`)}
      {t >= k && <AbsoluteFill style={{ background: 'linear-gradient(180deg,#171a2c,#4a3450)', clipPath: `inset(${(1 - ent(t, k, 0.35)) * 100}% 0 0 0)` }}><svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>{Array.from({ length: 50 }, (_, i) => <circle key={i} cx={(i * 211) % 1920} cy={(i * 97) % 700} r={2.6} fill="#fff" opacity={0.3 + 0.5 * Math.abs(Math.sin(f / 20 + i))} />)}
        {['SAN TELMO', 'LA BOCA', 'PALERMO', 'RECOLETA', t > ch ? 'CHACARITA' : '¿?'].map((n, i) => { const nu = i === 4, z = nu ? (t > ch ? res(t, ch) : 0.94 + 0.04 * Math.sin(f / 6)) : 1, X = 224 + i * 368; return <g key={i} transform={`translate(${X} 560) scale(${z}) rotate(${nu ? 3 : 0})`}><path d="M-176,-130 H-40 a40,40 0 1 1 80,0 H176 V-40 a40,40 0 1 1 0,80 V130 H-176 V40 a40,40 0 1 0 0,-80 Z" fill={nu ? SOL : ['#a5281e', AZUL, VERDE, NAR][i]} stroke={TIN} strokeWidth={9} strokeLinejoin="round" /><text y={-26} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={34} fill={nu ? TIN : '#fff'} opacity={0.85}>CAPÍTULO {i + 1}</text><text y={34} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={n.length > 8 ? 40 : n.length > 7 ? 44 : 50} fill={nu ? TIN : '#fff'}>{n}</text></g>; })}</svg>{txt(130, 100, <>LA PIEZA <Y>QUE SIGUE</Y></>, k)}</AbsoluteFill>}
    </AbsoluteFill>
  );
};
