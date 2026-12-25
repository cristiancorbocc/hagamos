import {selectComposition,renderMedia} from '@remotion/renderer';import {bundle} from '@remotion/bundler';import path from 'node:path';
const serveUrl=await bundle({entryPoint:path.resolve('src/index.ts')});const c=await selectComposition({serveUrl,id:'doc-san-telmo'});
await renderMedia({composition:c,serveUrl,codec:'h264',crf:16,muted:true,frameRange:[0,989],concurrency:5,jpegQuality:92,outputLocation:'inicio3.mp4'});console.log('inicio ok',c.durationInFrames);
