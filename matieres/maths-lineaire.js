/* Module « Fonction linéaire » : quatre marches, une seule histoire (des cartons de 5 kg, seuls ou sur une palette de 25 kg).
   La palette vide casse la proportionnalité dans le tableau, puis sur le graphique. */
// tableau : lignes = [titre, valeurs…] ; la dernière peut montrer les divisions. Des <span>, pour pouvoir le mettre dans un paragraphe.
const linT=(...R)=>`<span class="lt" style="--n:${R[0].length-1}">${R.map((r,k)=>`<span class="${k===2?'d':''}">${r.map((x,i)=>i?`<i>${x}<s>, </s></i>`:`<b>${x}<s> : </s></b>`).join('')}</span>`).join('')}</span>`;
// repère : 5 graduations par axe, sx et sy unités par graduation
const linX=i=>50+i*54,linY=j=>262-j*46;
function linG(o){
  const sx=o.sx||1,sy=o.sy||1,X=v=>linX(v/sx),Y=v=>linY(v/sy),G=[0,1,2,3,4,5];
  return `<svg class="lg" viewBox="0 0 340 312" role="img" aria-label="${o.alt}"><rect x="50" y="32" width="270" height="230" fill="#fff"/>
  ${G.map(i=>`<path d="M${linX(i)} 32V262M50 ${linY(i)}H320" stroke="#C5CAD3" stroke-width="1.5"/>`).join('')}
  <path d="M50 24V262H328" fill="none" stroke="#1F2430" stroke-width="4"/>
  ${o.mini?'':G.map(i=>`<text x="${linX(i)}" y="282" text-anchor="middle">${fr(i*sx)}</text>${i?`<text x="42" y="${linY(i)+6}" text-anchor="end">${fr(i*sy)}</text>`:''}`).join('')+`<text x="324" y="305" text-anchor="end" class="n">${o.xl||''} ➜</text><text x="6" y="16" class="n">⬆ ${o.yl||''}</text>`}
  ${o.path?`<path d="${o.path.map((p,i)=>(i?'L':'M')+X(p[0])+' '+Y(p[1])).join('')}" fill="none" stroke="#1558B0" stroke-width="${o.mini?8:5}"/>`:''}
  ${o.way?`<path d="M50 262H${X(o.way[0])}" stroke="#24644F" stroke-width="8"/>${o.way[1]==null?'':`<path d="M${X(o.way[0])} 262V${Y(o.way[1])}" stroke="#B4530A" stroke-width="8"/>`}`:''}
  ${(o.pts||[]).map(p=>`<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="${o.mini?12:8}" fill="#1558B0" stroke="#fff" stroke-width="2"/>`).join('')}</svg>`;
}
const linA={sy:10,xl:'cartons',yl:'kg'};
const linSeul=o=>linG(Object.assign({alt:'Cartons seuls : une ligne droite qui part de 0',path:[[0,0],[5,25]],pts:[[2,10],[4,20]]},linA,o));
const linPal=o=>linG(Object.assign({alt:'Cartons sur la palette : une ligne droite qui part de 25 kilos',path:[[0,25],[5,50]],pts:[[1,30],[3,40],[5,50]]},linA,o));

