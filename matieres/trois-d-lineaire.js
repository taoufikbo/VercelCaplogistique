/* Les quatre scènes du module « Fonction linéaire ». L'élève agit, l'objet répond, la maths arrive après. */
const t3Sol=(D,x0,x1,z0,z1)=>D.box((x0+x1)/2,-.16,(z0+z1)/2,x1-x0,.16,z1-z0,'#E9E1D0',{sh:false});
const t3n=v=>{const r=Math.round(v*10)/10;return (Math.abs(r-v)>.001?'≈':'')+String(r).replace('.',',')};

/* 1. La balance : je pose des cartons, le poids s'affiche. Puis je glisse une palette dessous. */
T3S.balance=()=>{
  const s={n:0,y:[0,0,0,0,0],p:0,kg:0,pal:false,busy:false},H=.52,kg=n=>n*5+(s.pal?25:0);
  const C=[];   // colonnes déjà mesurées
  const add=()=>{if(s.busy||s.n>=5)return;const i=s.n;s.busy=true;s.y[i]=2.6;s.n++;T3.to(s.y,{[i]:0},620,0,()=>{s.busy=false;s.kg=kg(s.n);if(!C.some(c=>c[0]===s.n))C.push([s.n,s.kg]);T3.ui()},T3.drop);T3.ui()};
  const reset=pal=>{if(s.busy)return;s.n=0;C.length=0;s.pal=pal;s.kg=pal?25:0;T3.to(s,{p:pal?1:0},600);T3.ui()};
  const same=()=>C.every(c=>Math.abs(c[1]/c[0]-C[0][1]/C[0][0])<.001);
  return {alt:'Une balance avec des cartons de 5 kilos',cam:()=>({at:[0,1.55,0],yaw:-.5,pitch:.34,w:4.6,h:4.3}),
    draw(D){t3Sol(D,-1.9,1.9,-1.5,1.7);
      D.box(0,0,0,1.9,.3,1.6,'#5B6573');D.box(0,.3,0,1.75,.06,1.45,'#C9D0DA');D.box(0,.05,.84,1.3,.22,.06,'#1F2430',{sh:false});
      const b=.36+.17*s.p;if(s.p>.02)D.palette(1.9*(1-s.p),.36,0,1.4,{a:s.p>.98?1:s.p});
      for(let i=0;i<s.n;i++)D.carton(0,b+i*H+s.y[i],0,.98,H-.02);
      D.lab(s.kg+' kg',0,.16,.95,'lcd')},
    cap(){const t=C.length?linT(['Cartons',...C.map(c=>c[0])],['Poids (kg)',...C.map(c=>c[1])],['Poids ÷ cartons',...C.map(c=>t3n(c[1]/c[0]))]):'';
      const m=!C.length?(s.pal?'La palette vide pèse déjà <b>25 kg</b>. Je pose des cartons dessus.':'Un carton pèse 5 kg. Je pose des cartons.'):C.length<3?'Encore un. Je regarde la ligne jaune.':same()?'✅ Toujours <b>5</b>. C’est <b>proportionnel</b>. Et avec une palette dessous ?':'❌ Ça change à chaque fois. <b>Pas proportionnel</b> : la palette pèse, même vide.';
      return t+'<p>'+m+'</p>'},
    btns:()=>[[s.n<5?'➕ 1 carton':'5 cartons',add,C.length<3?'go':'','Poser un carton'],s.pal?['📦 Sans palette',()=>reset(false),'']:['🟫 Avec palette',()=>reset(true),C.length>=3?'go':''],['↺',()=>reset(s.pal),'mini','Recommencer']]}};

