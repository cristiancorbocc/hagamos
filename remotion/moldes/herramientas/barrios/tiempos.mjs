import fs from 'node:fs';const A={intro:.25,donde:.6,h1:1.45,h2:.45,h3:1.45,h4:1.45,h5:1.45,p1:1.2,p2:.5,p3:.5,p4:.5,p5:.5,remate:.6,cierre:1.2};let f=0;
for(const k in A){const v=JSON.parse(fs.readFileSync(`public/doc/w-${k}.json`));const i=f+A[k];console.log(k,i.toFixed(1),v.filter((_,n)=>n%4==0).map(p=>p.w+'@'+(i+p.t).toFixed(1)).join(' '));const u=v.at(-1);f=i+u.t+u.d;}