/* ---------- les quatre fiches ---------- */
CO('mat',{mod:'lineaire',id:'lin-tableau',d3:'balance',icon:'🔎',name:'Proportionnel ou pas ?',sub:'Je regarde un tableau',go:'lin-tab',
  use:'Un carton pèse 5 kg. J’en empile. Est-ce que le poids suit toujours la même règle ?',
  see:`<p>${linT(['Cartons',2,3,4],['Poids (kg)',10,15,20],['En bas ÷ en haut',5,5,5])}</p>`,idea:'Je divise dans chaque colonne. Toujours le même nombre : c’est proportionnel.',
  ex:[linT(['Cartons',2,3,4],['Poids (kg)',10,15,20]),'10 ÷ 2 = 5','15 ÷ 3 = 5','20 ÷ 4 = 5','Toujours 5. C’est proportionnel.'],
  err:[`Les mêmes cartons, posés sur une palette. ${linT(['Cartons',1,2,3],['Poids (kg)',30,35,40])} Ça monte de 5 à chaque fois. Donc c’est proportionnel.`,'30 ÷ 1 = 30, mais 35 ÷ 2 = 17,5. Ce n’est pas le même nombre. La palette vide pèse déjà 25 kg : elle casse la règle.'],
  duo:'On prend 3 paquets pareils (pâtes, sucre) et une balance. On pèse 1, puis 2, puis 3 paquets, et on divise. On recommence avec un saladier sur la balance, sans remettre à zéro. Qu’est-ce qui change ?',
  you:[linT(['Heures',2,4,5],['Paie (€)',20,40,60]),'20 ÷ 2 = 10','40 ÷ 4 = 10','60 ÷ 5 = …','60 ÷ 5 = 12. Pas toujours 10 : ce n’est pas proportionnel.'],
  keep:'En bas ÷ en haut, dans toutes les colonnes. Toujours pareil = proportionnel.',
  tip:'L’erreur la plus fréquente : « ça monte régulièrement, donc c’est proportionnel ». Le saladier joue le rôle de la palette vide : faites-le découvrir, ne l’annoncez pas. À la balance, les nombres seront proches, pas identiques. Calculatrice autorisée : ici on apprend à décider, pas à diviser.',
  vid:null});
CO('mat',{mod:'lineaire',id:'lin-coefficient',d3:'partage',icon:'🔑',name:'Le nombre secret',sub:'Je calcule le coefficient',go:'lin-coef',
  use:'3 bobines de film coûtent 12 €. Je veux le prix de 5, de 10, de 50 bobines. Il me faut un seul nombre.',
  see:`<p>${linT(['Bobines',3,5,10],['Prix (€)',12,20,40])}</p><div class="cxl"><b>en haut</b><i>× 4</i><b>en bas</b></div>`,idea:'Le coefficient, c’est le nombre qui fait passer du haut vers le bas.',
  ex:[linT(['Bobines',3,5,10],['Prix (€)',12,20,40]),'Je prends une seule colonne : 3 et 12.','12 ÷ 3 = 4. Le coefficient est 4.','Je vérifie avec une autre colonne : 5 × 4 = 20. C’est bon.'],
  err:['3 bobines coûtent 12 €. 3 ÷ 12 = 0,25. Le coefficient est 0,25.','Je vérifie : 3 × 0,25 ne fait pas 12. Il a divisé à l’envers. En bas ÷ en haut : 12 ÷ 3 = 4.'],
  duo:'Le jeu du nombre secret. L’un choisit un nombre dans sa tête, par exemple 3. L’autre dit 2, il répond 6. L’autre dit 5, il répond 15. Qui trouve le nombre secret ? Puis on échange.',
  you:[linT(['Palettes',4,6],['Colis',28,42]),'Une seule colonne : 4 et 28.','28 ÷ 4 = …','28 ÷ 4 = 7. Je vérifie : 6 × 7 = 42.'],
  keep:'Coefficient = en bas ÷ en haut. Puis je vérifie avec une autre colonne.',
  tip:'« Coefficient » fait peur, « nombre secret » non : dites les deux, puis peu à peu le vrai mot. La vérification est importante : c’est elle qui lui montre tout seul qu’il a divisé à l’envers. S’il est perdu, revenez à « combien pour 1 ? ».',
  vid:null});
CO('mat',{mod:'lineaire',id:'lin-repere',d3:'chariot',icon:'📍',name:'Je place un point',sub:'Je roule, puis je lève',go:'lin-rep',
  use:'4 cartons pèsent 20 kg. Je veux le montrer sur un dessin, avec un seul point.',
  see:linG(Object.assign({alt:'Le point 4 cartons, 20 kilos : je vais 4 à droite, puis je monte à 20',way:[4,20],pts:[[4,20]]},linA)),idea:'Comme avec le gerbeur : je roule d’abord, je lève ensuite.',
  ex:['4 cartons pèsent 20 kg. Le prof écrit (4 ; 20).','Je pars de 0, dans le coin.','Je roule à droite jusqu’à 4.','Je lève jusqu’à 20.','Je fais une croix.'],
  err:['Pour le point (2 ; 10), je vais à 10 à droite et je monte à 2.','Il a mélangé les deux nombres. Le premier, c’est toujours à droite : je roule à 2, puis je lève à 10.'],
  duo:'Le carrelage devient le repère. Un coin, c’est 0. L’un donne deux nombres : « 3, puis 2 ». L’autre avance de 3 carreaux, tourne, avance de 2 et pose un objet. Puis on échange.',
  you:['Je place le point (3 ; 40).','Je pars de 0.','Je roule à droite jusqu’à 3.','Je lève jusqu’à …',`${linG(Object.assign({alt:'Le point 3, 40',way:[3,40],pts:[[3,40]]},linA))}Je lève jusqu’à 40.`],
  keep:'Je roule, puis je lève. Le premier nombre à droite, le deuxième en haut.',
  tip:'Faites-le bouger avant d’écrire : le carrelage marche très bien. Ensuite, sur papier, imprimez les repères vides (page du module). Vérifiez qu’il part bien de 0 à chaque point et qu’il lit les graduations : ici, en haut, on compte de 10 en 10.',
  vid:null});