/* 2. Le partage : 12 pièces pour 3 bobines. Une pièce chacun son tour. Puis une bobine en plus. */
T3S.partage=()=>{
  const X=i=>(i-1)*1.25,home=j=>[-.75+(j%4)*.5,.0,2.55+Math.floor(j/4)*.46],slot=(b,k)=>[X(b),0,.95+k*.4];
  const P=Array.from({length:12},(_,j)=>{const h=home(j);return {x:h[0],y:0,z:h[2]}}),s={b:3,st:0,cam:0,nb:[]};
  const share=()=>{if(s.st)return;s.st=1;P.forEach((p,j)=>{const t=slot(j%3,Math.floor(j/3)),w=j*260;T3.to(p,{x:t[0],z:t[2]},420,w);T3.to(p,{y:.9},210,w,()=>T3.to(p,{y:0},210,0,j===11?()=>{s.st=2;T3.ui()}:null))});T3.ui()};
  const more=()=>{if(s.st!==2||s.b>=5||T3.busy())return;const b=s.b,o={h:2.4,q:[]};s.nb.push(o);T3.to(o,{h:0},520,0,()=>{for(let k=0;k<4;k++){const t=slot(b,k),p={x:t[0],y:2,z:t[2]};o.q.push(p);T3.to(p,{y:0},420,k*130,k===3?()=>{s.b=b+1;T3.ui()}:null,T3.drop)}},T3.drop);T3.to(s,{cam:s.nb.length},700)};
  const reset=()=>{if(T3.busy())return;s.st=0;s.b=3;s.nb=[];s.cam=0;P.forEach((p,j)=>{const h=home(j);p.x=h[0];p.y=0;p.z=h[2]});T3.ui()};
  const bob=(D,x,y)=>{D.cyl(x,y,0,.42,1.15,'#A9CBE8');D.cyl(x,y-.04,0,.17,1.23,'#8A6238')},coin=(D,p)=>{D.cyl(p.x,p.y+.01,p.z,.17,.07,'#F2B632')};
  return {alt:'Des bobines de film et des pièces de 1 euro à partager',cam:()=>({at:[s.cam*.62,.45,1.35],yaw:-.18,pitch:.62,w:4.9+s.cam*1.25,h:4.3}),
    draw(D){t3Sol(D,-2,2+s.cam*1.25,-.8,4.1);
      for(let i=0;i<3;i++)bob(D,X(i),0);s.nb.forEach((o,i)=>{bob(D,X(3+i),o.h);o.q.forEach(p=>coin(D,p))});P.forEach(p=>coin(D,p));
      if(s.st===2)for(let i=0;i<s.b;i++)D.lab('4 €',X(i),1.45,0,'tag')},
    cap:()=>'<p>'+(s.st===0?'3 bobines coûtent <b>12 €</b>. Combien pour 1 seule ? Je partage les pièces.':s.st===1?'Une pièce chacune, à tour de rôle…':s.b===3?'✅ <b>4 €</b> pour chaque bobine : 12 ÷ 3 = 4. Le nombre secret, le <b>coefficient</b>, c’est 4.':`${s.b} bobines : ${s.b} × 4 = <b>${s.b*4} €</b>. Chaque bobine amène ses 4 €.`)+'</p>',
    btns:()=>[s.st<2?['💶 Je partage',share,'go']:[s.b<5?'➕ 1 bobine':'5 bobines',more,'go'],['↺',reset,'mini','Recommencer']]}};

/* 3. Le chariot : je roule, puis je lève. Le rayonnage est le repère ; la vue du prof le montre à plat. */
const t3Truck=(D,x,y,a)=>{const o={a},Y='#F2B632',K='#2B3140';
  D.box(x-1.72,.2,0,1.15,.42,.8,Y,o);D.box(x-2.16,.2,0,.4,.72,.82,K,o);D.box(x-1.62,.62,0,.5,.1,.5,K,o);D.box(x-1.8,.72,0,.1,.42,.46,K,o);
  D.box(x-1.62,.74,0,.3,.42,.36,'#E8702A',o);D.cyl(x-1.62,1.17,0,.13,.24,'#C98F66',o);D.cyl(x-1.62,1.33,0,.16,.12,'#FFFFFF',o);
  for(const z of [-.34,.34]){D.box(x-1.2,.6,z,.07,1.02,.07,K,o);D.box(x-2.1,.9,z,.07,.72,.07,K,o)}D.box(x-1.65,1.6,0,1.05,.07,.8,K,o);
  for(const z of [-.4,.4]){D.wheel(x-1.25,.2,z,.2,.16,'#15181F',o);D.wheel(x-2.1,.17,z,.17,.16,'#15181F',o)}
  const h=Math.max(1.75,y+.55);for(const z of [-.24,.24])D.box(x-.98,.08,z,.1,h,.1,'#7A8494',o);D.box(x-.9,y+.02,0,.08,.5,.62,K,o);for(const z of [-.2,.2])D.box(x-.42,y-.05,z,.98,.06,.12,K,o)};
