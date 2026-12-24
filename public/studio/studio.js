// 꽃 그리기 공방: 종이에 그린 꽃잎·잎·꽃술·화분을 입체 꽃으로 세운다.
{
const $ = i => document.getElementById(i), T = self.THREE, KINDS = self.FLOWERS;
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const BX = .5, BY = .93; // 종이 위 뿌리 자리
const COL = ['#ffffff','#fbe9a9','#f6c02c','#f07f35','#e2574c','#c92a3a','#d9607f','#f0a0b8','#f8d5de','#c39be0','#7d5bbd','#4467c4','#6fb0ee','#a9dbd0','#8cc27a','#4c9a5b','#2c6b47','#c4784f','#7a4a35','#2b323b'];
const TABS = [['form','구조'],['petal','꽃잎'],['leaf','잎'],['eye','꽃술'],['pot','화분']];
const TOOLS = [['shape','모양'],['ink','붓'],['mist','번짐']];
const EYES = [['dome','둥근'],['thread','실술'],['pole','기둥'],['cup','나팔'],['none','없음']];
// 구조: [이름, 송이 수 최소, 최대, 기본, 줄기 수 최대, 기본 줄기]
const FORMS = { one:['한 송이',1,1,1,1,1], few:['여러 송이',2,9,4,1,1], ball:['둥근 뭉치',24,110,72,4,1], spike:['긴 꽃대',10,140,80,7,1],
  bells:['휘어진 꽃대',3,30,14,5,2], branch:['꽃가지',5,70,30,1,1], cloud:['안개처럼',12,150,70,1,1], hang:['늘어진 송이',40,150,110,1,1] };
const ICON = {
  one:'<path d="M22 50V22"/><circle cx="22" cy="14" r="11"/>',
  few:'<path d="M22 50V20M22 50L9 26M22 50L35 26"/><circle cx="22" cy="12" r="8"/><circle cx="8" cy="22" r="7"/><circle cx="36" cy="22" r="7"/>',
  ball:'<path d="M22 50V30"/>'+[[22,8],[13,12],[31,12],[9,20],[35,20],[22,18],[15,27],[29,27]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="5.4"/>`).join(''),
  spike:'<path d="M22 50V6"/>'+[[22,5,3],[18,11,3.6],[26,14,3.8],[17,19,4.2],[27,23,4.4],[17,28,4.8],[27,33,4.8]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="${p[2]}"/>`).join(''),
  bells:'<path d="M12 50C10 20 18 6 38 10"/>'+[[14,20],[20,17],[28,17],[38,17]].map(p=>`<circle cx="${p[0]+2}" cy="${p[1]+2}" r="4.4"/>`).join(''),
  branch:'<path stroke="#8a6248" d="M20 50C22 36 18 28 24 6M21 34L36 20M20 28L7 16"/>'+[[24,6],[30,25],[36,18],[13,21],[7,14],[19,17]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="4.6"/>`).join(''),
  cloud:'<path stroke-width="1.2" d="M22 50L6 20M22 50L14 10M22 50L22 6M22 50L31 10M22 50L39 20"/>'+[[6,19],[14,9],[22,5],[31,9],[39,19],[11,26],[19,18],[27,19],[34,27]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3"/>`).join(''),
  hang:'<path stroke="#8a6248" d="M22 50V14C22 4 6 6 6 12M22 14C22 4 38 6 38 12"/>'+[6,22,38].flatMap(x=>[[x,16,4.6],[x,24,3.8],[x,31,2.8]]).map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="${p[2]}"/>`).join('')
};
const mix = (a,b,k) => a+(b-a)*k, clamp = (v,a,b) => Math.min(b,Math.max(a,v)), DEG = Math.PI/180;
const mixc = (h,k,to=0) => '#'+[1,3,5].map(i=>Math.round(parseInt(h.substr(i,2),16)*(1-k)+to*k).toString(16).padStart(2,'0')).join('');
const dice = s => () => { s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return((t^t>>>14)>>>0)/4294967296 };

// ---------- 본보기 윤곽 ----------
function outline(kind,w,h){
  const o=[],N=72;
  for(let i=0;i<N;i++){
    const t=i/N*2*Math.PI,s=(1-Math.cos(t))/2,side=t<Math.PI?-1:1;let wd,y=h*s;
    if(kind==='lens')wd=Math.pow(Math.sin(Math.PI*Math.pow(s,.8)),.8);
    else if(kind==='strap')wd=Math.pow(Math.sin(Math.PI*Math.pow(s,.95)),.42);
    else wd=Math.pow(Math.sin(Math.PI*Math.pow(s,1.45)),.62);
    const x=side*w*wd;
    if(kind==='heart'&&s>.6)y-=h*.15*Math.exp(-Math.pow(x/(w*.34),2));
    if(kind==='frill'&&s>.72)y+=h*.035*Math.sin(x/w*15);
    if(kind==='fern'&&s>.08)o.push([BX+x*(1+.24*Math.sin(s*42)),BY-y]);else o.push([BX+x,BY-y]);
  }
  return o;
}
const LEAF={L:['lens',.17,.78,'#5fa65c'],S:['strap',.045,.86,'#62a65e'],T:['lens',.15,.86,'#6fae72'],H:['round',.33,.62,'#4f9a55'],R:['round',.26,.52,'#66ad5f'],N:['strap',.018,.6,'#7aa878'],W:['lens',.26,.76,'#3f8a4c'],F:['fern',.17,.72,'#5a9e58']};
const circle=()=>Array.from({length:64},(_,i)=>[.5+.4*Math.cos(i/64*6.2832),.5+.4*Math.sin(i/64*6.2832)]);
const box=[[.04,.2],[.96,.2],[.96,.8],[.04,.8]];
const rib=(c,w,x,h,n=14)=>({t:'ink',c,p:Array.from({length:n},(_,i)=>{const s=i/(n-1);return[BX+x*Math.sin(s*2),BY-.04-h*s,w*(1-s*.8)]})});
function fresh(k){
  const[pk,w,h]=k.petal,L=LEAF[k.leaf[0]];
  return{ petal:{o:outline(pk,w,h),c:k.col,s:[-1,0,1].map(d=>rib(k.vein,Math.min(.014,w*.09),d*w*.45,h*(d?.46:.6))),eg:true},
    leaf:{o:outline(L[0],L[1],L[2]),c:L[3],s:[rib(mixc(L[3],.24),Math.min(.013,L[1]*.12),0,L[2]*.86,16)],eg:true},
    eye:{o:circle(),c:k.eye[2],s:[],fix:true}, pot:{o:box,c:'#c9764f',s:[],fix:true} };
}
let kind=KINDS.findIndex(k=>k.id==='hydrangea_blue'),D=fresh(KINDS[kind]),F={...KINDS[kind].F},tab='form',tool='shape',color='#ffffff',hist=[],cur=null,playing=false;
const STORE='flower-studio';
const save=()=>{try{localStorage.setItem(STORE,JSON.stringify({v:1,id:KINDS[kind].id,D,F}))}catch(e){}};
const remember=()=>{hist.push(JSON.stringify({kind,D,F}));if(hist.length>40)hist.shift()};

// ---------- 종이 ----------
function path(g,o){g.beginPath();o.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath()}
function stroke(g,s){
  const p=s.p;
  if(s.t==='mist'){let gap=0;
    for(let i=0;i<p.length;i++){
      if(i){gap+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(gap<p[i][2]*.22)continue;gap=0}
      const r=p[i][2]*1.5,a=g.createRadialGradient(p[i][0],p[i][1],0,p[i][0],p[i][1],r);a.addColorStop(0,s.c+'2e');a.addColorStop(.5,s.c+'16');a.addColorStop(1,s.c+'00');g.fillStyle=a;g.fillRect(p[i][0]-r,p[i][1]-r,2*r,2*r)}
    return}
  g.strokeStyle=g.fillStyle=s.c;g.lineCap='round';
  if(p.length===1){g.beginPath();g.arc(p[0][0],p[0][1],p[0][2]/2,0,7);g.fill();return}
  for(let i=1;i<p.length;i++){const a=p[Math.max(0,i-2)],b=p[i-1],c=p[i];g.lineWidth=Math.max(.0015,(b[2]+c[2])/2);g.beginPath();g.moveTo(i>1?(a[0]+b[0])/2:b[0],i>1?(a[1]+b[1])/2:b[1]);g.quadraticCurveTo(b[0],b[1],(b[0]+c[0])/2,(b[1]+c[1])/2);if(i===p.length-1)g.lineTo(c[0],c[1]);g.stroke()}
}
function skin(g,d,k){
  g.fillStyle=d.c;g.fillRect(0,0,1,1);
  if(k==='petal'||k==='leaf'){const a=g.createLinearGradient(0,BY,0,.15);a.addColorStop(0,mixc(d.c,.24)+'cc');a.addColorStop(.38,d.c+'00');a.addColorStop(1,mixc(d.c,.35,255)+'aa');g.fillStyle=a;g.fillRect(0,0,1,1)}
  d.s.forEach(s=>stroke(g,s));if(cur&&cur.t!=='shape'&&k===tab)stroke(g,cur);
}
const pad=$('pad'),pg=pad.getContext('2d');
function paintPad(){
  const w=pad.width,d=D[tab];if(!d)return;pg.setTransform(1,0,0,1,0,0);pg.clearRect(0,0,w,w);pg.setTransform(w,0,0,w,0,0);
  const ghost=tool==='shape'&&!d.fix&&(cur||d.eg);
  pg.save();path(pg,d.o);if(ghost)pg.globalAlpha=.16;pg.clip();skin(pg,d,tab);pg.restore();
  pg.save();path(pg,d.o);if(ghost)pg.setLineDash([.012,.014]);pg.strokeStyle=ghost?'#8a97a4':mixc(d.c,.2);pg.lineWidth=.005;pg.stroke();pg.restore();
  if(!d.fix){pg.fillStyle='#8a97a4';pg.beginPath();pg.arc(BX,BY+.03,.009,0,7);pg.fill()}
  if(cur&&cur.t==='shape')stroke(pg,{t:'ink',c:mixc(color,.25),p:cur.p.map(q=>[q[0],q[1],.014])});
}
// 손으로 그린 윤곽: 고르게 나누고 살짝 다듬어 뿌리 자리에 맞춘다
function tidy(p){
  const q=[...p,p[0]],L=[0];for(let i=1;i<q.length;i++)L[i]=L[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]);
  const tot=L[L.length-1];let o=[],j=1;for(let i=0;i<110;i++){const t=tot*i/110;while(L[j]<t)j++;const k=(t-L[j-1])/(L[j]-L[j-1]||1);o.push([q[j-1][0]+(q[j][0]-q[j-1][0])*k,q[j-1][1]+(q[j][1]-q[j-1][1])*k])}
  for(let r=0;r<2;r++)o=o.map((v,i)=>{const a=o[(i+109)%110],b=o[(i+1)%110];return[(a[0]+2*v[0]+b[0])/4,(a[1]+2*v[1]+b[1])/4]});
  const ys=o.map(v=>v[1]),lo=Math.max(...ys),hi=Math.min(...ys),low=o.reduce((a,b)=>b[1]>a[1]?b:a),h=lo-hi,k=Math.min(1,.86/h)*(h<.42?.42/h:1);
  return o.map(v=>[+clamp(BX+(v[0]-low[0])*k,.01,.99).toFixed(4),+(BY+(v[1]-lo)*k).toFixed(4)]);
}

// ---------- 입체: 그림 한 장을 휘어진 도톰한 판으로 ----------
const mk=w=>{const c=document.createElement('canvas');c.width=c.height=w;return c};
const tex={},mask={},mat={},field={};
function measure(k){ // 윤곽 안쪽 깊이. 가장자리는 얇고 가운데는 도톰해진다
  const N=96,c=mk(N),g=c.getContext('2d',{willReadFrequently:true});g.scale(N,N);path(g,D[k].o);g.fill();const a=g.getImageData(0,0,N,N).data,d=new Float32Array(N*N);
  for(let i=0;i<N*N;i++)d[i]=a[i*4+3]>127?9:0;
  const go=(i,x,y,dx,dy,w)=>{const X=x+dx,Y=y+dy,v=X<0||Y<0||X>=N||Y>=N?0:d[Y*N+X];if(v+w<d[i])d[i]=v+w},e=1/N,q=1.414/N;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;go(i,x,y,-1,0,e);go(i,x,y,0,-1,e);go(i,x,y,-1,-1,q);go(i,x,y,1,-1,q)}
  for(let y=N-1;y>=0;y--)for(let x=N-1;x>=0;x--){const i=y*N+x;go(i,x,y,1,0,e);go(i,x,y,0,1,e);go(i,x,y,1,1,q);go(i,x,y,-1,1,q)}
  const xs=D[k].o.map(p=>p[0]),ys=D[k].o.map(p=>p[1]);
  field[k]={N,d,x0:Math.min(...xs)-.012,x1:Math.max(...xs)+.012,y0:Math.min(...ys)-.012,y1:Math.max(...ys)+.012,big:Math.max(...ys.map(y=>BY-y))};
  const mg=mask[k].image.getContext('2d');mg.setTransform(1,0,0,1,0,0);mg.fillStyle='#000';mg.fillRect(0,0,512,512);mg.setTransform(512,0,0,512,0,0);path(mg,D[k].o);mg.fillStyle='#fff';mg.fill();mask[k].needsUpdate=true;
}
function deep(f,u,v){const N=f.N,x=clamp(u*N-.5,0,N-1.001),y=clamp(v*N-.5,0,N-1.001),i=x|0,j=y|0,a=x-i,b=y-j,d=f.d;return(d[j*N+i]*(1-a)+d[j*N+i+1]*a)*(1-b)+(d[(j+1)*N+i]*(1-a)+d[(j+1)*N+i+1]*a)*b}
// 여러 장(copies: 행렬)을 한 덩어리로 합친 기하. layers: [{start,end,cup,fat,copies}]
function sheets(old,k,layers,NX,NY){
  const f=field[k],W=NX+1,H=NY+1,one=W*H*2,num=layers.reduce((a,l)=>a+l.copies.length,0),key=[NX,NY,num].join();
  let g=old;
  if(!g||g.userData.key!==key){old?.dispose();g=new T.BufferGeometry();g.userData.key=key;const ix=new Uint32Array(num*NX*NY*12);let q=0;
    for(let c=0;c<num;c++)for(let s=0;s<2;s++)for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const a=c*one+s*W*H+y*W+x,b=a+1,d=a+W,e=d+1;ix.set(s?[a,b,d,b,e,d]:[a,d,b,b,d,e],q);q+=6}
    g.setIndex(new T.BufferAttribute(ix,1));for(const[n,z]of[['position',3],['normal',3],['uv',2]])g.setAttribute(n,new T.BufferAttribute(new Float32Array(num*one*z),z))}
  const P=g.attributes.position.array,Nn=g.attributes.normal.array,U=g.attributes.uv.array,M=32,p=new Float32Array(one*3),nr=new Float32Array(one*3),uv=new Float32Array(one*2);let at=0;
  for(const l of layers){
    const cr=[.02],ch=[0],ang=t=>l.start+(l.end-l.start)*Math.pow(t,1.3);for(let i=1;i<=M;i++){const a=ang((i-.5)/M);cr[i]=cr[i-1]+Math.cos(a)/M;ch[i]=ch[i-1]+Math.sin(a)/M}
    let n=0;for(let s=0;s<2;s++)for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const u=f.x0+(f.x1-f.x0)*x/NX,v=f.y1+(f.y0-f.y1)*y/NY,X=u-BX,t=clamp(BY-v,0,1),m=t*M,i=Math.min(M-1,m|0),q=m-i,a=ang(t),e=Math.min(1,deep(f,u,v)/.09),z=(s?-1:1)*l.fat*Math.sqrt(Math.max(0,1-(1-e)*(1-e)))+l.cup*X*X*Math.min(1,t*3);
      p[n*3]=X;p[n*3+1]=ch[i]+(ch[i+1]-ch[i])*q+Math.cos(a)*z;p[n*3+2]=cr[i]+(cr[i+1]-cr[i])*q-Math.sin(a)*z;uv[n*2]=u;uv[n*2+1]=1-v;n++}
    nr.fill(0);
    for(let s=0;s<2;s++)for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const b=s*W*H,i=(b+y*W+x)*3,l0=(b+y*W+Math.max(0,x-1))*3,r0=(b+y*W+Math.min(NX,x+1))*3,d0=(b+Math.max(0,y-1)*W+x)*3,u0=(b+Math.min(NY,y+1)*W+x)*3;
      const ax=p[r0]-p[l0],ay=p[r0+1]-p[l0+1],az=p[r0+2]-p[l0+2],bx=p[u0]-p[d0],by=p[u0+1]-p[d0+1],bz=p[u0+2]-p[d0+2],sg=s?1:-1;
      let nx=sg*(ay*bz-az*by),ny=sg*(az*bx-ax*bz),nz=sg*(ax*by-ay*bx);const L=Math.hypot(nx,ny,nz)||1;nr[i]=nx/L;nr[i+1]=ny/L;nr[i+2]=nz/L}
    for(const mt of l.copies){const e=mt.elements,sc=Math.hypot(e[0],e[1],e[2]);
      for(let i=0;i<one;i++){const x=p[i*3],y=p[i*3+1],z=p[i*3+2],a=nr[i*3],b=nr[i*3+1],c=nr[i*3+2],o=(at+i)*3;
        P[o]=e[0]*x+e[4]*y+e[8]*z+e[12];P[o+1]=e[1]*x+e[5]*y+e[9]*z+e[13];P[o+2]=e[2]*x+e[6]*y+e[10]*z+e[14];
        Nn[o]=(e[0]*a+e[4]*b+e[8]*c)/sc;Nn[o+1]=(e[1]*a+e[5]*b+e[9]*c)/sc;Nn[o+2]=(e[2]*a+e[6]*b+e[10]*c)/sc}
      U.set(uv,at*2);at+=one}
  }
  for(const n of['position','normal','uv'])g.attributes[n].needsUpdate=true;return g;
}
// 줄기 여러 개를 한 덩어리로. list: [{p:[점], a:굵기 시작, b:굵기 끝}]
const V=(x,y,z)=>new T.Vector3(x,y,z);
function tubes(list){
  const P=[],Nn=[],I=[];
  for(const{p,a,b}of list){
    const cv=new T.CatmullRomCurve3(p),seg=p.length<3?4:list.length>60?6:18,rad=a<.008?4:9,fr=cv.computeFrenetFrames(seg),o=P.length/3;
    for(let i=0;i<=seg;i++){const c=cv.getPointAt(i/seg),r=mix(a,b,i/seg);for(let j=0;j<=rad;j++){const t=j/rad*2*Math.PI,n=fr.normals[i].clone().multiplyScalar(-Math.cos(t)).addScaledVector(fr.binormals[i],Math.sin(t));P.push(c.x+n.x*r,c.y+n.y*r,c.z+n.z*r);Nn.push(n.x,n.y,n.z)}}
    for(let i=0;i<seg;i++)for(let j=0;j<rad;j++){const q=o+i*(rad+1)+j,w=q+rad+1;I.push(q,w,q+1,w,w+1,q+1)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));g.setIndex(I);return g;
}
// 꽃술 모양
function eyeGeo(kind,fine){
  if(kind==='thread'){
    const L=[],n=fine?9:5,P=[],Nn=[],U=[],I=[];for(let i=0;i<n;i++){const a=i/n*6.283,r=.45;L.push({p:[V(0,0,0),V(Math.sin(a)*r*.35,.55,Math.cos(a)*r*.35),V(Math.sin(a)*r,1.05,Math.cos(a)*r)],a:.03,b:.022})}
    const t=tubes(L);P.push(...t.attributes.position.array);Nn.push(...t.attributes.normal.array);I.push(...t.index.array);
    for(const s of L){const b=new T.SphereGeometry(.095,8,6),o=P.length/3,q=s.p[2],bp=b.attributes.position.array;for(let i=0;i<bp.length;i+=3)P.push(bp[i]+q.x,bp[i+1]*.7+q.y,bp[i+2]+q.z);Nn.push(...b.attributes.normal.array);I.push(...[...b.index.array].map(i=>i+o))}
    for(let i=0;i<P.length/3;i++)U.push(.5+P[i*3]*.6,.5+P[i*3+2]*.6);
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);return g}
  if(kind==='cup'){const pts=[[.3,0],[.42,.25],[.52,.6],[.66,.98],[.78,1.08],[.74,1.12],[.6,1],[.46,.6],[.34,.25],[.02,.1]].map(p=>new T.Vector2(...p)),g=new T.LatheGeometry(pts,fine?40:14),p=g.attributes.position,u=g.attributes.uv;
    for(let i=0;i<p.count;i++){const a=Math.atan2(p.getX(i),p.getZ(i)),w=(1+.07*Math.sin(a*9)*p.getY(i));p.setX(i,p.getX(i)*w);p.setZ(i,p.getZ(i)*w);u.setXY(i,.5+p.getX(i)*.48,.5-p.getZ(i)*.48)}g.computeVertexNormals();return g}
  const g=new T.SphereGeometry(1,fine?36:10,fine?22:7),p=g.attributes.position,u=g.attributes.uv,pole=kind==='pole';
  for(let i=0;i<p.count;i++){u.setXY(i,.5+p.getX(i)*.4,.5-(pole?p.getY(i)*Math.sign(p.getZ(i)||1):p.getZ(i))*.4);if(pole)p.setXYZ(i,p.getX(i)*.2,.75+p.getY(i)*.85,p.getZ(i)*.2);else p.setY(i,Math.max(-.02,p.getY(i)*.55))}
  g.computeVertexNormals();return g;
}

// ---------- 구조: 꽃·줄기·잎이 놓일 자리 ----------
function plan(){
  const{form,m,k,o,lf}=F,r=dice(7+m*13+k),H=[],S=[],L=[],top=.55,rnd=(a,b)=>a+(b-a)*r();
  const head=(p,u,s,t=0)=>H.push({p,u:u.normalize(),s,t,j:r()}),leaf=(p,a,s,up=0)=>L.push({p,a,s,up});
  let wood=false;
  const base=(n,s=.82,y=.56)=>{for(let i=0;i<n;i++)leaf(V(0,y,0),i*2.4+1.2,s*(1-.25*((i*7)%5)/5),i%3*.16)};
  if(form==='one'){
    const a=mix(12,58,o)*DEG,p=V(.03,1.3,.08),u=V(-.05,Math.cos(a),Math.sin(a));head(p,u,.74);
    S.push({p:[V(0,top,0),V(-.03,.85,-.02),p.clone().addScaledVector(u,-.2).add(V(0,-.03,0)),p],a:.03,b:.024});base(lf);
  }else if(form==='few'){
    const s=clamp(.66*Math.pow(2/m,.5),.27,.6),tilt=mix(.25,1.05,o);
    for(let i=0;i<m;i++){const c=i===0,a=i*2.4+.5,q=c?.02:mix(.24,.44,(i%3)/2)*clamp(m/4,.85,1.15),x=Math.sin(a)*q,z=Math.cos(a)*q*.75,y=c?1.48:mix(1.02,1.36,r()),p=V(x,y,z),u=V(x*1.1*tilt,1.05-tilt*.62,z*.8*tilt+tilt*.55).normalize();head(p,u,s*rnd(.92,1.06),i/m*.5);
      S.push({p:[V(x*.12,top,z*.12),V(x*.4,mix(top,y,.5),z*.4),p.clone().addScaledVector(u,-.1).add(V(0,-.02,0)),p],a:.02,b:.016})}
    base(lf);
  }else if(form==='ball'){
    const R=k===1?.4:.29,per=Math.round(m/k);
    for(let b=0;b<k;b++){const a=b*2.4+.4,q=k===1?0:.36,c=V(Math.sin(a)*q,k===1?1.3:1.12+.2*(b%2)+(b===0?.12:0),Math.cos(a)*q*.8),s=Math.sqrt(4*R*R*1.45/(per*.49));
      for(let i=0;i<per;i++){const y=1-1.82*(i+.5)/per,w=Math.sqrt(1-y*y),t=i*2.39996,u=V(Math.cos(t)*w,y,Math.sin(t)*w);head(c.clone().addScaledVector(u,R*rnd(.93,1.03)),u,s,(1-y)*.3)}
      S.push({p:[V(c.x*.1,top,c.z*.1),V(c.x*.6,mix(top,c.y,.5),c.z*.6),c],a:.026,b:.022},{core:1,c,r:R*.84})}
    base(lf,.95,.6);
  }else if(form==='spike'){
    const per=Math.max(3,Math.round(m/k)),thick=k===1?.15:k<4?.125:.05,hi=k===1?1.9:1.86,s0=k===1?clamp(.24*Math.sqrt(60/per),.15,.34):k<4?.17:.12;
    for(let b=0;b<k;b++){const a=b*2.4+.3,q=b===0?0:.14+.26*Math.sqrt(b/k),x=Math.sin(a)*q,z=Math.cos(a)*q,ht=hi-(b?rnd(.05,.34):0),y0=mix(top,ht,k<4?.36:.56),bend=V(x*1.7,ht,z*1.7);
      const cv=new T.CatmullRomCurve3([V(x*.3,top,z*.3),V(x*.9,mix(top,ht,.5),z*.9),bend]);S.push({p:cv.points,a:k<4?.026:.011,b:k<4?.01:.006});
      for(let i=0;i<per;i++){const t=(i+.5)/per,c=cv.getPoint(mix((y0-top)/(ht-top),1,t)),g=i*2.39996+b,w=thick*mix(1,.28,t*t),u=V(Math.cos(g),mix(.15,.75,t)-(o<.15?.55:0),Math.sin(g)).normalize();head(c.addScaledVector(V(Math.cos(g),.1,Math.sin(g)),w*.55),u,s0*mix(1.08,.5,t),t*.6)}}
    base(lf,k<4?.8:.62);
  }else if(form==='bells'){
    const per=Math.max(1,Math.round(m/k)),face=clamp((o-.4)*2,0,1),s=clamp((face?.3:.27)*Math.sqrt(6/Math.max(4,per)),.15,.4)*(k>3?.85:1);
    for(let b=0;b<k;b++){const a=k===1?1.35:b*2.4+1.1,dx=Math.sin(a),dz=Math.cos(a)*.7,ht=1.82-(b%3)*.16,out=face?.72:.5,cv=new T.CatmullRomCurve3([V(-dx*.05,top,0),V(-dx*.08,mix(top,ht,.6),-dz*.05),V(dx*.1,ht,dz*.12),V(dx*out,ht-.14,dz*out)]);S.push({p:cv.points,a:.02,b:.009});
      for(let i=0;i<per;i++){const t=per===1?1:mix(face?.38:.46,1,i/(per-1)),c=cv.getPoint(t),sd=i%2?1:-1,q=c.clone().add(V(dz*.09*sd*(1-face),per===1?-.07:mix(-.09,sd*.12,face),-dx*.09*sd*(1-face)+face*(.07+.03*sd))),u=V(dx*.12,-1,dz*.1+.12).multiplyScalar(1-face).add(V(0,.12,1).multiplyScalar(face));head(q,u,s*mix(1.08,.72,i/per),t*.5);S.push({p:[c,c.clone().lerp(q,.55).add(V(0,.015,0)),q],a:.006,b:.006})}}
    base(lf,.9);
  }else if(form==='branch'){
    wood=true;const B=[[V(0,.5,0),V(.05,.85,.02),V(-.04,1.2,0),V(.05,1.82,.03)],[V(.03,.82,.01),V(.26,1.05,.1),V(.5,1.5,.14)],[V(-.02,1.02,.01),V(-.24,1.2,.12),V(-.52,1.56,.08)],[V(0,1.22,0),V(.2,1.42,-.12),V(.32,1.82,-.14)],[V(-.02,1.28,0),V(-.16,1.5,-.1),V(-.24,1.86,-.05)],[V(.02,.95,.02),V(.05,1.12,.24),V(.12,1.36,.42)],[V(-.02,.8,0),V(-.2,.98,-.1),V(-.44,1.14,-.22)]].map((p,i)=>({p,a:i?.02:.042,b:i?.008:.012}));S.push(...B);
    const cs=B.map(b=>new T.CatmullRomCurve3(b.p)),s=clamp(.62*Math.pow(6/m,.42),.17,.5);
    for(let i=0;i<m;i++){const b=i%cs.length,j=Math.floor(i/cs.length),w=Math.max(1,Math.ceil(m/cs.length)),t=b?1-(j+.0)/w*.8:1-j/w*.55,c=cs[b].getPoint(clamp(t,0,1)),g=i*2.4,u=V(Math.cos(g)*.8,.45+r()*.4,Math.sin(g)*.6+.5).normalize();head(c.addScaledVector(u,.02+.02*r()),u,s*rnd(.82,1.08),(1-t)*.5)}
    for(let i=0;i<lf;i++){const c=cs[1+i%6].getPoint(.25+.7*((i*.37)%1));leaf(c,i*2.4,.34,.1)}
  }else if(form==='cloud'){
    const s=clamp(.2*Math.sqrt(40/m),.09,.26);
    for(let i=0;i<m;i++){const g=i*2.39996,q=Math.sqrt((i+.5)/m),w=.58*q*rnd(.82,1.06),y=.95+.72*Math.sqrt(Math.max(0,1-q*q*.86))*rnd(.8,1.04),p=V(Math.cos(g)*w,y,Math.sin(g)*w*.85),u=V(Math.cos(g)*q*.9,.8,Math.sin(g)*q*.9+.35);head(p,u,s*rnd(.8,1.15),q*.5);
      S.push({p:[V(p.x*.08,top,p.z*.08),V(p.x*.45,mix(top,y,.6),p.z*.45),p],a:m>130?.004:.007,b:.004})}
    base(lf,.7);
  }else{
    wood=true;S.push({p:[V(0,.5,0),V(.06,.9,.02),V(-.05,1.3,0),V(0,1.72,0)],a:.05,b:.034});
    const n=7,per=Math.round(m/n);for(let b=0;b<n;b++){const a=b/n*6.283+.45,x=Math.sin(a)*.5,z=Math.cos(a)*.44,e=V(x,1.76,z);S.push({p:[V(0,1.6,0),V(x*.5,1.93,z*.5),e],a:.024,b:.01});const len=rnd(.5,.68);S.push({p:[e,V(x,1.76-len,z)],a:.006,b:.004});
      for(let i=0;i<per;i++){const t=(i+.3)/per,g=i*2.39996+b,w=.085*mix(1,.15,t),u=V(Math.cos(g),-.35,Math.sin(g));head(V(x+Math.cos(g)*w,1.76-len*t,z+Math.sin(g)*w),u,mix(.19,.09,t),t*.6)}}
    for(let i=0;i<lf;i++){const a=i*2.4;leaf(V(Math.sin(a)*.3*(i%3)/2,1.82,Math.cos(a)*.26*(i%3)/2),a,.36,0)}
  }
  return{H,S,L,wood};
}

// ---------- 무대 ----------
let R,scene,cam,plant,petalMesh,eyeMesh,leafMesh,stemMesh,cores,P0=null,pg3,lg3,eg3,eKey='',spin=.35,pitch=0,bloomK=1,sway=0,frame=1;
let dirty=true,reshape=true,replan=true;const shapeDirty=new Set(['petal','leaf']),texDirty=new Set(['petal','leaf','eye','pot']);
function setup(){
  R=new T.WebGLRenderer({canvas:$('gl'),antialias:true});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
  scene=new T.Scene();scene.background=new T.Color('#f7f8fc');cam=new T.PerspectiveCamera(26,1,.1,50);
  const es=new T.Scene();es.add(new T.Mesh(new T.SphereGeometry(10,24,12),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){vec3 n=normalize(p);float a=smoothstep(.55,.9,dot(n,normalize(vec3(-.6,.7,.5))));gl_FragColor=vec4(mix(vec3(.30,.28,.28),vec3(.60,.63,.70),n.y*.5+.5)+a*1.,1.);}'})));
  scene.environment=new T.PMREMGenerator(R).fromScene(es,.03).texture;
  const sun=new T.DirectionalLight('#fff1dc',1.05);sun.position.set(-2.4,5,3.6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.radius=5;sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;Object.assign(sun.shadow.camera,{left:-2,right:2,top:2.4,bottom:-2,near:1,far:12});scene.add(sun);
  const fl=new T.Mesh(new T.PlaneGeometry(9,9),new T.ShadowMaterial({opacity:.16,color:'#2a3a55'}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;scene.add(fl);
  plant=new T.Group();scene.add(plant);
  for(const k of['petal','leaf','eye','pot']){
    tex[k]=new T.CanvasTexture(mk(512));tex[k].colorSpace=T.SRGBColorSpace;tex[k].anisotropy=4;
    mat[k]=new T.MeshPhysicalMaterial({map:tex[k],roughness:k==='pot'?.72:.5,clearcoat:k==='pot'?0:.12,clearcoatRoughness:.5});
    if(k==='petal'||k==='leaf'){mask[k]=new T.CanvasTexture(mk(512));mat[k].alphaMap=mask[k];mat[k].alphaTest=.5;mat[k].alphaToCoverage=true}
  }
  mat.eye.side=T.DoubleSide;mat.stem=new T.MeshStandardMaterial({roughness:.6});mat.rim=new T.MeshStandardMaterial({roughness:.72});mat.core=new T.MeshStandardMaterial({roughness:.8});
  const lathe=(p,m)=>{const x=new T.Mesh(new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),64,Math.PI),m);x.castShadow=x.receiveShadow=true;plant.add(x);return x};
  const body=lathe([[0,0],[.27,0],[.295,.012],[.305,.04],[.335,.2],[.365,.36],[.385,.46]],mat.pot),uv=body.geometry.attributes.uv,ps=body.geometry.attributes.position;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)-.5)*2.7+.5,.2+.6*ps.getY(i)/.46);
  lathe([[.375,.44],[.425,.445],[.44,.46],[.445,.52],[.44,.6],[.425,.615],[.385,.612],[.37,.595],[.365,.53]],mat.rim);
  const soil=new T.Mesh(new T.SphereGeometry(.372,40,12,0,7,0,Math.PI/2),new T.MeshStandardMaterial({color:'#5b3d2e',roughness:1}));soil.scale.y=.16;soil.position.y=.54;soil.receiveShadow=true;plant.add(soil);
  const inst=(m,n)=>{const x=new T.InstancedMesh(new T.BufferGeometry(),m,n);x.castShadow=x.receiveShadow=true;x.frustumCulled=false;plant.add(x);return x};
  petalMesh=inst(mat.petal,160);eyeMesh=inst(mat.eye,160);leafMesh=inst(mat.leaf,24);
  stemMesh=new T.Mesh(new T.BufferGeometry(),mat.stem);stemMesh.castShadow=stemMesh.receiveShadow=true;plant.add(stemMesh);cores=new T.Group();plant.add(cores);
}
const M4=new T.Matrix4,Q=new T.Quaternion,X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
function shape(){
  for(const k of['petal','leaf'])if(shapeDirty.has(k))measure(k);shapeDirty.clear();
  if(replan||!P0){replan=false;P0=plan();stemMesh.geometry.dispose();stemMesh.geometry=tubes(P0.S.filter(s=>!s.core));cores.clear();
    for(const s of P0.S)if(s.core){const c=new T.Mesh(new T.SphereGeometry(s.r,28,18),mat.core);c.position.copy(s.c);c.castShadow=c.receiveShadow=true;cores.add(c)}
    mat.stem.color.set(P0.wood?'#8a6248':mixc(D.leaf.c,.1));
    const hi=Math.max(...P0.H.map(h=>h.p.y+h.s*.62));frame=Math.max(1,(hi+.62)/2.42)}
  // 꽃 한 송이
  const n=F.n,L=F.l,o=F.o*bloomK,cnt=P0.H.length,tot=n*L,layers=[];
  for(let l=0;l<L;l++){const inn=L>1?l/(L-1):0,st=mix(86,14,o)*DEG+inn*mix(6,62,Math.min(1,o*1.3))*DEG*(L>2?1:.45),en=st+(mix(8,-26,o)-F.c*bloomK*(1-inn))*DEG+inn*22*DEG,copies=[];
    for(let i=0;i<n;i++){const j=Math.sin(i*12.9+l*7.7)*.5,s=(1-inn*.36)*(1+j*.05);copies.push(new T.Matrix4().makeTranslation(0,l*.012,0).multiply(new T.Matrix4().makeRotationY(Math.PI+(i+l*.5)*2*Math.PI/n+(n>2?j*.05:0))).multiply(new T.Matrix4().makeRotationZ(n>2?.1+j*.05:0)).scale(V(s,s,s)))}
    layers.push({start:st,end:en,cup:mix(2.6,.7,o)+inn*1.2,fat:cnt>12?.034:.024,copies})}
  const[nx,ny]=cnt>60?[4,7]:cnt>12?[6,9]:cnt>1||tot>30?[10,16]:[18,28];
  pg3=sheets(pg3,'petal',layers,nx,ny);petalMesh.geometry=pg3;
  const key=F.e+(cnt<=12);if(key!==eKey){eKey=key;eg3?.dispose();eg3=eyeGeo(F.e,cnt<=12);eyeMesh.geometry=eg3}
  const norm=.7/field.petal.big,es=F.es*mix(.6,1,o)*.74,C=new T.Color;petalMesh.count=cnt;eyeMesh.count=cnt;eyeMesh.visible=F.e!=='none';
  P0.H.forEach((h,i)=>{
    const g=clamp(bloomK*1.7-h.t*1.1,0.001,1),s=h.s*mix(.25,1,g)*(g<.01?0.01:1),y=h.u,z=Y.clone().addScaledVector(y,-Y.dot(y));if(z.lengthSq()<.01)z.set(Math.sin(h.j*6),0,Math.cos(h.j*6));z.normalize().negate();const x=y.clone().cross(z);
    M4.makeBasis(x,y,z);Q.setFromRotationMatrix(M4);if(n>3&&cnt>1)Q.multiply(new T.Quaternion().setFromAxisAngle(Y,(h.j-.5)*(cnt>12?6:.7)));
    petalMesh.setMatrixAt(i,M4.compose(h.p,Q,V(s*norm,s*norm,s*norm)));petalMesh.setColorAt(i,C.setScalar(cnt>1?mix(.9,1.03,h.j):1));
    eyeMesh.setMatrixAt(i,M4.compose(h.p.clone().addScaledVector(y,s*(.02+Math.max(0,F.es-.25)*.55)),Q,V(s*es,s*es,s*es)))});
  petalMesh.instanceMatrix.needsUpdate=eyeMesh.instanceMatrix.needsUpdate=petalMesh.instanceColor.needsUpdate=true;
  lg3=sheets(lg3,'leaf',[{start:76*DEG,end:6*DEG,cup:1.5,fat:.018,copies:[new T.Matrix4]}],10,22);leafMesh.geometry=lg3;leafMesh.count=Math.min(24,P0.L.length);
  P0.L.slice(0,24).forEach((l,i)=>{Q.setFromAxisAngle(Y,l.a).multiply(new T.Quaternion().setFromAxisAngle(X,-l.up));const s=l.s*Math.min(1.1,.78/field.leaf.big);leafMesh.setMatrixAt(i,M4.compose(l.p,Q,V(s,s,s)))});leafMesh.instanceMatrix.needsUpdate=true;
}
function draw3d(){
  if(reshape){reshape=false;shape()}
  for(const k of texDirty){const g=tex[k].image.getContext('2d');g.setTransform(512,0,0,512,0,0);skin(g,D[k],k);tex[k].needsUpdate=true}
  if(texDirty.size){mat.stem.color.set(P0.wood?'#8a6248':mixc(D.leaf.c,.1));mat.rim.color.set(D.pot.c);mat.core.color.set(mixc(D.petal.c,.3))}texDirty.clear();
  plant.rotation.set(0,spin,Math.sin(sway)*.006);
  const el=.17+pitch,ds=5.35*frame;cam.position.set(0,1.02+Math.sin(el)*ds,Math.cos(el)*ds);cam.lookAt(0,(playing?1.08:1.12)*frame,0);R.render(scene,cam);dirty=false;
}
function loop(t){requestAnimationFrame(loop);if(playing&&!calm.matches){sway=t/900;dirty=true}if(dirty)draw3d()}
const touch=(k,s)=>{texDirty.add(k);if(s){shapeDirty.add(k);reshape=true}dirty=true};
const all=()=>{['petal','leaf','eye','pot'].forEach(k=>touch(k,k==='petal'||k==='leaf'));replan=true};
let bl=0;
function bloom(){
  cancelAnimationFrame(bl);if(calm.matches){bloomK=1;reshape=dirty=true;return}
  const t0=performance.now();(function f(t){const q=clamp((t-t0)/2800,0,1),e=1-Math.pow(1-q,2.4);bloomK=e;spin=mix(-1.1,.35,e);reshape=dirty=true;if(q<1)bl=requestAnimationFrame(f)})(t0);
}

// ---------- 조작 ----------
const press=(box,list,v)=>$(box).querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',list[i]===v));
function sliders(){
  const f=FORMS[F.form],L=[];
  if(tab==='form'){if(f[2]>f[1])L.push(['m','송이 수',f[1],f[2],1,1]);if(f[4]>1)L.push(['k','줄기 수',1,f[4],1,1])}
  else if(tool!=='shape')L.push(['size','붓 굵기',4,60,1,0]);
  else if(tab==='petal')L.push(['n','꽃잎 수',1,18,1,0],['l','겹',1,4,1,0],['o','피어난 정도',0,100,.01,1],['c','끝 말림',0,90,1,0]);
  else if(tab==='leaf')L.push(['lf','잎 수',0,20,1,1]);
  else if(tab==='eye')L.push(['es','꽃술 크기',5,120,.01,0]);
  const key=JSON.stringify(L);if(sliders.key!==key){sliders.key=key;$('slide').innerHTML=L.map(l=>`<label>${l[1]}<input type="range" id="s-${l[0]}" min="${l[2]}" max="${l[3]}"></label>`).join('');
    for(const[k,,,,u,re]of L){const e=$('s-'+k);if(k==='size'){e.oninput=()=>brush=+e.value;continue}e.addEventListener('pointerdown',remember);e.oninput=()=>{F[k]=e.value*u;reshape=dirty=true;if(re)replan=true;save();$('undo').disabled=!hist.length}}}
  for(const[k,,,,u]of L)$('s-'+k).value=k==='size'?brush:Math.round(F[k]/u);
}
let brush=16;
const spot=i=>`${i%10/9*100}% ${Math.floor(i/10)/9*100}%`;
function ui(){
  const k=KINDS[kind],d=D[tab];$('say').textContent='“'+k.say+'”';$('name').textContent=k.name;$('ref').style.backgroundPosition=spot(kind);
  press('tabs',TABS.map(t=>t[0]),tab);press('tool',TOOLS.map(t=>t[0]),tool);press('forms',Object.keys(FORMS),F.form);press('eyes',EYES.map(e=>e[0]),F.e);press('colors',COL,color);
  $('forms').hidden=tab!=='form';$('draw').hidden=tab==='form';$('eyes').hidden=tab!=='eye';sliders();
  $('undo').disabled=!hist.length;$('tools').hidden=playing;$('done').hidden=!playing;$('app').classList.toggle('fin',playing);
  if(d){$('tool').firstChild.textContent=d.fix?'바탕색':'모양';
    $('tip').textContent=tool!=='shape'?'':d.fix?(tab==='pot'?'색을 고르고, 붓으로 글씨도 써 보세요':'색을 고르고, 붓으로 무늬를 넣어 보세요'):d.eg?(tab==='petal'?'아래 점에서 시작해 꽃잎 한 장을 그려 보세요':'아래 점에서 시작해 잎 한 장을 그려 보세요'):''}
  paintPad();save();
}
function pick(id,keep=true){ // 다른 꽃으로. 내가 그린 부분은 그대로 가져간다
  const i=KINDS.findIndex(k=>k.id===id);if(i<0)return;remember();kind=i;const k=KINDS[i],o=D;D=fresh(k);
  if(keep){if(!o.petal.eg)D.petal=o.petal;if(!o.leaf.eg)D.leaf=o.leaf;D.pot=o.pot}
  F={...k.F};color=D[tab]?.c??color;tool='shape';bloomK=1;all();ui();
}
const at=e=>{const r=pad.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
let id=null,vel=0;
pad.addEventListener('pointerdown',e=>{
  if(id!==null||e.button||(tool==='shape'&&D[tab].fix))return;e.preventDefault();id=e.pointerId;pad.setPointerCapture(id);const p=at(e),w=brush/300;vel=0;
  cur={t:tool,c:color,p:[[...p,tool==='ink'?w*.45:w]]};$('tip').textContent='';paintPad();
});
pad.addEventListener('pointermove',e=>{
  if(e.pointerId!==id)return;const w=brush/300;
  for(const q of e.getCoalescedEvents?.()??[e]){
    const r=at(q),l=cur.p[cur.p.length-1],k=tool==='shape'?.7:.5,x=l[0]+(r[0]-l[0])*k,y=l[1]+(r[1]-l[1])*k,d=Math.hypot(x-l[0],y-l[1]);if(d<.003)continue;
    vel=vel*.7+d*.3;const pr=q.pointerType==='pen'&&q.pressure?q.pressure*1.5:1.12-Math.min(.62,vel*16);cur.p.push([+x.toFixed(4),+y.toFixed(4),+(tool==='ink'?l[2]*.7+w*pr*.3:w).toFixed(4)])}
  paintPad();if(tool!=='shape')touch(tab);
});
const lift=e=>{
  if(e.pointerId!==id)return;id=null;const c=cur;cur=null;const d=D[tab];
  if(c.t==='shape'){
    const xs=c.p.map(p=>p[0]),ys=c.p.map(p=>p[1]);
    if(c.p.length<8||Math.max(...ys)-Math.min(...ys)<.14||Math.max(...xs)-Math.min(...xs)<.03){ui();$('tip').textContent='조금 더 크게, 한 바퀴 이어서 그려 주세요';return}
    remember();d.o=tidy(c.p);d.c=color;d.s=[];d.eg=false;tool='ink';color=mixc(d.c,.28);touch(tab,true);
  }else{
    remember();if(c.t==='ink'&&c.p.length>4){const n=c.p.length;for(let i=1;i<=3;i++)c.p[n-i][2]*=.3*i}
    d.s.push(c);touch(tab)}
  ui();
};
pad.addEventListener('pointerup',lift);pad.addEventListener('pointercancel',lift);
const paint=c=>{color=c;if(tool==='shape'){remember();D[tab].c=c;touch(tab)}ui()};
const row=(box,list,fn)=>{$(box).innerHTML=list.map(t=>`<button>${t[1]}</button>`).join('');$(box).querySelectorAll('button').forEach((b,i)=>b.onclick=()=>fn(list[i][0]))};
row('tabs',TABS,t=>{tab=t;tool='shape';if(D[t])color=D[t].c;ui()});
row('tool',TOOLS,t=>{const was=tool;tool=t;if(t==='shape')color=D[tab].c;else if(was==='shape')color=tab==='pot'?'#ffffff':mixc(D[tab].c,.28);ui()});
row('eyes',EYES,e=>{remember();F.e=e;if(e!=='none'&&F.es<.12)F.es=.3;reshape=dirty=true;ui()});
row('forms',Object.entries(FORMS).map(([k,f])=>[k,`<svg viewBox="0 0 44 52" aria-hidden="true">${ICON[k]}</svg>${f[0]}`]),f=>{if(f===F.form)return;remember();F.form=f;F.m=FORMS[f][3];F.k=FORMS[f][5];replan=reshape=dirty=true;ui()});
$('colors').innerHTML=COL.map((c,i)=>`<button aria-label="색 ${i+1}"><i style="background:${c}"></i></button>`).join('')+'<label aria-label="다른 색"><i></i><input type="color" id="any" value="#f6c02c"></label>';
$('colors').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>paint(COL[i]));$('any').onchange=e=>paint(e.target.value);
$('undo').onclick=()=>{const h=JSON.parse(hist.pop());kind=h.kind;D=h.D;F=h.F;if(tool==='shape'&&D[tab])color=D[tab].c;all();ui()};
$('show').onclick=()=>{playing=true;ui();scrollTo(0,0);bloom()};$('again').onclick=bloom;
$('back').onclick=()=>{cancelAnimationFrame(bl);bloomK=1;playing=false;reshape=dirty=true;ui()};
$('list').innerHTML=KINDS.map((k,i)=>`<button data-id="${k.id}"><i style="background-position:${spot(i)}"></i>${k.name}<small>${k.say}</small></button>`).join('');
$('list').onclick=e=>{const b=e.target.closest('button');if(b){$('book').close();pick(b.dataset.id)}};
$('find').oninput=e=>{const q=e.target.value.replace(/\s/g,'');let n=0;$('list').querySelectorAll('button').forEach((b,i)=>{const k=KINDS[i],ok=(k.name+k.say).replace(/\s/g,'').includes(q);b.hidden=!ok;n+=ok});$('none').hidden=n>0};
$('pick').onclick=()=>$('book').showModal();$('close').onclick=()=>$('book').close();
const gl=$('gl');let drag=null;gl.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];gl.setPointerCapture(e.pointerId)});
gl.addEventListener('pointermove',e=>{if(!drag)return;spin+=(e.clientX-drag[0])*.011;pitch=clamp(pitch+(e.clientY-drag[1])*.006,-.12,.75);drag=[e.clientX,e.clientY];dirty=true});
for(const n of['pointerup','pointercancel'])gl.addEventListener(n,()=>drag=null);

try{const s=JSON.parse(localStorage.getItem(STORE)),i=KINDS.findIndex(k=>k.id===s?.id);if(s?.v===1&&i>=0&&s.D.pot&&FORMS[s.F.form]){kind=i;D=s.D;F=s.F}}catch(e){}
const dpr=Math.min(devicePixelRatio||1,2.5),fitP=new ResizeObserver(()=>{const w=Math.round(pad.clientWidth*dpr);if(w&&(w!==pad.width||w!==pad.height)){pad.width=pad.height=w;paintPad()}});fitP.observe(pad);
ui();
try{
  if(!T)throw 0;setup();
  const fitG=new ResizeObserver(()=>{const w=gl.parentElement.clientWidth,h=gl.parentElement.clientHeight;if(!w)return;R.setPixelRatio(Math.min(dpr,2));R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w/h<.75?31:26;cam.updateProjectionMatrix();draw3d()});fitG.observe(gl.parentElement);
  $('msg').textContent='';requestAnimationFrame(loop);
}catch(e){console.error(e);$('msg').textContent='이 기기에서는 입체 꽃을 보여 드릴 수 없어요'}

// 다른 화면에 붙일 때 쓰는 문: 자료 꺼내기, 되살리기, 사진 찍기
self.FlowerStudio={pick,data:()=>JSON.parse(JSON.stringify({v:1,id:KINDS[kind].id,D,F})),load(s,quiet){if(!quiet)remember();kind=KINDS.findIndex(k=>k.id===s.id);D=s.D;F=s.F;all();ui()},photo(type='image/jpeg'){draw3d();return gl.toDataURL(type,.9)}};
}
