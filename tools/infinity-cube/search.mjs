// Discrete search for infinity-cube hinge rings.
// cubes at cells c in {0,1}^3, side 2, rest centre 2c+1. Ring of 8 hinges over a Hamiltonian cycle of Q3.
const cells=[];for(let i=0;i<8;i++)cells.push([i&1,(i>>1)&1,(i>>2)&1]);
const adj=(a,b)=>{let d=a^b;return d===1||d===2||d===4;};
// Hamiltonian cycles from 0
const cycles=[];
(function dfs(p,used){if(p.length===8){if(adj(p[7],0))cycles.push(p.slice());return;}
 for(let n=0;n<8;n++)if(!(used>>n&1)&&adj(p[p.length-1],n)){p.push(n);dfs(p,used|1<<n);p.pop();}})([0],1);
// dedupe by reversal
const seen=new Set();const cyc=[];
for(const c of cycles){const k=c.join(),r=[c[0],...c.slice(1).reverse()].join();if(seen.has(r))continue;seen.add(k);cyc.push(c);}
console.log('cycles',cycles.length,'unique',cyc.length);
// transforms: {R:[9],t:[3]} x'=R x+t
const I3=[1,0,0,0,1,0,0,0,1];
const mulM=(A,B)=>{const C=new Array(9);for(let i=0;i<3;i++)for(let j=0;j<3;j++){let s=0;for(let k=0;k<3;k++)s+=A[i*3+k]*B[k*3+j];C[i*3+j]=s;}return C;};
const mulV=(A,v)=>[0,1,2].map(i=>A[i*3]*v[0]+A[i*3+1]*v[1]+A[i*3+2]*v[2]);
function rotAxis(ax,k){ // 90*k about axis ax(0,1,2) right-handed
 let R=I3;const q=[[1,0,0,0,0,-1,0,1,0],[0,0,1,0,1,0,-1,0,0],[0,-1,0,1,0,0,0,0,1]][ax];
 for(let i=0;i<k;i++)R=mulM(q,R);return R;}
function hingeT(h,k){ // rotate about line (axis h.ax through point h.p) by k*90
 const R=rotAxis(h.ax,k);const Rp=mulV(R,h.p);return {R,t:[h.p[0]-Rp[0],h.p[1]-Rp[1],h.p[2]-Rp[2]]};}
const comp=(A,B)=>({R:mulM(A.R,B.R),t:(()=>{const r=mulV(A.R,B.t);return [r[0]+A.t[0],r[1]+A.t[1],r[2]+A.t[2]];})()});
const idT={R:I3,t:[0,0,0]};
const isId=T=>T.R.every((v,i)=>v===I3[i])&&T.t.every(v=>v===0);
function hingeOptions(a,b){const A=cells[a],B=cells[b];const d=[0,1,2].find(i=>A[i]!==B[i]);const o=[];
 const es=[0,1,2].filter(i=>i!==d);
 for(const e of es){const f=es.find(i=>i!==e);for(const hi of [0,1]){const p=[0,0,0];p[d]=2;p[f]=2*A[f]+(hi?2:0);p[e]=0;o.push({ax:e,p});}}
 return o;}
// precompute hinge T for k=0..3
function prep(h){return [0,1,2,3].map(k=>hingeT(h,k));}
function evalState(H,ang,cycle){ // returns null if not closed/overlap, else positions key
 let T=idT;const occ=new Set();const pos=[];
 for(let i=0;i<8;i++){
  // cube cycle[i] pose = T (before hinge i applies)
  const c=cells[cycle[i]];const ctr=[2*c[0]+1,2*c[1]+1,2*c[2]+1];
  const r=mulV(T.R,ctr);const w=[(r[0]+T.t[0]-1)/2,(r[1]+T.t[1]-1)/2,(r[2]+T.t[2]-1)/2];
  const key=w.join();if(occ.has(key))return null;occ.add(key);pos.push(w);
  T=comp(T,H[i][ang[i]]);
 }
 if(!isId(T))return null;
 return pos;}
function key(ang){return ang[0]+4*(ang[1]+4*(ang[2]+4*(ang[3]+4*(ang[4]+4*(ang[5]+4*(ang[6]+4*ang[7]))))));}
function neighbours(ang){const out=[];
 for(let i=0;i<8;i++)for(let j=i;j<8;j++)for(const di of [1,3])for(const dj of (j===i?[0]:[1,3])){
  const n=ang.slice();n[i]=(n[i]+di)%4;if(j!==i)n[j]=(n[j]+dj)%4;out.push(n);}
 return out;}
const results=[];
const t0=Date.now();
for(let ci=0;ci<cyc.length;ci++){
 const cy=cyc[ci];
 const opts=[];for(let i=0;i<8;i++)opts.push(hingeOptions(cy[i],cy[(i+1)%8]));
 // iterate hinge choices 4^8
 for(let m=0;m<65536;m++){
  const H=[],hs=[];let mm=m;
  for(let i=0;i<8;i++){const o=opts[i][mm&3];mm>>=2;hs.push(o);H.push(prep(o));}
  // quick: BFS from zero, limited
  const start=[0,0,0,0,0,0,0,0];
  const vis=new Set([key(start)]);const q=[start];let compact=0;const states=[];
  while(q.length&&vis.size<400){const a=q.shift();
   for(const n of neighbours(a)){const k=key(n);if(vis.has(k))continue;
    const pos=evalState(H,n,cy);if(!pos)continue;vis.add(k);q.push(n);}
  }
  if(vis.size>1)results.push({ci,m,size:vis.size});
 }
 console.log('cycle',ci,cyc[ci].join(''),'found so far',results.length,'t',(Date.now()-t0)/1000);
}
import fs from 'fs';fs.writeFileSync('results.json',JSON.stringify({cyc,results}));