CO('mat',{mod:'lineaire',id:'lin-graphique',d3:'piles',icon:'📈',name:'Je le vois sur le graphique',sub:'Droit ? Et ça part de 0 ?',go:'lin-graph',
  use:'Sur un graphique, je peux savoir si c’est proportionnel sans rien calculer.',
  see:`<div class="l2"><div>${linSeul()}<p>Cartons seuls ✅</p></div><div>${linPal()}<p>Sur la palette ❌</p></div></div>`,idea:'Deux questions. C’est droit ? Ça part de 0 ? Deux oui : c’est proportionnel.',
  ex:['Les cartons seuls','Les points sont en ligne droite ? Oui.','La ligne part de 0 ? Oui : 0 carton, 0 kg.','Deux oui : c’est proportionnel.'],
  err:['Les cartons sur la palette : c’est une ligne droite, donc c’est proportionnel.','Elle est droite, mais elle part de 25 kg, pas de 0. Sans aucun carton, la palette pèse déjà 25 kg.'],
  duo:'Sur un repère imprimé, l’un place 3 points. L’autre pose une règle dessus. La règle touche les 3 points ? Elle passe par 0 ? On dit « proportionnel » ou « pas proportionnel ».',
  you:[`Un taxi prend 5 € au départ, puis 2 € par kilomètre.</b>${linG({sy:3,xl:'km',yl:'€',alt:'Prix du taxi : une ligne droite qui part de 5 euros',path:[[0,5],[5,15]]})}<b>`,'C’est droit ? Oui.','Ça part de 0 ? …','Non, ça part de 5 €. Ce n’est pas proportionnel.'],
  keep:'Droit + part de 0 = proportionnel. Le prof dit : c’est une fonction linéaire.',
  tip:'S’il ne répond qu’à la première question, posez toujours la deuxième : « et avec zéro carton ? ». Le lien avec le cours : les cartons seuls, c’est f(x) = 5x. Le 5, c’est le coefficient de la marche 2 : la machine multiplie toujours par 5.',
  vid:null});
// textes et images relus le 27/12/2026 ; passages calés sur la transcription
const LINV={
 'lin-tableau':['B3rQ1jD0FQQ','Reconnaître un tableau de proportionnalité','Paul Olivier','2 min 15','2 kg de fraises coûtent 8 €. Par combien on multiplie, dans chaque colonne ?',17,150],
 'lin-coefficient':['djWAaYVYEhs','Tableau de proportionnalité','Hedacademy','1 min 30','1 kg d’oignons coûte 2 €. Quel est le nombre secret ? Et son vrai nom ?',23,113],
 'lin-repere':['ZHCjpXBChWM','Placer un point dans un repère','Khan Academy','1 min 15','Il place le point (6 ; 4). Il va d’abord à droite, ou d’abord en haut ?',71,145],
 'lin-graphique':['oi6egntmKZM','Reconnaître un graphique de proportionnalité','Mate tes Maths','1 min 30','Il y a deux choses à vérifier. Lesquelles ?',14,0]};
COS.mat.forEach(c=>{if(LINV[c.id])c.vid=LINV[c.id]});

