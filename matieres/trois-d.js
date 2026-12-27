/* Scènes 3D à manipuler (WebGL sans bibliothèque). Une seule toile, réutilisée d'une scène à l'autre.
   Une scène = T3S.nom = o => ({cam, draw(D), cap(), btns()}) ; draw est rappelée à chaque image avec l'état courant.
   Rien ne bouge tout seul : l'image n'est recalculée que pendant un mouvement. Sans WebGL, le dessin fixe de la fiche reste affiché. */
const T3S={};
const T3=(()=>{
  let host,cv,gl,P,U,BX,CY,sc=null,tw=[],raf=0,yaw=0,labs=[],nl=0,VP,key='',W=0,H=0;
  const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o};
  const VS='attribute vec3 p,n;uniform mat4 M,V;uniform mediump vec3 S;varying vec3 N,L;varying float K;void main(){L=p*S;N=mat3(M)*(n/S);K=p.y;gl_Position=V*M*vec4(p,1.);}';
  const FS='precision mediump float;varying vec3 N,L;varying float K;uniform vec3 S;uniform vec4 C;uniform float E,F;void main(){if(F>.5){gl_FragColor=C;return;}vec3 n=normalize(N);float l=.62+.42*max(dot(n,normalize(vec3(-.35,.8,.55))),0.);vec3 d=S*.5-abs(L);float a=min(d.x,d.y),b=min(d.y,d.z),c=min(d.x,d.z);float m=max(a,max(b,c));float e=E>.5?smoothstep(.0,.035,m):1.;gl_FragColor=vec4(C.rgb*l*mix(.62,1.,e)*C.a,C.a);}';
  function mesh(v){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);return {b,n:v.length/6}}
  function init(){
    const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);gl.attachShader(P,x)};
    P=gl.createProgram();sh(gl.VERTEX_SHADER,VS);sh(gl.FRAGMENT_SHADER,FS);gl.bindAttribLocation(P,0,'p');gl.bindAttribLocation(P,1,'n');gl.linkProgram(P);
    if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error('3D');gl.useProgram(P);
    U={};['M','V','S','C','E','F'].forEach(k=>U[k]=gl.getUniformLocation(P,k));
    const q=[];for(let a=0;a<3;a++)for(const s of [-1,1]){const n=[0,0,0];n[a]=s;const u=(a+1)%3,w=(a+2)%3,pt=(x,y)=>{const r=[0,0,0];r[a]=s/2;r[u]=x/2;r[w]=y/2;return r};[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]].forEach(c=>q.push(...pt(...c),...n))}
    BX=mesh(q);
    const c=[],G=28;for(let i=0;i<G;i++){const a=i/G*2*Math.PI,b=(i+1)/G*2*Math.PI,A=[Math.cos(a)/2,Math.sin(a)/2],B=[Math.cos(b)/2,Math.sin(b)/2];
      const s=(p,y)=>c.push(p[0],y,p[1],p[0]*2,0,p[1]*2);s(A,-.5);s(B,-.5);s(B,.5);s(A,-.5);s(B,.5);s(A,.5);
      for(const y of [-.5,.5])[[0,0],A,B].forEach(p=>c.push(p[0],y,p[1],0,y*2,0))}
    CY=mesh(c);gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(0,0,0,0);
  }
  function make(){
    host=document.createElement('div');host.className='t3';host.innerHTML='<div class="t3v"><canvas role="img"></canvas><div class="t3l" aria-hidden="true"></div></div><div class="t3b"></div><div class="t3c" role="status"></div>';
    cv=host.querySelector('canvas');gl=cv.getContext('webgl',{alpha:true,antialias:true,stencil:true});if(!gl)return false;
    try{init()}catch(e){gl=null;return false}
    cv.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf);raf=0});cv.addEventListener('webglcontextrestored',()=>{init();ask()});
    // glisser de côté pour tourner autour ; de haut en bas, la page défile
    let x0=null;cv.addEventListener('pointerdown',e=>{x0=e.clientX;cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(x0==null)return;yaw=Math.max(-.75,Math.min(.75,yaw+(e.clientX-x0)*.006));x0=e.clientX;ask()});
    ['pointerup','pointercancel'].forEach(t=>cv.addEventListener(t,()=>x0=null));
    if(window.ResizeObserver)new ResizeObserver(ask).observe(cv);else addEventListener('resize',ask);
    return true;
  }
  const hex=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)/255);
  let list=[];
  function put(m,p,s,c,o={}){const a=o.a==null?1:o.a;if(a<.01)return;const y=o.ry||0,z=o.rz||0,x=o.rx||0,cy=Math.cos(y),sy=Math.sin(y),cz=Math.cos(z),sz=Math.sin(z),cx=Math.cos(x),sx=Math.sin(x);
    // Ry · Rz · Rx, puis échelle
    const R=[cy*cz,sz,-sy*cz, -cy*sz*cx+sy*sx,cz*cx,sy*sz*cx+cy*sx, cy*sz*sx+sy*cx,-cz*sx,-sy*sz*sx+cy*cx];
    list.push({m,M:new Float32Array([R[0]*s[0],R[1]*s[0],R[2]*s[0],0,R[3]*s[1],R[4]*s[1],R[5]*s[1],0,R[6]*s[2],R[7]*s[2],R[8]*s[2],0,p[0],p[1],p[2],1]),s,c:hex(c),a,e:o.e!==false&&m==='b',sh:o.sh!==false})}
  const D={
    box:(x,y,z,w,h,d,c,o)=>put('b',[x,y+h/2,z],[w,h,d],c,o),                 // y = dessous de l'objet
    cyl:(x,y,z,r,h,c,o)=>put('c',[x,y+h/2,z],[r*2,h,r*2],c,o),
    wheel:(x,y,z,r,w,c,o)=>put('c',[x,y,z],[r*2,w,r*2],c,Object.assign({rx:Math.PI/2},o)),
    bar:(x0,y0,x1,y1,z,t,c,o)=>put('b',[(x0+x1)/2,(y0+y1)/2,z],[Math.hypot(x1-x0,y1-y0)||.001,t,t],c,Object.assign({rz:Math.atan2(y1-y0,x1-x0),sh:false,e:false},o)),
    carton:(x,y,z,w,h,o={})=>{D.box(x,y,z,w,h,w,'#D9A866',o);D.box(x,y+h*.02,z,w*.17,h*.985,w*1.012,'#F0D9A8',Object.assign({},o,{e:false,sh:false}));},
    palette:(x,y,z,w,o={})=>{const c='#A9713A';for(const k of [-1,0,1])D.box(x,y,z+k*w*.4,w,.1,w*.14,c,o);for(let k=-2;k<=2;k++)D.box(x+k*w*.215,y+.1,z,w*.15,.06,w*.94,'#C08A4E',o)},
    lab:(t,x,y,z,k='',a=1)=>{if(a<.05)return;const v=[0,1,3].map(r=>VP[r]*x+VP[4+r]*y+VP[8+r]*z+VP[12+r]);let e=labs[nl];if(!e){e=labs[nl]=document.createElement('span');host.querySelector('.t3l').append(e)}nl++;
      if(e._t!==t){e._t=t;e.textContent=t}if(e._k!==k){e._k=k;e.className=k}e.style.display='';e.style.opacity=a;e.style.transform=`translate(${((v[0]/v[2]+1)/2*W).toFixed(1)}px,${((1-v[1]/v[2])/2*H).toFixed(1)}px) translate(-50%,-50%)`}};
  function camera(){
    const c=sc.cam(),f=1/Math.tan(.17),as=W/H,fit=Math.max(1,c.w/c.h/as),d=c.h/2*f*fit*1.02,Y=(c.yaw+yaw*(c.free==null?1:c.free)),X=c.pitch,cy=Math.cos(Y),sy=Math.sin(Y),cx=Math.cos(X),sx=Math.sin(X),[tx,ty,tz]=c.at;
    // tourner la scène devant une caméra fixe, placée loin (presque sans perspective)
    const V=new Float32Array([cy,sx*sy,-cx*sy,0, 0,cx,sx,0, sy,-sx*cy,cx*cy,0, 0,0,0,1]);
    V[12]=-(V[0]*tx+V[4]*ty+V[8]*tz);V[13]=-(V[1]*tx+V[5]*ty+V[9]*tz);V[14]=-(V[2]*tx+V[6]*ty+V[10]*tz)-d;
    const n=d*.4,r=d*2;return mul(new Float32Array([f/as,0,0,0,0,f,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0]),V);
  }
  // ombre : l'objet aplati au sol, dans la direction de la lumière
  const SH=new Float32Array([1,0,0,0, .3,0,-.35,0, 0,0,1,0, 0,.012,0,1]);
  function pass(o,flat){const g=o.m==='b'?BX:CY;gl.bindBuffer(gl.ARRAY_BUFFER,g.b);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);
    gl.uniformMatrix4fv(U.M,false,flat?mul(SH,o.M):o.M);gl.uniform3fv(U.S,o.s);gl.uniform1f(U.E,o.e?1:0);gl.uniform1f(U.F,flat?1:0);if(flat){const a=.2*o.a;gl.uniform4f(U.C,.1*a,.09*a,.12*a,a)}else gl.uniform4f(U.C,...o.c,o.a);gl.drawArrays(gl.TRIANGLES,0,g.n)}
  function draw(){
    W=cv.clientWidth;H=cv.clientHeight;if(!W||!sc)return;const r=Math.min(2,devicePixelRatio||1),w=Math.round(W*r),h=Math.round(H*r);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
    gl.viewport(0,0,w,h);gl.clearStencil(0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);VP=camera();gl.uniformMatrix4fv(U.V,false,VP);
    list=[];nl=0;sc.draw(D);for(let i=nl;i<labs.length;i++)labs[i].style.display='none';
    const A=list.filter(o=>o.a>=.99),B=list.filter(o=>o.a<.99),fl=A.filter(o=>o.floor);
    gl.disable(gl.BLEND);A.forEach(o=>pass(o));
    gl.enable(gl.BLEND);gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);gl.depthMask(false);list.filter(o=>o.sh).forEach(o=>pass(o,true));gl.disable(gl.STENCIL_TEST);gl.depthMask(true);
    B.forEach(o=>pass(o));
  }
  const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
  const drop=t=>t<.72?(t/.72)**2:1-.1*Math.sin((t-.72)/.28*Math.PI);
  const still=()=>T3o.fast||(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches);
  function step(now){
    raf=0;if(!host.isConnected){const L=tw;tw=[];key='';return L.forEach(t=>Object.assign(t.o,t.to))}
    const fin=[];   // les suites se lancent après le tri, sinon elles seraient perdues
    tw=tw.filter(t=>{if(t.t0==null)t.t0=now+t.wait;const k=Math.max(0,Math.min(1,(now-t.t0)/t.ms));if(now>=t.t0){if(!t.from){t.from={};for(const p in t.to)t.from[p]=t.o[p]}const e=t.f(k);for(const p in t.to)t.o[p]=t.from[p]+(t.to[p]-t.from[p])*e}if(k===1&&t.done)fin.push(t.done);return k<1});fin.forEach(f=>f());
    draw();if(tw.length)ask();
  }
  function ask(){if(!raf&&gl)raf=requestAnimationFrame(step)}
  const T3o={fast:false,ok:()=>!!gl,
    // fait glisser des valeurs de l'état ; en « animations réduites », on va droit au résultat
    to(o,to,ms=500,wait=0,done,f=ease){if(still()){Object.assign(o,to);done&&done();ask();return}tw=tw.filter(t=>!(t.o===o&&Object.keys(to).some(k=>k in t.to&&!t.from)));tw.push({o,to,ms,wait,done,f,end(){Object.assign(o,to);done&&done()}});ask()},
    drop,busy:()=>tw.length>0,
    ui(){if(!sc)return;const c=host.querySelector('.t3c'),h=coNb(sc.cap());if(c._h!==h){c._h=h;c.innerHTML=h}
      const b=host.querySelector('.t3b'),B=sc.btns(),k=JSON.stringify(B.map(x=>[x[0],x[2],x[3]]));if(b._k!==k){const f=b.contains(document.activeElement)?[...b.children].indexOf(document.activeElement):-1;b._k=k;b.innerHTML='';B.forEach(x=>{const e=document.createElement('button');e.innerHTML=x[0];if(x[2])e.className=x[2];if(x[3])e.setAttribute('aria-label',x[3]);e.onclick=()=>{b._f[[...b.children].indexOf(e)]()};b.append(e)});if(f>=0&&b.children[f])b.children[f].focus({preventScroll:true})}
      b._f=B.map(x=>x[1]);ask()},
    // pose la scène dans la page ; la même clé garde l'état quand la page se redessine
    put(slot,name,k,o){if(!slot)return false;if(!host&&!make())gl=null;if(!gl)return false;
      if(k!==key||!sc){key=k;tw=[];yaw=0;host.querySelector('.t3c')._h=host.querySelector('.t3b')._k=null;sc=T3S[name](o||{})}
      cv.setAttribute('aria-label',sc.alt||'Scène en trois dimensions');slot.replaceChildren(host);T3o.ui();return true},
    get sc(){return sc},forget(){key=''}};
  return T3o;
})();
// emplacement d'une scène : le dessin fixe (h) ne sert que sans WebGL, et à l'impression
const t3Box=h=>`<div id="t3w"><div id="t3s"></div><div class="t3p">${h}</div></div>`;
function t3In(name,key,o){const w=$('t3w');if(w&&!T3.put($('t3s'),name,key,o))w.classList.add('t3off')}
