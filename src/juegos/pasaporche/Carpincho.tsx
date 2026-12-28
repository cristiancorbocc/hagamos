const TRAZO = { stroke: '#121212', strokeWidth: 8, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

/** Carpincho de la foto de la licencia (dibujo aprobado por el dueño el 27/12/2026), en un cuadro de 400 × 400. */
export function Carpincho() {
  return (
    <>
      <rect width="400" height="410" fill="#8fd0c4" />
      <path d="M44 410Q48 316 134 296H266Q352 316 356 410Z" fill="#9a6433" {...TRAZO}/>
      <path d="M150 296Q200 372 250 296L262 410H138Z" fill="#bf8850"/>
      <path d="M44 410Q48 316 134 296H266Q352 316 356 410Z" fill="none" {...TRAZO}/>
      <circle cx="118" cy="104" r="24" fill="#7a4a24" {...TRAZO}/>
      <circle cx="282" cy="104" r="24" fill="#7a4a24" {...TRAZO}/>
      <path d="M112 142Q112 90 164 88H236Q288 90 288 142L300 256Q300 322 240 326H160Q100 322 100 256Z" fill="#b57b42" {...TRAZO}/>
      <path d="M184 90l4 26M202 88v32M220 90l-4 26" stroke="#121212" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M118 246Q200 196 282 246Q290 312 238 318H162Q110 312 118 246Z" fill="#7a4a24"/>
      <ellipse cx="170" cy="246" rx="12" ry="8" fill="#121212"/>
      <ellipse cx="230" cy="246" rx="12" ry="8" fill="#121212"/>
      <path d="M200 262v16" {...TRAZO}/>
      <path d="M174 284Q206 302 234 274M228 269l11 8" fill="none" stroke="#121212" strokeWidth="7" strokeLinecap="round"/>
      <circle cx="152" cy="176" r="23" fill="#ffe9b8" {...TRAZO}/>
      <circle cx="157" cy="181" r="11.5" fill="#121212"/>
      <circle cx="153" cy="178" r="3.91" fill="#fff"/>
      <path d="M129 175A23 23 0 0 1 175 175Z" fill="#b57b42" {...TRAZO}/>
      <circle cx="248" cy="176" r="23" fill="#ffe9b8" {...TRAZO}/>
      <circle cx="253" cy="181" r="11.5" fill="#121212"/>
      <circle cx="249" cy="178" r="3.91" fill="#fff"/>
      <path d="M225 175A23 23 0 0 1 271 175Z" fill="#b57b42" {...TRAZO}/>
      <path d="M128 138L172 147M228 147L272 134" fill="none" stroke="#121212" strokeWidth="10" strokeLinecap="round"/>
    </>
  );
}