/* ---------- les ateliers ---------- */
const linCtx=()=>rnd1([['Cartons','Poids (kg)'],['Bobines','Prix (€)'],['Heures','Paie (€)'],['Palettes','Colis']]);
const linN=(n,a,b)=>shuffle(Array.from({length:b-a+1},(_,i)=>a+i)).slice(0,n).sort((x,y)=>x-y);
const linCard=h=>`<div class="mxcard">${h}</div>`;
AT('mat',{mod:'lineaire',id:'lin-tab',icon:'🔎',name:'Proportionnel ou pas ?',sub:'Je vérifie le tableau',make(i){
  const c=linCtx(),k=rint(3,8);
  if(i===2){
    const x=linN(4,2,6),z=rint(0,3),y=x.map((v,j)=>v*(j===z?k+rnd1([-1,1]):k));
    return one({q:'Une colonne casse la règle. Laquelle ?',top:linCard(linT([c[0],...x],[c[1],...y])),hint:`En bas ÷ en haut, partout. Je commence : ${y[0]} ÷ ${x[0]} = ${y[0]/x[0]}.`,why:`${y[z]} ÷ ${x[z]} = ${y[z]/x[z]}. Partout ailleurs, je trouve ${k}.`},[z,...[0,1,2,3].filter(j=>j!==z)].map(j=>`${x[j]} et ${y[j]}`));
  }
  const x=linN(3,2,6),good=draw('lin-t',[0,1,0,1]),z=rint(0,2),d=x.map((v,j)=>!good&&j===z?k+1:k),y=x.map((v,j)=>v*d[j]),R=[[c[0],...x],[c[1],...y]];
  if(i===0)R.push(['En bas ÷ en haut',...d]);
  return one({q:'C’est proportionnel ?',top:linCard(linT(...R)),hint:i?`Je divise dans chaque colonne : ${y[0]} ÷ ${x[0]}, puis ${y[1]} ÷ ${x[1]}, puis ${y[2]} ÷ ${x[2]}.`:'Je regarde la dernière ligne. C’est toujours le même nombre ?',why:x.map((v,j)=>`${y[j]} ÷ ${v} = ${d[j]}`).join(' ; ')+(good?`. Toujours ${k} : proportionnel.`:'. Ça change : pas proportionnel.')},
    good?['Oui, toujours pareil','Non, ça change']:['Non, ça change','Oui, toujours pareil'])}});
AT('mat',{mod:'lineaire',id:'lin-coef',icon:'🔑',name:'Je trouve le nombre secret',sub:'Le coefficient, en bas ÷ en haut',make(i){
  const c=linCtx(),k=rint(3,9);
  if(i===0){const x=rint(2,5);return {type:'type',ok:k,q:'Quel est le coefficient ?',top:linCard(linT([c[0],x],[c[1],x*k])),hint:`En bas ÷ en haut : ${x*k} ÷ ${x}.`,why:`${x*k} ÷ ${x} = ${k}. Je vérifie : ${x} × ${k} = ${x*k}.`}}
  if(i===1){const x=linN(3,2,8);return {type:'type',ok:k,q:'Quel est le coefficient ?',top:linCard(linT([c[0],...x],[c[1],...x.map(v=>v*k)])),hint:`Je prends une seule colonne : ${x[0]*k} ÷ ${x[0]}.`,why:`${x[0]*k} ÷ ${x[0]} = ${k}. Je vérifie : ${x[1]} × ${k} = ${x[1]*k}.`}}
  if(Math.random()<.5){const q=rnd1([1.5,2.5,0.5]),x=[2,4,10];return {type:'type',ok:q,q:'Quel est le coefficient ?<br><small>Calculatrice autorisée</small>',say:'Quel est le coefficient ? Calculatrice autorisée.',top:linCard(linT(['Bobines',...x],['Prix (€)',...x.map(v=>fr(v*q))])),hint:`Je prends la colonne facile : ${fr(10*q)} ÷ 10.`,why:`${fr(10*q)} ÷ 10 = ${fr(q)}. Je vérifie : 4 × ${fr(q)} = ${fr(4*q)}.`}}
  const x=linN(3,2,8),z=rint(1,2);return {type:'type',ok:x[z]*k,q:'C’est proportionnel. Quel nombre manque ?',top:linCard(linT([c[0],...x],[c[1],...x.map((v,j)=>j===z?'?':v*k)])),hint:`D’abord le coefficient : ${x[0]*k} ÷ ${x[0]} = ${k}.`,why:`${x[z]} × ${k} = ${x[z]*k}.`}}});
