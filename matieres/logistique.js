/* Logistique : les gestes du métier */
const LG_P=['Eau','Jus','Riz','Pâtes','Savon','Lessive','Café','Papier'];
AT('log',{id:'controle',icon:'🔍',name:'Je contrôle une livraison',sub:'Le camion est là. Tout est bon ?',make(i){
  const P3=shuffle(LG_P).slice(0,3).map(n=>({n,q:rint(2,5),r:0,bad:false}));P3.forEach(p=>p.r=p.q);
  const kind=i===0?'manque':draw('ctl',['manque','avarie','rien','avarie','manque']),x=rint(0,2),p=P3[x];
  if(kind==='manque')p.r=p.q-1;if(kind==='avarie')p.bad=true;
  return {type:'pick',multi:true,none:'👍 Tout est bon',q:'Je touche la ligne qui a un problème.',
    top:`<div class="mxcard"><table><tr><th>📄 Bon de livraison</th><th>Prévu</th></tr>${P3.map(o=>`<tr><td>${o.n}</td><td><b>${o.q}</b></td></tr>`).join('')}</table></div>`,
    items:P3.map(o=>`${o.n}<br><span class="bx">${'📦'.repeat(o.r-(o.bad?1:0))}${o.bad?'💥':''}</span>`),lab:P3.map(o=>o.n+', reçu '+o.r+(o.bad?', dont 1 abîmé':'')),
    ok:kind==='rien'?[]:[x],hint:'Je compte les cartons de chaque ligne. Je cherche aussi un carton abîmé 💥.',
    why:kind==='rien'?'Les quantités sont bonnes et rien n’est abîmé. Je signe.':(kind==='manque'?`Il manque 1 carton : ${p.n}.`:`1 carton est abîmé : ${p.n}.`)+' J’écris une réserve sur le bon avant le départ du chauffeur.'}}});
AT('log',{id:'ranger',icon:'📍',name:'Je range au bon endroit',sub:'Je lis l’adresse et je pose la palette',make(i){
  const b=rint(1,4),l=rint(1,3),al=rnd1(['A','B','C']),cells=[];for(let y=3;y>0;y--)for(let x=1;x<5;x++)cells.push([x,y]);
  return {type:'pick',q:`Adresse <b>${al}-0${b}-${l}</b>. Où va la palette ?`,say:`Adresse ${al}, travée ${b}, niveau ${l}. Où va la palette ?`,
    top:i===0?`<div class="mxcard">${al} = allée · 0${b} = travée · ${l} = niveau</div>`:'',items:cells.map(c=>''),lab:cells.map(c=>'travée '+c[0]+', niveau '+c[1]),ok:[cells.findIndex(c=>c[0]===b&&c[1]===l)],
    wrap:B=>`<div class="mxrack">${[3,2,1].map((y,r)=>`<span>${y}</span>${B.slice(r*4,r*4+4).join('')}`).join('')}<span></span>${[1,2,3,4].map(x=>`<span>0${x}</span>`).join('')}</div>`,
    hint:'Le nombre du milieu, c’est la travée : je le cherche en bas. Le dernier, c’est le niveau : je le cherche à gauche.',why:`Travée 0${b}, niveau ${l}. Ensuite, j’enregistre l’entrée en stock.`}}});
AT('log',{id:'palette',icon:'🧱',name:'Je monte une palette',sub:'Elle doit tenir debout',make(i){
  const pool=[['📦 Bouteilles d’eau',18],['📦 Lessive',12],['📦 Conserves',15],['📦 Riz',10],['📦 Pâtes',6],['📦 Papier',4]],n=i===0?3:4;
  const L=shuffle(pool).slice(0,n-1).sort((a,b)=>b[1]-a[1]).map(x=>`${x[0]} · ${x[1]} kg`).concat('🥚 Œufs, fragile · 5 kg');
  return {type:'order',stack:true,num:false,items:L,q:'Je charge, en commençant par le bas.',empty:'La palette est vide.',hint:'Le plus lourd va tout en bas. Le fragile va tout en haut.',why:'Lourd en bas, fragile en haut : la palette est stable et rien ne s’écrase.'}}});
AT('log',{id:'commande',icon:'🛒',name:'Je prépare une commande',sub:'La bonne référence, la bonne quantité',make(i){
  const refs=['B12','B21','D12','B17','D21','P12'],R=shuffle(refs).slice(0,4),want=R.slice(0,i===0?1:2).map(r=>({r,q:rint(1,3)})),items=[];
  shuffle(R).forEach(r=>{for(let k=0;k<3;k++)items.push(r)});const cnt=(sel,r)=>sel.filter(x=>items[x]===r).length;
  const ok=[];want.forEach(w=>{let n=w.q;items.forEach((r,k)=>{if(r===w.r&&n>0){ok.push(k);n--}})});
  return {type:'pick',multi:true,cls:'c3',q:'Je prends ce qui est sur le bon.',top:`<div class="mxcard"><table><tr><th>📋 Bon de préparation</th><th>Quantité</th></tr>${want.map(w=>`<tr><td>Réf. <b>${w.r}</b></td><td><b>${w.q}</b></td></tr>`).join('')}</table></div>`,
    items:items.map(r=>`<span class="bx">📦</span><br>${r}`),ok,just:sel=>sel.length===ok.length&&want.every(w=>cnt(sel,w.r)===w.q),
    hint:'Je lis la référence lettre par lettre : B12 et D12, ce n’est pas pareil. Puis je compte.',why:want.map(w=>w.q+' × '+w.r).join(' et ')+'. Je vérifie avant de déposer en zone d’expédition.'}}});
