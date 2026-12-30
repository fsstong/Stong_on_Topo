// Copyright (C) 2026 Fredrick Stong. All rights reserved in this phone app.
const MI=1609.344;let T,P,adj;
const KIND={place:['Place','★'],start:['Start','►'],end:['End','■'],camp:['Camp','⌂'],water:['Water','≈'],junction:['Trail junction','Y'],bridge:['Bridge','∩'],ford:['Wet crossing','×≈'],pass:['Pass',')('],summit:['Summit','▲'],low:['Low point (valley, gorge)','▼'],view:['View','◉'],hazard:['Hazard','!'],parking:['Parking','P'],gps:['GPS point','⊕'],other:['Other','◆']};
const cum=e=>{const c=[0];for(let i=2;i<e.length;i+=2)c.push(c.at(-1)+Math.hypot(e[i]-e[i-2],e[i+1]-e[i-1]));return c};
const grid=new Map(),G=60;
function joinUp(E){const at=new Map(),up=new Map(),mid=new Map(),top=n=>{while(up.has(n)&&up.get(n)!==n)n=up.get(n);return n};let nw=0;
  E.forEach((e,i)=>{nw=Math.max(nw,e[0]+1,e[1]+1);let pv='';for(let k=0;k<e[2].length;k+=2){const q=e[2][k]+','+e[2][k+1];if(q===pv){if(k===e[2].length-2)at.get(q).at(-1)[1]=k;continue}pv=q;const l=at.get(q);l?l.push([i,k]):at.set(q,[[i,k]])}});const end=(i,k)=>k===0?E[i][0]:k===E[i][2].length-2?E[i][1]:null;
  for(const l of at.values()){if(l.length<2)continue;const es=l.map(q=>end(...q)).filter(n=>n!==null);if(es.length===l.length&&new Set(es.map(top)).size<2)continue;const n=es.length?top(es[0]):nw++;for(const m of es)if(top(m)!==n)up.set(top(m),n);for(const [i,k] of l)if(end(i,k)===null)(mid.get(i)||mid.set(i,[]).get(i)).push([k,n])}
  if(!mid.size&&!up.size)return E;return E.flatMap((e,i)=>{const o=[];let s=0,m=e[0];for(const [k,n] of (mid.get(i)||[]).sort((a,b)=>a[0]-b[0])){o.push([top(m),top(n),e[2].slice(s,k+2),e[3]]);s=k;m=n}o.push([top(m),top(e[1]),e[2].slice(s),e[3]]);return o}).filter(e=>e[2].length>3)}
function build(){T.e=joinUp(T.e);adj=[];grid.clear();T.c=T.e.map((e,i)=>{const c=cum(e[2]);(adj[e[0]]??=[]).push([e[1],i,c.at(-1)]);(adj[e[1]]??=[]).push([e[0],i,c.at(-1)]);
  for(let k=0;k<e[2].length-2;k+=2){const g=((e[2][k]+e[2][k+2])/2/G|0)+','+((e[2][k+1]+e[2][k+3])/2/G|0);(grid.get(g)||grid.set(g,[]).get(g)).push([i,k])}return c})}
function snap(x,y,max,printed){let b=null,bd=max;const r=Math.ceil(max/G)+1,cx=x/G|0,cy=y/G|0;
  for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)for(const [ei,k] of grid.get((cx+i)+','+(cy+j))||[]){if(printed&&T.e[ei][3])continue;
    const e=T.e[ei][2],ax=e[k],ay=e[k+1],dx=e[k+2]-ax,dy=e[k+3]-ay,l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/l)):0,px=ax+t*dx,py=ay+t*dy,d=Math.hypot(px-x,py-y)+(T.e[ei][3]?.3:0);
    if(d<bd){bd=d;b={x:px,y:py,e:ei,k,s:T.c[ei][k/2]+t*Math.sqrt(l)}}}return b}
const cut=(ei,s0,s1)=>{const e=T.e[ei][2],c=T.c[ei],lo=Math.min(s0,s1),hi=Math.max(s0,s1),at=s=>{let i=1;while(i<c.length-1&&c[i]<s)i++;const f=(s-c[i-1])/((c[i]-c[i-1])||1);return[e[2*i-2]+f*(e[2*i]-e[2*i-2]),e[2*i-1]+f*(e[2*i+1]-e[2*i-1])]};
  const o=[at(lo)];c.forEach((v,i)=>{if(v>lo&&v<hi)o.push([e[2*i],e[2*i+1]])});o.push(at(hi));return s0<=s1?o:o.reverse()};
