import {cells,cyc,hingeOptions,prep,evalState,key,neighbours} from './lib.mjs';
import fs from 'fs';
const ci=0,m0=40332;const cy=cyc[ci];const opts=[];for(let i=0;i<8;i++)opts.push(hingeOptions(cy[i],cy[(i+1)%8]));
let m=m0;const H=[];for(let i=0;i<8;i++){H.push(prep(opts[i][m&3]));m>>=2;}
const start=[0,0,0,0,0,0,0,0];const vis=new Map([[key(start),start]]);const q=[start];const moves=[];
while(q.length){const a=q.shift();for(const n of neighbours(a)){const k=key(n);if(!evalState(H,n,cy))continue;
 const ch=n.filter((v,i)=>v!==a[i]).length; if(ch!==2)continue; moves.push({from:a,to:n});if(vis.has(k))continue;vis.set(k,n);q.push(n);}}
fs.writeFileSync('moves.json',JSON.stringify(moves));console.log(vis.size,'states',moves.length,'moves');