T3S.chariot=o=>{
  const DX=1.05,DY=.86,sy=o.sy||10,exam=!!o.exam;let g=o.goal||[4,2];
  const s={gx:0,gy:0,x:0,y:0,flat:0,msg:'',ok:false},pt=(x,y)=>`(${x} ; ${y*sy})`;
  const say=()=>{if(o.set)o.set(s.gx,s.gy);if(!exam&&s.gx===g[0]&&s.gy===g[1])s.ok=true;T3.ui()};
  const roll=d=>{if(s.ok||o.lock&&o.lock())return;if(s.gy){s.msg='⚠️ Fourches en bas pour rouler. C’est la règle de sécurité.';T3.ui();return}s.msg='';s.gx=Math.max(0,Math.min(5,s.gx+d));T3.to(s,{x:s.gx},420);say()};
  const lift=d=>{if(s.ok||o.lock&&o.lock())return;s.msg='';s.gy=Math.max(0,Math.min(5,s.gy+d));T3.to(s,{y:s.gy},420);say()};
  const back=()=>{if(T3.busy())return;Object.assign(s,{gx:0,gy:0,ok:false,msg:''});T3.to(s,{flat:0,y:0},500,0,()=>T3.to(s,{x:0},400));say()};
  const next=()=>{if(T3.busy())return;s.view=false;let a,b;do{a=rint(1,5);b=rint(1,5)}while(a===b||a===g[0]);g=[a,b];back()};
  return {alt:'Un chariot élévateur devant un rayonnage gradué',cam:()=>({at:[2.2-.05*s.flat,2.05,0],yaw:-.42*(1-s.flat),pitch:.24*(1-s.flat),w:8.4-1.3*s.flat,h:6.5,free:1-s.flat}),
    // l'atelier montre la solution
    show(){if(s.shown)return;s.shown=true;const w=s.gx!==g[0]||s.gy!==g[1];s.gx=g[0];s.gy=g[1];s.msg='';const F=()=>T3.to(s,{flat:1},1000,500);if(w)T3.to(s,{y:0},400,0,()=>T3.to(s,{x:g[0]},600,0,()=>T3.to(s,{y:g[1]},600,0,F)));else F();T3.ui()},
    draw(D){const f=s.flat,a=1-f,Z=-.75;t3Sol(D,-2.6,6,-1.3,1.2);
      for(let i=0;i<=5;i++){D.box(i*DX,0,Z,i?.07:.13,5*DY,.07,i?'#4F7FB5':'#1F2430');if(i)D.box(2.5*DX,i*DY-.035,Z,5*DX+.07,.07,.07,'#D98A4A');D.lab(String(i),i*DX,-.02,1.05-1.05*f,'num x');if(i)D.lab(String(i*sy),-.02,i*DY,Z,'num y')}
      D.lab((o.xl||'cartons')+' ➜',4.6*DX,-.02,1.05-1.05*f,'ax');D.lab('⬆ '+(o.yl||'kg'),.1,5*DY+.38,Z,'');
      if(s.x>.02)D.bar(0,.03,s.x*DX,.03,.02-.4*f,.09,'#1B7F5C');if(s.y>.02)D.bar(s.x*DX,0,s.x*DX,s.y*DY,-.62,.09,'#B4530A');
      t3Truck(D,s.x*DX,s.y*DY+.06,a);if(a>.01)D.carton(s.x*DX,s.y*DY+.07,0,.62,.5,{a});
      if(f>.02)D.wheel(s.x*DX,s.y*DY,-.5,.17*f,.1,'#1558B0',{sh:false});
      if(!exam&&!s.ok)D.lab('🎯',g[0]*DX,g[1]*DY+.28,Z+.1,'');if(f>.6)D.lab(pt(s.gx,s.gy),s.x*DX+(s.gx>3?-.75:.75),s.y*DY+.36,-.4,'tag',f)},
    cap:()=>'<p>'+(s.msg||(exam?`Je suis à <b>${s.gx}</b> à droite et <b>${s.gy*sy}</b> en haut.`:s.ok?(s.flat>.5||s.view?`Le prof dessine un <b>point</b> et il écrit <b>${pt(...g)}</b> : ${g[0]} à droite, ${g[1]*sy} en haut.`:'✅ Bien garé ! J’ai roulé, puis j’ai levé.'):`Je dépose le carton à <b>${g[0]}</b>, à la hauteur <b>${g[1]*sy}</b>.`))+'</p>',
    btns:()=>s.shown?[]:s.ok?[['📐 Vue du prof',()=>{s.view=!s.view;T3.to(s,{flat:s.view?1:0},1100,0,()=>T3.ui());T3.ui()},'go'],['🎯 Autre place',next,'']]
      :[['⬅️',()=>roll(-1),'dir','Reculer'],['➡️',()=>roll(1),'dir'+(!exam&&s.gx<g[0]&&!s.gy?' go':''),'Rouler à droite'],['⬇️',()=>lift(-1),'dir','Baisser'],['⬆️',()=>lift(1),'dir'+(!exam&&s.gx===g[0]?' go':''),'Lever']]}};

