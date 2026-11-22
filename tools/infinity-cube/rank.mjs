import {cells,cyc,hingeOptions,prep,evalState,key,neighbours} from './lib.mjs';
import fs from 'fs';
const {results}=JSON.parse(fs.readFileSync('results.json','utf8'));
const top=results.filter(r=>r.size>=24);
const out=[];
for(const r of top){
 const cy=cyc[r.ci];const opts=[];for(let i=0;i<8;i++)opts.push(hingeOptions(cy[i],cy[(i+1)%8]));
 let mm=r.m;const H=[];for(let i=0;i<8;i++){H.push(prep(opts[i][mm&3]));mm>>=2;}
 const start=[0,0,0,0,0,0,0,0];const vis=new Map([[key(start),start]]);const q=[start];
 while(q.length){const a=q.shift();for(const n of neighbours(a)){const k=key(n);if(vis.has(k))continue;if(!evalState(H,n,cy))continue;vis.set(k,n);q.push(n);}}
 let compact=0;const arr=new Set();
 for(const a of vis.values()){const pos=evalState(H,a,cy);let mn=[9,9,9],mx=[-9,-9,-9];pos.forEach(p=>p.forEach((v,i)=>{mn[i]=Math.min(mn[i],v);mx[i]=Math.max(mx[i],v);}));
  if(mx.every((v,i)=>v-mn[i]===1)){compact++;arr.add(pos.map(p=>p.map((v,i)=>v-mn[i]).join('')).join('|'));}}
 out.push({...r,total:vis.size,compact,arrangements:arr.size});
}
out.sort((a,b)=>b.arrangements-a.arrangements||b.total-a.total);
console.log(out.slice(0,10),out.length);
fs.writeFileSync('top.json',JSON.stringify(out));
