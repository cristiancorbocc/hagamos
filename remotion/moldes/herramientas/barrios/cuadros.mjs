// node cuadros.mjs salida t1 t2 ... (segundos) -> hoja de cuadros; usa el paquete ya armado en build/
import {selectComposition,renderStill} from '@remotion/renderer';import {bundle} from '@remotion/bundler';import fs from 'node:fs';import path from 'node:path';
const [dir,...ts]=process.argv.slice(2);fs.mkdirSync(dir,{recursive:true});
const serveUrl=await bundle({entryPoint:path.resolve('src/index.ts')});
const c=await selectComposition({serveUrl,id:'doc-san-telmo'});console.log('dur',c.durationInFrames/30);
const L=ts.length?ts.map(Number):Array.from({length:Math.floor(c.durationInFrames/30/2.5)},(_,i)=>i*2.5+0.6);
let i=0;await Promise.all([0,1,2,3].map(async()=>{while(i<L.length){const t=L[i++];await renderStill({composition:c,serveUrl,frame:Math.min(c.durationInFrames-1,Math.round(t*30)),output:`${dir}/${t.toFixed(1).padStart(5,'0')}.jpg`,imageFormat:'jpeg',jpegQuality:75,scale:0.34});}}));