function route(a,b,live){ // shortest way along trails, or null. live: may use the trails that were added from the USGS trail database, which count a little longer than printed ones
  if(!a.t||!b.t)return null;const A=T.e[a.t.e],B=T.e[b.t.e],la=T.c[a.t.e].at(-1),lb=T.c[b.t.e].at(-1),W=e=>e[3]?1.15:1,wa=W(A),wb=W(B);live=live||!!A[3]||!!B[3];
  const done=(path,lv)=>{let len=0;for(let i=1;i<path.length;i++)len+=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);return{len,path,lv}};
  let best=Infinity,end=null;if(a.t.e===b.t.e)best=Math.abs(a.t.s-b.t.s)*wa;
  const D=new Map(),pr=new Map(),h=[],push=(d,n)=>{h.push([d,n]);let i=h.length-1;while(i){const p=(i-1)>>1;if(h[p][0]<=h[i][0])break;[h[p],h[i]]=[h[i],h[p]];i=p}},
  pop=()=>{const t=h[0],l=h.pop();if(h.length){h[0]=l;let i=0;for(;;){let m=i,q=2*i+1;if(q<h.length&&h[q][0]<h[m][0])m=q;if(q+1<h.length&&h[q+1][0]<h[m][0])m=q+1;if(m===i)break;[h[m],h[i]]=[h[i],h[m]];i=m}}return t};
  const rel=(n,d,p)=>{if(d<(D.get(n)??Infinity)){D.set(n,d);pr.set(n,p);push(d,n)}};
  rel(A[0],a.t.s*wa,{start:1,at:0});rel(A[1],(la-a.t.s)*wa,{start:1,at:la});
  const goal=new Map([[B[0],[b.t.s*wb,0]]]);if(!goal.has(B[1])||(lb-b.t.s)*wb<goal.get(B[1])[0])goal.set(B[1],[(lb-b.t.s)*wb,lb]);
  while(h.length){const [d,n]=pop();if(d>D.get(n))continue;if(d>=best)break;if(goal.has(n)&&d+goal.get(n)[0]<best){best=d+goal.get(n)[0];end=n}
    for(const [m,ei,w] of adj[n])if(live||!T.e[ei][3])rel(m,d+w*W(T.e[ei]),{n,ei})}
  if(best===Infinity)return null;
  if(end===null)return done(cut(a.t.e,a.t.s,b.t.s),A[3]?Math.abs(a.t.s-b.t.s):0);
  const seq=[];let n=end,p;while((p=pr.get(n))&&!p.start){seq.push([p.n,p.ei,n]);n=p.n}
  let path=cut(a.t.e,a.t.s,p.at),lv=A[3]?Math.abs(a.t.s-p.at):0;for(const [,ei] of seq)if(T.e[ei][3])lv+=T.c[ei].at(-1);if(B[3])lv+=Math.abs(goal.get(end)[1]-b.t.s);
  for(const [u,ei] of seq.reverse())path=path.concat(T.e[ei][0]===u?cut(ei,0,T.c[ei].at(-1)):cut(ei,T.c[ei].at(-1),0));
  path=path.concat(cut(b.t.e,goal.get(end)[1],b.t.s));return done(path,lv)}
function where(x,y){for(const m of P.maps){const [a,b,c,d]=m.q;let u=.5,v=.5;for(let i=0;i<8;i++){
    const X=(1-v)*((1-u)*a[0]+u*b[0])+v*((1-u)*d[0]+u*c[0])-x,Y=(1-v)*((1-u)*a[1]+u*b[1])+v*((1-u)*d[1]+u*c[1])-y,
    xu=(1-v)*(b[0]-a[0])+v*(c[0]-d[0]),xv=(1-u)*(d[0]-a[0])+u*(c[0]-b[0]),yu=(1-v)*(b[1]-a[1])+v*(c[1]-d[1]),yv=(1-u)*(d[1]-a[1])+u*(c[1]-b[1]),D=xu*yv-xv*yu;u-=(X*yv-Y*xv)/D;v-=(Y*xu-X*yu)/D}
  if(u>=-.0005&&u<=1.0005&&v>=-.0005&&v<=1.0005){const Hh=1641.7,H=(4*578-3*4.5)/1.28,py=v*Hh+(H-Hh)/2,r=Math.max(0,Math.min(3,Math.floor(py/((578-4.5)/1.28))));
    return{map:m.n,sheet:'ABCD'[r]+(u<.5?1:2),lat:+(m.t-.125*v).toFixed(5),lon:+(m.w+.125*u).toFixed(5)}}}return null}
let EL=null;
function elev(x,y){if(!EL)return null;x/=6;y/=6;const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,at=(a,b)=>a>=0&&b>=0&&a<EL.w&&b<EL.h?EL.d[b*EL.w+a]:0,q=[[at(i,j),(1-fx)*(1-fy)],[at(i+1,j),fx*(1-fy)],[at(i,j+1),(1-fx)*fy],[at(i+1,j+1),fx*fy]].filter(v=>v[0]>0);const w=q.reduce((t,v)=>t+v[1],0);return w>.05?q.reduce((t,v)=>t+v[0]*v[1],0)/w:null}
const THR=20; // ups and downs smaller than this many feet are treated as map noise
function climb(path){const z=[];for(let k=1;k<path.length;k++){const [a,b]=path[k-1],[c,d]=path[k],n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)/6));for(let i=k===1?0:1;i<=n;i++){const e=elev(a+(c-a)*i/n,b+(d-b)*i/n);if(e!==null)z.push(e)}}
  if(z.length<2)return null;let up=0,dn=0,base=z[0],ext=z[0],dir=0;
  for(const e of z){if(dir>=0&&e>ext||dir<=0&&e<ext){if(!dir){if(Math.abs(e-base)<THR)continue;dir=e>base?1:-1}ext=e}else if(dir&&Math.abs(e-ext)>=THR){if(dir>0)up+=ext-base;else dn+=base-ext;base=ext;ext=e;dir=-dir}}
  if(dir>0)up+=ext-base;else if(dir<0)dn+=base-ext;const last=z.at(-1)-(dir?ext:base);if(last>0)up+=last;else dn-=last;return{up,dn,a:z[0],b:z.at(-1),hi:Math.max(...z),lo:Math.min(...z)}}
const ft=v=>Math.round(v/10)*10,fts=v=>ft(v).toLocaleString('en-US')+' ft';