/* 4. Les piles : 1 carton, 2 cartons, 3… Une ligne se tend sur les sommets. Elle part du sol, ou pas. */
T3S.piles=()=>{
  const DX=1.02,U=.41,s={h:[0,0,0,0,0,0],p:0,line:0,flat:0,pal:false,st:0};   // U : hauteur de 5 kg
  const pile=()=>{if(s.st)return;s.st=1;for(let i=1;i<=5;i++)T3.to(s.h,{[i]:i},240*i,(i-1)*330,i===5?()=>{s.st=2;T3.ui()}:null);T3.ui()};
  const tend=()=>{if(s.st!==2)return;s.st=3;T3.to(s,{line:1},1100,0,()=>{s.st=4;T3.ui()});T3.ui()};
  const pal=()=>{if(T3.busy())return;s.pal=!s.pal;s.line=0;s.st=2;s.view=false;T3.to(s,{flat:0},s.flat?500:1,0,()=>T3.to(s,{p:s.pal?1:0},800));T3.ui()};
  const view=()=>{if(T3.busy())return;s.view=!s.view;T3.to(s,{flat:s.view?1:0},1200,0,()=>T3.ui());T3.ui()};
  return {alt:'Des piles de cartons, de zéro à cinq cartons',cam:()=>({at:[2.45,1.85,0],yaw:-.42*(1-s.flat),pitch:.26*(1-s.flat),w:7.5-.4*s.flat,h:6.5,free:1-s.flat}),
    draw(D){const f=s.flat,a=1-f,P=5*U*s.p,Z=-.75;t3Sol(D,-.75,5.9,-1.2,1.1);
      if(f>.02)for(let i=0;i<=5;i++){D.box(i*DX,0,Z,i?.03:.09,10*U,.03,i?'#9AA0AB':'#1F2430',{a:f,sh:false,e:false});if(i)D.box(2.5*DX,i*2*U-.015,Z,5*DX,.03,.03,'#9AA0AB',{a:f,sh:false,e:false});D.lab(String(i*10),-.32,i*2*U,Z,'num y',f)}
      for(let i=0;i<=5;i++){const x=i*DX;if(P>.02){D.box(x,0,0,.74,P,.74,'#A9713A',{a});if(P>1)for(let k=1;k<5;k++)D.box(x,k*U-.02,0,.755,.05,.755,'#7F5228',{a,e:false,sh:false})}
        for(let k=0;k<Math.ceil(s.h[i]-.001);k++){const v=Math.min(1,s.h[i]-k);D.carton(x,P+k*U+(1-v)*1.2,0,.66,U-.015,{a:a*(v<.99?Math.max(.05,v):1)})}
        D.lab(String(i),x,-.02,1-f,'num x');if(s.st>=3)D.wheel(x,P+i*U,.42-1.1*f,.11+.03*f,.1,'#1558B0',{sh:false,a:Math.min(1,Math.max(0,s.line*6-i))})}
      if(s.line>.01)D.bar(0,P,5*DX*s.line,P+5*U*s.line,.4-1.1*f,.08,'#1558B0');
      D.lab('cartons ➜',4.6*DX,-.02,1-f,'ax');if(f>.02)D.lab('⬆ kg',.1,10*U+.38,Z,'',f);
      if(s.pal&&s.p>.9&&f<.5)D.lab('25 kg',0,P+.3,.3,'tag');if(s.st>=4)D.lab(s.pal?'part de 25':'part de 0',s.pal?1.25:.35+.4*f,P+(s.pal?-.55:.75+.35*f),.5,s.pal?'no':'ok')},
    cap:()=>'<p>'+(s.st===0?'Ici, plus c’est haut, plus c’est lourd. J’empile les cartons.':s.st===1?'1 carton, 2 cartons, 3 cartons…':s.st===2?(s.pal?'Une palette sous chaque pile. Même la place <b>0</b> pèse 25 kg ! Je tends la ligne.':'Je tends une ligne sur le haut des piles.'):s.st===3?'…':s.view?(s.pal?'Sur la feuille du prof : c’est droit, mais ça part de <b>25</b>. <b>Pas proportionnel</b>.':'Sur la feuille du prof : c’est droit et ça part de <b>0</b>. <b>Proportionnel</b> : c’est une <b>fonction linéaire</b>.'):s.pal?'❌ La ligne est droite, mais elle part de <b>25</b>, pas du sol.':'✅ La ligne est droite, et elle part du <b>sol</b> : 0 carton, 0 kg.')+'</p>',
    btns:()=>s.st<2?[['📦 J’empile',pile,'go']]:s.st<4?[['〰️ Je tends la ligne',tend,'go']]:[[s.view?'🏭 Vue de l’entrepôt':'📐 Vue du prof',view,s.view?'':'go'],[s.pal?'📦 Sans palette':'🟫 Avec palette',pal,s.view&&!s.pal?'go':'']]}};
