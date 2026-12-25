import {selectComposition,renderMedia,renderStill} from '@remotion/renderer';import {bundle} from '@remotion/bundler';import path from 'node:path';
const serveUrl=await bundle({entryPoint:path.resolve('src/index.ts')});
const m=await selectComposition({serveUrl,id:'san-telmo-miniatura'});await renderStill({composition:m,serveUrl,output:'miniatura.jpg',imageFormat:'jpeg',jpegQuality:92});
const c=await selectComposition({serveUrl,id:'doc-san-telmo'});let u=0;
await renderMedia({composition:c,serveUrl,codec:'h264',crf:19,audioBitrate:'256k',concurrency:5,jpegQuality:92,outputLocation:'crudo.mp4',onProgress:({progress:p})=>{if(p>=u){console.log(Math.round(p*100)+'%',new Date().toISOString().slice(11,19));u+=.1;}}});
console.log('LISTO');
