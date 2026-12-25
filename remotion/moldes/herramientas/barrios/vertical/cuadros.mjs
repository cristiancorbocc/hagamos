import {selectComposition,renderStill} from '@remotion/renderer';import {bundle} from '@remotion/bundler';import fs from 'node:fs';import path from 'node:path';
const [dir,...ts]=process.argv.slice(2);fs.mkdirSync(dir,{recursive:true});const serveUrl=await bundle({entryPoint:path.resolve('src/index.ts')});
const C={};for(const id of ['dig','dtt','pbarrio'])C[id]=await selectComposition({serveUrl,id});let i=0;
await Promise.all([0,1,2,3,4].map(async()=>{while(i<ts.length){const [id,s]=ts[i++].split(':');await renderStill({composition:C[id],serveUrl,frame:Math.round(+s*30),output:`${dir}/${id}-${(+s).toFixed(1).padStart(4,'0')}.jpg`,imageFormat:'jpeg',jpegQuality:80,scale:0.3});}}));