const linBtn=(sx,sy)=>Array.from({length:36},(_,n)=>({n,x:(n%6)*sx,y:Math.floor(n/6)*sy}));
const linAt=(x,y)=>y*6+x;
function linPick(sx,sy,xl,yl,P,o){
  const B=linBtn(sx,sy);
  return Object.assign({type:'pick',items:B.map(()=>''),lab:B.map(b=>`${fr(b.x)} à droite, ${fr(b.y)} en haut`),ok:P.map(p=>linAt(p[0],p[1])),pos:B.map(b=>`left:${linX(b.n%6)/3.4}%;top:${linY(Math.floor(b.n/6))/3.12}%`),
    wrap:H=>`<div class="lgb">${linG({sx,sy,xl,yl,alt:'Repère',way:o.multi?null:MX.tries||MX.end?[P[0][0]*sx,P[0][1]*sy]:o.roll?[P[0][0]*sx]:null,path:o.multi&&MX.end?[[0,0],[5*sx,5*sx*P[2][1]*sy/(P[2][0]*sx)]].map(([a,b])=>b>5*sy?[a*5*sy/b,5*sy]:[a,b]):null})}${H.join('')}</div>`},o);
}
AT('mat',{mod:'lineaire',id:'lin-rep',icon:'📍',name:'Je place un point',sub:'Je roule, puis je lève',make(i){
  const c=i?rnd1([['cartons','kg',10],['bobines','€',4],['heures','€',20]]):['cartons','kg',10],sy=c[2];
  if(i<2){let x=rint(1,5),y;do y=rint(1,5);while(y===x);
    // première question : le chariot en 3D ; la position du chariot est la réponse
    const t=linPick(1,sy,c[0],c[1],[[x,y]],{hold:true,roll:i===0,q:i?`Je place le point (${x} ; ${y*sy}).`:`Je place ${x} ${x>1?c[0]:c[0].slice(0,-1)} et ${y*sy} ${c[1]}.`,hint:`Je pars de 0. Je roule à droite jusqu’à ${x}. Puis je lève jusqu’à ${y*sy}.`,why:`${x} à droite, puis ${y*sy} en haut.`});
    if(!i){const w=t.wrap;t.wrap=H=>t3Box(w(H));t.d3=['chariot',{exam:true,goal:[x,y],sy,lock:()=>MX.end,set(a,b){t.sel=(t.no||[]).includes(linAt(a,b))?[]:[linAt(a,b)];const g=app.querySelector('.pf-go');if(g)g.disabled=!t.sel.length}}]}
    return t}
  const P=rnd1([[[0,0],[1,2],[2,4]],[[0,0],[2,1],[4,2]],[[0,0],[1,1],[3,3]]]);
  return linPick(1,sy,c[0],c[1],P,{multi:true,cls:'',q:'Je place les 3 points du tableau.',top:linCard(linT([c[0][0].toUpperCase()+c[0].slice(1),...P.map(p=>p[0])],[c[1]==='kg'?'Poids (kg)':'Prix (€)'].concat(P.map(p=>p[1]*sy)))),
    hint:`Une colonne, un point. Exemple : je roule jusqu’à ${P[1][0]}, je lève jusqu’à ${P[1][1]*sy}. Et 0 et 0, c’est le coin.`,why:'Les 3 points sont en ligne droite, et la ligne part de 0 : c’est proportionnel.'})}});
// p : proportionnel ; a : droit mais ne part pas de 0 ; c : part de 0 mais pas droit
const linShape=k=>{const s=rnd1([.6,.8,1]),v=k==='p'?x=>x*s:k==='a'?(b=>x=>b+x*s*.55)(rnd1([1,2])):x=>x*x/5,A=[0,1,2,3,4,5];
  return {pts:A.map(x=>[x,v(x)]),path:k==='c'?Array.from({length:21},(_,i)=>[i/4,v(i/4)]):[[0,v(0)],[5,v(5)]],alt:k==='p'?'Points en ligne droite, qui partent de 0':k==='a'?'Points en ligne droite, qui ne partent pas de 0':'Points qui partent de 0, mais pas en ligne droite'}};
