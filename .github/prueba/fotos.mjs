// TEMPORAL: baja fotos de piezas reales para dibujar opciones de portada.
import {writeFileSync,mkdirSync} from 'node:fs';
const UA={'User-Agent':'chehagamos-media/1.0 (banco de fotos libres)'};
const F={liceo:'Teatro Liceo DSC02940.jpg',liceo2:'Teatro Liceo 2.JPG',opera:'Cine Teatro Ópera 07.jpg',opera2:'Buenos Aires - Avenida Corrientes - Teatro Opera.jpg',italpark:'Italpark pista autos chocadores.jpg',thays:'Parque Thays Sculpture.jpg',regio:'Teatro Regio, interior 01.jpg',regio2:'Teatro Regio, año 2021.jpg',avenida:'Teatro Avenida-Cúpula.jpg',avenida2:'Teatro Avenida-Escenario.jpg',catedral:'Buenos Aires - Catedral Anglicana de San Juan Bautista 01.JPG',catedral2:'Buenos Aires - Catedral Anglicana de San Juan Bautista 02.JPG',butteler:'Butteler-Plaza Discépolo.jpg',bichos:'Palacio de los bichos 1.jpg',rosada:'Casa Rosada façade.jpg',rosada2:'Plaza de Mayo from the Cabildo.jpg',lirios:'Casa de los Lirios 2.jpg',lirios2:'Fachada casa de los lirios.jpg',gardel:'Museo Carlos Gardel, Buenos Aires.jpg',auto:'Museo del Automóvil, (Villa Real) 01.jpg',lanin:'Pasaje Lanín, Barracas 07.jpg',lanin2:'Calle Lanín, Buenos Aires 03.jpg',
...JSON.parse(process.env.EXTRA||'{}')};
mkdirSync('sale',{recursive:true});const dorm=(m)=>new Promise(r=>setTimeout(r,m));
for(const [k,f] of Object.entries(F)){for(let n=0;n<5;n++){try{
 const j=await (await fetch(`https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent('File:'+f)}&prop=imageinfo&iiprop=url|size&iiurlwidth=1920&format=json`,{headers:UA})).json();
 const i=Object.values(j.query.pages)[0].imageinfo[0];const r=await fetch(i.thumburl??i.url,{headers:UA});if(!r.ok)throw new Error(r.status);
 writeFileSync(`sale/${k}.jpg`,Buffer.from(await r.arrayBuffer()));console.log(k,i.width,i.height);break}catch(e){console.log(k,String(e));await dorm(2500*(n+1))}}}
