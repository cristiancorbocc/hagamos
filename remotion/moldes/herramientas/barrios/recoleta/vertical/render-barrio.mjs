import {selectComposition,renderMedia,renderStill} from '@remotion/renderer';import {bundle} from '@remotion/bundler';import path from 'node:path';
const serveUrl=await bundle({entryPoint:path.resolve('src/index.ts')});
await renderStill({composition:await selectComposition({serveUrl,id:'pbarrio'}),serveUrl,output:'recoleta-portada-tiktok.jpg',imageFormat:'jpeg',jpegQuality:93});
await renderStill({composition:await selectComposition({serveUrl,id:'pig'}),serveUrl,output:'recoleta-portada-instagram.jpg',imageFormat:'jpeg',jpegQuality:93});
for(const id of ['dig','dtt']){await renderMedia({composition:await selectComposition({serveUrl,id}),serveUrl,codec:'h264',crf:18,audioBitrate:'256k',concurrency:3,jpegQuality:92,outputLocation:`crudo-${id}.mp4`});console.log(id,'listo');}