AT('mat',{mod:'lineaire',id:'lin-graph',icon:'📈',name:'Je le vois sur le graphique',sub:'Droit ? Et ça part de 0 ?',make(i){
  if(i===0)return one({cls:'c3',q:'Lequel est proportionnel ?',hint:'Je cherche celui qui a deux oui : il est droit, et il part de 0.',why:'Il est droit et il part de 0.'},['p','a','c'].map(k=>{const s=linShape(k);return linG({mini:true,path:s.path,alt:s.alt})}));
  const k=draw('lin-g',['p','a','c','p','a']),s=linShape(k),O={p:'Oui : droit, et part de 0',a:'Non : ça ne part pas de 0',c:'Non : ce n’est pas droit'},L=['p','a','c'];
  return {type:'pick',items:L.map(x=>O[x]),ok:[L.indexOf(k)],q:'C’est proportionnel ?',wrap:B=>`<div class="lgw">${linG({pts:i===2?s.pts:[],path:i===1||MX.end?s.path:null,alt:s.alt})}</div><div class="mxp">${B.join('')}</div>`,
    hint:'Deux questions. C’est droit ? Et ça part du coin, de 0 ?',why:{p:'C’est droit et ça part de 0 : proportionnel.',a:'C’est droit, mais ça ne part pas de 0. C’est comme la palette vide.',c:'Ça part de 0, mais ça tourne. Il faut une ligne droite.'}[k]}}});
AT('mat',{mod:'lineaire',id:'lin-bilan',n:4,icon:'🏁',name:'Je me teste',sub:'4 questions, une par marche',make:i=>ATS.mat.find(a=>a.id===['lin-tab','lin-coef','lin-rep','lin-graph'][i]).make(1)});

/* ---------- le module ---------- */
function linPrint(){
  const g=t=>`<div class="lpr"><p>${t}</p>${linG({alt:'Repère vide',xl:'…………',yl:'…………'}).replace(/<text x="42"[^>]*>[^<]*<\/text>/g,'')}</div>`;
  pfShow('mx',`<div class="mxh"><button class="back" onclick="coMod('lineaire')" aria-label="Retour au module">⬅️</button><h1 class="cot">🖨️ Repères vides</h1></div>
  <p class="nop">Pour placer des points sur papier. J’écris les nombres en haut moi-même.</p><button class="pf-go" onclick="window.print()">🖨️ Imprimer</button>
  <div class="l2">${g('Points : ( … ; … )&nbsp; ( … ; … )&nbsp; ( … ; … )').repeat(4)}</div>`,{focus:true,again:linPrint});
}
COM.push({m:'mat',id:'lineaire',icon:'📈',name:'La fonction linéaire',sub:'4 marches : tableau, nombre, point, graphique',
  steps:['lin-tableau','lin-coefficient','lin-repere','lin-graphique'],test:'lin-bilan',
  words:[['Proportionnel','Je divise, et je trouve toujours le même nombre.'],['Coefficient','Le nombre secret : en haut × lui = en bas.'],['Repère','Le dessin avec deux lignes graduées.'],['Abscisse','Le premier nombre. À droite : je roule.'],['Ordonnée','Le deuxième nombre. En haut : je lève.'],['Origine','Le coin, le point 0.'],['Fonction linéaire','Une machine qui multiplie toujours par le même nombre. f(x) = 5x : je mets 3, il sort 15.']],
  tip:`<p><b>Une marche par jour, 10 à 15 minutes.</b> Quatre petites séances valent mieux qu’une grande.</p><p><b>Toujours la même histoire :</b> des cartons de 5 kg, seuls ou sur une palette de 25 kg. Il n’a pas à comprendre un nouveau décor à chaque fois.</p><p><b>D’abord avec les mains</b> (balance, carrelage), puis le dessin, puis les nombres. Si ça coince, on revient aux mains.</p><p><b>Il bloque ou il refuse ?</b> Commencez par « En vrai, à deux », ou faites la première ligne à sa place.</p><p>S’il ne sait pas trouver « pour 1 », faites d’abord la fiche « La proportionnalité ».</p><p><a href="https://maths-cap.nathan.fr/9782091654034/download/Chapitre_05_Essentiel_Niveau_01.pdf" target="_blank" rel="noopener noreferrer">Le cours version manuel de CAP (Nathan, PDF, point 3)</a> : pour vous, pas pour lui.</p>`,
  more:`<button class="pf-b soft" onclick="linPrint()">🖨️ Repères vides à imprimer</button>`});
