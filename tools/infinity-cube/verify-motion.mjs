import {cells,cyc,hingeOptions,prep,evalState,key,neighbours} from './lib.mjs';
import fs from 'fs';
const top=JSON.parse(fs.readFileSync('top.json','utf8'));
// float transforms (4x4 as {R,t})
const mm=(A,B)=>{const R=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++){let s=0;for(let k=0;k<3;k++)s+=A.R[i*3+k]*B.R[k*3+j];R.push(s);}
 const t=[0,1,2].map(i=>A.R[i*3]*B.t[0]+A.R[i*3+1]*B.t[1]+A.R[i*3+2]*B.t[2]+A.t[i]);return {R,t};};
function rot(h,th){const c=Math.cos(th),s=Math.sin(th);const q=[[1,0,0,0,c,-s,0,s,c],[c,0,s,0,1,0,-s,0,c],[c,-s,0,s,c,0,0,0,1]][h.ax];
 const p=h.p;const Rp=[0,1,2].map(i=>q[i*3]*p[0]+q[i*3+1]*p[1]+q[i*3+2]*p[2]);return {R:q,t:[p[0]-Rp[0],p[1]-Rp[1],p[2]-Rp[2]]};}
const idT={R:[1,0,0,0,1,0,0,0,1],t:[0,0,0]};
function poses(hs,th){let T=idT;const P=[];for(let i=0;i<8;i++){P.push(T);T=mm(T,rot(hs[i],th[i]));}return {P,end:T};}
function resid(E){let r=0;const I=[1,0,0,0,1,0,0,0,1];E.R.forEach((v,i)=>r+=Math.abs(v-I[i]));E.t.forEach(v=>r+=Math.abs(v));return r;}
function collide(P,cy){ // boxes side 2 shrunk
 const C=[];for(let i=0;i<8;i++){const c=cells[cy[i]];const ctr=[2*c[0]+1,2*c[1]+1,2*c[2]+1];const T=P[i];
  C.push({c:[0,1,2].map(a=>T.R[a*3]*ctr[0]+T.R[a*3+1]*ctr[1]+T.R[a*3+2]*ctr[2]+T.t[a]),R:T.R});}
 const h=0.97; // half-size
 for(let i=0;i<8;i++)for(let j=i+1;j<8;j++){
  const d=[0,1,2].map(a=>C[j].c[a]-C[i].c[a]);let sep=false;
  const axes=[];for(let a=0;a<3;a++){axes.push([0,1,2].map(r=>C[i].R[r*3+a]));axes.push([0,1,2].map(r=>C[j].R[r*3+a]));}
  for(let a=0;a<3;a++)for(let b=0;b<3;b++){const u=axes[a*2],v=axes[b*2+1];axes.push([u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]);}
  for(const ax of axes){const n=Math.hypot(...ax);if(n<1e-9)continue;const u=ax.map(x=>x/n);
   const proj=(Cb)=>{let s=0;for(let a=0;a<3;a++){const col=[0,1,2].map(r=>Cb.R[r*3+a]);s+=h*Math.abs(col[0]*u[0]+col[1]*u[1]+col[2]*u[2]);}return s;};
   const dist=Math.abs(d[0]*u[0]+d[1]*u[1]+d[2]*u[2]);
   if(dist>proj(C[i])+proj(C[j])){sep=true;break;}}
  if(!sep)return true;}
 return false;}
// verify move a->b
function verifyMove(hs,cy,a,b){
 const ch=[];for(let i=0;i<8;i++)if(a[i]!==b[i])ch.push(i);
 const steps=24;
 const ang=a.map(x=>x*Math.PI/2);
 const delta=ch.map(i=>{let d=((b[i]-a[i]+4)%4);return d===3?-Math.PI/2:Math.PI/2;});
 if(ch.length===1)return false;
 // drive first changing joint, solve the second via scan
 const [i,j]=ch;let prevj=ang[j];
 for(let s=0;s<=steps;s++){const t=s/steps;const th=ang.slice();th[i]=ang[i]+delta[0]*t;
  // find th[j] near prevj minimizing residual
  let best=null,bres=1e9;
  const lo=prevj-0.25,hi=prevj+0.25;
  for(let k=0;k<=80;k++){th[j]=lo+(hi-lo)*k/80;const r=resid(poses(hs,th).end);if(r<bres){bres=r;best=th[j];}}
  // refine
  let w=(hi-lo)/80;for(let it=0;it<30;it++){let bb=best,br=bres;for(const dd of [-w,w]){th[j]=best+dd;const r=resid(poses(hs,th).end);if(r<br){br=r;bb=best+dd;}}best=bb;bres=br;w*=0.6;}
  if(bres>1e-6)return false;
  th[j]=best;prevj=best;
  if(collide(poses(hs,th).P,cy))return false;
  if(s===steps&&Math.abs(best-(ang[j]+delta[1]))>1e-3&&Math.abs(Math.abs(best-ang[j])-Math.PI/2)>1e-3)return false;
 }
 return true;}
const report=[];
for(const r of top){
 const cy=cyc[r.ci];const opts=[];for(let i=0;i<8;i++)opts.push(hingeOptions(cy[i],cy[(i+1)%8]));
 let m=r.m;const hs=[],H=[];for(let i=0;i<8;i++){const o=opts[i][m&3];m>>=2;hs.push(o);H.push(prep(o));}
 const start=[0,0,0,0,0,0,0,0];const vis=new Map([[key(start),start]]);const q=[start];let good=0,bad=0;
 while(q.length){const a=q.shift();for(const n of neighbours(a)){const k=key(n);if(!evalState(H,n,cy))continue;
  if(!verifyMove(hs,cy,a,n)){bad++;continue;}good++;if(vis.has(k))continue;vis.set(k,n);q.push(n);}}
 let compact=0;const arr=new Set();
 for(const a of vis.values()){const pos=evalState(H,a,cy);let mn=[9,9,9],mx=[-9,-9,-9];pos.forEach(p=>p.forEach((v,i)=>{mn[i]=Math.min(mn[i],v);mx[i]=Math.max(mx[i],v);}));
  if(mx.every((v,i)=>v-mn[i]===1)){compact++;arr.add(pos.map(p=>p.map((v,i)=>v-mn[i]).join('')).join('|'));}}
 report.push({ci:r.ci,m:r.m,discrete:r.total,reached:vis.size,compact,arr:arr.size});
 if(report.length%20===0)console.log(report.length,JSON.stringify(report.filter(x=>x.reached>1).slice(-1)));
 if(report.length>=Number(process.argv[2]||5))break;
}
report.sort((a,b)=>b.reached-a.reached);
console.log(report.slice(0,8));
fs.writeFileSync('cont.json',JSON.stringify(report));
