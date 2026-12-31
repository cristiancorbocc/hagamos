import {selectComposition,renderMedia,renderStill} from '@remotion/renderer';import {bundle} from '@remotion/bundler';import path from 'node:path';
const serveUrl=await bundle({entryPoint:path.resolve('src/index.ts')});
const m=await selectComposition({serveUrl,id:'recoleta-miniatura'});await renderStill({composition:m,serveUrl,output:'miniatura.jpg',imageFormat:'jpeg',jpegQuality:92});
