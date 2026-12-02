import {cells,cyc,hingeOptions,prep,evalState,key,neighbours} from './lib.mjs';
const ci=0,m0=40332;const cy=cyc[ci];const opts=[];for(let i=0;i<8;i++)opts.push(hingeOptions(cy[i],cy[(i+1)%8]));
let m=m0;const hs=[],H=[];for(let i=0;i<8;i++){const o=opts[i][m&3];m>>=2;hs.push(o);H.push(prep(o));}
console.log('cycle',cy.map(c=>cells[c].join('')).join(' '));
hs.forEach((h,i)=>console.log('hinge',i,'between',cells[cy[i]].join(''),cells[cy[(i+1)%8]].join(''),'axis',['x','y','z'][h.ax],'point',h.p.join(',')));
const start=[0,0,0,0,0,0,0,0];const vis=new Map([[key(start),start]]);const q=[start];
while(q.length){const a=q.shift();for(const n of neighbours(a)){const k=key(n);if(vis.has(k)||!evalState(H,n,cy))continue;vis.set(k,n);q.push(n);}}
for(let i=0;i<8;i++){const s=new Set();for(const a of vis.values())s.add(a[i]);console.log('joint',i,'values',[...s].sort().join(''));}
